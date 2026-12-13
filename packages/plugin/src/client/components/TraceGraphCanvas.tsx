import { useState, useEffect, useId, useMemo } from 'react';
import type { TraceGraph } from '@clew/shared/contracts';
import { useGraphCamera } from '../hooks/useGraphCamera.js';
import { useGraphLayout } from '../hooks/useGraphLayout.js';
import { NODE_HEIGHT, NODE_WIDTH, roundedRoute } from '../trace-view.js';

interface Props {
  trace: TraceGraph | null;
  t: (key: string) => string;
  isLoading: boolean;
  onJump: (file: string, line: number, symbol?: string) => void;
}

export function TraceGraphCanvas({ trace, t, isLoading, onJump }: Props) {
  if (!trace?.logicSteps.length)
    return (
      <div className="clew-graph-empty" data-testid="clew-graph-empty">
        {isLoading ? t('ui.graph.loading') : t('ui.graph.emptyDesc')}
      </div>
    );
  return <ProcessMap trace={trace} t={t} onJump={onJump} />;
}

function ProcessMap({
  trace,
  t,
  onJump,
}: Omit<Props, 'trace' | 'isLoading'> & { trace: TraceGraph }) {
  const [active, select] = useState(0);
  const [expanded, expand] = useState(false);
  const marker = useId().replace(/:/g, '') + 'arrow';
  const steps = trace.logicSteps;
  const { nodes, edges } = useMemo(
    () => ({
      nodes: steps.map((s, i) => ({ id: String(i), role: s.after?.length ? 'stage' : 'entry' })),
      edges: steps.flatMap((s, i) =>
        (s.after ?? [])
          .filter((j) => j < i)
          .map((j) => ({ id: j + '-' + i, source: String(j), target: String(i) })),
      ),
    }),
    [steps],
  );
  const layout = useGraphLayout(nodes, edges);
  const { camera, scale, fit, bindings } = useGraphCamera(
    layout.width,
    layout.height,
    trace.traceId,
  );
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const step = steps[active]!;
  function locations(i: number) {
    const s = steps[i]!;
    const unique = new Map<string, { file: string; line: number; symbol: string }>();
    for (const loc of [s, ...(s.locations ?? [])]) {
      const node = trace.nodes.find((n) => n.id === loc.nodeId);
      if (node)
        unique.set(node.file + ':' + loc.line, {
          file: node.file,
          line: loc.line,
          symbol: node.qualifiedName,
        });
    }
    return [...unique.values()];
  }
  function jump(loc: ReturnType<typeof locations>[number]) {
    expand(false);
    onJump(loc.file, loc.line, loc.symbol);
  }
  return (
    <section className="clew-graph-shell" data-expanded={expanded} data-testid="clew-graph-canvas">
      <div className="clew-graph-toolbar">
        <strong>{t('ui.graph.title')}</strong>
        <span className="clew-item-sub" style={{ marginRight: 'auto' }}>
          AI · {steps.length} {t('ui.graph.stages')}
        </span>
        {(
          [
            ['zoomOut', '−', () => scale(0.8)],
            ['reset', Math.round(camera.zoom * 100) + '%', fit],
            ['zoomIn', '+', () => scale(1.25)],
            [expanded ? 'restore' : 'expand', expanded ? '↙' : '↗', () => expand(!expanded)],
          ] as const
        ).map(([label, icon, click]) => (
          <button
            type="button"
            className="clew-map-toggle"
            key={label}
            title={t('ui.graph.' + label)}
            aria-label={t('ui.graph.' + label)}
            onClick={click}
          >
            {icon}
          </button>
        ))}
      </div>
      <div className="clew-graph-viewport" {...bindings}>
        <svg width="100%" height="100%" className="clew-graph-svg" aria-label={t('ui.graph.title')}>
          <defs>
            <marker id={marker} markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto">
              <path d="M0 0 L7 3.5 L0 7Z" fill="var(--clew-text-secondary)" />
            </marker>
          </defs>
          <g transform={`translate(${camera.x},${camera.y}) scale(${camera.zoom})`}>
            {edges.map((e) => (
              <path
                key={e.id}
                d={roundedRoute(layout.edgeRoutes[e.id] ?? [])}
                stroke={
                  e.source === String(active) || e.target === String(active)
                    ? 'var(--clew-accent-verified)'
                    : 'var(--clew-text-secondary)'
                }
                strokeWidth="2"
                fill="none"
                markerEnd={'url(#' + marker + ')'}
              />
            ))}
            {steps.map((s, i) => (
              <foreignObject
                key={i}
                {...layout.positions[i]}
                width={NODE_WIDTH}
                height={NODE_HEIGHT}
              >
                <button
                  type="button"
                  role="button"
                  className="clew-process"
                  aria-pressed={active === i}
                  data-testid="clew-logic-step"
                  title={s.title + ' · ' + s.text}
                  onClick={() => {
                    select(i);
                    const loc = locations(i)[0];
                    if (loc) jump(loc);
                  }}
                >
                  <small>
                    {String(i + 1).padStart(2, '0')} · {locations(i).length}{' '}
                    {t(locations(i).length === 1 ? 'ui.graph.source' : 'ui.graph.sources')}
                  </small>
                  <strong>{s.title}</strong>
                </button>
              </foreignObject>
            ))}
          </g>
        </svg>
      </div>
      <div className="clew-process-info" data-testid="clew-process-info">
        <strong>{step.title}</strong> {step.text}
        <div>
          {locations(active).map((loc) => (
            <button
              type="button"
              className="clew-btn-xs"
              title={loc.file}
              key={loc.file + loc.line}
              onClick={() => jump(loc)}
            >
              {loc.symbol} · {loc.file.split('/').pop()}:{loc.line} ↗
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
