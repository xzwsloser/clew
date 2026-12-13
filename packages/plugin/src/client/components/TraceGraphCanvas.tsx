import { LogicFlow } from './LogicFlow.js';
import { useEffect, useMemo, useState } from 'react';
import type { EdgeConfidence, TraceEdge, TraceGraph, TraceNode } from '@clew/shared/contracts';
import { useGraphCamera } from '../hooks/useGraphCamera.js';
import { useGraphLayout } from '../hooks/useGraphLayout.js';
import { colors, traceView, type GraphMode } from '../trace-view.js';
import { TraceDiagram } from './TraceDiagram.js';

interface TraceGraphCanvasProps {
  t: (key: string) => string;
  trace: TraceGraph | null;
  selectedNodeId: string | null;
  onSelectNode: (node: TraceNode) => void;
  onJump: (file: string, line: number) => void;
  isLoading: boolean;
}

export function TraceGraphCanvas({
  t,
  trace,
  selectedNodeId,
  onSelectNode,
  onJump,
  isLoading,
}: TraceGraphCanvasProps) {
  const hasLogic =
    !!trace &&
    (trace.logicSteps.length > 0 ||
      trace.edges.some((e) => e.confidence === 'source_verified_call' && e.file && e.line));
  const [logic, setLogic] = useState(hasLogic);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !document.querySelector('.clew-root dialog[open],.clew-modal-backdrop')
      ) {
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [expanded]);
  const [requestedMode, setMode] = useState<GraphMode>(() => {
    if (!trace || trace.nodes.length <= 6) return 'all';
    if (trace.pathEdgeIds.length) return 'path';
    return selectedNodeId &&
      trace.edges.some((e) => e.source === selectedNodeId || e.target === selectedNodeId)
      ? 'neighbors'
      : 'all';
  });
  const [query, setQuery] = useState('');
  const [hidden, setHidden] = useState(new Set<EdgeConfidence>());
  const [filters, setFilters] = useState(false);
  const [edge, setEdge] = useState<TraceEdge | null>(null);
  const mode = requestedMode === 'neighbors' && !selectedNodeId ? 'all' : requestedMode;
  const focus = mode === 'neighbors' ? selectedNodeId : null;
  const { nodes, edges } = useMemo(
    () => traceView(trace, mode, focus, query, hidden),
    [trace, mode, focus, query, hidden],
  );
  const layout = useGraphLayout(nodes, edges);
  const { camera, fit, scale, bindings } = useGraphCamera(
    layout.width,
    layout.height,
    trace?.traceId,
  );
  if (isLoading && !trace)
    return (
      <div className="clew-graph-empty" data-testid="clew-graph-loading">
        {t('ui.graph.loading')}
      </div>
    );
  if (!trace?.nodes.length)
    return (
      <div className="clew-graph-empty" data-testid="clew-graph-empty">
        <div className="clew-empty-title">{t('ui.graph.emptyTitle')}</div>
        <p className="clew-empty-hint">{t('ui.graph.emptyDesc')}</p>
      </div>
    );
  const kinds = [...new Set(trace.edges.map((e) => e.confidence))];
  const filtered = Boolean(hidden.size || query);
  const clear = () => {
    setQuery('');
    setHidden(new Set());
  };
  const current = edge && edges.includes(edge) ? edge : null;
  const onlyKind =
    edges.length && edges.every((e) => e.confidence === edges[0]!.confidence)
      ? edges[0]!.confidence
      : null;
  const name = (id: string) => nodes.find((n) => n.id === id)?.label;
  return (
    <div
      className="clew-graph-shell"
      data-logic={logic}
      data-expanded={expanded}
      data-testid="clew-graph-canvas"
    >
      <div className="clew-graph-toolbar">
        <strong>{t('ui.graph.title')}</strong>
        <div className="clew-map-modes">
          {hasLogic && (
            <button
              type="button"
              aria-pressed={logic}
              data-testid="clew-mode-logic"
              onClick={() => {
                setLogic(true);
                setFilters(false);
                clear();
              }}
            >
              {t('ui.graph.logic')}
            </button>
          )}
          {(['all', 'neighbors', 'path'] as const).map((v) => {
            if (v === 'path' && !trace.pathEdgeIds.length) return null;
            if (v === 'neighbors' && !selectedNodeId) return null;
            return (
              <button
                key={v}
                type="button"
                data-testid={'clew-mode-' + v}
                aria-pressed={!logic && mode === v}
                title={t('ui.graph.' + v + 'Hint')}
                onClick={() => {
                  setLogic(false);
                  setMode(v);
                  clear();
                  setEdge(null);
                }}
              >
                {t('ui.graph.' + v)}
                {v === 'all' ? ' ' + trace.nodes.length : ''}
              </button>
            );
          })}
        </div>
        <button
          className="clew-map-toggle"
          type="button"
          hidden={logic}
          data-testid="clew-map-filter"
          aria-expanded={filters}
          onClick={() => setFilters(!filters)}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M1 4h14M3 8h10M6 12h4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          {t('ui.graph.filter')}
          {filtered ? ' •' : ''}
        </button>
        <button
          type="button"
          className="clew-map-toggle"
          title={t(expanded ? 'ui.graph.restore' : 'ui.graph.expand')}
          aria-label={t(expanded ? 'ui.graph.restore' : 'ui.graph.expand')}
          data-testid="clew-map-expand"
          aria-pressed={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
            <path
              d={
                expanded
                  ? 'M1 5h4V1m6 0v4h4M1 11h4v4m6 0v-4h4'
                  : 'M1 6V1h5m4 0h5v5M1 10v5h5m4 0h5v-5'
              }
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </button>
      </div>
      {filters && (
        <div className="clew-map-filters">
          <input
            className="clew-input-sm"
            type="search"
            aria-label={t('ui.graph.filterPlaceholder')}
            placeholder={t('ui.graph.filterPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {kinds.map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={!hidden.has(k)}
              className={'clew-conf-chip' + (!hidden.has(k) ? ' active' : '')}
              onClick={() =>
                setHidden((old) => {
                  const next = new Set(old);
                  if (next.has(k)) next.delete(k);
                  else next.add(k);
                  return next;
                })
              }
            >
              <span className="clew-conf-dot" style={{ background: colors[k] }} />
              {t('ui.confidence.' + k)}
            </button>
          ))}
          {filtered && (
            <button type="button" className="clew-text-btn" onClick={clear}>
              {t('ui.clear')}
            </button>
          )}
        </div>
      )}
      {logic && (
        <LogicFlow
          trace={trace}
          t={t}
          jump={(file, line) => {
            setExpanded(false);
            onJump(file, line);
          }}
        />
      )}
      <div className="clew-graph-viewport" {...bindings}>
        {!nodes.length ? (
          <div className="clew-graph-empty">
            {t('ui.graph.noResults')}
            <button type="button" className="clew-text-btn" onClick={clear}>
              {t('ui.clear')}
            </button>
          </div>
        ) : (
          <TraceDiagram
            nodes={nodes}
            edges={edges}
            selected={selectedNodeId}
            camera={camera}
            path={trace.pathEdgeIds}
            descriptions={trace.logicSteps}
            layout={layout}
            t={t}
            select={(node) => {
              setExpanded(false);
              onSelectNode(node);
            }}
            jump={(file, line) => {
              setExpanded(false);
              onJump(file, line);
            }}
            inspect={setEdge}
            active={current?.id ?? null}
          />
        )}
      </div>
      <div className="clew-map-footer">
        {!current && onlyKind && (
          <span className="clew-edge-key">
            <i style={{ background: colors[onlyKind] }} />
            {t('ui.confidence.' + onlyKind)}
          </span>
        )}
        {current ? (
          <span className="clew-map-hint" title={current.evidenceSnippet}>
            {current.line ? 'L' + current.line + ' · ' : ''}
            {t('ui.confidence.' + current.confidence)} · {name(current.source)} →{' '}
            {name(current.target)}
          </span>
        ) : (
          <span className="clew-map-hint" title={t('ui.graph.guide')}>
            {mode === 'path'
              ? t('ui.graph.pathHint')
              : edges.length
                ? t('ui.graph.direction')
                : t('ui.graph.noEdges')}
          </span>
        )}
        <div className="clew-zoom-controls">
          <button
            type="button"
            className="clew-btn-xs"
            title={t('ui.graph.zoomOut')}
            aria-label={t('ui.graph.zoomOut')}
            onClick={() => scale(0.8)}
          >
            −
          </button>
          <button
            type="button"
            className="clew-text-btn clew-mono"
            title={t('ui.graph.actual')}
            onClick={() => scale(1 / camera.zoom)}
          >
            {Math.round(camera.zoom * 100)}%
          </button>
          <button
            type="button"
            className="clew-btn-xs"
            title={t('ui.graph.zoomIn')}
            aria-label={t('ui.graph.zoomIn')}
            onClick={() => scale(1.25)}
          >
            +
          </button>
          <button type="button" className="clew-text-btn" onClick={fit}>
            {t('ui.graph.reset')}
          </button>
        </div>
      </div>
    </div>
  );
}
