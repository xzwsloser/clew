import { readFile } from 'node:fs/promises';
import { posix, resolve } from 'node:path';
import {
  CLEW_ERROR_CODES,
  ClewError,
  resolveSafeRepoPath,
  type CallSiteRecord,
  type FileTreeNode,
  type GitMetadata,
  type ImportRecord,
  type OutlineNode,
  type ScannedFile,
  type SymbolRecord,
} from '@clew/shared';
import {
  computeContentHash,
  ENGINE_PARSER_VERSION,
  loadRepoCache,
  saveRepoCache,
  type CachedFileEntry,
  type RepoCacheSnapshot,
} from './disk-cache.js';
import { readGitMetadata } from './git-meta.js';
import { runLanes } from './parse-lanes.js';
import { scanRepository, type ScanRepositoryResult } from './scanner.js';

export interface RepositoryIndex {
  repoRoot: string;
  git: GitMetadata;
  tree: FileTreeNode;
  files: ScannedFile[];
  fileHashes: Map<string, string>;
  symbolsById: Map<string, SymbolRecord>;
  symbolsByName: Map<string, SymbolRecord[]>;
  symbolsByFile: Map<string, SymbolRecord[]>;
  importsByFile: Map<string, ImportRecord[]>;
  importedByFile: Map<string, Set<string>>;
  callSitesByFile: Map<string, CallSiteRecord[]>;
  callersByCalleeName: Map<string, CallSiteRecord[]>;
  outlineByFile: Map<string, OutlineNode[]>;
  cacheHit: boolean;
  reusedFiles: number;
  parsedFiles: number;
  durationMs: number;
}

export interface BuildIndexOptions {
  cacheDir?: string;
  signal?: AbortSignal;
  onScanned?: (
    scan: ScanRepositoryResult,
    git: GitMetadata,
    prioritize: (file: string) => void,
  ) => void | Promise<void>;
  onParsed?: (file: string, outline: OutlineNode[]) => void;
  onProgress?: (
    stage: 'scanning' | 'parsing' | 'indexing' | 'saving',
    processed: number,
    total: number,
  ) => void;
}

