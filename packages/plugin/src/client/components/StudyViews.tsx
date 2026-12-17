import { renderInline } from './SimpleMarkdown.js';
import type { TraceGraph } from '@clew/shared/contracts';
import { base, locations, interactions, anchor, type Place } from '../study.js';

export interface StudyProps {
  trace: TraceGraph;
  t: (key: string) => string;
  active: number;
  visit: (index: number, place?: Place) => void;
}
export function Modules({
  trace,
  t,
  active,
  visit,
  ask,
}: StudyProps & { ask: (text: string) => void }) {
  const groups = new Map<string, number[]>();
  trace.logicSteps.forEach((step, i) => {
    const node = locations(trace, i)[0]?.node;
    if (!node) return;
    const name = step.module || base(node);
    groups.set(name, [...(groups.get(name) ?? []), i]);
  });
  return (
    <div className="clew-study-list">
      <header>
        <small>
          {t('ui.study.course')} · {groups.size} {t('ui.study.parts')}
        </small>
        <h2>{trace.goal}</h2>
        {trace.questions?.length ? (
          <div className="clew-gaps">
            <strong>{t('ui.study.gaps')}</strong>
            {trace.questions.map((q, i) => (
              <button key={i} type="button" className="clew-prompt" onClick={() => ask(q)}>
                {q} ↗
              </button>
            ))}
          </div>
        ) : null}
      </header>
      {[...groups].map(([name, indices]) => (
        <article key={name}>
          <h3>{name}</h3>
          {indices.map((i) => {
            const s = trace.logicSteps[i]!;
            const places = locations(trace, i);
            return (
              <div key={i} className="clew-study-stop" data-active={i === active}>
                <button type="button" data-testid="clew-module" onClick={() => visit(i)}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  <span>
                    <strong>{s.title}</strong> {renderInline(s.insight ?? s.text)}
                    {s.sourceLine && <code className="clew-excerpt">{s.sourceLine}</code>}
                    {s.insight && <span>{renderInline(s.text)}</span>}
                  </span>
                </button>
                <div>
                  {places.map(({ node, line }) => (
                    <button
                      type="button"
                      className="clew-study-source"
                      key={node.id + line}
                      title={node.file + ':' + line}
                      onClick={() => visit(i, { node, line })}
                    >
                      {base(node)} · {node.qualifiedName} <b>{anchor(node, line)} ↗</b>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </article>
      ))}
    </div>
  );
}

export function Sequence({ trace, t, active, visit }: StudyProps) {
  const { lanes, events } = interactions(trace);
  if (!events.length) return <p className="clew-study-hint">{t('ui.study.noMessages')}</p>;
  return (
    <div className="clew-sequence">
      <div style={{ minWidth: lanes.length * 146 }}>
        <div className="clew-actors">
          {lanes.map((l) => (
            <strong key={l}>{l}</strong>
          ))}
        </div>
        {events.map(({ from, to, source, target, label }) => {
          const left = ((Math.min(from, to) + 0.5) / lanes.length) * 100;
          const width = (Math.abs(from - to) / lanes.length) * 100;
          return (
            <div className="clew-event" key={source + '-' + target}>
              {lanes.map((l) => (
                <i key={l} />
              ))}
              <button
                type="button"
                data-testid="clew-message"
                aria-pressed={target === active}
                title={lanes[from] + ' → ' + lanes[to] + ' · ' + trace.logicSteps[target]!.text}
                style={{
                  left: (from === to ? (from / lanes.length) * 100 : left) + '%',
                  width: (width || 100 / lanes.length) + '%',
                }}
                onClick={() => visit(target)}
              >
                <span>
                  {source + 1} → {target + 1} · {renderInline(label)}
                </span>
                {from === to ? <b>↩</b> : <b data-back={from > to}>{from > to ? '◀' : '▶'}</b>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
