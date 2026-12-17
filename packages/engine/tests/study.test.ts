import { it, expect } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { studyWindow, buildRepositoryIndex, topicCatalog, retrieveTopic } from '../src/index.js';
it('balances topic evidence, preserves real call sites and ignores out of catalog choices', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'clew-study-'));
  try {
    writeFileSync(
      join(dir, 'store.py'),
      'def write_cache():\n    return 1\n\ndef PagedAttention():\n    return write_cache()\n',
    );
    writeFileSync(join(dir, 'tables.py'), 'def block_table():\n    return 0\n');
    writeFileSync(join(dir, 'test_store.py'), 'def PagedAttention(): pass\n');
    writeFileSync(join(dir, 'benchmark_paged.py'), 'def PagedAttention(): pass\n');
    const index = await buildRepositoryIndex(dir);
    const catalog = topicCatalog(index, '我想学习 PagedAttention');
    expect(catalog[0]?.file).toBe('store.py');
    expect(catalog.every((s) => s.file === 'store.py')).toBe(true);
    const result = retrieveTopic(index, catalog, [0, 999], ['block_table']);
    expect(result.nodes.some((n) => n.file === 'tables.py')).toBe(true);
    expect(result.edges).toContainEqual(
      expect.objectContaining({ file: 'store.py', line: 5, confidence: 'source_verified_call' }),
    );
    expect(topicCatalog(index, 'unmatched_xyz')).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it('finds the implementation in a long symbol instead of citing its signature', () => {
  const body = Array.from({ length: 140 }, (_, i) => ({
    number: i + 50,
    text: i === 66 ? 'offset = table[pos // size]' : '    pass',
  }));
  const part = studyWindow(body, ['table'], []);
  expect(part.map((l) => l.number)).toContain(116);
  expect(part.length).toBeLessThanOrEqual(24);
  expect(studyWindow([], [], [])).toEqual([]);
});

it('ranks a Chinese action and its object together, then follows both branches across Go files', async () => {
  const root = mkdtempSync(join(tmpdir(), 'clew-go-study-'));
  try {
    writeFileSync(join(root, 'types.go'), 'package jobs\ntype Task struct {}\n');
    writeFileSync(
      join(root, 'entry.go'),
      'package jobs\nfunc ScheduleTask() {\n score()\n reserve()\n bind()\n notify()\n}\n',
    );
    writeFileSync(
      join(root, 'stages.go'),
      'package jobs\nfunc score() {}\nfunc reserve() {}\nfunc bind() { commit() }\nfunc notify() {}\nfunc commit() {}\n',
    );
    const index = await buildRepositoryIndex(root);
    const catalog = topicCatalog(index, '一个 Task 如何调度');
    expect(catalog[0]?.name).toBe('ScheduleTask');
    const graph = retrieveTopic(index, catalog.slice(0, 1), [], []);
    expect(graph.nodes.map((n) => n.label)).toEqual(
      expect.arrayContaining(['score', 'reserve', 'bind', 'notify', 'commit']),
    );
    expect(graph.edges.find((e) => e.label === 'bind')?.confidence).toBe('inferred_dynamic');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
