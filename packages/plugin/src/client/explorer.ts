import type { FileTreeNode } from '@clew/shared/contracts';

interface TreeEntry {
  node: FileTreeNode;
  level: number;
  open: boolean;
}

export function visibleEntries(
  root: FileTreeNode,
  expanded: Set<string>,
  query: string,
  collapsedMatches = new Set<string>(),
) {
  const needle = query.trim().toLowerCase();
  const rows: TreeEntry[] = [];
  function visit(node: FileTreeNode, level: number) {
    if (node.kind === 'file') {
      if (!needle || node.path.toLowerCase().includes(needle))
        rows.push({ node, level, open: false });
      return;
    }
    const open = needle ? !collapsedMatches.has(node.path) : expanded.has(node.path);
    const before = rows.length;
    rows.push({ node, level, open });
    if (open || needle) for (const child of node.children ?? []) visit(child, level + 1);
    if (needle && rows.length === before + 1) rows.pop();
    else if (!open) rows.length = before + 1;
  }
  for (const child of root.children ?? []) visit(child, 1);
  return rows;
}
