import { describe, expect, it } from 'vitest';
import {
  readTextDelta,
  parseClaims,
  parseAnalysis,
  streamState,
} from '../src/host/services/agent-evidence.js';

describe('agent evidence', () => {
  it('reads structured text and legacy string frames only', () => {
    expect(readTextDelta({ frame: { chunk: { type: 'text-delta', text: 'hello' } } })).toBe(
      'hello',
    );
    expect(readTextDelta({ frame: { chunk: 'hello' } })).toBe('hello');
    expect(readTextDelta({ frame: { chunk: { type: 'reasoning', text: 'hidden' } } })).toBe('');
  });
  it('requires every claim to cite a supplied source line', () => {
    const spans = [{ file: 'main.py', content: '10: return load()' }];
    const claim = { text: 'Calls load', file: 'main.py', line: 10 };
    expect(parseClaims(JSON.stringify([claim]), spans)).toEqual([claim]);
    expect(parseClaims(JSON.stringify([claim, { ...claim, line: 11 }]), spans)).toBeNull();
    expect(parseClaims('plain prose', spans)).toBeNull();
  });
});

it('accepts only connected, supplied call edges and actual lines', () => {
  const claims = [{ text: 'entry', file: 'a', line: 1 }];
  const edges = ['ab', 'bc', 'cd'].map((id) => ({
    id,
    source: id[0]!,
    target: id[1]!,
    confidence: 'source_verified_call' as const,
  }));
  const parse = (path: number[]) =>
    parseAnalysis(JSON.stringify({ claims, path }), [{ file: 'a', content: '1: main()' }], edges);
  expect(parse([0, 1])?.pathEdgeIds).toEqual(['ab', 'bc']);
  expect(parse([0, 2])?.pathEdgeIds).toEqual([]);
  expect(parse([9])).toBeNull();
  expect(parse([1, 0])?.pathEdgeIds).toEqual([]);
});

it('distinguishes failed DSH transports from empty model text', () => {
  expect(
    streamState({
      frame: {
        chunk: { type: 'finish', reason: { kind: 'error', failure: { code: 'TRANSPORT' } } },
      },
    }),
  ).toBe('transport');
  expect(streamState({ frame: { type: 'start' } })).toBe('start');
});

it('keeps grounded claims when the model lists sibling calls as a path', () => {
  const edges = ['ab', 'ac'].map((id) => ({
    id,
    source: 'a',
    target: id[1]!,
    confidence: 'source_verified_call' as const,
  }));
  const claims = [{ text: 'entry', file: 'a', line: 1 }];
  expect(
    parseAnalysis(
      JSON.stringify({ claims, path: [0, 1] }),
      [{ file: 'a', content: '1: entry()' }],
      edges,
    ),
  ).toEqual({ claims, pathEdgeIds: [] });
});

it('binds logic steps to actual symbol excerpts and drops invalid associations', () => {
  const excerpt = { id: 'sym', file: 'a.ts', content: '10: const id = parse(x)\n11: return id' };
  const step = { excerpt: 0, line: 10, title: '解析输入', text: '将参数转换为编号' };
  const claims = [{ file: 'a.ts', line: 10, text: '解析参数' }];
  const data = {
    claims,
    steps: [
      step,
      { ...step, excerpt: 9 },
      { ...step, line: 12 },
      { ...step, excerpt: 1 },
      { ...step, title: 4 },
    ],
  };
  const answer = parseAnalysis(
    JSON.stringify(data),
    [excerpt, { ...excerpt, id: 'selection' }],
    [],
    new Set(['sym']),
  );
  expect(answer?.steps).toEqual([{ nodeId: 'sym', line: 10, title: step.title, text: step.text }]);
  expect(answer?.claims).toEqual(claims);
});

it('preserves independent process branches and drops invalid links without renumbering mistakes', () => {
  const source = [{ id: 'fn', file: 'a', content: '1: load()\n2: check()' }];
  const step = { excerpt: 0, line: 1, title: '读取', text: '读取数据' };
  const raw = {
    intent: 'flow',
    claims: [{ file: 'a', line: 1, text: '读取' }],
    steps: [
      { ...step, after: [1] },
      { ...step, line: 8 },
      { ...step, after: [0, 1, 2] },
      { ...step, after: [0] },
      {
        ...step,
        after: [2, 3, 2],
        locations: [
          { excerpt: 0, line: 2 },
          { excerpt: 1, line: 2 },
        ],
      },
    ],
  };
  const answer = parseAnalysis(JSON.stringify(raw), source, [], new Set(['fn']));
  expect(answer?.intent).toBe('flow');
  expect(answer?.steps?.map((s) => s.after)).toEqual([[], [0], [0], [1, 2]]);
  expect(answer?.steps?.at(-1)?.locations).toEqual([{ nodeId: 'fn', line: 2 }]);
});

