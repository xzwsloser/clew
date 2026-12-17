import { useId, useMemo } from 'react';

import { useGraphCamera } from '../hooks/useGraphCamera.js';
import { useGraphLayout } from '../hooks/useGraphLayout.js';
import { NODE_HEIGHT, NODE_WIDTH, roundedRoute } from '../trace-view.js';
import {
  neighborhood,
  type architecture,
  type calls,
  locations,
  span,
  base,
  type Place,
} from '../study.js';

import type { StudyProps } from './StudyViews.js';

type DiagramProps = StudyProps & {
  map?: ReturnType<typeof architecture>;
  inspect: (index: number) => void;
  callMode: boolean;
  relations: ReturnType<typeof calls>;
  activeEdge: number;
  allCalls: boolean;
  showAll: (value: boolean) => void;
  focus?: Place;
  open: (p: Place) => void;
  selectEdge: (i: number) => void;
};
function layoutHeight(map: ReturnType<typeof architecture>, id: string, count: number) {
  return 52 + count * 45 + map.links.filter((l) => String(l.to) === id).length * 26;
}
export function Diagram({
  trace,
  t,
  active,
  visit,
  map,
  inspect,
  callMode,
  relations,
  activeEdge,
  allCalls,
  showAll,
  open,
  selectEdge,
  focus,
}: DiagramProps) {
  const marker = useId().replace(/:/g, '') + 'arrow';
  const { nodes, edges } = useMemo(() => {
    if (map)
      return {
        nodes: map.groups.map(({ id, name, indices }) => ({
          id,
          role: 'stage',
          width: 236,
          height: layoutHeight(map, id, indices.length),
          title: name,
          sub: indices.map((i) => '§' + (i + 1)).join(' · '),
          place: locations(trace, indices[0]!)[0],
        })),
        edges: map.links.map(({ from, to, structural }, i) => ({
          id: String(i),
          source: String(from),
          target: String(to),
          dashed: structural,
        })),
      };
    if (callMode) {
      const visible = allCalls ? relations : neighborhood(relations, activeEdge);
      const unique = new Map(visible.flatMap(({ src, dst }) => [src, dst]).map((n) => [n.id, n]));
      return {
        nodes: [...unique.values()].map((n) => ({
          id: n.id,
          role: n.role,
          title: n.label,
          sub: base(n),
          place: { node: n, line: n.startLine },
        })),
        edges: visible.map(({ edge }) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          dashed: edge.confidence === 'inferred_dynamic',
        })),
      };
    }
    return {
      nodes: trace.logicSteps.map((s, i) => ({
        id: String(i),
        role: s.after?.length ? 'stage' : 'entry',
        title: s.title,
        sub: s.module ?? String(i + 1),
        place: locations(trace, i)[0],
      })),
      edges: trace.logicSteps.flatMap((s, i) =>
        (s.after ?? [])
          .filter((j) => j < i)
          .map((j) => ({ id: j + '-' + i, source: String(j), target: String(i), dashed: false })),
      ),
    };
  }, [map, trace, callMode, relations, activeEdge, allCalls]);
  const layout = useGraphLayout(nodes, edges);
  const { camera, scale, fit, bindings } = useGraphCamera(
    layout.width,
    layout.height,
    trace.traceId,
  );
  const selected = map
    ? map.groups.find((g) => g.indices.includes(active))?.id
    : callMode
      ? focus?.node.id
      : String(active);
  return (
    <>
      <div className="clew-study-hint clew-study-zoom">
        {callMode && (
          <button
            type="button"
            className="clew-map-toggle"
            aria-pressed={allCalls}
            data-testid="clew-all-calls"
            onClick={() => showAll(!allCalls)}
          >
            {t(allCalls ? 'ui.graph.neighbors' : 'ui.graph.all')} · {relations.length}
          </button>
        )}
        <span>
          {t(map ? 'ui.study.inspect' : callMode ? 'ui.study.legend' : 'ui.graph.aiSteps')}
        </span>
        {(
          [
            ['zoomOut', '−', () => scale(0.8)],
            ['reset', Math.round(camera.zoom * 100) + '%', fit],
            ['zoomIn', '+', () => scale(1.25)],
          ] as const
        ).map(([label, icon, fn]) => (
          <button
            type="button"
            className="clew-map-toggle"
            key={label}
            title={t('ui.graph.' + label)}
            aria-label={t('ui.graph.' + label)}
            onClick={fn}
          >
            {icon}
          </button>
        ))}
      </div>
      <div className="clew-graph-viewport" {...bindings}>
        <svg
          width="100%"
          height="100%"
          className="clew-graph-svg"
          aria-label={t(
            map ? 'ui.study.architecture' : callMode ? 'ui.study.calls' : 'ui.study.flow',
          )}
        >
          <defs>
            <marker id={marker} markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto">
              <path d="M0 0 L7 3.5 L0 7Z" fill="var(--clew-text-secondary)" />
            </marker>
          </defs>
          <g transform={'translate(' + camera.x + ',' + camera.y + ') scale(' + camera.zoom + ')'}>
            {edges.map((e) => {
              const i = relations.findIndex((r) => r.edge.id === e.id);
              const d = roundedRoute(layout.edgeRoutes[e.id] ?? []);
              const link = map?.links[Number(e.id)];
              const rel = callMode ? relations[i] : undefined;
              const click = () => {
                if (link) inspect(link.target);
                if (rel) {
                  selectEdge(i);
                  open({ node: rel.src, line: rel.line });
                }
              };
              return (
                <g
                  key={e.id}
                  className="clew-link"
                  role={link || rel ? 'button' : undefined}
                  tabIndex={link || rel ? 0 : undefined}
                  onClick={click}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      click();
                    }
                  }}
                >
                  {link && (
                    <>
                      <title>{link.label}</title>
                      <path d={d} fill="none" stroke="transparent" strokeWidth="16" />
                    </>
                  )}
                  {rel && (
                    <>
                      <title>
                        {rel.src.label +
                          ':' +
                          rel.line +
                          ' → ' +
                          rel.dst.label +
                          ' · ' +
                          t('ui.confidence.' + rel.edge.confidence)}
                      </title>
                      <path d={d} fill="none" stroke="transparent" strokeWidth="16" />
                    </>
                  )}
                  <path
                    d={d}
                    stroke={
                      e.dashed
                        ? 'var(--clew-accent-inferred)'
                        : e.source === selected || e.target === selected
                          ? 'var(--clew-accent-verified)'
                          : 'var(--clew-text-secondary)'
                    }
                    strokeDasharray={e.dashed ? '6 4' : undefined}
                    strokeWidth="2"
                    fill="none"
                    markerEnd={'url(#' + marker + ')'}
                  />
                </g>
              );
            })}
            {map
              ? map.groups.map(({ id, name, indices }, n) => (
                  <foreignObject
                    key={id}
                    {...layout.positions[id]}
                    width={236}
                    height={layoutHeight(map, id, indices.length)}
                  >
                    <div className="clew-component" data-current={selected === id}>
                      <button
                        type="button"
                        role="button"
                        title={name}
                        onClick={() => inspect(indices[0]!)}
                      >
                        <b>{String(n + 1).padStart(2, '0')}</b> {name}
                      </button>
                      {indices.map((k) => {
                        const step = trace.logicSteps[k]!,
                          place = locations(trace, k)[0];
                        return (
                          <button
                            role="button"
                            type="button"
                            key={k}
                            data-testid="clew-component-step"
                            aria-pressed={active === k}
                            onClick={() => visit(k)}
                            title={step.insight ?? step.text}
                          >
                            {step.title}
                            <small>
                              {place && base(place.node)} · L{step.line} ↗
                            </small>
                          </button>
                        );
                      })}
                      {map.links
                        .filter((l) => String(l.to) === id)
                        .map((l, k) => (
                          <button
                            role="button"
                            type="button"
                            className="clew-payload"
                            key={k}
                            title={map.groups[l.from]!.name + ' → ' + name + ' · ' + l.label}
                            onClick={() => inspect(l.source)}
                          >
                            {l.structural ? '⇠' : '←'} {String(l.from + 1).padStart(2, '0')} ·{' '}
                            {l.label}
                          </button>
                        ))}
                    </div>
                  </foreignObject>
                ))
              : nodes.map(({ id, title, sub, place }, i) => (
                  <foreignObject
                    key={id}
                    {...layout.positions[id]}
                    width={NODE_WIDTH}
                    height={NODE_HEIGHT}
                  >
                    <button
                      type="button"
                      role="button"
                      className="clew-process"
                      aria-pressed={id === selected}
                      data-testid={callMode ? 'clew-call-node' : 'clew-logic-step'}
                      title={title + ' · ' + (place?.node.file ?? '')}
                      onClick={() => {
                        if (callMode && place) {
                          const chosen = relations[activeEdge];
                          if (chosen?.src.id !== id && chosen?.dst.id !== id)
                            selectEdge(
                              relations.findIndex((r) => r.src.id === id || r.dst.id === id),
                            );
                          open(place);
                        } else visit(i);
                      }}
                    >
                      <small>{sub}</small>
                      <strong>{title}</strong>
                      <small>
                        {place && (callMode ? span(place.node) : 'L' + place.line) + ' ↗'}
                      </small>
                    </button>
                  </foreignObject>
                ))}
          </g>
        </svg>
      </div>
    </>
  );
}
