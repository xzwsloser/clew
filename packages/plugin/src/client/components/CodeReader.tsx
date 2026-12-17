import { lineComment } from '../notebook.js';
import { selectedSource, selectionLabel, type SourceSelection } from '../source-selection.js';
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type {
  AnnotationRecord,
  OutlineNode,
  ReadingPosition,
  ReadingStatus,
  SupportedLanguage,
  SymbolPeekResult,
} from '@clew/shared/contracts';
import { loadedLine, readerPage, type ReaderPages } from '../reader-pages.js';
import { tokenizeCodeLine, navigationSymbol } from '../syntax-highlight.js';

export interface OpenTabState {
  file: string;
  language: SupportedLanguage;
  totalLines: number;
  pages: ReaderPages;
  outline: OutlineNode[];
}

export interface CodeHighlightBand {
  startLine: number;
  endLine: number;
  kind: 'trace' | 'citation' | 'focus';
}

interface CodeReaderProps {
  rowHeight: number;
  resume: ReadingPosition | null;
  remember: (file: string, line: number) => void;
  onStartGuide?: () => void;
  t: (key: string) => string;
  tabs: OpenTabState[];
  activeTab: OpenTabState | null;
  focusedLine: number | null;
  highlights: CodeHighlightBand[];
  annotations: AnnotationRecord[];
  onOpenNote: (id: string) => void;
  canBack: boolean;
  canForward: boolean;
  onLoadPage: (file: string, line: number) => void;
  onSelectTab: (file: string) => void;
  onCloseTab: (file: string) => void;
  onBack: () => void;
  onForward: () => void;
  onSelectLineRange: (selection: SourceSelection) => void;
  selectedRange: SourceSelection | null;

  saveLine: (line: number, body: string, id?: string) => Promise<boolean>;
  onAskCustom: () => void;
  onAnnotate: (start: number, end: number) => void;
  onGotoDefinition: (line: number, symbolName: string) => void;
  onPeekSymbol: (line: number, symbolName: string) => void;
  peekData: SymbolPeekResult | null;
  onClosePeek: () => void;
  onJumpToFileLine: (file: string, line: number, symbolName?: string) => void;
  onFindReferences: (symbolName: string) => void;
  onPinToTrail: (line: number, symbolName?: string) => void;
  splitCompareFile: string | null;
  onChangeSplitCompareFile: (file: string | null) => void;
  fileStatuses: Record<string, ReadingStatus>;
  onChangeFileStatus: (file: string, status: ReadingStatus) => void;
}

