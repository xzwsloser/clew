import { NotesPanel, type NotesProps } from './NotesPanel.js';
import { ReadingGuide, type GuideProps } from './ReadingGuide.js';
import { selectionLabel } from '../source-selection.js';
import { ChatComposer } from './ChatComposer.js';
import { ChatHeader, type Activity } from './ChatHeader.js';
import { MarkdownNote } from './MarkdownNote.js';
import type { PendingAnswer } from '../analysis-stream.js';
import { useState, useLayoutEffect, useRef, useEffect } from 'react';
import type {
  Exchange,
  LineCommitInfo,
  ModelRoute,
  ReferenceHit,
  TraceGraph,
} from '@clew/shared/contracts';
import { SimpleMarkdown } from './SimpleMarkdown.js';

export type RightTab = 'guide' | 'qa' | 'annotations' | 'evidence';

export type QaExchange = Exchange;

interface RightDrawerProps {
  activity: Activity;
  guide: Omit<GuideProps, 't' | 'draft'>;
  composerRef: React.RefObject<HTMLTextAreaElement | null>;
  t: (key: string) => string;
  activeTab: RightTab;
  modelRoute?: ModelRoute;
  onModelChange: (route?: ModelRoute) => void;
  context: string;
  onRestore: (item: QaExchange) => void;
  onTabChange: (tab: RightTab) => void;
  trace: TraceGraph | null;
  pending: PendingAnswer | null;
  draftPrompt: { text: string } | null;
  clearDraft: () => void;
  clearContext?: () => void;
  saveNote: (note: NonNullable<TraceGraph['notes']>[number]) => Promise<void>;
  qaHistory: QaExchange[];

  onSubmitQuestion: (question: string) => void;
  onOpenCitation: (file: string, line: number, symbolName?: string) => void;
  notes: NotesProps;
  references: ReferenceHit[];
  activeReferenceSymbol: string | null;
  lineCommits: LineCommitInfo[];
}

