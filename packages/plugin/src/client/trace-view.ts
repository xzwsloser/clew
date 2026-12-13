import type { EdgeConfidence, TraceGraph } from '@clew/shared/contracts';

export const NODE_WIDTH = 154;
export const NODE_HEIGHT = 92;
export type GraphMode = 'all' | 'neighbors' | 'path';
export const colors: Record<EdgeConfidence, string> = {
  source_verified_call: 'var(--clew-edge-verified)',
  static_dependency: 'var(--clew-edge-static)',
  inferred_dynamic: 'var(--clew-edge-inferred)',
  dataflow: 'var(--clew-edge-dataflow)',
  unverified: 'var(--clew-edge-unverified)',
};

export function traceView(
  trace: Pick<TraceGraph, 'nodes' | 'edges' | 'pathEdgeIds'> | null,
  mode: GraphMode,
  selected: string | null,
  query: string,
  hidden: Set<EdgeConfidence>,
) {
  if (!trace) return { nodes: [], edges: [] };
  const q = query.trim().toLowerCase();
  const matches = new Set(
    trace.nodes
      .filter(
        (n) => !q || [n.label, n.qualifiedName, n.file].some((v) => v.toLowerCase().includes(q)),
      )
      .map((n) => n.id),
  );
  const path = new Set(trace.pathEdgeIds);
  const inScope = new Set<string>();
  if (mode === 'neighbors' && selected) inScope.add(selected);
  const edges = trace.edges.filter((e) => {
    if (mode === 'path' && !path.has(e.id)) return false;
    if (mode === 'neighbors' && e.source !== selected && e.target !== selected) return false;
    if (hidden.has(e.confidence) || (!matches.has(e.source) && !matches.has(e.target)))
      return false;
    inScope.add(e.source);
    inScope.add(e.target);
    return true;
  });
  return {
    nodes: trace.nodes.filter((n) => inScope.has(n.id) || (mode === 'all' && matches.has(n.id))),
    edges,
  };
}

type Point = { x: number; y: number };
function step(a: Point, b: Point, r: number) {
  const f = Math.min(0.5, r / Math.hypot(b.x - a.x, b.y - a.y));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

// Preserve ELK's routing corridors. A rounded corner never consumes more than
// half a segment, even for short doglegs between adjacent branches.
export function roundedRoute(route: Point[]) {
  const pts = route.filter((p, i) => !i || p.x !== route[i - 1]!.x || p.y !== route[i - 1]!.y);
  if (pts.length < 2) return '';
  let d = 'M' + pts[0]!.x + ' ' + pts[0]!.y;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!,
      a = step(p, pts[i - 1]!, 10),
      b = step(p, pts[i + 1]!, 10);
    d += ' L' + a.x + ' ' + a.y + ' Q' + p.x + ' ' + p.y + ' ' + b.x + ' ' + b.y;
  }
  return d + ' L' + pts.at(-1)!.x + ' ' + pts.at(-1)!.y;
}
