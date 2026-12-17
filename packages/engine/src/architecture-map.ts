import type {
  ArchitectureMap,
  AtlasPage,
  AtlasQuery,
  ImportRecord,
  ScannedFile,
} from '@clew/shared';
import { posix } from 'node:path';
import type { RepositoryIndex } from './symbol-index.js';
import { roleOf } from './atlas/boundaries.js';
import { findClusters } from './atlas/findings.js';

type Module = ArchitectureMap['modules'][number];
type Edge = ArchitectureMap['edges'][number];
type Item = AtlasPage['rows'][number];
type Source = { file: ScannedFile; module: string };
function kind(file: ScannedFile, imp: ImportRecord): NonNullable<Item['kind']> {
  if (imp.typeOnly) return 'type';
  switch (file.language) {
    case 'go':
      return 'package';
    case 'rust':
      return 'use';
    case 'c':
    case 'cpp':
      return 'include';
    default:
      return 'module';
  }
}
function collect(index: RepositoryIndex) {
  const coverage = {
    ...index.scope,
    indexed: index.files.length,
    generated: 0,
    tests: 0,
    text: 0,
    fallback: 0,
    standard: 0,
    external: 0,
    missing: 0,
    unknown: 0,
    excluded: 0,
    measured: 0,
    functions: 0,
  };
  const sources = new Map<string, Source>();
  const owners = new Map<string, string | null>();
  for (const file of index.files) {
    const role = roleOf(file.path);
    if (role !== 'source') {
      coverage[role]++;
      continue;
    }
    if (file.language === 'text') {
      coverage.text++;
      continue;
    }
    const fact = index.facts.get(file.path)!;
    if (!fact.parsed) coverage.fallback++;
    sources.set(file.path, { file, module: fact.group });
    if (file.language === 'go') {
      const dir = posix.dirname(file.path);
      owners.set(dir, owners.has(dir) && owners.get(dir) !== fact.group ? null : fact.group);
    }
  }
  function targetOf(imp: ImportRecord) {
    return imp.packageDir !== undefined
      ? owners.get(imp.packageDir)
      : imp.resolvedPath
        ? sources.get(imp.resolvedPath)?.module
        : undefined;
  }
  return { sources, coverage, targetOf };
}
function* imports(index: RepositoryIndex, scope: ReturnType<typeof collect>, source: Source) {
  for (const imp of index.importsByFile.get(source.file.path) ?? []) {
    const target = scope.targetOf(imp);
    const resolution = target
      ? 'local'
      : target === null
        ? 'unknown'
        : imp.resolution === 'local'
          ? 'excluded'
          : (imp.resolution ?? 'unknown');
    yield {
      imp,
      target,
      resolution,
      kind: kind(source.file, imp),
      path: imp.packageDir !== undefined ? imp.packageDir + '/' : imp.resolvedPath,
    } as const;
  }
}
export function buildArchitectureMap(repoId: string, index: RepositoryIndex): ArchitectureMap {
  const scope = collect(index);
  const { coverage, sources } = scope;
  const groups = new Map<string, Module>(),
    links = new Map<string, Edge>();
  let resolvedImports = 0,
    unresolvedImports = 0;
  for (const source of sources.values()) {
    const { file, module: id } = source;
    const m: Module = groups.get(id) ?? {
      id,
      label: id,
      fileCount: 0,
      symbolCount: 0,
      files: [],
      languages: [],
      lines: 0,
      fanIn: 0,
      fanOut: 0,
    };
    m.fileCount++;
    if (m.files.length < 5) m.files.push(file.path);
    if (!m.languages.includes(file.language)) m.languages.push(file.language);
    m.lines += index.facts.get(file.path)!.lines;
    for (const s of index.symbolsByFile.get(file.path) ?? []) {
      m.symbolCount++;
      if (s.kind === 'function' || s.kind === 'method') coverage.functions++;
      if (s.complexity) {
        coverage.measured++;
        if (!m.peak || s.complexity > m.peak.complexity)
          m.peak = {
            file: file.path,
            line: s.startLine,
            name: s.qualifiedName,
            complexity: s.complexity,
          };
      }
    }
    groups.set(id, m);
    for (const { imp, target, resolution, kind, path } of imports(index, scope, source)) {
      if (resolution !== 'local') {
        coverage[resolution]++;
        unresolvedImports++;
        continue;
      }
      resolvedImports++;
      if (!target || id === target) continue;
      const key = JSON.stringify([id, target]);
      const edge: Edge = links.get(key) ?? {
        id: key,
        source: id,
        target,
        weight: 0,
        kinds: [],
        languages: [],
        evidence: [],
      };
      edge.weight++;
      if (!edge.kinds.includes(kind)) edge.kinds.push(kind);
      if (!edge.languages.includes(file.language)) edge.languages.push(file.language);
      if (edge.evidence.length < 5)
        edge.evidence.push({ file: file.path, line: imp.line, targetFile: path! });
      links.set(key, edge);
    }
  }
  const edges = [...links.values()].sort((a, b) => b.weight - a.weight || a.id.localeCompare(b.id));
  for (const e of edges) {
    groups.get(e.source)!.fanOut++;
    groups.get(e.target)!.fanIn++;
  }
  const modules = [...groups.values()].sort(
    (a, b) => b.fileCount - a.fileCount || a.id.localeCompare(b.id),
  );
  return {
    repoId,
    coverage,
    analyzedFiles: sources.size,
    resolvedImports,
    unresolvedImports,
    modules,
    edges,
    findings: findClusters(modules, edges),
  };
}

