import { useMemo, useState, type KeyboardEvent } from 'react';
import { useGraphCamera } from '../hooks/useGraphCamera.js';
import { wheel, point, type Link, type Network, type Finding, type Translate } from './layout.js';

interface Props {
  graph: Network;
  focus?: string;
  edge?: Link;
  finding?: Finding;
  t: Translate;
  select: (id?: string) => void;
  inspect: (edge: Link) => void;
}
function activate(e: KeyboardEvent, run: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    run();
  }
}
export function Wheel({ graph, focus, edge, finding, t, select, inspect }: Props) {
  const { camera, bindings, scale, fit } = useGraphCamera(720, 720, 'atlas');
  const [hover, setHover] = useState('');
  const { nodes, routes } = useMemo(
    () => wheel(graph, focus, edge, finding),
    [graph, focus, edge, finding],
  );
  const unit = focus && graph.byId.get(focus);
  return (
    <div className="atlas-stage">
      <div className="atlas-status">
        {nodes.length} / {graph.modules.length} {t('modules')} · {routes.length} /{' '}
        {graph.links.length} {t('links')}
      </div>
      <div className="clew-graph-viewport" {...bindings} onPointerLeave={() => setHover('')}>
        <svg width="100%" height="100%" className="clew-graph-svg" aria-label={t('title')}>
          <g transform={`translate(${camera.x},${camera.y}) scale(${camera.zoom})`}>
            <circle
              cx={360}
              cy={360}
              r={249}
              stroke="var(--clew-border-subtle)"
              fill="none"
              strokeDasharray="2 6"
            />
            {routes.map(({ link, path, selected, active, color, end }) => {
              const label = link.source + ' → ' + link.target + ' · ' + link.weight;
              const run = () => inspect(link);
              return (
                <g
                  key={link.id}
                  role="button"
                  tabIndex={-1}
                  aria-label={label}
                  onClick={run}
                  onKeyDown={(e) => activate(e, run)}
                  onPointerEnter={() => setHover(label)}
                  onPointerLeave={() => setHover('')}
                  className="atlas-route"
                  opacity={selected ? 1 : !active ? 0.07 : edge ? 0.24 : focus ? 0.8 : 0.44}
                >
                  <path d={path} stroke="transparent" strokeWidth={12} fill="none" />
                  <path
                    d={path}
                    fill="none"
                    stroke={color}
                    strokeWidth={selected ? 6 : 1.5 + Math.min(5, Math.log2(link.weight))}
                  />
                  {active && <circle cx={end[0]} cy={end[1]} r={selected ? 6 : 3} fill={color} />}
                </g>
              );
            })}
            {nodes.map(({ m, path, mid, bars, label, active, color }) => {
              const [x, y] = point(mid, 258);
              const flip = Math.cos(mid) < 0;
              const [px, py] = point(mid, 246);
              const run = () => select(focus === m.id ? undefined : m.id);
              const name = m.label.split('/').pop() || m.label;
              return (
                <g
                  className="atlas-sector"
                  key={m.id}
                  role="button"
                  aria-pressed={active}
                  aria-label={m.label}
                  tabIndex={0}
                  onKeyDown={(e) => activate(e, run)}
                  onClick={run}
                  onPointerEnter={() => setHover(m.label + ' · ' + m.fileCount + ' ' + t('files'))}
                  onPointerLeave={() => setHover('')}
                  onFocus={() => setHover(m.label)}
                  onBlur={() => setHover('')}
                >
                  <path d={path} fill="none" stroke="transparent" strokeWidth={40} />
                  <path
                    d={path}
                    stroke={color}
                    strokeWidth={active ? 25 : m.fanIn >= 4 && m.fanOut >= 4 ? 18 : 12}
                    fill="none"
                  />
                  <path d={bars} stroke={color} strokeWidth={2} />
                  {m.peak && m.peak.complexity >= 12 && (
                    <circle cx={px} cy={py} r={4} fill="var(--clew-accent-primary)" />
                  )}
                  {label && (
                    <text
                      transform={`translate(${x},${y}) rotate(${(mid * 180) / Math.PI + (flip ? 180 : 0)})`}
                      textAnchor={flip ? 'end' : 'start'}
                      dy="0.32em"
                    >
                      {name.length > 12 ? name.slice(0, 11) + '…' : name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <div className="atlas-caption">{hover || (unit ? unit.label : t('hint'))}</div>
      <div className="atlas-controls">
        <button onClick={() => scale(0.8)} aria-label={t('out')}>
          −
        </button>
        <button onClick={fit}>{t('fit')}</button>
        <button onClick={() => scale(1.25)} aria-label={t('in')}>
          ＋
        </button>
        <button
          onClick={() => {
            select();
            fit();
          }}
        >
          {t('reset')}
        </button>
      </div>
    </div>
  );
}
