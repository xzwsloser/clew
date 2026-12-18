import { useState, useEffect } from 'react';
import { z } from 'zod';
import { callClewRpc } from '../api.js';
import type { Place } from '../study.js';
import { tokenizeCodeLine } from '../syntax-highlight.js';

const Excerpt = z.object({
  path: z.string(),
  lines: z.array(z.object({ number: z.number().int().positive(), text: z.string() })).max(7),
});
type Lines = z.infer<typeof Excerpt>['lines'];

export function StudyExcerpt({
  place,
  repoId,
  saved,
  open,
  tr,
}: {
  place: Place;
  repoId: string;
  saved?: string;
  open: (place: Place) => void;
  tr: (key: string) => string;
}) {
  const { node, line } = place;
  const [lines, set] = useState<Lines | null>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    set(undefined);
    const startLine = Math.max(node.startLine, line - 3),
      endLine = Math.min(node.endLine, line + 3);
    void callClewRpc(
      'file/read',
      { file: node.file, repoId, startLine, endLine },
      ctrl.signal,
    ).then((r) => {
      if (ctrl.signal.aborted) return;
      const d = Excerpt.safeParse(r.ok && r.value);
      set(
        d.success &&
          d.data.path === node.file &&
          d.data.lines.some((l) => l.number === line) &&
          d.data.lines.every((l, i) => l.number === startLine + i && l.number <= endLine)
          ? d.data.lines
          : null,
      );
    });
    return () => ctrl.abort();
  }, [node.file, node.startLine, node.endLine, line, repoId, attempt]);
  const changed =
    saved &&
    lines &&
    lines
      .find((l) => l.number === line)
      ?.text.trim()
      .slice(0, 500) !== saved;
  return (
    <>
      {(!lines || changed) && saved && <code className="clew-excerpt">{saved}</code>}
      {changed && <p role="alert">{tr('changed')}</p>}
      {lines === null ? (
        <button className="clew-btn" onClick={() => retry(attempt + 1)}>
          {tr('retrySource')}
        </button>
      ) : lines ? (
        <div className="clew-close-code">
          {lines.map((l) => (
            <button
              type="button"
              key={l.number}
              data-current={l.number === line}
              onClick={() => open({ node, line: l.number })}
            >
              <i>{l.number}</i>
              <code>
                {tokenizeCodeLine(l.text.slice(0, 1000), node.language).map((token, i) => (
                  <span key={i} className={'clew-tok-' + token.kind}>
                    {token.text}
                  </span>
                ))}
                {l.text.length > 1000 ? '…' : ''}
              </code>
            </button>
          ))}
        </div>
      ) : (
        <small role="status">{tr('loadingSource')}</small>
      )}
    </>
  );
}
