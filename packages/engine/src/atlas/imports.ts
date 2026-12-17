import { posix } from 'node:path';
import { readFile } from 'node:fs/promises';
import { isBuiltin } from 'node:module';
import { resolveSafeRepoPath, type ImportRecord, type ScannedFile } from '@clew/shared';
import { roleOf } from './boundaries.js';

const pythonStd = new Set(
  'abc argparse asyncio base64 collections concurrent contextlib copy csv dataclasses datetime enum functools glob hashlib importlib inspect io itertools json logging math multiprocessing os pathlib pickle platform random re shutil socket subprocess sys tempfile threading time typing unittest urllib warnings weakref'.split(
    ' ',
  ),
);
const goStd = new Set(
  'archive bufio builtin bytes cmp compress container context crypto database debug embed encoding errors expvar flag fmt go hash html image index io iter log maps math mime net os path plugin reflect regexp runtime slices sort strconv strings sync syscall testing text time unicode unsafe'.split(
    ' ',
  ),
);

// Resolve Go package paths only against indexed directories. Never open replace targets.
async function goPackages(root: string, files: ScannedFile[]) {
  const roots = new Map<string, string>();
  const aliases = new Map<string, string>();
  const packages = new Map<string, string[]>();
  const local = new Set<string>();
  for (const f of files) {
    const dir = posix.dirname(f.path);
    if (f.language === 'go' && !f.path.endsWith('_test.go')) {
      const values = packages.get(dir) ?? [];
      values.push(f.path);
      packages.set(dir, values);
    }
    if (posix.basename(f.path) !== 'go.mod' || f.sizeBytes > 512000 || roleOf(f.path) !== 'source')
      continue;
    const source = await readFile(resolveSafeRepoPath(root, f.path), 'utf8');
    const name = source.match(/^\s*module\s+([^\s]+)/m)?.[1]?.replaceAll('"', '');
    if (name) roots.set(dir, name);
    if (dir !== '.') continue;
    for (const [, key, path] of source.matchAll(
      /^[ \t]*(?:replace[ \t]+)?([\w./-]+)[ \t]+=>[ \t]+(\.[^\s]+)/gm,
    )) {
      const target = posix.normalize(path!);
      if (target.startsWith('../') || target === '..') continue;
      aliases.set(key!, target);
    }
  }
  const byName = new Map<string, { dir: string; file?: string }>();
  for (const [path, dir] of aliases) roots.set(dir, path);
  for (const name of roots.values()) local.add(name);
  for (const [dir, entries] of packages) {
    let owner = dir;
    while (owner !== '.' && !roots.has(owner)) owner = posix.dirname(owner);
    const module = roots.get(owner);
    if (!module) continue;
    const name = posix.join(module, posix.relative(owner, dir));
    if (aliases.has(module) && aliases.get(module) !== owner) continue;
    byName.set(name, { dir, file: entries.length === 1 ? entries[0] : undefined });
  }
  return { byName, local };
}

export async function importResolver(root: string, files: ScannedFile[]) {
  const paths = new Set(files.map((f) => f.path));
  const go = await goPackages(root, files);
  const py = new Map<string, string | null>();
  const pyRoots = new Set<string>();
  for (const f of files) {
    if (f.language !== 'python') continue;
    const key = f.path
      .split(/(?:^|\/)src\//)
      .at(-1)!
      .replace(/(\/__init__)?\.pyi?$/, '');
    pyRoots.add(key.split('/')[0]!);
    if (py.has(key)) py.set(key, null);
    else py.set(key, f.path);
  }
  return function resolve(file: ScannedFile, imp: ImportRecord): ImportRecord {
    const spec = imp.specifier,
      dir = posix.dirname(file.path);
    const local = (resolvedPath: string): ImportRecord => ({
      ...imp,
      resolvedPath,
      resolution: 'local',
    });
    const other = (resolution: ImportRecord['resolution']): ImportRecord => ({
      ...imp,
      resolution,
    });
    switch (file.language) {
      case 'go': {
        const pkg = go.byName.get(spec);
        if (pkg)
          return { ...imp, packageDir: pkg.dir, resolvedPath: pkg.file, resolution: 'local' };
        for (let p = spec; p !== '.' && p !== '/'; p = posix.dirname(p))
          if (go.local.has(p)) return other('missing');
        return other(
          goStd.has(spec.split('/')[0]!) ? 'standard' : spec.includes('.') ? 'external' : 'unknown',
        );
      }
      case 'python': {
        const dots = spec.match(/^\.+/)?.[0].length ?? 0;
        const path = spec.slice(dots).replaceAll('.', '/');
        if (dots > dir.split('/').length || (dots && dir === '.')) return other('missing');
        const key = dots ? posix.join(dir, '../'.repeat(dots - 1), path).replace(/\/$/, '') : path;
        function lookup(k: string) {
          if (!dots) {
            const project = py.get(k);
            if (project !== undefined || paths.has(posix.join(dir, '__init__.py'))) return project;
            // A Python script can import siblings when launched from its own directory.
            const sibling = posix.join(dir, k + '.py');
            return paths.has(sibling) ? sibling : undefined;
          }
          return [k + '.py', k + '/__init__.py'].find((p) => paths.has(p));
        }
        const sub =
          imp.importedNames.length === 1
            ? lookup(posix.join(key, imp.importedNames[0]!))
            : undefined;
        const found = sub || lookup(key);
        if (found) return local(found);
        const first = key.split('/')[0]!;
        if (dots || pyRoots.has(first)) return other('missing');
        return other(pythonStd.has(first) ? 'standard' : 'unknown');
      }
      case 'typescript':
      case 'javascript': {
        if (!spec.startsWith('.'))
          return other(
            isBuiltin(spec)
              ? 'standard'
              : spec.startsWith('#') || spec.startsWith('@/')
                ? 'unknown'
                : 'external',
          );
        const p = posix.join(dir, spec),
          stem = p.replace(/\.[cm]?jsx?$/, '');
        const found = [
          p,
          ...['.ts', '.tsx', '.js', '.jsx', '.mts', '.mjs', '.cts', '.cjs'].flatMap((ext) => [
            stem + ext,
            stem + '/index' + ext,
          ]),
        ].find((k) => paths.has(k));
        return found ? local(found) : other('missing');
      }
      case 'rust': {
        if (/^(std|core|alloc)::/.test(spec)) return other('standard');
        if (!spec.startsWith('crate::')) return other('unknown');
        const base = file.path
          .split('/')
          .slice(0, file.path.split('/').lastIndexOf('src') + 1)
          .join('/');
        const parts = spec.split('::').slice(1);
        for (const path of [parts, parts.slice(0, -1)]) {
          const stem = posix.join(base, ...path);
          const found = [stem + '.rs', stem + '/mod.rs'].find((p) => paths.has(p));
          if (found) return local(found);
        }
        return other('missing');
      }
      default: {
        const found = [posix.join(dir, spec), spec].find((p) => paths.has(p));
        return found ? local(found) : other('unknown');
      }
    }
  };
}
