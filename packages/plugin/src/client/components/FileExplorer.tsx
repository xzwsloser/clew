import { useEffect, useMemo, useRef, useState } from 'react';
import type { FileTreeNode, ReadingStatus } from '@clew/shared/contracts';
import { visibleEntries } from '../explorer.js';

const labels: Record<string, string> = {
  typescript: 'TS',
  javascript: 'JS',
  python: 'Py',
  go: 'Go',
  rust: 'Rs',
  cpp: 'C++',
  c: 'C',
};
const extensions: Record<string, string> = {
  json: '{}',
  md: 'M↓',
  yaml: 'Y',
  yml: 'Y',
  css: '#',
  html: '<>',
  toml: 'T',
  sh: '$_',
  svg: '◇',
};

function EntryIcon({ node, open }: { node: FileTreeNode; open: boolean }) {
  if (node.kind === 'directory')
    return (
      <svg
        className="clew-folder"
        width="17"
        height="17"
        viewBox="0 0 20 20"
        aria-hidden="true"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      >
        <path d="M2 16V4h6l2 2h8v10z" fill="currentColor" fillOpacity={open ? 0.12 : 0.25} />
        {open && <path fill="var(--clew-bg-surface)" d="M2 16l2-7h15l-2 7z" />}
      </svg>
    );
  const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
  const label =
    labels[node.language ?? ''] ?? (Object.hasOwn(extensions, ext) ? extensions[ext] : undefined);
  return label ? (
    <span aria-hidden="true" className="clew-file-mark" data-lang={node.language}>
      {label}
    </span>
  ) : (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    >
      <path d="M4 2h8l4 4v12H4zM11 2v5h5M7 11h6M7 14h4" />
    </svg>
  );
}

export function FileExplorer({
  root,
  name,
  activeFile,
  fileStatuses,
  onOpen,
  t,
}: {
  root: FileTreeNode;
  name: string;
  activeFile: string | null;
  fileStatuses: Record<string, ReadingStatus>;
  onOpen: (file: string) => void;
  t: (key: string) => string;
}) {
  const [expanded, setExpanded] = useState(() => new Set<string>());
  const [filter, setFilter] = useState('');
  const [collapsedMatches, setCollapsedMatches] = useState(() => new Set<string>());
  const [focused, setFocused] = useState('');
  const tree = useRef<HTMLDivElement>(null);
  const rows = useMemo(
    () => visibleEntries(root, expanded, filter, collapsedMatches),
    [root, expanded, filter, collapsedMatches],
  );
  const current = rows.some((r) => r.node.path === focused) ? focused : rows[0]?.node.path;
  useEffect(() => {
    if (!activeFile) return;
    setFilter('');
    setFocused(activeFile);
    setExpanded((prev) => {
      const next = new Set(prev);
      const parts = activeFile.split('/');
      for (let i = 1; i < parts.length; i++) next.add(parts.slice(0, i).join('/'));
      return next;
    });
    const frame = requestAnimationFrame(() =>
      tree.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }),
    );
    return () => cancelAnimationFrame(frame);
  }, [activeFile]);
  function toggle(path: string) {
    const update = filter.trim() ? setCollapsedMatches : setExpanded;
    update((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }
  return (
    <div data-testid="clew-file-tree" className="clew-explorer">
      <div className="clew-explorer-head">
        <strong title={name}>{name}</strong>
        <button
          type="button"
          title={t('ui.left.collapse')}
          aria-label={t('ui.left.collapse')}
          onClick={() => {
            setFilter('');
            setExpanded(new Set());
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <path d="M2 11V2h9M5 5h9v9H5zM7 9.5h5" />
          </svg>
        </button>
      </div>
      <label className="clew-file-filter">
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="6.5" cy="6.5" r="4.5" />
          <path d="m10 10 4 4" />
        </svg>
        <input
          type="search"
          placeholder={t('ui.left.filter')}
          aria-label={t('ui.left.filter')}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setCollapsedMatches(new Set());
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setFilter('');
              e.stopPropagation();
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              tree.current?.querySelector<HTMLButtonElement>('button')?.focus();
            }
          }}
        />
      </label>
      <div className="clew-tree-container" ref={tree} role="tree" aria-label={name}>
        {!rows.length && <p className="clew-empty-hint">{t('ui.noResults')}</p>}
        {rows.map(({ node, level, open }, i) => {
          const folder = node.kind === 'directory';
          const status = fileStatuses[node.path];
          const selected = activeFile === node.path;
          return (
            <button
              key={node.path}
              type="button"
              role="treeitem"
              aria-level={level}
              aria-expanded={folder ? open : undefined}
              aria-selected={selected}
              title={node.path}
              tabIndex={node.path === current ? 0 : -1}
              className={'clew-tree-row' + (selected ? ' active' : '')}
              onFocus={() => setFocused(node.path)}
              onClick={() => {
                if (!folder) onOpen(node.path);
                else toggle(node.path);
              }}
              onKeyDown={(e) => {
                if (e.altKey || e.metaKey || e.ctrlKey) return;
                let target = i;
                if (e.key === 'ArrowDown') target++;
                else if (e.key === 'ArrowUp') target--;
                else if (e.key === 'Home') target = 0;
                else if (e.key === 'End') target = rows.length - 1;
                else if (e.key === 'ArrowRight' && folder) {
                  if (!open) toggle(node.path);
                  else if (rows[i + 1]?.level === level + 1) target++;
                } else if (e.key === 'ArrowLeft') {
                  if (open) toggle(node.path);
                  else if (level > 1) while (target > 0 && rows[target]!.level >= level) target--;
                } else return;
                e.preventDefault();
                if (target !== i)
                  (tree.current?.children[target] as HTMLElement | undefined)?.focus();
              }}
            >
              <span className="clew-indent" style={{ width: (level - 1) * 16 }} />
              <span className="clew-tree-caret">
                {folder && (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d={open ? 'M2 4l4 4 4-4' : 'M4 2l4 4-4 4'} />
                  </svg>
                )}
              </span>
              <EntryIcon node={node} open={open} />
              <span className="clew-tree-name">{node.name}</span>
              {status && status !== 'unread' && (
                <span
                  className={'clew-tree-status status-' + status}
                  title={t('ui.reader.status.' + status)}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
