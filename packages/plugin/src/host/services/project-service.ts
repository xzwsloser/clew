import { transfer } from './git-transfer.js';
import { createHash, randomUUID } from 'node:crypto';
import { stat } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

import {
  CLEW_ERROR_CODES,
  resolveSafeRepoPath,
  toRepoRelativePath,
  ClewError,
  type DefinitionResult,
  type FileTreeNode,
  type FuzzyItem,
  type LineCommitInfo,
  type OutlineNode,
  type ReferenceHit,
  type RepoOverview,
  type ArchitectureMap,
  type RepoRecord,
  type SearchHit,
  type SymbolPeekResult,
} from '@clew/shared';
import {
  scanRepository,
  buildRepoOverview,
  buildArchitectureMap,
  buildRepositoryIndex,
  clearCacheDirectory,
  findReferences,
  fuzzySearchFilesAndSymbols,
  globalTextSearch,
  goToDefinition,
  measureCacheDirectory,
  peekSymbolPreview,
  readFileSpan,
  readLineGitContext,
  type FileSpanResult,
  type RepositoryIndex,
} from '@clew/engine';
import type { DshKvTable } from '../../types/dsh.js';
import type { JobQueueService } from './job-queue.js';

type ImportRequest = { sourceType: 'local' | 'git'; location: string; name?: string };
type Readable = Pick<RepositoryIndex, 'repoRoot' | 'files' | 'outlineByFile'>;
type Preview = Readable & { prioritize: (path: string) => void };

export class ProjectService {
  private readonly builds = new Map<string, Promise<RepositoryIndex>>();
  private readonly previews = new Map<string, Preview>();
  private readonly indices = new Map<string, RepositoryIndex>();
  private readonly trees = new Map<string, FileTreeNode>();
  private readonly overviews = new Map<string, RepoOverview>();

  constructor(
    private readonly repoTable: DshKvTable<RepoRecord>,
    private readonly cacheDir: string,
    private readonly cloneRoot: string,
    private readonly jobs: JobQueueService,
  ) {}

  listRepos(): RepoRecord[] {
    return Array.from(this.repoTable.entries()).map(([, rec]) => rec);
  }

  getRepo(repoId: string): RepoRecord {
    const rec = this.repoTable.get(repoId);
    if (!rec) {
      throw new ClewError(CLEW_ERROR_CODES.NOT_FOUND, `Repository ${repoId} not found`);
    }
    return rec;
  }

  startImport(input: ImportRequest) {
    const id = randomUUID();
    const task = this.importAndIndex(input, id);
    void task.catch(() => {
      /* JobQueue records failures for jobs/get */
    });
    return this.jobs.getJob(id)!;
  }

