import { it, expect } from 'vitest';
import { repositoryGuide, callGuide } from '../src/client/reading-guide.js';

it('starts with the root readme and keeps a single stop per suggested file', () => {
  const entry = { file: 'src/main.ts', line: 8, symbolName: 'main', reason: 'candidate' };
  const overview = {
    entryPoints: [entry],
    recommendedPaths: [{ title: 'x', description: '', steps: [entry, { file: 'db.ts', line: 2 }] }],
  };
  expect(
    repositoryGuide(overview, {
      name: 'app',
      kind: 'directory',
      path: '',
      children: [{ name: 'README.md', path: 'README.md', kind: 'file' }],
    }).map((s) => [s.kind, s.file, s.line]),
  ).toEqual([
    ['readme', 'README.md', 1],
    ['entry', 'src/main.ts', 8],
    ['module', 'db.ts', 2],
  ]);
  expect(repositoryGuide(null, null)).toEqual([]);
});
it('walks verified calls without chaining siblings or looping back to an earlier definition', () => {
  const nodes = ['a', 'b', 'c', 'd'].map((id, i) => ({
    id,
    label: id,
    file: id + '.ts',
    startLine: i + 1,
  }));
  const edges = [
    ['a', 'b'],
    ['a', 'c'],
    ['b', 'd'],
    ['d', 'a'],
  ].map(([source, target], i) => ({
    id: String(i),
    source: source!,
    target: target!,
    file: source + '.ts',
    line: i + 9,
    confidence: 'source_verified_call' as const,
  }));
  const trace = { nodes, edges, pathEdgeIds: ['0', '2'] };
  expect(callGuide(trace).map((s) => [s.kind, s.file, s.line])).toEqual([
    ['definition', 'a.ts', 1],
    ['call', 'a.ts', 9],
    ['definition', 'b.ts', 2],
    ['call', 'b.ts', 11],
    ['definition', 'd.ts', 4],
  ]);
  expect(callGuide({ ...trace, pathEdgeIds: [] }).map((s) => s.line)).toEqual([1, 9, 2, 11, 4]);
  expect(
    callGuide({ ...trace, edges: edges.map((e) => ({ ...e, confidence: 'inferred_dynamic' })) }),
  ).toEqual([]);
});
