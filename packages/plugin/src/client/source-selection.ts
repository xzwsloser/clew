import type { SelectionColumns } from '@clew/shared/contracts';

export interface SourceSelection {
  start: number;
  end: number;
  columns?: SelectionColumns;
}

// Browser Range offsets refer to individual syntax token nodes. Measure from
// the code span, excluding line numbers and annotation pins.
function point(root: HTMLElement, node: Node, offset: number) {
  const element = node instanceof Element ? node : node.parentElement;
  const code = element?.closest<HTMLElement>('[data-source-line]');
  if (!code || !root.contains(code)) return;
  const prefix = document.createRange();
  prefix.selectNodeContents(code);
  prefix.setEnd(node, offset);
  return { line: Number(code.dataset.sourceLine), column: prefix.toString().length };
}

export function selectedSource(root: HTMLElement) {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  const a = point(root, range.startContainer, range.startOffset);
  const b = point(root, range.endContainer, range.endOffset);
  if (!a || !b || (a.line === b.line && a.column === b.column)) return;
  return { start: a.line, end: b.line, columns: { start: a.column, end: b.column } };
}

export function selectionLabel({ start, end, columns }: SourceSelection) {
  if (columns)
    return 'L' + start + ':' + (columns.start + 1) + '–L' + end + ':' + (columns.end + 1);
  return start === end ? 'L' + start : 'L' + start + '–L' + end;
}
