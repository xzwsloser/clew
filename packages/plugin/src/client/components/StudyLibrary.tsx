import { useEffect, useRef, useState } from 'react';
import type { Exchange } from '@clew/shared/contracts';
import { studyMatches, locations } from '../study.js';

export function StudyLibrary({
  items,
  t,
  close,
  choose,
}: {
  items: Exchange[];
  t: (key: string) => string;
  close: () => void;
  choose: (item: Exchange, index: number) => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [review, setReview] = useState(false);
  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const tr = (key: string) => t('ui.study.' + key);
  const results = items
    .map((item) => ({ item, matches: studyMatches(item.trace, item.checkpoint, query, review) }))
    .filter((r) => r.matches.length)
    .reverse();
  const flagged = items.reduce(
    (n, item) => n + (item.checkpoint?.marks.filter((m) => m === 'review').length ?? 0),
    0,
  );
  return (
    <dialog
      ref={modal}
      className="clew-library"
      aria-label={tr('library')}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <strong>{tr('library')}</strong>
        <button className="clew-btn-xs" aria-pressed={review} onClick={() => setReview(!review)}>
          {tr('reviewOnly')} · {flagged}
        </button>
        <button className="clew-btn-xs" onClick={close} aria-label={tr('close')}>
          ✕
        </button>
        <input
          className="clew-input-full"
          type="search"
          aria-label={tr('find')}
          placeholder={tr('find')}
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>
      {!results.length && <p role="status">{tr('noMatches')}</p>}
      {results.map(({ item, matches }) => {
        const { checkpoint, trace } = item;
        const selected = checkpoint?.active ?? 0;
        const index = matches.includes(selected) ? selected : matches[0]!;
        return (
          <section key={item.id}>
            <button className="clew-library-goal" onClick={() => choose(item, index)}>
              <strong>{item.question}</strong>
              <span>
                {checkpoint?.marks.filter((m) => m === 'read').length ?? 0}/
                {trace.logicSteps.length} ↗
              </span>
            </button>
            {matches.map((i) => {
              const step = trace.logicSteps[i]!;
              const p = locations(trace, i)[0];
              return (
                <button className="clew-library-row" key={i} onClick={() => choose(item, i)}>
                  <b>{i + 1}</b>
                  <span>
                    {step.title}
                    {p && (
                      <small>
                        {p.node.qualifiedName} · {p.node.file}:{p.line}
                      </small>
                    )}
                  </span>
                  <small>{tr(checkpoint?.marks[i] ?? 'unread')}</small>
                </button>
              );
            })}
          </section>
        );
      })}
    </dialog>
  );
}
