import { expect, it } from 'vitest';
import { roundedRoute, traceView } from '../src/client/trace-view.js';
import type { TraceNode, TraceEdge } from '@clew/shared/contracts';

const nodes = ['start', 'read', 'write', 'decode'].map((id): TraceNode => ({
  id,
  label: id,
  qualifiedName: id,
  file: id + '.ts',
  startLine: 1,
  endLine: 2,
  language: 'typescript',
  kind: 'function',
  role: 'entry',
  moduleGroup: 'app',
  verified: true,
}));
const edges: TraceEdge[] = [
  { id: 'a', source: 'start', target: 'read', confidence: 'source_verified_call' },
  { id: 'b', source: 'start', target: 'write', confidence: 'inferred_dynamic' },
  { id: 'c', source: 'read', target: 'decode', confidence: 'source_verified_call' },
];
const graph = { nodes, edges, pathEdgeIds: ['a', 'c'] };
it('keeps sibling calls out of the ordered path', () => {
  const view = traceView(graph, 'path', null, '', new Set());
  expect(view.nodes.map((n) => n.id)).toEqual(['start', 'read', 'decode']);
  expect(view.edges.map((e) => e.id)).toEqual(['a', 'c']);
});
it('focuses on both callers and callees and respects confidence filters', () => {
  expect(traceView(graph, 'neighbors', 'read', '', new Set()).edges).toEqual([edges[0], edges[2]]);
  expect(traceView(graph, 'neighbors', 'start', '', new Set(['inferred_dynamic'])).nodes).toEqual(
    nodes.slice(0, 2),
  );
});
it('retains direct context for a file search without unrelated nodes', () => {
  expect(traceView(graph, 'all', null, 'DECODE.ts', new Set()).nodes).toEqual([nodes[1], nodes[3]]);
  expect(traceView(graph, 'all', null, 'missing', new Set()).nodes).toHaveLength(0);
});
it('rounds short bends without moving endpoints or overshooting', () => {
  expect(
    roundedRoute([
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 6, y: 0 },
      { x: 6, y: 8 },
    ]),
  ).toEqual('M0 0 L3 0 Q6 0 6 4 L6 8');
});
