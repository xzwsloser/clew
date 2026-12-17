import { it, expect } from 'vitest';
import { lineComment, filterNotes, notesMarkdown } from '../src/client/notebook.js';
import type { AnnotationRecord } from '@clew/shared/contracts';
const note: AnnotationRecord = {
  repoId: 'r',
  id: 'a',
  file: 'lib/main.ts',
  startLine: 3,
  endLine: 8,
  body: '<img src=x>',
  anchorLineText: '```\n<script>',
  anchorTextHash: 'abc',
  anchorCommitSha: null,
  status: 'open',
  tags: ['AI'],
  createdAt: '2026-01-01',
  updatedAt: '2026-01-02',
  replies: [{ id: 'r', author: 'user', body: 'Why trim?', createdAt: '2026-01-02' }],
};
it('combines path, state and reply search without changing the input order', () => {
  const all = [
    note,
    { ...note, id: 'b', file: 'main.ts', status: 'resolved' as const, updatedAt: '2026-02-01' },
  ];
  expect(filterNotes(all, '', 'all')[0]?.id).toBe('b');
  expect(filterNotes(all, ' TRIM ', 'open', 'lib/main.ts')).toEqual([note]);
  expect(filterNotes(all, '', 'resolved', note.file)).toEqual([]);
  expect(all[0]).toBe(note);
});
it('exports source, path, replies and status as inert fenced text', () => {
  const doc = notesMarkdown([note]);
  for (const text of ['lib/main.ts:3–8', 'Why trim?', 'open', '<img src=x>', '<script>', '````'])
    expect(doc).toContain(text);
  expect(doc.indexOf('````')).toBeLessThan(doc.indexOf('<script>'));
});

it('preserves Markdown formatting in exported notes and replies', () => {
  const doc = notesMarkdown([
    { ...note, body: '## Plan\n\n- **read**', replies: [{ ...note.replies[0]!, body: '> quote' }] },
  ]);
  expect(doc).toContain('\n\n## Plan\n\n- **read**\n\n');
  expect(doc).toContain('\n\n> quote\n');
  expect(doc).not.toContain('###\n## Plan');
});
it('edits only a dedicated open one-line comment', () => {
  const comment = { ...note, endLine: 3, body: 'offset', tags: ['inline'] };
  expect(lineComment([note, comment], 3)).toBe(comment);
  expect(
    lineComment(
      [
        { ...comment, status: 'stale' },
        { ...comment, body: 'a\nb' },
        { ...comment, endLine: 4 },
      ],
      3,
    ),
  ).toBeUndefined();
});
