import { ReadingGuide, type GuideProps } from './ReadingGuide.js';
import { selectionLabel, type SourceSelection } from '../source-selection.js';
import { ModelPicker } from './ModelPicker.js';
import type { PendingAnswer } from '../analysis-stream.js';
import { useState, useEffect } from 'react';
import type {
  AnnotationRecord,
  LineCommitInfo,
  ModelRoute,
  ReferenceHit,
  TraceGraph,
} from '@clew/shared/contracts';
import { SimpleMarkdown } from './SimpleMarkdown.js';

export type RightTab = 'guide' | 'qa' | 'annotations' | 'evidence';

export interface QaExchange {
  id: string;
  question: string;
  trace: TraceGraph;
  file: string;
  range: SourceSelection;
}

interface RightDrawerProps {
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
  annotations: AnnotationRecord[];
  draftAnnotationRange: { file: string; startLine: number; endLine: number } | null;
  onCreateAnnotation: (body: string, title?: string) => void;
  onCancelDraftAnnotation: () => void;
  onUpdateAnnotation: (
    id: string,
    patch: { status?: AnnotationRecord['status']; replyBody?: string; body?: string },
  ) => void;
  onDeleteAnnotation: (id: string) => void;
  onRevalidateAnnotations: () => void;
  references: ReferenceHit[];
  activeReferenceSymbol: string | null;
  lineCommits: LineCommitInfo[];
}