export function RightDrawer({
  activity,
  guide,
  composerRef,
  t,
  activeTab,
  context,
  modelRoute,
  onModelChange,
  onRestore,
  onTabChange,
  trace: activeTrace,
  pending,
  draftPrompt,
  clearDraft,
  clearContext,
  saveNote,
  qaHistory,

  onSubmitQuestion,
  onOpenCitation,
  notes,
  references,
  activeReferenceSymbol,
  lineCommits,
}: RightDrawerProps) {
  const { annotations } = notes;
  const [questionInput, setQuestionInput] = useState('');
  const qaLoading = !!pending;
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (draftPrompt) {
      setQuestionInput((prev) => [prev, draftPrompt.text].filter(Boolean).join('\n'));
      clearDraft();
      composerRef.current?.focus();
    }
  }, [draftPrompt, clearDraft, composerRef]);
  const trace = activeTrace ?? qaHistory.at(-1)?.trace ?? null;
  const scroll = useRef<HTMLDivElement>(null);
  const newest = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (activeTab === 'qa' && scroll.current && newest.current)
      scroll.current.scrollTop = newest.current.offsetTop;
  }, [activeTab, trace?.traceId, pending?.question]);
  const current = qaHistory.find((q) => q.trace.traceId === trace?.traceId);
  return (
    <aside className="clew-right-drawer" aria-label={t('ui.rightDrawerLabel')}>
      <div className="clew-tab-strip">
        {(['qa', 'guide', 'annotations', 'evidence'] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={`clew-tab-btn ${activeTab === k ? 'active' : ''}`}
            onClick={() => onTabChange(k)}
            data-testid={`clew-right-tab-${k}`}
          >
            {t(`ui.right.${k}`)}
            {k === 'annotations' && notes.annotations.length > 0
              ? ` (${notes.annotations.length})`
              : ''}
          </button>
        ))}
      </div>

      <div className={`clew-rail-body ${activeTab === 'qa' ? 'clew-rail-qa' : ''}`}>
        {activeTab === 'guide' && (
          <ReadingGuide
            {...guide}
            t={t}
            draft={(text) => {
              setQuestionInput((prev) => (prev.trim() ? prev + '\n' + text : text));
              onTabChange('qa');
              requestAnimationFrame(() => {
                if (composerRef && typeof composerRef !== 'function') composerRef.current?.focus();
              });
            }}
          />
        )}
        {activeTab === 'qa' && (
          <div className="clew-qa-pane" data-testid="clew-qa-pane">
            <ChatHeader t={t} busy={qaLoading} activity={activity} count={qaHistory.length} />
            <div className="clew-qa-scroll" ref={scroll}>
              {!trace && !qaLoading && (
                <div className="clew-qa-intro">
                  <strong>{t('ui.chat.start')}</strong>
                  <p>{t('ui.qa.intro')}</p>
                  {['learn', 'flow', 'explain'].map((key) => (
                    <button
                      type="button"
                      key={key}
                      className="clew-prompt"
                      onClick={() => {
                        setQuestionInput((prev) =>
                          (prev + (prev ? '\n' : '') + t('ui.chat.' + key)).slice(0, 4000),
                        );
                        composerRef.current?.focus();
                      }}
                    >
                      {t('ui.chat.' + key)} <span>↗</span>
                    </button>
                  ))}
                  <small>{t('ui.qa.privacy')}</small>
                </div>
              )}
              {qaHistory
                .filter((item) => pending || item !== current)
                .map((item) => (
                  <article key={item.id} className="clew-past" data-testid="clew-past">
                    <div className="clew-question">{item.question}</div>
                    <div className="clew-chat-byline">
                      Clew ·{' '}
                      {item.trace.telemetry.agentEnhanced
                        ? (item.trace.modelRoute?.model ?? t('ui.qa.model'))
                        : t('ui.qa.static')}
                    </div>
                    <MarkdownNote text={item.trace.narrative} />
                    <button
                      type="button"
                      className="clew-text-btn"
                      disabled={!!pending}
                      onClick={() => onRestore(item)}
                      title={
                        item.file ? item.file + ':' + selectionLabel(item.range) : item.question
                      }
                    >
                      {t('ui.chat.restore')} ↗
                    </button>
                  </article>
                ))}
              <div ref={newest}>
                {pending && (
                  <div className="clew-mini-card" data-testid="clew-pending">
                    <div className="clew-question">{pending.question}</div>
                    <div role="status" className="clew-live">
                      Clew · {t('ui.qa.' + pending.stage)}
                    </div>
                    <div className="clew-prose" aria-live="polite">
                      {pending.claims.map((c, i) => (
                        <div data-testid="clew-live-claim" key={i}>
                          <SimpleMarkdown text={c.text} />
                          <button
                            className="clew-text-btn"
                            type="button"
                            onClick={() => onOpenCitation(c.file, c.line)}
                          >
                            {c.file.split('/').pop()}:{c.line} ↗
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {!pending && trace && (
                  <div className="clew-mini-card" data-testid="clew-trace-narrative">
                    <div data-testid={current ? 'clew-qa-item' : undefined}>
                      <div className="clew-question">{current?.question ?? trace.goal}</div>
                      <div className="clew-analysis-mode">
                        {t(trace.telemetry.agentEnhanced ? 'ui.qa.model' : 'ui.qa.static')}
                        {trace.telemetry.agentEnhanced &&
                          trace.modelRoute &&
                          ' · ' + trace.modelRoute.model}{' '}
                        {trace.telemetry.fallbackReason &&
                          t(`ui.qa.reason.${trace.telemetry.fallbackReason}`)}
                      </div>
                      {trace.partial && <p role="status">{t('ui.qa.partial')}</p>}
                      {trace.intent === 'flow' && !trace.logicSteps.length && (
                        <p role="status">{t('ui.graph.missing')}</p>
                      )}
                      {current && trace.logicSteps.length > 0 && (
                        <button
                          type="button"
                          className="clew-text-btn"
                          data-testid="clew-reopen"
                          onClick={() => onRestore(current)}
                        >
                          {t('ui.chat.restore')} ↗
                        </button>
                      )}
                      <div className="clew-prose">
                        {trace.notes?.length ? (
                          <>
                            <small>{t('ui.qa.review')}</small>
                            {trace.notes.map((note, i) => {
                              const saved = annotations.find(
                                (a) =>
                                  a.file === note.file &&
                                  a.startLine === note.line &&
                                  a.body === note.text,
                              );
                              return (
                                <div className="clew-note-preview" key={i}>
                                  <button
                                    type="button"
                                    className="clew-text-btn"
                                    onClick={() => onOpenCitation(note.file, note.line)}
                                  >
                                    {note.file}:{note.line} ↗
                                  </button>
                                  <MarkdownNote text={note.text} />
                                  <button
                                    type="button"
                                    className="clew-btn"
                                    data-testid="clew-save-ai"
                                    disabled={saving || !!saved}
                                    onClick={async () => {
                                      setSaving(true);
                                      try {
                                        await saveNote(note);
                                      } finally {
                                        setSaving(false);
                                      }
                                    }}
                                  >
                                    {t(saved ? 'ui.qa.saved' : 'ui.qa.save')}
                                  </button>
                                </div>
                              );
                            })}
                          </>
                        ) : trace.telemetry.agentEnhanced ? (
                          <MarkdownNote text={trace.narrative} />
                        ) : trace.nodes.length ? (
                          <div className="clew-item-sub">
                            {trace.nodes.length} {t('ui.qa.symbols')} · {trace.edges.length}{' '}
                            {t('ui.qa.edges')}
                          </div>
                        ) : (
                          t('ui.qa.reason.no_match')
                        )}
                      </div>
                      <div className="clew-pill-wrap">
                        {trace.citations.map((cit, idx) => (
                          <button
                            key={`${cit.file}:${cit.line}:${idx}`}
                            type="button"
                            className={`clew-citation-pill ${cit.verified ? 'verified' : ''}`}
                            onClick={() => onOpenCitation(cit.file, cit.line, cit.symbolName)}
                            title={cit.file}
                            data-testid="clew-citation-pill"
                          >
                            {cit.verified ? '✓ ' : '? '}
                            {cit.file.split('/').pop()}:{cit.line}
                          </button>
                        ))}
                      </div>
                    </div>
                    <details className="clew-chat-details">
                      <summary>{t('ui.chat.details')}</summary>
                      <div>{trace.retrievalTerms.join(' · ')}</div>
                      <div className="clew-telemetry-line">
                        {trace.telemetry.filesRead} {t('ui.qa.filesRead')} · ~
                        {trace.telemetry.estimatedTokens} tok ·{' '}
                        {trace.telemetry.cacheHit
                          ? t('ui.cacheHit')
                          : `${trace.telemetry.durationMs}ms`}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            </div>
            <ChatComposer
              input={composerRef}
              text={questionInput}
              change={setQuestionInput}
              submit={onSubmitQuestion}
              t={t}
              busy={qaLoading}
              context={context}
              clear={clearContext}
              model={modelRoute}
              onModel={onModelChange}
            />
          </div>
        )}

        <NotesPanel
          {...notes}
          active={activeTab === 'annotations'}
          t={t}
          onOpenCitation={onOpenCitation}
        />

        {activeTab === 'evidence' && (
          <div className="clew-evidence-pane" data-testid="clew-evidence-pane">
            {activeReferenceSymbol && (
              <div className="clew-section">
                <div className="clew-section-title">
                  {t('ui.evidence.referencesFor')} `{activeReferenceSymbol}` ({references.length})
                </div>
                {references.length === 0 ? (
                  <p className="clew-empty-hint">{t('ui.noResults')}</p>
                ) : (
                  references.map((ref, idx) => (
                    <button
                      key={`${ref.file}:${ref.line}:${idx}`}
                      type="button"
                      className="clew-list-item-btn"
                      onClick={() => onOpenCitation(ref.file, ref.line, activeReferenceSymbol)}
                    >
                      <div className="clew-section-header">
                        <span className="clew-mono">
                          {ref.file}:{ref.line}
                        </span>
                        <span className="clew-badge-subtle">{t('ui.kind.' + ref.kind)}</span>
                      </div>
                      <div className="clew-item-sub clew-mono">{ref.lineText.trim()}</div>
                    </button>
                  ))
                )}
              </div>
            )}

            <div className="clew-section" data-testid="clew-git-history">
              <div className="clew-section-title">{t('ui.reader.gitHistory')}</div>
              {lineCommits.length === 0 ? (
                <p className="clew-empty-hint">{t('ui.reader.noGitHistory')}</p>
              ) : (
                lineCommits.map((c) => (
                  <div key={c.sha} className="clew-mini-card">
                    <div className="clew-section-header">
                      <span className="clew-mono">{c.shortSha}</span>
                      <span className="clew-item-sub">{c.date.slice(0, 10)}</span>
                    </div>
                    <div className="clew-item-title">{c.subject}</div>
                    <div className="clew-item-sub">{c.author}</div>
                  </div>
                ))
              )}
            </div>

            <div className="clew-section">
              <div className="clew-section-title">{t('ui.evidence.edgesTitle')}</div>
              {!trace || trace.edges.length === 0 ? (
                <p className="clew-empty-hint">{t('ui.evidence.empty')}</p>
              ) : (
                trace.edges.map((edge) => (
                  <div key={edge.id} className="clew-mini-card">
                    <div className="clew-section-header">
                      <span className="clew-mono">{edge.label ?? t('ui.edge')}</span>
                      <span className="clew-badge-subtle">
                        {t('ui.confidence.' + edge.confidence)}
                      </span>
                    </div>
                    {edge.file && edge.line && (
                      <button
                        type="button"
                        className="clew-link-row"
                        onClick={() => onOpenCitation(edge.file!, edge.line!)}
                      >
                        {edge.file}:{edge.line}
                      </button>
                    )}
                    {edge.evidenceSnippet && (
                      <pre className="clew-code-snippet">{edge.evidenceSnippet}</pre>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
