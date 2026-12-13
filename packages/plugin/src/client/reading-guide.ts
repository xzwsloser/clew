import type { FileTreeNode, RepoOverview, TraceEdge, TraceNode } from '@clew/shared/contracts';

export interface ReadingStop {
  kind: 'readme' | 'entry' | 'module' | 'definition' | 'call';
  file: string;
  line: number;
  symbolName?: string;
}

export function repositoryGuide(
  overview: Pick<RepoOverview, 'entryPoints' | 'recommendedPaths'> | null,
  tree: FileTreeNode | null,
) {
  const stops: ReadingStop[] = [];
  const readme = tree?.children?.find(
    (f) => f.kind === 'file' && /^readme(?:\.(?:md|rst|txt|markdown))?$/i.test(f.name),
  );
  if (readme) stops.push({ kind: 'readme', file: readme.path, line: 1 });
  const add = (s: ReadingStop) => {
    if (!stops.some((other) => other.file === s.file) && stops.length < 6) stops.push(s);
  };
  for (const ep of overview?.entryPoints.slice(0, 2) ?? []) add({ ...ep, kind: 'entry' });
  for (const path of overview?.recommendedPaths ?? []) {
    for (const step of path.steps) {
      if (!overview?.entryPoints.some((ep) => ep.file === step.file))
        add({ ...step, kind: 'module' });
    }
  }
  return stops;
}

interface GuideGraph {
  nodes: Pick<TraceNode, 'id' | 'label' | 'file' | 'startLine'>[];
  edges: TraceEdge[];
  pathEdgeIds: string[];
}

// A reading route alternates definitions with real call sites. A sibling
// branch cannot become the next step just because it appeared next in the UI.
export function callGuide(graph: GuideGraph | null) {
  const stops: ReadingStop[] = [];
  if (!graph) return stops;
  const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
  const verified = graph.edges.filter(
    (e) =>
      e.confidence === 'source_verified_call' &&
      e.file &&
      e.line &&
      nodes.has(e.source) &&
      nodes.has(e.target) &&
      e.source !== e.target,
  );
  const preferred = graph.pathEdgeIds
    .map((id) => verified.find((e) => e.id === id))
    .filter((e): e is TraceEdge => !!e);
  const route = preferred.length ? preferred : verified;
  const root =
    preferred[0] ??
    verified.find((e) => !verified.some((other) => other.target === e.source)) ??
    verified[0];
  if (!root) return stops;
  const seen = new Set<string>();
  let id = root.source;
  while (!seen.has(id) && stops.length < 9) {
    const node = nodes.get(id)!;
    seen.add(id);
    stops.push({
      kind: 'definition',
      file: node.file,
      line: node.startLine,
      symbolName: node.label,
    });
    if (stops.length === 9) break;
    const edge = route.find((e) => e.source === id && !seen.has(e.target));
    if (!edge) break;
    id = edge.target;
    stops.push({
      kind: 'call',
      file: edge.file!,
      line: edge.line!,
      symbolName: nodes.get(id)!.label,
    });
  }
  return stops;
}
