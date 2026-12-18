import { useRef, useEffect } from 'react';
import { StudyExcerpt } from './StudyExcerpt.js';
import type { Checkpoint, CheckpointChange } from '@clew/shared/contracts';
import { calls, connections, locations, nextUnread, type Place } from '../study.js';
import { renderInline } from './SimpleMarkdown.js';
import type { StudyProps } from './StudyViews.js';

export interface ReadingProps {
  checkpoint?: Checkpoint;
  save?: (active: number, mark?: CheckpointChange['mark']) => void;
  stale: boolean;
  askLine: (text: string, place: Place) => void;
}

export function CloseReading({
  trace,
  t,
  active,
  select,
  open,
  checkpoint,
  save,
  stale,
  askLine,
}: StudyProps & ReadingProps & { select: (i: number) => void; open: (p: Place) => void }) {
  const tr = (key: string) => t('ui.study.' + key);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current
      ?.querySelector('[aria-current=step]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);
  const steps = trace.logicSteps;
  const step = steps[active]!;
  const marks = steps.map((_, i) => checkpoint?.marks[i] ?? 'unread');
  const count = marks.filter((m) => m === 'read').length;
  const places = locations(trace, active);
  const links = connections(trace, active);
  const sites = calls(trace).filter((c) =>
    places.some((p) => p.node.id === c.src.id || p.node.id === c.dst.id),
  );
  const next = nextUnread(marks, active);
  const review = marks.findIndex((m, i) => i !== active && m === 'review');
  function go(i: number) {
    select(i);
    save?.(i);
  }
  const src = (p: Place) => (
    <button type="button" className="clew-study-source" onClick={() => open(p)}>
      {p.node.file}:{p.line} ↗
    </button>
  );
  return (
    <div className="clew-close-reading">
      <nav ref={nav} aria-label={tr('closeReading')}>
        <strong>
          {tr('read')} · {count}/{steps.length}
        </strong>
        <progress max={steps.length} value={count} aria-label={tr('read')} />
        {steps.map((s, i) => (
          <button key={i} aria-current={active === i ? 'step' : undefined} onClick={() => go(i)}>
            <b>{i + 1}</b>
            <span>{s.title}</span>
            <small>{tr(marks[i]!)}</small>
          </button>
        ))}
      </nav>
      <article key={active}>
        {stale && <p role="alert">{tr('stale')}</p>}
        <small>
          {step.module && step.module + ' · '} {tr('interpretation')}
        </small>
        <h2>{step.title}</h2>
        <p>{renderInline(step.insight ?? step.text)}</p>
        {places[0] && (
          <StudyExcerpt
            repoId={trace.repoId}
            open={open}
            tr={tr}
            place={places[0]}
            saved={places[0].node.id === step.nodeId ? step.sourceLine : undefined}
          />
        )}
        {step.insight && <p>{renderInline(step.text)}</p>}
        {places.map((p) => (
          <div className="clew-close-place" key={JSON.stringify([p.node.id, p.line])}>
            {src(p)}
            <button className="clew-btn-xs" onClick={() => askLine(tr('whyLine'), p)}>
              {tr('whyButton')}
            </button>
            <button className="clew-btn-xs" onClick={() => askLine(tr('exampleLine'), p)}>
              {tr('example')}
            </button>
          </div>
        ))}
        {save ? (
          <div className="clew-close-actions">
            {(['read', 'review'] as const).map((mark) => (
              <button
                className="clew-btn"
                key={mark}
                aria-pressed={marks[active] === mark}
                onClick={() => save(active, marks[active] === mark ? 'unread' : mark)}
              >
                {tr(mark)}
              </button>
            ))}
            {next !== undefined && next !== active ? (
              <button className="clew-btn" onClick={() => go(next)}>
                {tr('nextUnread')} →
              </button>
            ) : review >= 0 && review !== active ? (
              <button className="clew-btn" onClick={() => go(review)}>
                {tr('review')} →
              </button>
            ) : count === steps.length ? (
              <strong>{tr('finished')}</strong>
            ) : null}
          </div>
        ) : (
          <small>{tr('noSave')}</small>
        )}
        {links.length > 0 && (
          <section>
            <h3>{tr('connected')}</h3>
            {links.map((l, i) => (
              <button key={i} className="clew-close-link" onClick={() => go(l.index)}>
                <b>{tr(l.kind)}</b>
                <span>{l.label}</span>
                <span>
                  {l.index + 1} · {steps[l.index]!.title} ↗
                </span>
              </button>
            ))}
          </section>
        )}
        {sites.length > 0 && (
          <details>
            <summary>
              {tr('callSites')} · {sites.length}
            </summary>
            {sites.map(({ src: caller, dst, edge, line }) => (
              <div className="clew-close-place" key={edge.id}>
                <small>{t('ui.confidence.' + edge.confidence)}</small>
                {src({ node: caller, line })}
                <button
                  className="clew-btn-xs"
                  onClick={() => open({ node: dst, line: dst.startLine })}
                >
                  → {dst.qualifiedName}
                </button>
              </div>
            ))}
          </details>
        )}
      </article>
    </div>
  );
}
