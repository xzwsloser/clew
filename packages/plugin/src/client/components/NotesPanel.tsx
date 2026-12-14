import { MarkdownEditor, MarkdownNote } from './MarkdownNote.js';
import { useEffect, useRef, useMemo, useState } from 'react';
import type { AnnotationRecord } from '@clew/shared/contracts';
import { downloadNotes, filterNotes, type NoteStatus } from '../notebook.js';

export interface NotesProps {
  file: string | null;
  focus: { id: string } | null;
  annotations: AnnotationRecord[];
  draftAnnotationRange: { file: string; startLine: number; endLine: number } | null;
  onCreateAnnotation: (body: string, title?: string) => Promise<boolean>;
  onCancelDraftAnnotation: () => void;
  onUpdateAnnotation: (
    id: string,
    patch: { status?: AnnotationRecord['status']; replyBody?: string; body?: string },
  ) => Promise<boolean>;
  onDeleteAnnotation: (id: string) => void;
  onRevalidateAnnotations: () => void;
}
interface PanelProps extends NotesProps {
  active: boolean;
  t: (key: string) => string;
  onOpenCitation: (file: string, line: number) => void;
}
export function NotesPanel({
  active,
  t,
  file,
  focus,
  onOpenCitation,
  annotations,
  draftAnnotationRange,
  onCreateAnnotation,
  onCancelDraftAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onRevalidateAnnotations,
}: PanelProps) {
  const draftInput = useRef<HTMLTextAreaElement>(null);
  const [filter, setFilter] = useState('');
  const [status, setStatus] = useState<NoteStatus>('all');
  const [onlyFile, setOnlyFile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ id: string; body: string } | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<Record<string, { title: string; body: string }>>({});
  const key = JSON.stringify(draftAnnotationRange);
  const { title: annTitle, body: annBody } = drafts[key] ?? { title: '', body: '' };
  function changeDraft(patch: Partial<{ title: string; body: string }>) {
    setDrafts((prev) => ({ ...prev, [key]: { title: annTitle, body: annBody, ...patch } }));
  }
  function reset() {
    setFilter('');
    setStatus('all');
    setOnlyFile(false);
  }
  useEffect(() => {
    if (!focus) return;
    reset();
    const frame = requestAnimationFrame(() =>
      document.getElementById('clew-note-' + focus.id)?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [focus]);
  useEffect(() => {
    if (!file) setOnlyFile(false);
  }, [file]);
  useEffect(() => {
    if (active && draftAnnotationRange) draftInput.current?.focus();
  }, [active, draftAnnotationRange]);
  async function save(write: () => Promise<boolean>) {
    if (busy) return false;
    setBusy(true);
    try {
      return await write();
    } finally {
      setBusy(false);
    }
  }
  const filtered = useMemo(
    () => filterNotes(annotations, filter, status, onlyFile && file ? file : undefined),
    [annotations, filter, status, onlyFile, file],
  );
  return (
    <div hidden={!active} className="clew-ann-pane" data-testid="clew-annotations-pane">
      <div className="clew-section-header">
        <span className="clew-section-title">{t('ui.annotations.title')}</span>
        <button
          type="button"
          className="clew-text-btn"
          disabled={!file || busy}
          onClick={onRevalidateAnnotations}
        >
          {t('ui.annotations.revalidate')}
        </button>
      </div>

      {!!annotations.length && (
        <div className="clew-note-tools">
          <input
            className="clew-input-sm"
            type="search"
            value={filter}
            aria-label={t('ui.annotations.search')}
            placeholder={t('ui.annotations.search')}
            onChange={(e) => setFilter(e.target.value)}
          />
          <div>
            <button
              type="button"
              className="clew-btn-xs"
              disabled={!file}
              aria-pressed={onlyFile}
              data-testid="clew-note-file"
              onClick={() => setOnlyFile(!onlyFile)}
            >
              {t('ui.annotations.current')}
            </button>
            <select
              className="clew-select-xs"
              aria-label={t('ui.annotations.status')}
              data-testid="clew-note-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as NoteStatus)}
            >
              <option value="all">{t('ui.annotations.all')}</option>
              {(['open', 'resolved', 'stale'] as const).map((k) => (
                <option key={k} value={k}>
                  {t('ui.status.' + k)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <small>
              {filtered.length} / {annotations.length} · {t('ui.annotations.recent')}
            </small>
            <button
              type="button"
              disabled={!filtered.length}
              className="clew-text-btn"
              title={t('ui.annotations.exportHint')}
              data-testid="clew-export-notes"
              onClick={() => downloadNotes(filtered)}
            >
              {t('ui.annotations.export')}
            </button>
          </div>
        </div>
      )}
      {!filtered.length && !!annotations.length && (
        <button type="button" className="clew-text-btn" onClick={reset}>
          {t('ui.annotations.reset')}
        </button>
      )}
      <fieldset disabled={busy}>
        {draftAnnotationRange && (
          <form
            className="clew-mini-card"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                annBody.trim() &&
                (await save(() => onCreateAnnotation(annBody.trim(), annTitle.trim() || undefined)))
              ) {
                changeDraft({ title: '', body: '' });
                reset();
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
              onChange={(e) => changeDraft({ title: e.target.value })}
              placeholder={t('ui.annotations.titlePlaceholder')}
            />
            <MarkdownEditor
              key={key}
              t={t}
              inputRef={draftInput}
              value={annBody}
              onChange={(body) => changeDraft({ body })}
              testId="clew-ann-body-input"
            />
            <div className="clew-btn-row">
              <button
                type="submit"
                className="clew-btn clew-btn-primary"
                disabled={busy || !annBody.trim()}
                data-testid="clew-ann-save-btn"
              >
                {t('ui.annotations.save')}
              </button>
              <button
                type="button"
                className="clew-btn"
                onClick={() => {
                  changeDraft({ title: '', body: '' });
                  onCancelDraftAnnotation();
                }}
              >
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
                  {ann.file} · L{ann.startLine}
                  {ann.endLine !== ann.startLine ? '–' + ann.endLine : ''}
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
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (await save(() => onUpdateAnnotation(ann.id, { body: editing.body.trim() })))
                      setEditing(null);
                  }}
                >
                  <MarkdownEditor
                    t={t}
                    value={editing.body}
                    onChange={(body) => setEditing({ ...editing, body })}
                  />
                  <button type="submit" className="clew-btn" disabled={!editing.body.trim()}>
                    {t('ui.annotations.save')}
                  </button>
                  <button type="button" className="clew-text-btn" onClick={() => setEditing(null)}>
                    {t('ui.cancel')}
                  </button>
                </form>
              ) : (
                <MarkdownNote text={ann.body} />
              )}
              {ann.replies.map((rep) => (
                <div key={rep.id} className="clew-ann-reply">
                  <span className="clew-mono">{t('ui.author.' + rep.author)}:</span>{' '}
                  <MarkdownNote text={rep.body} />
                </div>
              ))}
              <div className="clew-btn-row" style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className="clew-btn-xs"
                  disabled={!!editing}
                  onClick={() => setEditing({ id: ann.id, body: ann.body })}
                >
                  {t('ui.annotations.edit')}
                </button>
                <button
                  type="button"
                  className="clew-btn-xs"
                  onClick={() =>
                    save(() =>
                      onUpdateAnnotation(ann.id, {
                        status: ann.status === 'resolved' ? 'open' : 'resolved',
                      }),
                    )
                  }
                >
                  {ann.status === 'resolved'
                    ? t('ui.annotations.reopen')
                    : t('ui.annotations.resolve')}
                </button>
                <button
                  type="button"
                  className="clew-btn-xs"
                  onClick={() => {
                    if (
                      window.confirm(
                        t('ui.annotations.confirm') + ' ' + ann.file + ':' + ann.startLine,
                      )
                    ) {
                      if (editing?.id === ann.id) setEditing(null);
                      onDeleteAnnotation(ann.id);
                    }
                  }}
                >
                  {t('ui.delete')}
                </button>
              </div>
              <form
                className="clew-reply-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const text = replyDrafts[ann.id]?.trim();
                  if (text && (await save(() => onUpdateAnnotation(ann.id, { replyBody: text })))) {
                    setReplyDrafts((prev) => ({ ...prev, [ann.id]: '' }));
                  }
                }}
              >
                <textarea
                  rows={2}
                  className="clew-textarea"
                  value={replyDrafts[ann.id] ?? ''}
                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [ann.id]: e.target.value })}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      (e.ctrlKey || e.metaKey) &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder={t('ui.annotations.replyPlaceholder')}
                />
                <button
                  className="clew-btn-xs"
                  type="submit"
                  disabled={!replyDrafts[ann.id]?.trim()}
                >
                  {t('ui.md.reply')}
                </button>
              </form>
            </div>
          ))
        )}
      </fieldset>
    </div>
  );
}
