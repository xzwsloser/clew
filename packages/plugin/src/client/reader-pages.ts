const PAGE_SIZE = 512;

export function readerPage(line: number) {
  const startLine = Math.floor((Math.max(1, line) - 1) / PAGE_SIZE) * PAGE_SIZE + 1;
  return { startLine, endLine: startLine + PAGE_SIZE - 1 };
}

export type ReaderLine = { number: number; text: string };
export type ReaderPages = Record<number, ReaderLine[]>;

export function loadedLine(pages: ReaderPages, line: number) {
  const { startLine } = readerPage(line);
  return pages[startLine]?.[line - startLine];
}
