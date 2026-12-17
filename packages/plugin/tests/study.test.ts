import { it, expect } from 'vitest';
import { type TraceGraph, TraceNodeSchema } from '@clew/shared/contracts';
import {
  architecture,
  neighborhood,
  calls,
  interactions,
  locations,
  span,
} from '../src/client/study.js';
const a = TraceNodeSchema.parse({
  id: 'a',
  label: 'read',
  qualifiedName: 'read',
  file: 'read.py',
  language: 'python',
  kind: 'function',
  startLine: 3,
  endLine: 12,
  role: 'entry',
  moduleGroup: 'reader',
  verified: true,
});
const b = { ...a, id: 'b', label: 'query', file: 'query.py' };
const step = { nodeId: 'a', line: 5, title: 'Read', text: 'Read addresses', module: 'Reader' };
const edge = { id: 'ab', source: 'a', target: 'b', file: a.file, line: 9 };
const trace = {
  nodes: [a, b],
  logicSteps: [
    step,
    { ...step, nodeId: 'b', module: 'Store', message: 'offset', after: [0] },
    { ...step, after: [] },
  ],
  edges: [
    { ...edge, confidence: 'inferred_dynamic' },
    { ...edge, confidence: 'unverified' },
    { ...edge, line: 15, confidence: 'source_verified_call' },
  ],
} as TraceGraph;
it('does not manufacture interactions between independent branches', () => {
  expect(interactions(trace)).toEqual({
    lanes: ['Reader', 'Store'],
    events: [{ source: 0, target: 1, from: 0, to: 1, label: 'offset' }],
  });
});
it('separates definition spans and call sites, rejecting unverified or out-of-range links', () => {
  expect(span(a)).toBe('L3–12');
  expect(calls(trace).map((r) => [r.line, r.edge.confidence])).toEqual([[9, 'inferred_dynamic']]);
  expect(locations(trace, 0)).toEqual([{ node: a, line: 5 }]);
  expect(locations({ ...trace, logicSteps: [{ ...step, line: 13 }] }, 0)).toEqual([]);
});

it('labels joins individually and focuses on neighboring calls', () => {
  const merged = { ...step, after: [0, 1], inputs: [{ from: 1, label: 'physical offset' }] };
  expect(
    interactions({ ...trace, logicSteps: [step, { ...step, module: 'Store' }, merged] }).events.map(
      (e) => e.label,
    ),
  ).toEqual(['Read', 'physical offset']);
  const [first] = calls(trace);
  const middle = { ...first!, src: b, dst: { ...a, id: 'c' } };
  const unrelated = { ...middle, src: { ...b, id: 'd' }, dst: { ...a, id: 'e' } };
  expect(neighborhood([first!, middle, unrelated], 1)).toEqual([first, middle]);
  expect(neighborhood([], 0)).toEqual([]);
});
it('folds repeated responsibilities, retaining transfers without introducing self edges', () => {
  const graph = architecture({
    ...trace,
    logicSteps: [
      ...trace.logicSteps,
      { ...step, after: [0, 1], inputs: [{ from: 1, label: 'slot' }] },
    ],
  });
  expect(graph.groups.map((g) => g.indices)).toEqual([[0, 2, 3], [1]]);
  expect(graph.links.map((l) => [l.from, l.to, l.label])).toEqual([
    [0, 1, 'offset'],
    [1, 0, 'slot'],
  ]);
});

it('keeps structural dependencies separate from handoffs and runtime order', () => {
  const graph = architecture({
    ...trace,
    logicSteps: [
      { ...step, uses: [{ provider: 1, reason: 'lookup layout' }] },
      { ...step, module: 'Table' },
    ],
  });
  expect(graph.links).toMatchObject([{ from: 1, to: 0, label: 'lookup layout', structural: true }]);
});
