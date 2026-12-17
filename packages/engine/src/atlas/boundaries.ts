import { posix } from 'node:path';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { resolveSafeRepoPath, type ScannedFile } from '@clew/shared';

export function roleOf(path: string) {
  if (
    /(^|\/)(vendor|third[-_]party|generated|vendored)\/|(^|\/)(zz_generated\.|generated\.)|\.(pb|gen|generated)\./i.test(
      path,
    )
  )
    return 'generated';
  if (
    /(^|\/)(__tests__|tests?|testing|testdata|specs?|benchmarks?)\/|(^|\/)test_[^/]+\.py$|[._](test|spec)\.[^.]+$/i.test(
      path,
    )
  )
    return 'tests';
  return 'source';
}
const config = z
  .object({
    groups: z.record(z.string().min(1).max(120), z.array(z.string().min(1).max(500)).max(64)),
  })
  .strict();
export async function boundaries(root: string, files: ScannedFile[]) {
  const packages = new Set<string>();
  const overrides = new Map<string, string>();
  let invalidConfig = false;
  for (const file of files) {
    const name = posix.basename(file.path);
    if (['__init__.py', 'go.mod', 'Cargo.toml', 'package.json', 'pyproject.toml'].includes(name))
      packages.add(posix.dirname(file.path));
    if (file.path !== '.clew-atlas.json') continue;
    try {
      if (file.sizeBytes > 65536) throw Error();
      const { groups } = config.parse(
        JSON.parse(await readFile(resolveSafeRepoPath(root, file.path), 'utf8')),
      );
      for (const [label, paths] of Object.entries(groups))
        for (const p of paths) overrides.set(p.replace(/\/$/, ''), label);
    } catch {
      invalidConfig = true;
    }
  }
  function group(file: ScannedFile) {
    const dir = posix.dirname(file.path);
    let marker: string | undefined;
    for (let p = file.path; p !== '.'; p = posix.dirname(p)) {
      const label = overrides.get(p);
      if (label) return label;
      if (!marker && packages.has(p)) marker = p;
    }
    if (dir === '.') return file.path;
    if (file.language === 'go') return dir;
    if (marker) return marker;
    const parts = dir.split('/');
    return parts.slice(0, parts[0] === 'src' || parts[0] === 'lib' ? 3 : 2).join('/');
  }
  // An isolated Python package or script directory has no inter-package links to draw.
  const sources = files.filter((f) => f.language !== 'text' && roleOf(f.path) === 'source');
  if (
    !overrides.size &&
    sources.length > 1 &&
    sources.every((f) => f.language === 'python') &&
    new Set(sources.map(group)).size === 1
  )
    return { group: (f: ScannedFile) => f.path, invalidConfig };
  return { group, invalidConfig };
}