// Detail pages use the same scope and resolution as the overview, with no evidence sampling.
export function inspectAtlas(
  index: RepositoryIndex,
  map: ArchitectureMap,
  q: AtlasQuery,
): AtlasPage {
  const scope = collect(index);
  const search = q.search?.trim().toLowerCase() ?? '';
  const edge = q.edge ? map.edges.find((e) => e.id === q.edge) : undefined;
  const rows: Item[] = [];
  let total = 0;
  function add(row: Item) {
    if (total++ >= q.offset && rows.length < 30) rows.push(row);
  }
  if (q.edge && !edge) return { rows, total };
  // Keep exact identifiers ahead of substring and path matches across page boundaries.
  // Only retain page-sized rows, even when a search matches the entire repository.
  const searchSymbols = q.mode === 'files' && !!search;
  const exact = (s: { name: string; qualifiedName: string }) =>
    s.name.toLowerCase() === search || s.qualifiedName.toLowerCase() === search;
  const matchesScope = ({ file, module }: Source) =>
    (!q.module || module === q.module) &&
    (!edge || module === edge.source) &&
    (!q.language || q.language === file.language);
  if (searchSymbols) {
    for (const source of scope.sources.values()) {
      if (!matchesScope(source)) continue;
      const { file, module } = source;
      for (const s of index.symbolsByFile.get(file.path) ?? []) {
        if (exact(s))
          add({
            module,
            file: file.path,
            line: s.startLine,
            label: s.qualifiedName,
            complexity: s.complexity,
          });
      }
    }
  }
  for (const source of scope.sources.values()) {
    const { file, module } = source;
    if (!matchesScope(source)) continue;
    const match = file.path.toLowerCase().includes(search);
    if (q.mode === 'files') {
      const syms = index.symbolsByFile.get(file.path) ?? [];
      if (match) add({ module, file: file.path, line: 1, label: file.path });
      else
        for (const s of syms)
          if (!exact(s) && s.qualifiedName.toLowerCase().includes(search))
            add({
              module,
              file: file.path,
              line: s.startLine,
              label: s.qualifiedName,
              complexity: s.complexity,
            });
    } else
      for (const { imp, target, kind, resolution, path } of imports(index, scope, source)) {
        if (
          (edge && edge.target !== target) ||
          (q.kind && q.kind !== kind) ||
          (q.resolution && q.resolution !== resolution)
        )
          continue;
        if (!match && !imp.specifier.toLowerCase().includes(search)) continue;
        add({
          module,
          file: file.path,
          label: imp.specifier,
          line: imp.line,
          kind,
          resolution,
          target: path,
        });
      }
  }
  return { rows, total };
}
