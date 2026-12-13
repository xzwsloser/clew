import type { TraceGraph } from '@clew/shared/contracts';
import { useState } from 'react';

interface Props {
  trace: TraceGraph;
  t: (key: string) => string;
  jump: (file: string, line: number) => void;
}

export function LogicFlow({ trace, t, jump }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const byId = new Map(trace.nodes.map((node) => [node.id, node]));
  const ai = trace.logicSteps.length > 0;
  const steps = ai
    ? trace.logicSteps
    : trace.edges.flatMap((edge) => {
        const caller = byId.get(edge.source),
          callee = byId.get(edge.target);
        if (
          edge.confidence !== 'source_verified_call' ||
          !caller ||
          !callee ||
          edge.file !== caller.file ||
          !edge.line
        )
          return [];
        return [
          {
            nodeId: caller.id,
            line: edge.line,
            title: t('ui.graph.calls') + ' ' + callee.label,
            text: edge.evidenceSnippet?.trim() ?? '',
          },
        ];
      });
  return (
    <section className="clew-logic" data-testid="clew-logic">
      <div className="clew-logic-caption">
        {t(ai ? 'ui.graph.aiSteps' : 'ui.graph.staticSteps')}
      </div>
      <ol>
        {steps.map((step, i) => {
          const node = byId.get(step.nodeId);
          if (!node) return null;
          return (
            <li key={i}>
              <button
                type="button"
                aria-current={active === i ? 'step' : undefined}
                data-testid="clew-logic-step"
                title={node.file + ':' + step.line}
                onClick={() => {
                  setActive(i);
                  jump(node.file, step.line);
                }}
              >
                <span className="clew-logic-number">{ai ? i + 1 : 'ƒ'}</span>
                <span className="clew-logic-copy">
                  <span className="clew-logic-heading">
                    <strong>{step.title}</strong>
                    <code>{node.label}</code>
                    <small>
                      {node.file.split('/').pop()}:{step.line} ↗
                    </small>
                  </span>
                  {step.text && <span className={ai ? '' : 'clew-mono'}>{step.text}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
