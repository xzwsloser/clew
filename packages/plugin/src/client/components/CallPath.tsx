import type { TraceGraph } from '@clew/shared/contracts';

export function CallPath({
  trace,
  t,
  jump,
}: {
  trace: TraceGraph;
  t: (key: string) => string;
  jump: (file: string, line: number) => void;
}) {
  const nodes = new Map(trace.nodes.map((n) => [n.id, n]));
  const picked = trace.pathEdgeIds.length > 0;
  const edges = picked
    ? trace.pathEdgeIds.map((id) => trace.edges.find((e) => e.id === id))
    : trace.edges
        .filter(
          (e) => e.confidence === 'source_verified_call' || e.confidence === 'inferred_dynamic',
        )
        .slice(0, 6);
  if (!edges.length) return null;
  return (
    <section className="clew-call-path">
      <div className="clew-section-title">{t(picked ? 'ui.qa.path' : 'ui.qa.calls')}</div>
      {edges.map((edge, i) => {
        if (!edge?.file || !edge.line) return null;
        const { file, line } = edge;
        return (
          <button
            key={edge.id}
            type="button"
            onClick={() => jump(file, line)}
            title={file + ':' + line}
          >
            <span>{i + 1}</span>
            <div>
              <strong>
                {nodes.get(edge.source)?.label} → {nodes.get(edge.target)?.label}
              </strong>
              <small>
                {file.split('/').pop()}:{line} · {t('ui.confidence.' + edge.confidence)}
              </small>
            </div>
          </button>
        );
      })}
    </section>
  );
}