  importAndIndex(input: ImportRequest, id: string = randomUUID()) {
    const location = input.location.trim();
    const sourceUrl = input.sourceType === 'git' ? location : undefined;
    if (
      !location ||
      (sourceUrl &&
        (!/^(https:\/\/|git@|ssh:\/\/)/.test(location) ||
          /[\r\n\0]/.test(location) ||
          /^https:\/\/[^/]*@/.test(location)))
    ) {
      throw new ClewError(
        CLEW_ERROR_CODES.INVALID_INPUT,
        'Use a Git URL without embedded credentials or a local directory.',
      );
    }
    const slug = createHash('sha256').update(location).digest('hex').slice(0, 12);
    const rootPath = sourceUrl
      ? join(this.cloneRoot, (basename(location).replace(/\.git$/, '') || 'repo') + '-' + slug)
      : resolve(location);
    const repoId = createHash('sha256').update(rootPath).digest('hex').slice(0, 16);
    const name = input.name?.trim() || basename(sourceUrl ?? rootPath).replace(/\.git$/, '');
    if (this.builds.has(repoId)) throw new ClewError(CLEW_ERROR_CODES.INVALID_INPUT, 'IMPORT_BUSY');
    const task = this.jobs.runJob(
      repoId,
      'index',
      async ({ signal, update }) => {
        const started = Date.now();
        if (sourceUrl) await transfer(sourceUrl, rootPath, signal, update);
        else if (!(await stat(rootPath).catch(() => null))?.isDirectory())
          throw new ClewError(CLEW_ERROR_CODES.NOT_FOUND, 'Local directory does not exist');
        signal.throwIfAborted();
        const downloaded = Date.now();
        let scanned = downloaded,
          parsed = downloaded;
        let record: RepoRecord | undefined;
        const outlineByFile: RepositoryIndex['outlineByFile'] = new Map();
        update('scanning', 0, 0);
        try {
          const index = await buildRepositoryIndex(rootPath, {
            cacheDir: this.cacheDir,
            signal,
            onScanned: async (scan, git, prioritize) => {
              record = {
                id: repoId,
                name,
                rootPath,
                sourceType: input.sourceType,
                sourceUrl,
                git,
                status: 'indexing',
                totalFiles: scan.files.length,
                totalSymbols: 0,
                indexedFiles: 0,
                cacheHit: false,
                lastIndexedAt: null,
              };
              await this.repoTable.put(repoId, record);
              this.indices.delete(repoId);
              this.overviews.delete(repoId);
              this.trees.set(repoId, scan.tree);
              this.previews.set(repoId, {
                repoRoot: scan.repoRoot,
                files: scan.files,
                prioritize,
                outlineByFile,
              });
              scanned = Date.now();
              update('parsing', 0, scan.files.length, { readable: true });
            },
            onParsed: (file, outline) => outlineByFile.set(file, outline),
            onProgress: (stage, n, total) => {
              if (stage === 'indexing' && n === 0) parsed = Date.now();
              update(stage, n, total);
            },
          });
          signal.throwIfAborted();
          const overview = buildRepoOverview(repoId, name, index);
          const repo: RepoRecord = {
            ...record!,
            status: 'ready',
            totalSymbols: index.symbolsById.size,
            indexedFiles: index.files.length,
            cacheHit: index.cacheHit,
            lastIndexedAt: new Date().toISOString(),
          };
          await this.repoTable.put(repoId, repo);
          signal.throwIfAborted();
          this.indices.set(repoId, index);
          this.overviews.set(repoId, overview);
          this.previews.delete(repoId);
          const now = Date.now();
          this.jobs.log(
            'info',
            `Indexed ${name} · Git ${downloaded - started}ms · scan ${scanned - downloaded}ms · parse/cache ${parsed - scanned}ms · finalize ${now - parsed}ms · ${index.files.length} files · ${index.parsedFiles} parsed · ${index.reusedFiles} reused · ${Math.round((index.files.length * 1000) / Math.max(1, parsed - scanned))} files/s`,
          );
          return { index, repo, overview, tree: index.tree };
        } catch (err) {
          if (record) {
            const preview = this.previews.get(repoId);
            if (preview) preview.prioritize = () => {};
            await this.repoTable.put(repoId, {
              ...record,
              status: signal.aborted ? 'cancelled' : 'failed',
            });
          }
          throw err;
        }
      },
      id,
    );
    this.track(
      repoId,
      task.then((r) => r.result.index),
    );
    return task.then(({ jobId, result }) => ({
      jobId,
      repo: result.repo,
      overview: result.overview,
      tree: result.tree,
    }));
  }

  private track(repoId: string, build: Promise<RepositoryIndex>) {
    this.builds.set(repoId, build);
    const done = () => this.builds.delete(repoId);
    void build.then(done, done);
    return build;
  }

  async ensureIndex(repoId: string, focus?: string): Promise<RepositoryIndex> {
    if (focus) this.previews.get(repoId)?.prioritize(focus);
    const pending = this.builds.get(repoId);
    if (pending) return pending;
    const existing = this.indices.get(repoId);
    if (existing) return existing;
    const rec = this.getRepo(repoId);
    if (rec.status === 'failed' || rec.status === 'cancelled')
      throw new ClewError(CLEW_ERROR_CODES.INVALID_INPUT, 'Reimport to finish indexing');
    return this.track(
      repoId,
      buildRepositoryIndex(rec.rootPath, { cacheDir: this.cacheDir }).then(async (index) => {
        this.indices.set(repoId, index);
        this.trees.set(repoId, index.tree);
        this.overviews.set(repoId, buildRepoOverview(repoId, rec.name, index));
        if (rec.status !== 'ready')
          await this.repoTable.put(repoId, {
            ...rec,
            status: 'ready',
            indexedFiles: index.files.length,
            totalFiles: index.files.length,
            totalSymbols: index.symbolsById.size,
            lastIndexedAt: new Date().toISOString(),
          });
        return index;
      }),
    );
  }

  async getOverview(repoId: string): Promise<RepoOverview> {
    const cached = this.overviews.get(repoId);
    if (cached) return cached;
    const index = await this.ensureIndex(repoId);
    const rec = this.getRepo(repoId);
    const overview = buildRepoOverview(repoId, rec.name, index);
    this.overviews.set(repoId, overview);
    return overview;
  }

  async getArchitectureMap(repoId: string): Promise<ArchitectureMap> {
    return buildArchitectureMap(repoId, await this.ensureIndex(repoId));
  }