export function RightDrawer({
  guide,
  composerRef,
  t,
  activeTab,
  context,
  modelRoute,
  onModelChange,
  onRestore,
  onTabChange,
  trace,
  pending,
  draftPrompt,
  clearDraft,
  clearContext,
  saveNote,
  qaHistory,

  onSubmitQuestion,
  onOpenCitation,
  annotations,
  draftAnnotationRange,
  onCreateAnnotation,
  onCancelDraftAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onRevalidateAnnotations,
  references,
  activeReferenceSymbol,
  lineCommits,
}: RightDrawerProps) {
  const [questionInput, setQuestionInput] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const qaLoading = !!pending;
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<{ id: string; body: string } | null>(null);
  useEffect(() => {
    if (activeTab !== 'annotations') setFilter('');
  }, [activeTab]);
  const filtered = annotations.filter((a) =>
    [a.title, a.file, a.body, a.anchorLineText, ...a.tags, t('ui.status.' + a.status)]
      .join(' ')
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );
  useEffect(() => {
    if (draftPrompt) {
      setQuestionInput((prev) => [prev, draftPrompt.text].filter(Boolean).join('\n'));
      clearDraft();
      composerRef.current?.focus();
    }
  }, [draftPrompt, clearDraft, composerRef]);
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
            {k === 'annotations' && annotations.length > 0 ? ` (${annotations.length})` : ''}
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
            <div className="clew-qa-scroll" key={pending ? 'pending' : trace?.traceId}>
              {!trace && !qaHistory.length && !qaLoading && (
                <div className="clew-qa-intro">
                  <p>{t('ui.qa.intro')}</p>
                  <small>{t('ui.qa.privacy')}</small>
                </div>
              )}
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
                    {trace.retrievalTerms.length > 0 && (
                      <div className="clew-item-sub">{trace.retrievalTerms.join(' · ')}</div>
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
                                <p>{note.text}</p>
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
                        <SimpleMarkdown text={trace.narrative} />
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
                  <div className="clew-telemetry-line">
                    {trace.telemetry.filesRead} {t('ui.qa.filesRead')} · ~
                    {trace.telemetry.estimatedTokens} tok ·{' '}
                    {trace.telemetry.cacheHit
                      ? t('ui.cacheHit')
                      : `${trace.telemetry.durationMs}ms`}
                  </div>
                </div>
              )}

              <div className="clew-qa-thread">
                {qaHistory
                  .filter((q) => q !== current)
                  .slice()
                  .reverse()
                  .map((item) => (
                    <button
                      type="button"
                      className="clew-list-item-btn"
                      key={item.id}
                      disabled={!!pending}
                      onClick={() => onRestore(item)}
                    >
                      <div className="clew-item-sub">
                        {item.file
                          ? item.file + ':' + selectionLabel(item.range)
                          : t('ui.qa.repository')}
                      </div>
                      {item.question}
                    </button>
                  ))}
              </div>
            </div>

            <form
              className="clew-qa-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (questionInput.trim()) {
                  onSubmitQuestion(questionInput.trim());
                  setQuestionInput('');
                }
              }}
            >
              <div className="clew-item-sub clew-mono" title={context}>
                {context}{' '}
                {clearContext && (
                  <button
                    type="button"
                    className="clew-text-btn"
                    onClick={clearContext}
                    title={t('ui.qa.repository')}
                  >
                    ×
                  </button>
                )}
              </div>
              <textarea
                ref={composerRef}
                maxLength={4000}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    if (!qaLoading) e.currentTarget.form?.requestSubmit();
                  }
                }}
                className="clew-textarea"
                rows={2}
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                aria-label={t('ui.qa.placeholder')}
                placeholder={t('ui.qa.placeholder')}
                data-testid="clew-qa-input"
              />
              <div className="clew-composer-controls">
                <ModelPicker
                  t={t}
                  selected={modelRoute}
                  onChange={onModelChange}
                  disabled={qaLoading}
                />
                <button
                  type="submit"
                  className="clew-btn clew-btn-primary"
                  disabled={qaLoading || !questionInput.trim()}
                  data-testid="clew-qa-submit"
                >
                  {qaLoading ? t('ui.qa.thinking') : t('ui.qa.askBtn')}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'annotations' && (
          <div className="clew-ann-pane" data-testid="clew-annotations-pane">
            <div className="clew-section-header">
              <span className="clew-section-title">{t('ui.annotations.title')}</span>
              <button type="button" className="clew-text-btn" onClick={onRevalidateAnnotations}>
                {t('ui.annotations.revalidate')}
              </button>
            </div>

            {annotations.length > 0 && (
              <input
                className="clew-input-sm"
                type="search"
                aria-label={t('ui.annotations.search')}
                placeholder={t('ui.annotations.search')}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            )}
            {filter && !filtered.length && <p>{t('ui.graph.noResults')}</p>}
            {draftAnnotationRange && (
              <form
                className="clew-mini-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (annBody.trim()) {
                    onCreateAnnotation(annBody.trim(), annTitle.trim() || undefined);
                    setAnnTitle('');
                    setAnnBody('');
                  }
                }}
              >
                <div className="clew-mono clew-item-sub">
                  {draftAnnotationRange.file}:{draftAnnotationRange.startLine}–
                  {draftAnnotationRange.endLine}
                </div>
                <input
                  type="text"
                  className="clew-input-sm"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder={t('ui.annotations.titlePlaceholder')}
                />
                <textarea
                  className="clew-textarea"
                  rows={3}
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  placeholder={t('ui.annotations.bodyPlaceholder')}
                  data-testid="clew-ann-body-input"
                />
                <div className="clew-btn-row">
                  <button
                    type="submit"
                    className="clew-btn clew-btn-primary"
                    disabled={!annBody.trim()}
                    data-testid="clew-ann-save-btn"
                  >
                    {t('ui.annotations.save')}
                  </button>
                  <button type="button" className="clew-btn" onClick={onCancelDraftAnnotation}>
                    {t('ui.cancel')}
                  </button>
                </div>
              </form>
            )}

            {annotations.length === 0 && !draftAnnotationRange ? (
              <p className="clew-empty-hint">{t('ui.annotations.empty')}</p>
            ) : (
              filtered.map((ann) => (
                <div
                  data-ai={ann.tags.includes('AI')}
                  id={'clew-note-' + ann.id}
                  tabIndex={-1}
                  key={ann.id}
                  className="clew-mini-card clew-note"
                  data-testid="clew-annotation-card"
                >
                  <div className="clew-section-header">
                    <button
                      type="button"
                      className="clew-link-row"
                      onClick={() => onOpenCitation(ann.file, ann.startLine)}
                    >
                      {ann.file.split('/').pop()}:{ann.startLine}–{ann.endLine}
                    </button>
                    <span className={`clew-status-pill status-${ann.status}`}>
                      {t('ui.status.' + ann.status)}
                    </span>
                  </div>
                  {ann.title && <div className="clew-item-title">{ann.title}</div>}
                  {ann.tags.includes('AI') && <small>✦ AI</small>}
                  {ann.anchorLineText && <pre>{ann.anchorLineText}</pre>}
                  {editing?.id === ann.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onUpdateAnnotation(ann.id, { body: editing.body.trim() });
                        setEditing(null);
                      }}
                    >
                      <textarea
                        className="clew-textarea"
                        value={editing.body}
                        onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                      />
                      <button type="submit" className="clew-btn" disabled={!editing.body.trim()}>
                        {t('ui.annotations.save')}
                      </button>
                      <button
                        type="button"
                        className="clew-text-btn"
                        onClick={() => setEditing(null)}
                      >
                        {t('ui.cancel')}
                      </button>
                    </form>
                  ) : (
                    <div className="clew-prose">{ann.body}</div>
                  )}
                  {ann.replies.map((rep) => (
                    <div key={rep.id} className="clew-ann-reply">
                      <span className="clew-mono">{t('ui.author.' + rep.author)}:</span> {rep.body}
                    </div>
                  ))}
                  <div className="clew-btn-row" style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      className="clew-btn-xs"
                      onClick={() => setEditing({ id: ann.id, body: ann.body })}
                    >
                      {t('ui.annotations.edit')}
                    </button>
                    <button
                      type="button"
                      className="clew-btn-xs"
                      onClick={() =>
                        onUpdateAnnotation(ann.id, {
                          status: ann.status === 'resolved' ? 'open' : 'resolved',
                        })
                      }
                    >
                      {ann.status === 'resolved'
                        ? t('ui.annotations.reopen')
                        : t('ui.annotations.resolve')}
                    </button>
                    <button
                      type="button"
                      className="clew-btn-xs"
                      onClick={() => onDeleteAnnotation(ann.id)}
                    >
                      {t('ui.delete')}
                    </button>
                  </div>
                  <form
                    className="clew-reply-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = replyDrafts[ann.id]?.trim();
                      if (text) {
                        onUpdateAnnotation(ann.id, { replyBody: text });
                        setReplyDrafts((prev) => ({ ...prev, [ann.id]: '' }));
                      }
                    }}
                  >
                    <input
                      type="text"
                      className="clew-input-xs"
                      value={replyDrafts[ann.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [ann.id]: e.target.value }))
                      }
                      placeholder={t('ui.annotations.replyPlaceholder')}
                    />
                  </form>
                </div>
              ))
            )}
          </div>
        )}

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
