export interface SourceRef {
  file: string;
  start: number;
  end: number;
}
export function sourceLink({ file, start, end }: SourceRef) {
  const path = encodeURIComponent(file).replaceAll('(', '%28').replaceAll(')', '%29');
  const name = file
    .split('/')
    .pop()!
    .replace(/[[\]\\\r\n]/g, '_');
  return (
    '[' +
    name +
    ' · L' +
    start +
    (end === start ? '' : '–' + end) +
    '](#source=' +
    path +
    ':' +
    start +
    '-' +
    end +
    ')'
  );
}
export function parseSource(href: string): SourceRef | undefined {
  const parts = /^#source=([^:]+):(\d+)-(\d+)$/.exec(href);
  if (!parts) return;
  try {
    const file = decodeURIComponent(parts[1]!);
    const start = Number(parts[2]),
      end = Number(parts[3]);
    if (file.split('/').some((p) => !p || p === '.' || p === '..') || /[\\:\0\r\n]/.test(file))
      return;
    if (start < 1 || !Number.isSafeInteger(end) || end < start || end - start >= 1000) return;
    return { file, start, end };
  } catch {
    return;
  }
}