  async getTree(repoId: string): Promise<FileTreeNode> {
    const cached = this.trees.get(repoId);
    if (cached) return cached;
    const rec = this.getRepo(repoId);
    if (!this.builds.has(repoId) && (rec.status === 'cancelled' || rec.status === 'failed')) {
      const scan = await scanRepository(rec.rootPath);
      if (!this.builds.has(repoId) && !this.trees.has(repoId)) {
        this.trees.set(repoId, scan.tree);
        this.previews.set(repoId, {
          repoRoot: scan.repoRoot,
          files: scan.files,
          outlineByFile: new Map(),
          prioritize: () => {},
        });
      }
      return this.trees.get(repoId) ?? scan.tree;
    }
    const index = await this.ensureIndex(repoId);
    return index.tree;
  }

  async assertIndexed(index: Readable, file: string) {
    const path = resolveSafeRepoPath(index.repoRoot, file);
    const relative = toRepoRelativePath(index.repoRoot, path);
    const indexed = index.files.find((entry) => entry.path === relative);
    const current = await stat(path);
    if (!indexed || indexed.sizeBytes !== current.size || indexed.mtimeMs !== current.mtimeMs) {
      throw new ClewError(
        CLEW_ERROR_CODES.INVALID_INPUT,
        'File differs from index. Reimport the repository.',
      );
    }
  }

  private readonly lineCounts = new WeakMap<Readable, Map<string, number>>();
  async checkReadingPosition(repoId: string, file: string, line: number) {
    const preview = this.previews.get(repoId);
    preview?.prioritize(file);
    const index = preview ?? (await this.ensureIndex(repoId));
    await this.assertIndexed(index, file);
    const total =
      this.lineCounts.get(index)?.get(file) ?? (await this.readFile(repoId, file, 1, 1)).totalLines;
    if (line > total) throw new ClewError(CLEW_ERROR_CODES.INVALID_INPUT, 'Position outside file');
  }

  async readFile(
    repoId: string,
    file: string,
    startLine = 1,
    endLine = 400,
  ): Promise<FileSpanResult & { outline: OutlineNode[] }> {
    const preview = this.previews.get(repoId);
    preview?.prioritize(file);
    const index = preview ?? (await this.ensureIndex(repoId));
    await this.assertIndexed(index, file);
    const span = await readFileSpan(index.repoRoot, file, startLine, endLine);
    const counts = this.lineCounts.get(index) ?? new Map<string, number>();
    counts.set(span.path, span.totalLines);
    this.lineCounts.set(index, counts);
    const outline = index.outlineByFile.get(span.path) ?? [];
    return { ...span, outline };
  }

  async gotoDefinition(
    repoId: string,
    file: string,
    line: number,
    symbolName: string,
    column?: number,
  ): Promise<DefinitionResult> {
    const index = await this.ensureIndex(repoId);
    return goToDefinition(index, { file, line, column, symbolName });
  }

  async peekSymbol(
    repoId: string,
    symbolName: string,
    fromFile?: string,
    fromLine = 1,
  ): Promise<SymbolPeekResult> {
    const index = await this.ensureIndex(repoId);
    return peekSymbolPreview(index, symbolName, fromFile, fromLine);
  }

  async getLineGitContext(
    repoId: string,
    file: string,
    startLine: number,
    endLine: number,
  ): Promise<LineCommitInfo[]> {
    const rec = this.getRepo(repoId);
    return readLineGitContext(rec.rootPath, file, startLine, endLine);
  }

  async findRefs(repoId: string, symbolName: string, maxResults = 150): Promise<ReferenceHit[]> {
    const index = await this.ensureIndex(repoId);
    return findReferences(index, { symbolName, maxResults });
  }

  async fuzzySearch(repoId: string, query: string, limit = 40): Promise<FuzzyItem[]> {
    const index = await this.ensureIndex(repoId);
    return fuzzySearchFilesAndSymbols(index, query, limit);
  }

  async textSearch(
    repoId: string,
    input: {
      query: string;
      caseSensitive?: boolean;
      regex?: boolean;
      subpath?: string;
      maxResults?: number;
    },
  ): Promise<SearchHit[]> {
    const rec = this.getRepo(repoId);
    return globalTextSearch({
      repoRoot: rec.rootPath,
      query: input.query,
      caseSensitive: input.caseSensitive,
      regex: input.regex,
      subpath: input.subpath,
      maxResults: input.maxResults ?? 120,
    });
  }

  async clearCache(): Promise<void> {
    if (this.builds.size) throw new ClewError(CLEW_ERROR_CODES.INVALID_INPUT, 'IMPORT_BUSY');
    await clearCacheDirectory(this.cacheDir);
    this.indices.clear();
    this.trees.clear();
    this.overviews.clear();
    this.jobs.log('info', 'Cleared local symbol & AST disk cache');
  }

  async getCacheStats(): Promise<{ cacheBytes: number; cachedRepos: number }> {
    const stats = await measureCacheDirectory(this.cacheDir);
    return { cacheBytes: stats.totalBytes, cachedRepos: stats.fileCount };
  }
}
