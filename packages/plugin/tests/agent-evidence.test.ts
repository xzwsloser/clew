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
