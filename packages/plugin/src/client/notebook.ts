import type { AnnotationRecord } from '@clew/shared/contracts';

export type NoteStatus = AnnotationRecord['status'] | 'all';

export function filterNotes(
  notes: AnnotationRecord[],
  query: string,
  status: NoteStatus,
  file?: string,
) {
  const needle = query.trim().toLowerCase();
  return notes
    .filter(
      (n) =>
        (!file || n.file === file) &&
        (status === 'all' || n.status === status) &&
        [n.title, n.body, n.file, n.anchorLineText, ...n.tags, ...n.replies.map((r) => r.body)]
          .join(' ')
          .toLowerCase()
          .includes(needle),
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// Fence untrusted source and metadata, including paths, with a delimiter longer than any embedded run.
function fence(text: string) {
  const ticks = String.fromCharCode(96);
  const width = Array.from(text.matchAll(/\x60+/g)).reduce(
    (n, m) => Math.max(n, m[0].length + 1),
    3,
  );
  const delimiter = ticks.repeat(width);
  return [delimiter, text, delimiter].join('\n');
}

// Export ordinary Markdown as authored. Keep HTML and image-bearing entries
// inert in readers that allow remote resource loading or raw HTML.
function markdownBody(text: string) {
  return /<\/?[a-z][^>]*>|!\[|(?:javascript|data|vbscript)\s*:/i.test(text) ? fence(text) : text;
}

export function notesMarkdown(notes: AnnotationRecord[]) {
  return (
    [
      '# Clew',
      ...notes.map((n, i) =>
        [
          '## ' + (i + 1) + ' · ' + n.status,
          fence(
            [
              n.file + ':' + n.startLine + '–' + n.endLine,
              n.updatedAt,
              n.tags.join(' '),
              n.anchorCommitSha,
            ]
              .filter(Boolean)
              .join('\n'),
          ),
          fence(n.anchorLineText),
          ...(n.title ? [fence(n.title)] : []),
          markdownBody(n.body),
          ...n.replies.flatMap((r) => [
            fence(r.author + ' · ' + r.createdAt),
            markdownBody(r.body),
          ]),
        ].join('\n\n'),
      ),
    ].join('\n\n') + '\n'
  );
}

export function downloadNotes(notes: AnnotationRecord[]) {
  const url = URL.createObjectURL(
    new Blob([notesMarkdown(notes)], { type: 'text/markdown;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'clew-notes.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function lineComment(notes: AnnotationRecord[] | undefined, line: number) {
  return notes?.find(
    (a) =>
      a.tags.includes('inline') &&
      a.startLine === line &&
      a.endLine === line &&
      a.status === 'open' &&
      !/[\r\n]/.test(a.body),
  );
}
