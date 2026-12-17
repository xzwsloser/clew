import type { ArchitectureMap } from '@clew/shared';
import type { RepositoryIndex } from './symbol-index.js';

function groupOf(file: string): string {
  const parts = file.split('/');
  if (parts.length < 2) return '(root)';
  // Preserve one package below conventional source roots such as src/ and lib/.
  const count = ['src', 'lib'].includes(parts[0]!) && parts.length > 2 ? 3 : 2;
  return parts.slice(0, Math.min(count, parts.length - 1)).join('/');
}

/** Deterministic module dependency map. Edges mean resolved static imports only. */
export function buildArchitectureMap(repoId: string, index: RepositoryIndex): ArchitectureMap {
  const moduleFiles = new Map<string, string[]>();
  const fileModule = new Map<string, string>();
  for (const file of index.files) {
    const group = groupOf(file.path);
    fileModule.set(file.path, group);
    const files = moduleFiles.get(group) ?? [];
    files.push(file.path);
    moduleFiles.set(group, files);
  }
  const edgeMap = new Map<
    string,
    {
      source: string;
      target: string;
      count: number;
      evidence: ArchitectureMap['edges'][number]['evidence'];
    }
  >();
  let resolvedImports = 0;
  let unresolvedImports = 0;
  for (const [file, imports] of index.importsByFile) {
    for (const item of imports) {
      if (!item.resolvedPath) {
        unresolvedImports++;
        continue;
      }
      resolvedImports++;
      const source = fileModule.get(file);
      const target = fileModule.get(item.resolvedPath);
      if (!source || !target || source === target) continue;
      const id = `${source}\0${target}`;
      const edge = edgeMap.get(id) ?? { source, target, count: 0, evidence: [] };
      edge.count++;
      if (edge.evidence.length < 5)
        edge.evidence.push({ file, line: item.line, targetFile: item.resolvedPath });
      edgeMap.set(id, edge);
    }
  }
  const modules = Array.from(moduleFiles, ([id, files]) => ({
    id,
    label: id,
    fileCount: files.length,
    symbolCount: files.reduce((sum, file) => sum + (index.symbolsByFile.get(file)?.length ?? 0), 0),
    files: files.slice(0, 30),
  })).sort((a, b) => b.fileCount - a.fileCount || a.id.localeCompare(b.id));
  const edges = Array.from(edgeMap, ([id, edge]) => ({
    id,
    source: edge.source,
    target: edge.target,
    weight: edge.count,
    evidence: edge.evidence,
  })).sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));
  return {
    repoId,
    analyzedFiles: index.files.length,
    resolvedImports,
    unresolvedImports,
    modules,
    edges,
  };
}