it('resolves workflow locations only within supplied symbols and isolates other intents', () => {
  const sources = [
    { id: 'outer', file: 'index.ts', content: '2: read()\n3: finish()' },
    { id: 'inner', file: 'index.ts', content: '2: read()' },
  ];
  const claim = { file: 'index.ts', line: 2, text: 'Load data' };
  const steps = [
    {
      ...claim,
      title: 'Read',
      after: [],
      locations: [{ file: 'index.ts', line: 3 }, { file: 'other.ts', line: 2 }, 'bad'],
    },
    { ...claim, title: 'missing', line: 4 },
  ];
  function parse(intent: string) {
    return parseAnalysis(
      JSON.stringify({ claims: [claim], intent, steps }),
      sources,
      [],
      new Set(['outer', 'inner']),
    );
  }
  expect(parse('flow')?.steps).toEqual([
    {
      nodeId: 'inner',
      line: 2,
      title: 'Read',
      text: claim.text,
      after: [],
      locations: [{ nodeId: 'outer', line: 3 }],
    },
  ]);
  expect(parse('explain')?.steps).toBeUndefined();
  expect(parse('annotate')?.steps).toBeUndefined();
});

it('discards uncited points but retains independently grounded points', () => {
  const source = [{ file: 'a', content: '1: start()' }];
  const valid = { text: 'Start', file: 'a', line: 1 };
  const invalid = { ...valid, line: 10 };
  const parse = (claims: unknown[]) =>
    parseAnalysis(JSON.stringify({ intent: 'flow', claims }), source, []);
  expect(parse([invalid, valid])).toMatchObject({ claims: [valid], partial: true });
  expect(parse([invalid])).toBeNull();
});

it('keeps module and message metadata only for evidence-backed steps', () => {
  const claim = { text: 'Store', file: 'cache.py', line: 2 };
  const step = { ...claim, module: 'Cache', title: 'Write', message: 'token slots', after: [] };
  const result = parseAnalysis(
    JSON.stringify({
      claims: [claim],
      intent: 'flow',
      steps: [step, { ...step, file: '../secret' }, { ...step, after: [0, 1] }],
    }),
    [{ id: 'x', file: 'cache.py', content: '2: write()' }],
    [],
    new Set(['x']),
  );
  expect(result?.steps?.map((s) => [s.module, s.message, s.after])).toEqual([
    ['Cache', 'token slots', []],
    ['Cache', 'token slots', [0]],
  ]);
});

it('remaps handoffs only to retained parents and rejects forward messages', () => {
  const claim = { text: 'Map blocks', file: 'file.py', line: 1 };
  const step = { ...claim, title: 'Map', after: [] };
  const answer = parseAnalysis(
    JSON.stringify({
      claims: [claim],
      intent: 'flow',
      steps: [
        { ...step, line: 78 },
        step,
        {
          ...step,
          after: [0, 1],
          inputs: [
            { from: 0, label: 'lost' },
            { from: 1, label: 'pages' },
            { from: 2, label: 'cycle' },
          ],
        },
      ],
    }),
    [{ id: 'node', file: 'file.py', content: '1: map_pages()' }],
    [],
    new Set(['node']),
  );
  expect(answer?.steps?.at(-1)?.inputs).toEqual([{ from: 0, label: 'pages' }]);
});

it('projects guided claims into stages with one shared source anchor', () => {
  const claim = {
    title: 'Map slots',
    module: 'Table',
    text: 'Select a page',
    watch: 'Inspect the index',
    file: 'page.py',
    line: 2,
    after: [],
  };
  const result = parseAnalysis(
    JSON.stringify({
      intent: 'flow',
      claims: [
        claim,
        { ...claim, line: 5 },
        {
          ...claim,
          line: 3,
          after: [0, 1],
          messages: ['page', 'missing'],
          uses: [0, 1, 2, 9],
          reasons: ['layout', 'lost', 'self', 'invalid'],
        },
      ],
    }),
    [{ id: 'table', file: 'page.py', content: '2: map()\n3: lookup()' }],
    [],
    new Set(['table']),
    true,
  );
  expect(result?.partial).toBe(true);
  expect(result?.steps?.map((s) => s.line)).toEqual([2, 3]);
  expect(result?.steps?.[1]).toMatchObject({
    after: [0],
    text: 'Inspect the index',
    insight: 'Select a page',
    uses: [{ provider: 0, reason: 'layout' }],
    sourceLine: 'lookup()',
    inputs: [{ from: 0, label: 'page' }],
  });
});

it('keeps open questions separate from claims and discards invalid suggestions', () => {
  const parse = (questions: unknown) =>
    parseAnalysis(
      JSON.stringify({ claims: [{ text: 'read', file: 'a', line: 1 }], questions }),
      [{ file: 'a', content: '1: read()' }],
      [],
      new Set(),
      true,
    );
  expect(parse(['Where is this allocated?'])?.questions).toEqual(['Where is this allocated?']);
  expect(parse([123])?.questions).toBeUndefined();
});
