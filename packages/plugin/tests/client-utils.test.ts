import type { FileTreeNode } from '@clew/shared/contracts';
import { visibleEntries } from '../src/client/explorer.js';
import { describe, expect, it } from 'vitest';
import { tokenizeCodeLine, navigationSymbol } from '../src/client/syntax-highlight.js';

describe('@clew/dsh-plugin client syntax tokenizer', () => {
  it('tokenizes keywords, strings, calls, types, and comments cleanly without HTML injection', () => {
    const pyTokens = tokenizeCodeLine('def dispatch(name="ok"): # note', 'python');
    expect(pyTokens.some((t) => t.kind === 'keyword' && t.text === 'def')).toBe(true);
    expect(pyTokens.some((t) => t.kind === 'call' && t.text === 'dispatch')).toBe(true);
    expect(pyTokens.some((t) => t.kind === 'string' && t.text === '"ok"')).toBe(true);
    expect(pyTokens.some((t) => t.kind === 'comment' && t.text === '# note')).toBe(true);

    const xssTokens = tokenizeCodeLine('const s = "<script>alert(1)</script>";', 'typescript');
    expect(xssTokens.map((t) => t.text).join('')).toBe('const s = "<script>alert(1)</script>";');
  });
});

it('loads a bounded page containing the destination and preserves absolute line offsets', async () => {
  const { readerPage } = await import('../src/client/reader-pages.js');
  const { startLine, endLine } = readerPage(6000);
  expect(startLine).toBeGreaterThan(1);
  expect(startLine).toBeLessThanOrEqual(6000);
  expect(endLine).toBeGreaterThanOrEqual(6000);
  expect(readerPage(endLine + 1).startLine).toBe(endLine + 1);
  expect(readerPage(1).startLine).toBe(1);
});

import { fitGraph, zoomAt } from '../src/client/graph-camera.js';
it('centres the graph and keeps the cursor fixed through zoom', () => {
  const view = fitGraph(700, 400, 1000, 800);
  expect(view.x + 500 * view.zoom).toBeCloseTo(350);
  const next = zoomAt(view, 1.4, 135, 124);
  expect((135 - next.x) / next.zoom).toBeCloseTo((135 - view.x) / view.zoom);
  expect((124 - next.y) / next.zoom).toBeCloseTo((124 - view.y) / view.zoom);
});

it('uses the called symbol instead of export or const for navigation', () => {
  expect(navigationSymbol('export function getAccount(id: string) {', 'typescript')).toBe(
    'getAccount',
  );
  expect(navigationSymbol('const value = lookup(id);', 'typescript')).toBe('lookup');
});

it('reveals matching files with their ancestor folders and preserves expansion on clear', () => {
  const root: FileTreeNode = {
    name: 'project',
    kind: 'directory',
    path: '',
    children: [
      {
        name: 'src',
        kind: 'directory',
        path: 'src',
        children: [{ name: 'router.ts', path: 'src/router.ts', kind: 'file' }],
      },
      { name: 'README.md', path: 'README.md', kind: 'file' },
    ],
  };
  const expanded = new Set<string>();
  const entries = (query: string) => visibleEntries(root, expanded, query).map((r) => r.node.path);
  expect(entries('ROUT')).toEqual(['src', 'src/router.ts']);
  expect(entries('')).toEqual(['src', 'README.md']);
  expect(entries('missing')).toEqual([]);
});

it('picks identifiers from plain import tokens', () => {
  expect(navigationSymbol("import {readProfile} from './storage.js';", 'typescript')).toBe(
    'readProfile',
  );
});
