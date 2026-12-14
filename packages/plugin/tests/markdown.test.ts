import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { MarkdownNote } from '../src/client/components/MarkdownNote.js';

function render(text: string) {
  return renderToStaticMarkup(createElement(MarkdownNote, { text }));
}

it('renders structured reading notes with tables, tasks and inline code', () => {
  const html = render('| step |\n|---|\n| `lookup` |\n\n- [x] **Read**');
  expect(html).toContain('<table>');
  expect(html).toContain('<code>lookup</code>');
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('<strong>Read</strong>');
});

it('drops HTML, tracking images and unsafe links but preserves web references', () => {
  const html = render(
    '<img src="https://tracker.invalid">\n\n![diagram](https://tracker.invalid) [bad](javascript:alert) [docs](https://example.org)',
  );
  expect(html).not.toMatch(/<img|tracker\.invalid|javascript:/);
  expect(html).toContain('diagram');
  expect(html).toContain('href="https://example.org"');
  expect(html).toContain('rel="noopener noreferrer"');
});
