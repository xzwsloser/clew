import { useEffect, useState } from 'react';
import type { ArchitectureMap as ArchitectureMapData } from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';

interface Props {
  repoId: string;
  t: (key: string) => string;
  onJump: (file: string, line: number) => void;
}

export function ArchitectureMap({ repoId, t, onJump }: Props) {
  const [data, setData] = useState<ArchitectureMapData | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setData(null);
    setError('');
    setSelected(null);
    void callClewRpc<{ map: ArchitectureMapData }>('repo/architecture-map', { repoId })
      .then((result) => {
        if (!active) return;
        if (result.ok) setData(result.value.map);
        else setError(t('ui.archMap.loadFailed'));
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      active = false;
    };
  }, [repoId, retry, t]);
  if (error)
    return (
      <section className="clew-arch-map">
        <p role="alert">{error}</p>
        <button onClick={() => setRetry((value) => value + 1)}>{t('ui.retry')}</button>
      </section>
    );
  if (!data)
    return (
      <section className="clew-arch-map" aria-busy="true">
        {t('ui.graph.loading')}
      </section>
    );

  const columns = Math.max(1, Math.ceil(Math.sqrt(data.modules.length)));
  const width = columns * 230 + 30;
  const rows = Math.ceil(data.modules.length / columns);
  const height = rows * 130 + 30;
  const positions = new Map(
    data.modules.map((m, i) => [
      m.id,
      { x: 25 + (i % columns) * 230, y: 25 + Math.floor(i / columns) * 130 },
    ]),
  );
  const activeEdge = data.edges.find((e) => e.id === selected);
  const activeModule = data.modules.find((m) => m.id === selected);
  return (
    <section className="clew-arch-map" data-testid="clew-architecture-map">
      <header className="clew-arch-map-head">
        <div>
          <strong>{t('ui.archMap.title')}</strong>
          <small>{t('ui.archMap.description')}</small>
        </div>
        <div className="clew-arch-map-stats">
          {data.modules.length} {t('ui.archMap.modules')} · {data.edges.length}{' '}
          {t('ui.archMap.links')} · {data.resolvedImports} {t('ui.archMap.resolved')} ·{' '}
          {data.unresolvedImports} {t('ui.archMap.unresolved')}
        </div>
      </header>
      <div className="clew-arch-map-body">
        <div className="clew-arch-map-canvas">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t('ui.archMap.title')}>
            <defs>
              <marker
                id="clew-arch-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0 0L8 4L0 8Z" fill="currentColor" />
              </marker>
            </defs>
            {data.edges.map((edge) => {
              const a = positions.get(edge.source),
                b = positions.get(edge.target);
              if (!a || !b) return null;
              return (
                <path
                  key={edge.id}
                  className={'clew-arch-edge' + (selected === edge.id ? ' is-selected' : '')}
                  d={`M${a.x + 190} ${a.y + 43} C${(a.x + b.x) / 2 + 190} ${a.y + 43}, ${(a.x + b.x) / 2} ${b.y + 43}, ${b.x} ${b.y + 43}`}
                  markerEnd="url(#clew-arch-arrow)"
                  onClick={() => setSelected(edge.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${edge.source} → ${edge.target}`}
                />
              );
            })}
            {data.modules.map((module) => {
              const p = positions.get(module.id)!;
              return (
                <g
                  key={module.id}
                  className={'clew-arch-node' + (selected === module.id ? ' is-selected' : '')}
                  onClick={() => setSelected(module.id)}
                  role="button"
                  tabIndex={0}
                >
                  <rect x={p.x} y={p.y} width="190" height="86" rx="7" />
                  <text x={p.x + 12} y={p.y + 27} className="clew-arch-node-title">
                    {module.label.length > 24 ? `…${module.label.slice(-21)}` : module.label}
                  </text>
                  <text x={p.x + 12} y={p.y + 54}>
                    {module.fileCount} {t('ui.archMap.files')} · {module.symbolCount}{' '}
                    {t('ui.archMap.symbols')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <aside className="clew-arch-inspector">
          <strong>
            {activeEdge
              ? `${activeEdge.source} → ${activeEdge.target}`
              : (activeModule?.label ?? t('ui.archMap.selectHint'))}
          </strong>
          {activeEdge ? (
            <>
              <p>
                {activeEdge.weight} {t('ui.archMap.imports')} · {t('ui.archMap.staticEvidence')}
              </p>
              {activeEdge.evidence.map((e, i) => (
                <button
                  className="clew-arch-evidence"
                  key={`${e.file}:${e.line}:${i}`}
                  onClick={() => onJump(e.file, e.line)}
                >
                  {e.file}:{e.line}
                  <small>→ {e.targetFile}</small>
                </button>
              ))}
            </>
          ) : activeModule ? (
            <>
              <p>
                {activeModule.fileCount} {t('ui.archMap.files')} · {activeModule.symbolCount}{' '}
                {t('ui.archMap.symbols')}
              </p>
              {activeModule.files.map((file) => (
                <button className="clew-arch-evidence" key={file} onClick={() => onJump(file, 1)}>
                  {file}
                </button>
              ))}
            </>
          ) : (
            <p>{t('ui.archMap.hint')}</p>
          )}
          <small>{t('ui.archMap.caveat')}</small>
        </aside>
      </div>
    </section>
  );
}
