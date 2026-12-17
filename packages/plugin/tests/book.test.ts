import { expect, it } from 'vitest';
import { sourceLink, parseSource } from '../src/client/book.js';
it('round trips a repository-relative Markdown anchor', () => {
  const place = { file: 'src/a # (中).py', start: 1, end: 9 };
  expect(parseSource(sourceLink(place).split('](')[1]!.slice(0, -1))).toEqual(place);
  for (const bad of [
    '#source=%2e%2e%2fkey:1-2',
    '#source=%ZZ:1-1',
    '#source=%2Fetc:2-2',
    '#source=x:0-1',
    '#source=x:5-4',
    '#source=x:1-2000',
    'javascript:x',
  ])
    expect(parseSource(bad)).toBeUndefined();
});
