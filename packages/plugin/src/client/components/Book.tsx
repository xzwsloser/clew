import { useState, useEffect, useDeferredValue, useRef } from 'react';
import { NotebookSchema, type Notebook, type TraceGraph } from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';
import { sourceLink, type SourceRef } from '../book.js';
import { locations } from '../study.js';
import { MarkdownNote } from './MarkdownNote.js';

const blank = () => ({ id: crypto.randomUUID(), title: '', body: '' });
type Page = Notebook['pages'][number];
export function Book({
  repoId,
  drafts,
  visible,
  close,
  place,
  jump,
  trace,
  t,
}: {
  repoId: string;
  drafts: Map<string, Notebook>;
  visible: boolean;
  close: () => void;
  place?: SourceRef;
  jump: (ref: SourceRef) => void;
  trace: TraceGraph | null;
  t: (key: string) => string;
}) {
  const label = (k: string) => t('ui.book.' + k);
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLTextAreaElement>(null);
  const [book, setBook] = useState<Notebook | undefined>(() => drafts.get(repoId));
  const [selected, select] = useState('');
  const [query, search] = useState('');
  const [error, fail] = useState('');
  const [dirty, mark] = useState(() => drafts.has(repoId)),
    [saving, busy] = useState(false);
  const page = book?.pages.find((p) => p.id === selected) ?? book?.pages[0];
  const live = useDeferredValue(page?.body ?? '');
  useEffect(() => {
    if (!visible) return;
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, [visible]);
  useEffect(() => {
    if (!visible || book) return;
    const controller = new AbortController();
    void callClewRpc<Notebook>('book/get', { repoId }, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (!res.ok) return fail(res.error.message);
        const next = NotebookSchema.parse(res.value);
        if (!next.pages.length) next.pages.push(blank());
        setBook(next);
        fail('');
      })
      .catch((e: Error) => fail(e.message));
    return () => controller.abort();
  }, [visible, repoId, book]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function update(pages: Page[]) {
    if (book) {
      drafts.set(repoId, { ...book, pages });
      setBook({ ...book, pages });
      mark(true);
    }
  }
  function edit(patch: Partial<Page>) {
    if (book) update(book.pages.map((p) => (p === page ? { ...p, ...patch } : p)));
  }
  function insert(value: string) {
    const field = input.current;
    if (!field || !page) return;
    const start = field.selectionStart;
    const body = page.body.slice(0, start) + value + page.body.slice(field.selectionEnd);
    if (body.length > 100000) return fail('100 000 characters max');
    edit({ body });
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + value.length, start + value.length);
    });
  }
  async function save() {
    if (!book || saving || !dirty) return;
    busy(true);
    fail('');
    try {
      const res = await callClewRpc<Notebook>('book/save', book);
      if (!res.ok) return fail(res.error.message);
      const next = NotebookSchema.parse(res.value);
      setBook(next);
      drafts.delete(repoId);
      mark(false);
    } catch (e) {
      fail(String(e));
    } finally {
      busy(false);
    }
  }
  function report() {
    if (!trace) return;
    insert(
      [
        '',
        '## ' + trace.goal,
        '> ' + label('ai'),
        ...trace.logicSteps.map((s, i) => {
          const links = locations(trace, i).map(({ node, line }) =>
            sourceLink({ file: node.file, start: line, end: line }),
          );
          return [
            '### ' + s.title,
            s.insight ?? s.text,
            ...(s.insight ? [s.text] : []),
            links.join(' · '),
          ].join('\n\n');
        }),
      ].join('\n\n') + '\n',
    );
  }
  return (
    <dialog
      ref={dialog}
      className="clew-book"
      aria-label={label('open')}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          void save();
        }
      }}
    >
      <header>
        <strong>{label('open')}</strong>
        <span role="status">
          {error || (book ? (dirty ? label('draft') : label('saved')) : '…')}
        </span>
        <button
          className="clew-btn clew-btn-primary"
          disabled={!dirty || saving}
          onClick={() => void save()}
          data-testid="clew-book-save"
        >
          {label('save')}
        </button>
        <button className="clew-btn" onClick={close}>
          {label('back')} ↗
        </button>
      </header>
      {book && (
        <div className="clew-pages">
          <aside>
            <button
              className="clew-btn"
              disabled={saving || book.pages.length >= 200}
              onClick={() => {
                const p = blank();
                update([p, ...book.pages]);
                select(p.id);
                search('');
              }}
            >
              ＋ {label('new')}
            </button>
            <input
              type="search"
              placeholder={label('search')}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {book.pages
              .filter((p) => (p.title + ' ' + p.body).toLowerCase().includes(query.toLowerCase()))
              .map((p) => (
                <button key={p.id} aria-pressed={p === page} onClick={() => select(p.id)}>
                  {p.title || label('title')}
                </button>
              ))}
          </aside>
          {page && (
            <section key={page.id}>
              <input
                data-testid="clew-book-title"
                disabled={saving}
                placeholder={label('title')}
                value={page.title}
                maxLength={160}
                onChange={(e) => edit({ title: e.target.value })}
              />
              <nav>
                <button
                  className="clew-btn"
                  disabled={!place || saving}
                  title={place?.file}
                  data-testid="clew-book-link"
                  onClick={() => place && insert(sourceLink(place))}
                >
                  ＋ {label('insert')}
                  {place && ' · L' + place.start}
                </button>
                <button
                  className="clew-btn"
                  disabled={!trace?.logicSteps.length || saving}
                  title={trace?.goal}
                  onClick={report}
                >
                  {label('report')}
                </button>
                <button
                  className="clew-text-btn"
                  disabled={saving}
                  onClick={() => {
                    if (window.confirm(label('confirm')))
                      update(book.pages.filter((p) => p !== page));
                  }}
                >
                  {label('remove')}
                </button>
              </nav>
              <div className="clew-book-split">
                <label>
                  {label('edit')} · Markdown
                  <textarea
                    ref={input}
                    disabled={saving}
                    data-testid="clew-book-body"
                    maxLength={100000}
                    placeholder={label('placeholder')}
                    value={page.body}
                    onChange={(e) => edit({ body: e.target.value })}
                  />
                </label>
                <div>
                  {label('preview')}
                  <article>
                    <MarkdownNote
                      text={live}
                      onSource={(ref) => {
                        close();
                        jump(ref);
                      }}
                    />
                  </article>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </dialog>
  );
}
