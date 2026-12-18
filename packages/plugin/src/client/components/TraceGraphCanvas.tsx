import { CloseReading, type ReadingProps } from './CloseReading.js';
import { Diagram } from './StudyDiagram.js';
import { useEffect, useMemo, useState } from 'react';
import type { TraceGraph } from '@clew/shared/contracts';
import { architecture, calls, locations, span, anchor, base, type Place } from '../study.js';
import { renderInline } from './SimpleMarkdown.js';
import { Modules, Sequence } from './StudyViews.js';

interface Props extends ReadingProps {
  initialStep?: number;
  trace: TraceGraph | null;
  t: (key: string) => string;
  ask: (text: string) => void;
  isLoading: boolean;
  onJump: (file: string, line: number, symbol: string, start: number, end: number) => void;
}
type Mode = 'closeReading' | 'architecture' | 'modules' | 'flow' | 'calls' | 'sequence';
export function TraceGraphCanvas({ trace, t, isLoading, onJump, ask, ...reading }: Props) {
  if (!trace || (!trace.logicSteps.length && !(trace.study && trace.nodes.length)))
    return (
      <div className="clew-graph-empty" data-testid="clew-graph-empty">
        {t(isLoading ? 'ui.graph.loading' : 'ui.graph.emptyDesc')}
      </div>
    );
  return <Study {...reading} ask={ask} trace={trace} t={t} onJump={onJump} />;
}
function Study({
  trace,
  t,
  onJump,
  ask,
  ...reading
}: Omit<Props, 'trace' | 'isLoading'> & { trace: TraceGraph }) {
  const [mode, setMode] = useState<Mode>(
    !trace.logicSteps.length
      ? 'calls'
      : reading.initialStep !== undefined || reading.checkpoint
        ? 'closeReading'
        : trace.study
          ? 'architecture'
          : 'flow',
  );
  const [active, setActive] = useState(reading.initialStep ?? reading.checkpoint?.active ?? 0);
  const [allCalls, showAll] = useState(false);
  const [expanded, expand] = useState(false);
  const [focus, setFocus] = useState<Place>();
  const [relation, setRelation] = useState(0);
  const relations = useMemo(() => calls(trace), [trace]);
  const current = relations[relation];
  const step = trace.logicSteps[active];
  const map = useMemo(() => architecture(trace), [trace]);
  const group = map.groups.find((g) => g.indices.includes(active));
  const diagram = mode === 'architecture' || mode === 'calls' || mode === 'flow';
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  function open(place: Place) {
    if (mode === 'calls') {
      const owner = trace.logicSteps.findIndex((_, i) =>
        locations(trace, i).some((p) => p.node.id === place.node.id),
      );
      if (owner >= 0) setActive(owner);
    } else {
      const related = relations.findIndex(
        (r) => r.src.id === place.node.id || r.dst.id === place.node.id,
      );
      if (related >= 0) setRelation(related);
    }
    const { node, line } = place;
    setFocus(place);
    expand(false);
    onJump(node.file, line, node.qualifiedName, node.startLine, node.endLine);
  }
  function visit(i: number, place = locations(trace, i)[0]) {
    setActive(i);
    if (place) open(place);
  }
  const props = { trace, t, active, visit };
  const sources = locations(trace, active);
  return (
    <section className="clew-graph-shell" data-expanded={expanded} data-testid="clew-graph-canvas">
      <div className="clew-graph-toolbar clew-study-tabs">
        <div className="clew-map-modes">
          {(['architecture', 'closeReading', 'modules', 'flow', 'calls', 'sequence'] as const).map(
            (key) => (
              <button
                type="button"
                key={key}
                disabled={key !== 'calls' && !step}
                data-testid={'clew-view-' + key}
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
              >
                {t('ui.study.' + key)}
              </button>
            ),
          )}
        </div>
        <button
          type="button"
          className="clew-map-toggle"
          onClick={() => expand(!expanded)}
          aria-label={t(expanded ? 'ui.graph.restore' : 'ui.graph.expand')}
          title={t(expanded ? 'ui.graph.restore' : 'ui.graph.expand')}
        >
          {expanded ? '↙' : '↗'}
        </button>
      </div>
      {mode === 'closeReading' && step && (
        <CloseReading
          {...props}
          {...reading}
          select={setActive}
          open={open}
          askLine={(text, place) => {
            expand(false);
            reading.askLine(text, place);
          }}
        />
      )}
      {mode === 'modules' && (
        <Modules
          {...props}
          ask={(text) => {
            expand(false);
            ask(text);
          }}
        />
      )}
      {mode === 'sequence' && (
        <>
          <div className="clew-study-hint">{t('ui.study.inferred')}</div>
          <Sequence {...props} />
        </>
      )}
      {diagram &&
        (mode === 'calls' && !current ? (
          <div className="clew-study-list">
            <p>{t('ui.study.empty')}</p>
            {trace.nodes
              .filter((n) => n.verified)
              .map((node) => (
                <div className="clew-study-stop" key={node.id}>
                  <button
                    type="button"
                    title={node.file}
                    onClick={() => open({ node, line: node.startLine })}
                  >
                    <b>{span(node)}</b>
                    <span>
                      {node.file} · {node.qualifiedName} ↗
                    </span>
                  </button>
                </div>
              ))}
          </div>
        ) : (
          <Diagram
            {...props}
            key={mode}
            map={mode === 'architecture' ? map : undefined}
            inspect={setActive}
            callMode={mode === 'calls'}
            relations={relations}
            activeEdge={relation}
            allCalls={allCalls}
            showAll={showAll}
            focus={focus}
            open={open}
            selectEdge={setRelation}
          />
        ))}
      {mode === 'calls' && current && (
        <div className="clew-process-info">
          <select
            aria-label={t('ui.study.calls')}
            value={relation}
            onChange={(e) => {
              const i = Number(e.target.value);
              setRelation(i);
              const r = relations[i]!;
              open({ node: r.src, line: r.line });
            }}
          >
            {relations.map(({ edge, src, dst, line }, i) => (
              <option value={i} key={edge.id}>
                {i + 1} · {src.label}:{line} → {dst.label} · {t('ui.confidence.' + edge.confidence)}
              </option>
            ))}
          </select>
          <div>
            <button
              type="button"
              className="clew-btn-xs"
              onClick={() => open({ node: current.src, line: current.line })}
            >
              {t('ui.study.site')} · {base(current.src)}:{current.line} ↗
            </button>
            <button
              type="button"
              className="clew-btn-xs"
              onClick={() => open({ node: current.dst, line: current.dst.startLine })}
            >
              {current.dst.label} · {span(current.dst)} ↗
            </button>
          </div>
        </div>
      )}
      {mode === 'architecture' && group && step && (
        <div className="clew-process-info clew-contract">
          <button
            className="clew-btn-xs"
            type="button"
            onClick={() => {
              expand(false);
              ask(
                group.name +
                  ' · ' +
                  step.title +
                  ' (' +
                  sources[0]?.node.qualifiedName +
                  ') ' +
                  t('ui.study.why'),
              );
            }}
          >
            {t('ui.study.ask')}
          </button>{' '}
          <strong>{group.name}</strong> · {renderInline(step.insight ?? step.text)}
          <div>
            {group.indices.map((i) => (
              <button type="button" className="clew-btn-xs" key={i} onClick={() => visit(i)}>
                {trace.logicSteps[i]!.title} · L{trace.logicSteps[i]!.line} ↗
              </button>
            ))}
          </div>
          {map.links.map((l, i) =>
            String(l.from) === group.id || String(l.to) === group.id ? (
              <button
                type="button"
                className="clew-transfer"
                key={i}
                onClick={() => setActive(String(l.from) === group.id ? l.target : l.source)}
              >
                {map.groups[l.from]?.name} → {map.groups[l.to]?.name} · {l.label}
              </button>
            ) : null,
          )}
        </div>
      )}
      {mode !== 'closeReading' &&
        mode !== 'architecture' &&
        mode !== 'modules' &&
        mode !== 'calls' &&
        step && (
          <div className="clew-process-info" data-testid="clew-process-info">
            <strong>{step.title}</strong> {renderInline(step.text)}
            <div>
              {sources.map(({ node, line }) => (
                <button
                  type="button"
                  className="clew-btn-xs"
                  key={node.id + line}
                  title={node.file}
                  onClick={() => visit(active, { node, line })}
                >
                  {node.qualifiedName} · {base(node)}:{anchor(node, line)} ↗
                </button>
              ))}
            </div>
          </div>
        )}
    </section>
  );
}