function resolveImportCandidates(
  fromFile: string,
  specifier: string,
  allFileSet: Set<string>,
  goModulePath: string,
  goFilesByDir: Map<string, string>,
): string | undefined {
  if (!specifier) return undefined;
  const baseDir = posix.dirname(fromFile);
  const cleanSpec = specifier.replace(/\.(js|mjs|cjs|jsx)$/, '');

  const candidates: string[] = [];
  if (specifier.startsWith('.')) {
    const leadingDots = specifier.match(/^\.+/)?.[0].length ?? 0;
    const relativeBase = posix.normalize(
      posix.join(baseDir, '../'.repeat(Math.max(0, leadingDots - 1))),
    );
    const relJoined = posix.normalize(posix.join(relativeBase, cleanSpec.replace(/^\.+/, '')));
    for (const ext of ['.ts', '.tsx', '.js', '.jsx', '.py', '.c', '.h', '.cpp', '.hpp', '']) {
      candidates.push(`${relJoined}${ext}`);
      candidates.push(`${relJoined}/index${ext}`);
      candidates.push(`${relJoined}/__init__${ext}`);
    }
  } else {
    // Python dotted module or C/C++ header relative to repo root / directory
    const slashed = specifier.replaceAll('.', '/');
    candidates.push(
      specifier,
      posix.join(baseDir, specifier),
      `${slashed}.py`,
      `${slashed}/__init__.py`,
      `src/${slashed}.py`,
      `src/${slashed}/__init__.py`,
    );
    if (goModulePath && (specifier === goModulePath || specifier.startsWith(`${goModulePath}/`))) {
      const subpath = specifier.slice(goModulePath.length).replace(/^\//, '');
      const candidate = goFilesByDir.get(subpath);
      if (candidate) return candidate;
    }
  }

  for (const cand of candidates) {
    if (allFileSet.has(cand)) return cand;
  }
  return undefined;
}

/**
 * Build or incrementally update a multi-language repository symbol & dependency index.
 */
export async function buildRepositoryIndex(
  repoRoot: string,
  options: BuildIndexOptions = {},
): Promise<RepositoryIndex> {
  const startedAt = Date.now();
  const canonicalRoot = resolveSafeRepoPath(repoRoot, '.');

  const [git, scan] = await Promise.all([
    readGitMetadata(canonicalRoot, options.signal),
    scanRepository(canonicalRoot, {
      signal: options.signal,
      onProgress: (processed) => options.onProgress?.('scanning', processed, 0),
    }),
  ]);

  const queue = new Map(scan.files.map((f) => [f.path, f]));
  const urgent = new Set<string>();
  const prioritize = (path: string) => {
    if (queue.has(path)) urgent.add(path);
  };
  options.signal?.throwIfAborted();
  await options.onScanned?.(scan, git, prioritize);
  options.signal?.throwIfAborted();
  options.onProgress?.('parsing', 0, scan.files.length);
  const priorCache = options.cacheDir
    ? await loadRepoCache(options.cacheDir, canonicalRoot, git, options.signal)
    : null;

  const fileHashes = new Map<string, string>();
  const nextCacheFiles: Record<string, CachedFileEntry> = Object.create(null);
  const allFileSet = new Set(scan.files.map((f) => f.path));
  const goFilesByDir = new Map<string, string>();
  for (const file of allFileSet) {
    if (!file.endsWith('.go')) continue;
    const dir = posix.dirname(file);
    if (!goFilesByDir.has(dir)) goFilesByDir.set(dir, file);
    if (dir !== '.') {
      const packagePath = dir.startsWith('src/') ? dir.slice(4) : dir;
      if (!goFilesByDir.has(packagePath)) goFilesByDir.set(packagePath, file);
    }
  }
  let goModulePath = '';
  const goMod = await readFile(resolveSafeRepoPath(canonicalRoot, 'go.mod'), 'utf8').catch(
    () => '',
  );
  goModulePath = goMod.match(/^module\s+([^\s]+)/m)?.[1] ?? '';

  let reusedFiles = 0;
  let parsedFiles = 0;
  const total = scan.files.length;

  const sameRevision =
    priorCache?.headSha === git.headSha && priorCache.dirtyFingerprint === git.dirtyFingerprint;
  const iterator = queue.keys();
  let completed = 0;
  await runLanes(total, options.signal, async (parseSourceFile) => {
    while (queue.size) {
      if (options.signal?.aborted) {
        throw new ClewError(CLEW_ERROR_CODES.CANCELLED, 'Indexing cancelled');
      }
      const key = urgent.values().next().value ?? iterator.next().value!;
      urgent.delete(key);
      const file = queue.get(key)!;
      queue.delete(key);
      const cached = priorCache?.files[file.path];

      if (
        sameRevision &&
        cached &&
        cached.sizeBytes === file.sizeBytes &&
        cached.mtimeMs === file.mtimeMs
      ) {
        nextCacheFiles[file.path] = cached;
        fileHashes.set(file.path, cached.contentHash);
        reusedFiles += 1;
      } else {
        const absPath = resolveSafeRepoPath(canonicalRoot, file.path);
        const content = await readFile(absPath, 'utf8');
        const contentHash = computeContentHash(content);

        if (cached && cached.contentHash === contentHash) {
          nextCacheFiles[file.path] = {
            ...cached,
            sizeBytes: file.sizeBytes,
            mtimeMs: file.mtimeMs,
          };
          fileHashes.set(file.path, contentHash);
          reusedFiles += 1;
        } else {
          const artifacts = await parseSourceFile(file.path, content, file.language);
          nextCacheFiles[file.path] = {
            path: file.path,
            sizeBytes: file.sizeBytes,
            mtimeMs: file.mtimeMs,
            contentHash,
            artifacts,
          };
          fileHashes.set(file.path, contentHash);
          parsedFiles += 1;
        }
      }

      options.onParsed?.(file.path, nextCacheFiles[file.path]!.artifacts.outline);
      completed++;
      if (completed % 20 === 0 || completed === total)
        options.onProgress?.('parsing', completed, total);
    }
  });
  options.signal?.throwIfAborted();

  options.onProgress?.('indexing', 0, total);

  const symbolsById = new Map<string, SymbolRecord>();
  const symbolsByName = new Map<string, SymbolRecord[]>();
  const symbolsByFile = new Map<string, SymbolRecord[]>();
  const importsByFile = new Map<string, ImportRecord[]>();
  const importedByFile = new Map<string, Set<string>>();
  const callSitesByFile = new Map<string, CallSiteRecord[]>();
  const callersByCalleeName = new Map<string, CallSiteRecord[]>();
  const outlineByFile = new Map<string, OutlineNode[]>();

  let merged = 0;
  for (const file of scan.files) {
    if (++merged % 256 === 0) {
      await new Promise<void>((resolve) => setImmediate(resolve));
      options.signal?.throwIfAborted();
      options.onProgress?.('indexing', merged, total);
    }
    const entry = nextCacheFiles[file.path];
    if (!entry) continue;
    const { artifacts } = entry;

    symbolsByFile.set(file.path, artifacts.symbols);
    outlineByFile.set(file.path, artifacts.outline);
    callSitesByFile.set(file.path, artifacts.callSites);

    for (const sym of artifacts.symbols) {
      symbolsById.set(sym.id, sym);
      const bucket = symbolsByName.get(sym.name) ?? [];
      bucket.push(sym);
      symbolsByName.set(sym.name, bucket);
    }

    const resolvedImports = artifacts.imports.map((imp) => {
      const resolvedPath = resolveImportCandidates(
        file.path,
        imp.specifier,
        allFileSet,
        goModulePath,
        goFilesByDir,
      );
      if (resolvedPath) {
        const revSet = importedByFile.get(resolvedPath) ?? new Set<string>();
        revSet.add(file.path);
        importedByFile.set(resolvedPath, revSet);
      }
      return resolvedPath ? { ...imp, resolvedPath } : imp;
    });
    importsByFile.set(file.path, resolvedImports);

    for (const call of artifacts.callSites) {
      const list = callersByCalleeName.get(call.calleeName) ?? [];
      list.push(call);
      callersByCalleeName.set(call.calleeName, list);
    }
  }

  options.signal?.throwIfAborted();
  if (
    options.cacheDir &&
    (!sameRevision || parsedFiles || Object.keys(priorCache?.files ?? {}).length !== total)
  ) {
    options.onProgress?.('saving', total, total);
    const snapshot: RepoCacheSnapshot = {
      schemaVersion: 1,
      parserVersion: ENGINE_PARSER_VERSION,
      repoRoot: canonicalRoot,
      headSha: git.headSha,
      dirtyFingerprint: git.dirtyFingerprint,
      updatedAt: new Date().toISOString(),
      files: nextCacheFiles,
    };
    await saveRepoCache(resolve(options.cacheDir), canonicalRoot, git, snapshot, options.signal);
  }

  options.signal?.throwIfAborted();

  return {
    repoRoot: canonicalRoot,
    git,
    tree: scan.tree,
    files: scan.files,
    fileHashes,
    symbolsById,
    symbolsByName,
    symbolsByFile,
    importsByFile,
    importedByFile,
    callSitesByFile,
    callersByCalleeName,
    outlineByFile,
    cacheHit: Boolean(priorCache) && reusedFiles > 0,
    reusedFiles,
    parsedFiles,
    durationMs: Date.now() - startedAt,
  };
}
