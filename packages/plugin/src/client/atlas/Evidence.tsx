import { useEffect, useState } from 'react';
import {
  AtlasPageSchema,
  ResolutionSchema,
  type AtlasPage,
  type AtlasQuery,
} from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';
import type { Translate } from './layout.js';

export function Pager({
  offset,
  total,
  set,
  t,
}: {
  offset: number;
  total: number;
  set: (n: number) => void;
  t: Translate;
}) {
  return total > 30 ? (
    <div className="atlas-pager">
      <button disabled={!offset} onClick={() => set(offset - 30)}>
        {t('prev')}
      </button>
      <span>
        {offset + 1}–{Math.min(offset + 30, total)} / {total}
      </span>
      <button disabled={offset + 30 >= total} onClick={() => set(offset + 30)}>
        {t('next')}
      </button>
    </div>
  ) : null;
}
export function Evidence({
  query,
  t,
  open,
  focus,
  ask,
}: {
  query: Omit<AtlasQuery, 'offset'>;
  t: Translate;
  open: (file: string, line: number) => void;
  focus: (id: string) => void;
  ask: (text: string) => void;
}) {
  const [offset, set] = useState(0);
  const [resolution, filter] = useState<AtlasQuery['resolution']>();
  const [retry, again] = useState(0);
  const [page, load] = useState<AtlasPage | null | undefined>();
  const request = JSON.stringify({ ...query, offset, resolution });
  useEffect(() => {
    const controller = new AbortController();
    load(undefined);
    const timer = setTimeout(
      () => {
        void callClewRpc<AtlasPage>('repo/atlas-page', JSON.parse(request), controller.signal).then(
          (result) => {
            if (controller.signal.aborted) return;
            const data = AtlasPageSchema.safeParse(result.ok && result.value);
            load(data.success ? data.data : null);
          },
        );
      },
      query.search ? 160 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request, retry, query.search]);
  return (
    <>
      {query.mode === 'imports' && !query.edge && (
        <select
          aria-label={t('resolution')}
          value={resolution ?? ''}
          onChange={(e) => {
            set(0);
            filter(ResolutionSchema.safeParse(e.target.value).data);
          }}
        >
          <option value="">{t('resolution')}</option>
          {ResolutionSchema.options.map((k) => (
            <option key={k} value={k}>
              {t(k)}
            </option>
          ))}
        </select>
      )}
      {page === undefined ? (
        <p role="status">{t('loading')}</p>
      ) : !page ? (
        <button onClick={() => again(retry + 1)}>{t('retry')}</button>
      ) : (
        <>
          <Pager {...{ offset, total: page.total, set, t }} />
          {!page.total && <p>{t('empty')}</p>}
          {page.rows.map((r, i) => (
            <div key={i} className="atlas-record">
              <button className="atlas-item" onClick={() => open(r.file, r.line)}>
                <strong>{r.label} ↗</strong>
                {r.file !== r.label && (
                  <small>
                    {r.file}:{r.line}
                  </small>
                )}
                {r.target && <small>→ {r.target}</small>}
                {r.kind && r.resolution && (
                  <small>
                    {t(r.kind)} · {t(r.resolution)}
                  </small>
                )}
              </button>
              <button
                onClick={() => ask(t('prompt') + ' ' + r.file + ':' + r.line + ' ' + r.label)}
              >
                {t('ask')}
              </button>
              {!query.module && !query.edge && (
                <button onClick={() => focus(r.module)}>
                  {t('locate')} · {r.module}
                </button>
              )}
            </div>
          ))}
        </>
      )}
    </>
  );
}
