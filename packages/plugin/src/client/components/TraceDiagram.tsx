import { useId, useState } from 'react';
import type { TraceNode, TraceEdge, LogicStep } from '@clew/shared/contracts';
import { colors, NODE_HEIGHT, NODE_WIDTH, roundedRoute } from '../trace-view.js';
import type { GraphLayoutResult } from '../hooks/useGraphLayout.js';
import type { Camera } from '../graph-camera.js';

interface Props {
  nodes: TraceNode[];
  edges: TraceEdge[];
  path: string[];
  descriptions: LogicStep[];
  selected: string | null;
  layout: GraphLayoutResult;
  camera: Camera;
  t: (key: string) => string;
  select: (n: TraceNode) => void;
  jump: (file: string, line: number) => void;
  active: string | null;
  inspect: (e: TraceEdge | null) => void;
}

function clip(s: string, n: number) {
  let short = '',
    width = 0;
  for (const char of s) {
    width += char.codePointAt(0)! > 255 ? 2 : 1;
    if (width > n) return Array.from(short).slice(0, -1).join('') + '…';
    short += char;
  }
  return short;
}

export function TraceDiagram({
  nodes,
  edges,
  path,
  descriptions,
  selected,
  layout,
  camera,
  t,
  select,
  jump,
  inspect,
  active,
}: Props) {
  const prefix = useId().replace(/:/g, '');
  const [over, setOver] = useState<string | null>(null);

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const steps = new Map<string, number>();
  const neighbors = new Set<string>();
  for (const e of edges) {
    const i = path.indexOf(e.id);
    if (i >= 0) {
      if (!steps.has(e.source)) steps.set(e.source, i + 1);
      if (!steps.has(e.target)) steps.set(e.target, i + 2);
    }
    if (e.id === active || over === e.source || over === e.target) {
      neighbors.add(e.source);
      neighbors.add(e.target);
    }
  }
  return (
    <svg width="100%" height="100%" className="clew-graph-svg" aria-label={t('ui.graph.title')}>
      <defs>
        {Object.entries(colors).map(([kind, color]) => (
          <marker
            key={kind}
            id={prefix + kind}
            markerWidth="9"
            markerHeight="10"
            refX="8.5"
            refY="5"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0 L9 5 L0 10 L2 5 Z" fill={color} />
          </marker>
        ))}
      </defs>
      <g transform={`translate(${camera.x},${camera.y}) scale(${camera.zoom})`}>
        {edges.map((e) => {
          const pts = layout.edgeRoutes[e.id];
          if (!pts || pts.length < 2) return null;
          const d = roundedRoute(pts);
          const color = colors[e.confidence];
          const hot = active === e.id || over === e.source || over === e.target;
          const onPath = path.includes(e.id);
          const label =
            byId.get(e.source)?.label +
            ' → ' +
            byId.get(e.target)?.label +
            ' · ' +
            t('ui.confidence.' + e.confidence) +
            (e.file && e.line ? ' · ' + e.file + ':' + e.line : '');
          const canJump = Boolean(e.file && e.line);
          const open = () => {
            if (e.file && e.line) jump(e.file, e.line);
          };
          const hover = (v: boolean) => {
            inspect(v ? e : null);
          };
          return (
            <g
              key={e.id}
              className="clew-link"
              role={canJump ? 'button' : 'img'}
              aria-label={label}
              tabIndex={canJump ? 0 : undefined}
              data-edge-id={e.id}
              onMouseEnter={() => hover(true)}
              onMouseLeave={() => hover(false)}
              onFocus={() => hover(true)}
              onBlur={() => hover(false)}
              onClick={open}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                  ev.preventDefault();
                  open();
                }
              }}
              opacity={hot ? 1 : active || (over && byId.has(over)) ? 0.36 : onPath ? 1 : 0.78}
            >
              <title>{label}</title>
              <path
                d={d}
                fill="none"
                stroke="transparent"
                strokeWidth="16"
                pointerEvents="stroke"
              />
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={hot ? 3.6 : onPath ? 2.8 : 1.8}
                pointerEvents="none"
                strokeDasharray={
                  e.confidence === 'inferred_dynamic' || e.confidence === 'unverified'
                    ? '6 5'
                    : undefined
                }
                markerEnd={'url(#' + prefix + e.confidence + ')'}
              />
            </g>
          );
        })}
        {nodes.map((n) => {
          const p = layout.positions[n.id];
          if (!p) return null;
          const step = steps.get(n.id);
          const file = n.file.split('/').pop() ?? n.file;
          const action = descriptions.find((d) => d.nodeId === n.id);
          const called = byId.get(
            edges.find((e) => e.source === n.id && e.confidence === 'source_verified_call')
              ?.target ?? '',
          );
          const caption = action
            ? 'AI · ' + action.title
            : called
              ? t('ui.graph.calls') + ' ' + called.label
              : t('ui.kind.' + n.kind);
          const title =
            n.qualifiedName + ' · ' + t('ui.kind.' + n.kind) + ' · ' + n.file + ':' + n.startLine;
          const picked = selected === n.id;
          const icon =
            n.kind === 'function' ? 'ƒ' : n.kind === 'method' ? 'm' : n.kind[0]?.toUpperCase();
          return (
            <g
              key={n.id}
              data-node-id={n.id}
              role="button"
              aria-label={title}
              aria-pressed={picked}
              tabIndex={0}
              className="clew-symbol"
              transform={`translate(${p.x},${p.y})`}
              onClick={() => select(n)}
              onMouseEnter={() => setOver(n.id)}
              onMouseLeave={() => setOver(null)}
              onFocus={() => setOver(n.id)}
              onBlur={() => setOver(null)}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                  ev.preventDefault();
                  select(n);
                }
              }}
              opacity={neighbors.size && !neighbors.has(n.id) ? 0.53 : 1}
            >
              <title>
                {title} · {action?.text ?? caption}
              </title>
              <rect
                width={NODE_WIDTH}
                height={NODE_HEIGHT}
                rx={9}
                className={'clew-node-box' + (picked ? ' selected' : '')}
              />
              <g className={step ? 'clew-step' : 'clew-kind'}>
                <rect x={11} y={11} width={23} height={23} rx={6} />
                <text x={22.5} y={27} textAnchor="middle">
                  {step ?? icon}
                </text>
              </g>
              <text x={42} y={27} className="clew-node-title">
                {clip(n.label, 17)}
              </text>
              <text x={12} y={52} className="clew-node-action">
                {clip(caption, 25)}
              </text>
              <text x={12} y={73} className="clew-node-meta">
                {clip(file, 18)}:{n.startLine}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
