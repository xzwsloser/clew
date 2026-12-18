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

import { connections, nextUnread } from '../src/client/study.js';
it('keeps separate evidence lines within one function and follows only declared branches', () => {
  const branch = {
    ...trace,
    logicSteps: [
      {
        ...step,
        locations: [
          { nodeId: 'a', line: 6 },
          { nodeId: 'a', line: 5 },
        ],
      },
      trace.logicSteps[1]!,
      { ...step, uses: [{ provider: 0, reason: 'layout' }] },
    ],
  };
  expect(locations(branch, 0).map((v) => v.line)).toEqual([5, 6]);
  expect(connections(branch, 0)).toEqual([
    { kind: 'output', index: 1, label: 'offset' },
    { kind: 'usedBy', index: 2, label: 'layout' },
  ]);
  expect(nextUnread(['read', 'unread', 'review'], 2)).toBe(1);
  expect(nextUnread(['read', 'read'], 1)).toBeUndefined();
});

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CloseReading } from '../src/client/components/CloseReading.js';
it('shows step progress and safely renders a saved source excerpt with its call site', () => {
  const html = renderToStaticMarkup(
    createElement(CloseReading, {
      trace: {
        ...trace,
        logicSteps: [
          { ...step, sourceLine: '<script>unsafe()</script>' },
          ...trace.logicSteps.slice(1),
        ],
      },
      stale: true,
      t: (k) => k,
      active: 0,
      select: () => {},
      save: () => {},
      open: () => {},
      visit: () => {},
      askLine: () => {},
      checkpoint: { active: 0, marks: ['review', 'read', 'unread'], updatedAt: 0 },
    }),
  );
  expect(html).toContain('ui.study.stale');
  expect(html).toContain('read.py:9');
  expect(html).toContain('ui.study.nextUnread');
  expect(html).toContain('&lt;script&gt;');
  expect(html).not.toContain('<script>');
});

import { studyMatches } from '../src/client/study.js';
it('finds saved steps by source symbol, path or goal and restricts review to marked steps', () => {
  const checkpoint = {
    active: 1,
    marks: ['read', 'review', 'unread'] as ('read' | 'review' | 'unread')[],
    updatedAt: 1,
  };
  const study = { ...trace, goal: 'Accounts' };
  expect(studyMatches(study, checkpoint, ' query.py ', false)).toEqual([1]);
  expect(studyMatches(study, checkpoint, 'ACCOUNTS', true)).toEqual([1]);
  expect(studyMatches(study, undefined, '', true)).toEqual([]);
  expect(studyMatches(study, checkpoint, 'read.py', true)).toEqual([]);
});