export function CodeReader({
  rowHeight,
  resume,
  remember,
  onStartGuide,
  t,
  tabs,
  activeTab,
  focusedLine,
  highlights,
  annotations,
  onOpenNote,
  canBack,
  canForward,
  onSelectTab,
  onLoadPage,
  onCloseTab,
  onBack,
  onForward,
  onSelectLineRange,
  selectedRange,

  saveLine,
  onAskCustom,
  onAnnotate,
  onGotoDefinition,
  onPeekSymbol,
  peekData,
  onClosePeek,
  onJumpToFileLine,
  onFindReferences,
  onPinToTrail,
  splitCompareFile,
  onChangeSplitCompareFile,
  fileStatuses,
  onChangeFileStatus,
}: CodeReaderProps) {
  const scrollParentRef = useRef<HTMLDivElement | null>(null);
  const [symbolPick, setSymbolPick] = useState<string>('');
  const compareTab = useMemo(
    () => (splitCompareFile ? (tabs.find((tb) => tb.file === splitCompareFile) ?? null) : null),
    [splitCompareFile, tabs],
  );

  useEffect(() => {
    setSymbolPick('');
  }, [activeTab?.file]);

  const totalLines = activeTab?.totalLines ?? 0;
  const file = activeTab?.file;

  const [comment, setComment] = useState<{ line: number; body: string; id?: string }>();
  const [saving, setSaving] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => setComment(undefined), [file]);
  useLayoutEffect(() => {
    if (comment && !saving) field.current?.focus();
  }, [comment, saving]);
  const annotatedLines = useMemo(() => {
    const map = new Map<number, AnnotationRecord[]>();
    if (!file) return map;
    for (const ann of annotations) {
      if (ann.file !== file) continue;
      for (let ln = ann.startLine; ln <= ann.endLine; ln++) {
        const list = map.get(ln) ?? [];
        list.push(ann);
        map.set(ln, list);
      }
    }
    return map;
  }, [annotations, file]);

  const currentFile = useRef(file);
  currentFile.current = file;

  const rowVirtualizer = useVirtualizer({
    count: totalLines,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: (i) =>
      lineComment(annotatedLines.get(i + 1), i + 1) ? rowHeight * 2 : rowHeight,
    overscan: 20,
  });

  useLayoutEffect(() => {
    const el = scrollParentRef.current;
    const top = rowVirtualizer.getVirtualItemForOffset(el?.scrollTop ?? 0);
    rowVirtualizer.measure();
    if (top && el && el.scrollTop > 0 && top.index < totalLines)
      rowVirtualizer.scrollToIndex(top.index, { align: 'start' });
  }, [rowHeight, rowVirtualizer, annotatedLines, totalLines]);

  useEffect(() => {
    if (file && totalLines > 0 && focusedLine) remember(file, Math.min(focusedLine, totalLines));
  }, [remember, file, totalLines, focusedLine]);

  useEffect(() => {
    if (focusedLine && file && totalLines > 0) {
      rowVirtualizer.scrollToIndex(Math.min(totalLines - 1, Math.max(0, focusedLine - 5)), {
        align: 'start',
      });
    }
  }, [focusedLine, file, totalLines, rowVirtualizer]);

  function startComment(line: number) {
    const note = lineComment(annotatedLines.get(line), line);
    setComment({ line, body: note?.body ?? '', id: note?.id });
    onSelectLineRange({ start: line, end: line });
    rowVirtualizer.scrollToIndex(line - 1, { align: 'auto' });
  }
  async function commitComment(next: boolean) {
    if (!comment || saving) return;
    const { line, body, id } = comment;
    setSaving(true);
    const ok = !body.trim() || (await saveLine(line, body.trim(), id));
    setSaving(false);
    if (!ok || currentFile.current !== file) return;
    if (next && line < totalLines) startComment(line + 1);
    else setComment(undefined);
  }
  const visible = rowVirtualizer.getVirtualItems();
  const first = visible[0]?.index;
  const last = visible.at(-1)?.index;
  useEffect(() => {
    if (!activeTab || first === undefined || last === undefined) return;
    for (let line = first + 1; line <= last + 1;) {
      const page = readerPage(line);
      if (!activeTab.pages[page.startLine]) onLoadPage(activeTab.file, line);
      line = page.endLine + 1;
    }
  }, [activeTab, first, last, onLoadPage]);

  useEffect(() => {
    const root = scrollParentRef.current;
    if (!root || !selectedRange?.columns || !globalThis.CSS?.highlights) return;
    const { columns, start, end } = selectedRange;
    const highlight = new Highlight();
    for (const line of root.querySelectorAll<HTMLElement>('[data-source-line]')) {
      const number = Number(line.dataset.sourceLine);
      if (number < start || number > end) continue;
      let offset = 0;
      for (const token of line.children) {
        const text = token.firstChild;
        if (!(text instanceof Text)) continue;
        const from = number === start ? Math.max(0, columns.start - offset) : 0;
        const to = number === end ? Math.min(text.length, columns.end - offset) : text.length;
        if (to > from) {
          const range = document.createRange();
          range.setStart(text, from);
          range.setEnd(text, to);
          highlight.add(range);
        }
        offset += text.length;
      }
    }
    CSS.highlights.set('clew-source', highlight);
    return () => {
      CSS.highlights.delete('clew-source');
    };
  }, [selectedRange, first, last, activeTab]);
  if (!activeTab) {
    return (
      <div className="clew-reader-empty" data-testid="clew-reader-empty">
        <div className="clew-empty-title">{t('ui.reader.emptyTitle')}</div>
        <p className="clew-empty-hint">{t('ui.reader.emptyDesc')}</p>
        {resume && (
          <button
            type="button"
            className="clew-resume"
            data-testid="clew-resume"
            onClick={() => onJumpToFileLine(resume.file, resume.line)}
          >
            <strong>{t('ui.reader.resume')} →</strong>
            <code>
              {resume.file} · L{resume.line}
            </code>
          </button>
        )}
        {onStartGuide && (
          <button
            type="button"
            data-testid="clew-guide-start"
            className="clew-btn clew-btn-primary"
            onClick={onStartGuide}
          >
            {t('ui.guide.begin')} →
          </button>
        )}
      </div>
    );
  }

  const guessWordOnLine = (lineNumber: number): string => {
    const lineObj = loadedLine(activeTab.pages, lineNumber);
    if (!lineObj) return '';
    return navigationSymbol(lineObj.text, activeTab.language);
  };

  const activeWord =
    symbolPick.trim() || (selectedRange ? guessWordOnLine(selectedRange.start) : '');

  return (
    <div className="clew-reader-shell" data-testid="clew-code-reader">
      {/* Tabs */}
      <div className="clew-reader-tabs">
        <div className="clew-history-btns">
          <button
            type="button"
            className="clew-btn-xs"
            disabled={!canBack}
            onClick={onBack}
            title={t('ui.reader.back') + ' (Alt + ←)'}
            aria-label={t('ui.reader.back')}
          >
            ←
          </button>
          <button
            type="button"
            className="clew-btn-xs"
            disabled={!canForward}
            onClick={onForward}
            title={t('ui.reader.forward') + ' (Alt + →)'}
            aria-label={t('ui.reader.forward')}
          >
            →
          </button>
        </div>
        {tabs.map((tab) => (
          <div
            key={tab.file}
            className={`clew-reader-tab ${tab.file === activeTab.file ? 'active' : ''}`}
          >
            <button type="button" className="clew-tab-label" onClick={() => onSelectTab(tab.file)}>
              {tab.file.split('/').pop()}
            </button>
            <button
              type="button"
              className="clew-tab-close"
              onClick={() => onCloseTab(tab.file)}
              aria-label={t('ui.help.close') + ' ' + tab.file}
            >
              ×
            </button>
          </div>
        ))}
        <div className="clew-tabs-actions">
          <button
            type="button"
            className={`clew-btn-xs ${compareTab ? 'clew-btn-accent' : ''}`}
            onClick={() => {
              if (compareTab) {
                onChangeSplitCompareFile(null);
              } else {
                const other = tabs.find((tb) => tb.file !== activeTab.file) ?? activeTab;
                onChangeSplitCompareFile(other.file);
              }
            }}
            data-testid="clew-split-compare-btn"
          >
            {compareTab ? t('ui.reader.closeSplit') : t('ui.reader.splitCompare')}
          </button>
        </div>
      </div>

      {/* Breadcrumb, Status Tag & Outline */}
      <div className="clew-reader-breadcrumb">
        <span className="clew-mono">{activeTab.file}</span>
        <div className="clew-outline-wrap">
          <select
            className={`clew-select-xs clew-status-select status-${fileStatuses[activeTab.file] ?? 'unread'}`}
            value={fileStatuses[activeTab.file] ?? 'unread'}
            onChange={(e) => onChangeFileStatus(activeTab.file, e.target.value as ReadingStatus)}
            aria-label={t('ui.reader.statusLabel')}
            data-testid="clew-file-status-select"
          >
            <option value="unread">{t('ui.reader.status.unread')}</option>
            <option value="core_entry">{t('ui.reader.status.core_entry')}</option>
            <option value="deep_dive">{t('ui.reader.status.deep_dive')}</option>
            <option value="understood">{t('ui.reader.status.understood')}</option>
          </select>
          {activeTab.outline.length > 0 && (
            <select
              className="clew-select-xs"
              value=""
              onChange={(e) => {
                const ln = Number(e.target.value);
                if (ln > 0) {
                  onJumpToFileLine(activeTab.file, ln);
                }
              }}
              aria-label={t('ui.reader.outline')}
            >
              <option value="">
                {t('ui.reader.outline')} ({activeTab.outline.length})
              </option>
              {activeTab.outline.map((item) => (
                <option key={item.symbolId} value={item.startLine}>
                  {t('ui.kind.' + item.kind)} · {item.name} (:{item.startLine})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Floating Selection Toolbar */}
      {comment ? (
        <div className="clew-line-form">
          <strong>L{comment.line} //</strong>
          <input
            data-testid="clew-line-input"
            ref={field}
            disabled={saving}
            value={comment.body}
            maxLength={2000}
            aria-label={t('ui.quick.comment')}
            placeholder={t('ui.quick.next')}
            onChange={(e) => setComment({ ...comment, body: e.target.value })}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
              if (e.key === 'Escape') setComment(undefined);
              if (e.key === 'Enter') {
                e.preventDefault();
                void commitComment(!e.ctrlKey && !e.metaKey);
              }
            }}
          />
          <button
            className="clew-btn-xs"
            disabled={saving || !comment.body.trim()}
            onClick={() => void commitComment(false)}
          >
            {t('ui.quick.done')}
          </button>
          <button className="clew-btn-xs" disabled={saving} onClick={() => setComment(undefined)}>
            Esc
          </button>
        </div>
      ) : (
        selectedRange && (
          <div className="clew-selection-toolbar" data-testid="clew-selection-toolbar">
            <span className="clew-mono">{selectionLabel(selectedRange)}</span>
            <button
              type="button"
              className="clew-btn-xs"
              onClick={() => startComment(focusedLine ?? selectedRange.start)}
            >
              {t('ui.quick.comment')}
            </button>
            <input
              type="text"
              className="clew-input-xs"
              title={t('ui.reader.symbolHint')}
              aria-label={t('ui.reader.symbolHint')}
              value={symbolPick}
              onChange={(e) => setSymbolPick(e.target.value)}
              placeholder={activeWord || t('ui.reader.symbolPlaceholder')}
            />
            <button
              type="button"
              className="clew-btn-xs"
              data-testid="clew-ask-custom"
              onClick={onAskCustom}
            >
              {t('ui.reader.askCustom')}
            </button>
            <button
              type="button"
              className="clew-btn-xs"
              onClick={() => onAnnotate(selectedRange.start, selectedRange.end)}
              title={t('ui.annotations.bodyPlaceholder')}
              data-testid="clew-annotate-selection"
            >
              {t('ui.reader.annotate')}
            </button>
            <button
              type="button"
              className="clew-btn-xs"
              disabled={!activeWord}
              title={t('ui.reader.definitionHint')}
              onClick={() => onGotoDefinition(selectedRange.start, activeWord)}
              data-testid="clew-goto-def-btn"
            >
              {t('ui.reader.definition')}
            </button>
            <select
              aria-label={t('ui.reader.more')}
              className="clew-select-xs"
              value=""
              data-testid="clew-reader-more"
              onChange={(e) => {
                switch (e.target.value) {
                  case 'peek':
                    onPeekSymbol(selectedRange.start, activeWord);
                    break;
                  case 'references':
                    onFindReferences(activeWord);
                    break;
                  case 'pin':
                    onPinToTrail(selectedRange.start, activeWord || undefined);
                    break;
                }
              }}
            >
              <option disabled value="">
                {t('ui.reader.more')}
              </option>
              <option disabled={!activeWord} value="peek">
                {t('ui.reader.peek')}
              </option>
              <option disabled={!activeWord} value="references">
                {t('ui.reader.references')}
              </option>
              <option value="pin">{t('ui.reader.pin')}</option>
            </select>
          </div>
        )
      )}

      {/* Non-blocking Data Structure / Symbol Peek Card */}
      {peekData && peekData.found && peekData.symbol && (
        <div className="clew-peek-card" data-testid="clew-peek-card">
          <div className="clew-section-header">
            <div className="clew-btn-row">
              <span className="clew-badge-subtle">{t('ui.kind.' + peekData.symbol.kind)}</span>
              <span className="clew-mono clew-item-title">{peekData.symbol.qualifiedName}</span>
              <span className="clew-item-sub clew-mono">
                {peekData.symbol.file}:{peekData.symbol.startLine}
              </span>
            </div>
            <div className="clew-btn-row">
              <button
                type="button"
                className="clew-btn-xs clew-btn-primary"
                onClick={() => {
                  onJumpToFileLine(
                    peekData.symbol!.file,
                    peekData.symbol!.startLine,
                    peekData.symbol!.qualifiedName,
                  );
                  onClosePeek();
                }}
              >
                {t('ui.reader.openDef')}
              </button>
              <button type="button" className="clew-text-btn" onClick={onClosePeek}>
                {t('ui.reader.peekClose')}
              </button>
            </div>
          </div>
          {peekData.docComment && <div className="clew-peek-doc">{peekData.docComment}</div>}
          <pre className="clew-code-snippet">
            {peekData.snippetLines
              .map((ln) => `${String(ln.number).padStart(4, ' ')}  ${ln.text}`)
              .join('\n')}
          </pre>
        </div>
      )}

      {/* Virtualized Code Lines (with optional Side-by-Side Split Compare) */}
      <div className={compareTab ? 'clew-split-code-grid' : 'clew-single-code-grid'}>
        <div
          ref={scrollParentRef}
          className="clew-code-scroll"
          onScroll={(e) => {
            if (!totalLines) return;
            const top =
              rowVirtualizer.getVirtualItemForOffset(e.currentTarget.scrollTop)?.index ?? 0;
            remember(
              activeTab.file,
              Math.min(totalLines, top === 0 ? Math.min(focusedLine ?? 1, 5) : top + 5),
            );
          }}
          onMouseUp={(e) => {
            if (e.button !== 0 || e.shiftKey) return;
            const selection = selectedSource(e.currentTarget);
            if (!selection) return;
            const text = window.getSelection()?.toString().trim() ?? '';
            setSymbolPick(/^[A-Za-z_][A-Za-z0-9_]*$/.test(text) ? text : '');
            onSelectLineRange(selection);
          }}
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {visible.map((vRow) => {
              const line = loadedLine(activeTab.pages, vRow.index + 1);
              if (!line) return null;

              const isSelected =
                selectedRange !== null &&
                line.number >= selectedRange.start &&
                line.number <= selectedRange.end;
              const isFocused = focusedLine === line.number;
              const band = highlights.find(
                (h) => line.number >= h.startLine && line.number <= h.endLine,
              );
              const lineAnns = annotatedLines.get(line.number);
              const quick = lineComment(lineAnns, line.number);
              const note =
                quick ?? lineAnns?.find((a) => a.startLine === line.number && a.status === 'open');
              const tokens = tokenizeCodeLine(line.text, activeTab.language);

              return (
                <div
                  key={line.number}
                  className={`clew-code-line ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''} ${band ? `band-${band.kind}` : ''}`}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${vRow.size}px`,
                    transform: `translateY(${vRow.start}px)`,
                  }}
                  onClick={(e) => {
                    if (
                      !e.shiftKey &&
                      (e.target as Element).closest('[data-source-line]') &&
                      selectedSource(scrollParentRef.current!)
                    )
                      return;
                    window.getSelection()?.removeAllRanges();
                    setSymbolPick('');
                    if (e.shiftKey && selectedRange) {
                      const start = Math.min(selectedRange.start, line.number);
                      const end = Math.max(selectedRange.start, line.number);
                      onSelectLineRange({ start, end });
                    } else {
                      onSelectLineRange({ start: line.number, end: line.number });
                    }
                  }}
                  onDoubleClick={() => {
                    const sel = window.getSelection()?.toString().trim();
                    if (sel && /^[A-Za-z_][A-Za-z0-9_]*$/.test(sel)) {
                      setSymbolPick(sel);
                      onGotoDefinition(line.number, sel);
                    }
                  }}
                >
                  <span className="clew-gutter-dot">
                    {!comment && (
                      <button
                        className="clew-add-line"
                        title={t('ui.quick.comment') + ' L' + line.number}
                        aria-label={t('ui.quick.comment') + ' L' + line.number}
                        onClick={(e) => {
                          e.stopPropagation();
                          startComment(line.number);
                        }}
                      >
                        +
                      </button>
                    )}
                    {lineAnns?.length ? (
                      <button
                        type="button"
                        className={'clew-note-pin ' + lineAnns[0]!.status}
                        title={lineAnns.map((a) => a.title || a.body).join(' · ')}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenNote(lineAnns[0]!.id);
                        }}
                      >
                        {lineAnns.some((a) => a.startLine === line.number) ? lineAnns.length : '│'}
                      </button>
                    ) : band?.kind === 'citation' ? (
                      '◆'
                    ) : (
                      ''
                    )}
                  </span>
                  <span className="clew-line-num">{line.number}</span>
                  <span className="clew-line-code" data-source-line={line.number}>
                    {tokens.map((tok, idx) => (
                      <span key={idx} className={`clew-tok-${tok.kind}`}>
                        {tok.text}
                      </span>
                    ))}
                  </span>
                  {note && (
                    <button
                      type="button"
                      className={'clew-inline-note' + (quick ? ' clew-quick' : '')}
                      data-testid="clew-inline-note"
                      title={note.body}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (quick && !comment) startComment(line.number);
                        else onOpenNote(note.id);
                      }}
                    >
                      {quick ? '//' : note.tags.includes('AI') ? '✦ AI ·' : '✎ ·'}{' '}
                      {note.title || note.body.split('\n', 1)[0]?.replace(/^#{1,6}\s+/, '')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {compareTab && (
          <div className="clew-compare-pane" data-testid="clew-compare-pane">
            <div className="clew-compare-header">
              <select
                className="clew-select-xs"
                value={compareTab.file}
                onChange={(e) => onChangeSplitCompareFile(e.target.value || null)}
                aria-label={t('ui.reader.splitCompare')}
              >
                {tabs.map((tb) => (
                  <option key={tb.file} value={tb.file}>
                    {tb.file}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="clew-text-btn"
                onClick={() => onChangeSplitCompareFile(null)}
                aria-label={t('ui.reader.closeSplit')}
              >
                ×
              </button>
            </div>
            <div className="clew-compare-scroll">
              {Object.values(compareTab.pages)
                .flat()
                .slice(0, 600)
                .map((ln) => (
                  <div key={ln.number} className="clew-code-line">
                    <span className="clew-line-num">{ln.number}</span>
                    <span className="clew-line-code">
                      {tokenizeCodeLine(ln.text, compareTab.language).map((tok, idx) => (
                        <span key={idx} className={`clew-tok-${tok.kind}`}>
                          {tok.text}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
