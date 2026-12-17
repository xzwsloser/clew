import { z } from 'zod';
import { Artifacts } from './artifact-schema.js';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readdir, open, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { GitMetadata } from '@clew/shared';

export const ENGINE_PARSER_VERSION = 3;

const CacheEntry = z.object({
  path: z.string(),
  sizeBytes: z.number().nonnegative(),
  mtimeMs: z.number(),
  contentHash: z.string().length(64),
  artifacts: Artifacts,
});
export type CachedFileEntry = z.infer<typeof CacheEntry>;
const Header = z.object({
  schemaVersion: z.literal(1),
  parserVersion: z.literal(ENGINE_PARSER_VERSION),
  repoRoot: z.string(),
  headSha: z.string().nullable(),
  dirtyFingerprint: z.string().nullable(),
  updatedAt: z.string(),
  count: z.number().int().nonnegative(),
});

export interface RepoCacheSnapshot {
  schemaVersion: number;
  parserVersion: number;
  repoRoot: string;
  headSha: string | null;
  dirtyFingerprint: string | null;
  updatedAt: string;
  files: Record<string, CachedFileEntry>;
}

export function buildCacheKey(repoRoot: string, _git: GitMetadata): string {
  return createHash('sha256')
    .update(`${repoRoot}|v${ENGINE_PARSER_VERSION}`)
    .digest('hex')
    .slice(0, 24);
}

export function computeContentHash(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

export async function loadRepoCache(
  cacheDir: string,
  repoRoot: string,
  git: GitMetadata,
  signal?: AbortSignal,
): Promise<RepoCacheSnapshot | null> {
  const key = buildCacheKey(repoRoot, git);
  const filePath = join(cacheDir, `${key}.jsonl`);
  try {
    const handle = await open(filePath, 'r');
    try {
      let snapshot: RepoCacheSnapshot | undefined;
      let expected = 0;
      for await (const line of handle.readLines()) {
        signal?.throwIfAborted();
        if (!snapshot) {
          const { count, ...header } = Header.parse(JSON.parse(line));
          if (header.repoRoot !== repoRoot) return null;
          expected = count;
          snapshot = { ...header, files: Object.create(null) };
        } else {
          const item = CacheEntry.parse(JSON.parse(line));
          if (item.path !== item.artifacts.file) return null;
          snapshot.files[item.path] = item;
        }
      }
      return snapshot && Object.keys(snapshot.files).length === expected ? snapshot : null;
    } finally {
      await handle.close();
    }
  } catch {
    signal?.throwIfAborted();
    return null;
  }
}

export async function saveRepoCache(
  cacheDir: string,
  repoRoot: string,
  git: GitMetadata,
  snapshot: RepoCacheSnapshot,
  signal?: AbortSignal,
): Promise<void> {
  await mkdir(cacheDir, { recursive: true });
  const target = join(cacheDir, buildCacheKey(repoRoot, git) + '.jsonl');
  const tmp = target + '.' + randomUUID() + '.tmp';
  const { files, ...header } = snapshot;
  try {
    const handle = await open(tmp, 'wx', 0o600);
    try {
      let chunk = JSON.stringify({ ...header, count: Object.keys(files).length }) + '\n';
      for (const entry of Object.values(files)) {
        signal?.throwIfAborted();
        chunk += JSON.stringify(entry) + '\n';
        if (chunk.length >= 512 * 1024) {
          await handle.writeFile(chunk);
          chunk = '';
        }
      }
      if (chunk) await handle.writeFile(chunk);
    } finally {
      await handle.close();
    }
    signal?.throwIfAborted();
    await rename(tmp, target);
  } finally {
    await rm(tmp, { force: true });
  }
}

export async function measureCacheDirectory(
  cacheDir: string,
): Promise<{ totalBytes: number; fileCount: number }> {
  try {
    const entries = await readdir(cacheDir, { withFileTypes: true });
    let totalBytes = 0;
    let fileCount = 0;
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.match(/\.jsonl?$/)) continue;
      const st = await stat(join(cacheDir, entry.name));
      totalBytes += st.size;
      fileCount += 1;
    }
    return { totalBytes, fileCount };
  } catch {
    return { totalBytes: 0, fileCount: 0 };
  }
}

export async function clearCacheDirectory(cacheDir: string): Promise<void> {
  await rm(cacheDir, { recursive: true, force: true });
}
