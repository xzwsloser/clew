import type { Ask } from '../atlas/layout.js';
import { useState, useEffect, useMemo } from 'react';
import {
  AtlasOverviewSchema,
  ImportKindSchema,
  SupportedLanguageSchema,
  type AtlasOverview,
} from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';
import { network, type Link, type Finding, type Filter, type Translate } from '../atlas/layout.js';
import { Wheel } from '../atlas/Wheel.js';
import { Inspector } from '../atlas/Inspector.js';

interface Props {
  repoId: string;
  t: Translate;
  onJump: (file: string, line: number) => void;
  ask: Ask;
}

export function ArchitectureMap(props: Props) {
  const [data, set] = useState<AtlasOverview | null>();
  const [retry, again] = useState(0);
  const { repoId } = props;
  useEffect(() => {
    const controller = new AbortController();
    set(undefined);
    void callClewRpc<{ map: AtlasOverview }>('repo/atlas', { repoId }, controller.signal).then(
      (r) => {
        if (controller.signal.aborted) return;
        const parsed = AtlasOverviewSchema.safeParse(r.ok && r.value?.map);
        set(parsed.success && parsed.data.repoId === repoId ? parsed.data : null);
      },
    );
    return () => controller.abort();
  }, [repoId, retry]);
  const t: Translate = (k) => props.t('ui.archMap.' + k);
  if (data === null)
    return (
      <p role="alert">
        {t('loadFailed')}{' '}
        <button className="clew-btn" onClick={() => again(retry + 1)}>
          {t('retry')}
        </button>
      </p>
    );
  if (!data) return <p role="status">{t('loading')}</p>;
  return <Atlas {...props} data={data} t={t} />;
}

type Selection = { focus?: string; edge?: Link; finding?: Finding };
export function Atlas({ data, t, ask, onJump }: Props & { data: AtlasOverview }) {
  const [expanded, expand] = useState(true);
  const [filter, update] = useState<Filter>({});
  const [selection, choose] = useState<Selection>({});
  const graph = useMemo(() => network(data, filter), [data, filter]);
  const select = (focus?: string) => choose({ focus });
  const inspect = (edge: Link) => choose({ edge, focus: edge.source });
  const change = (f: Filter) => {
    update(f);
    select();
  };
  const c = data.coverage;
  const languages = [...new Set(data.modules.flatMap((m) => m.languages))].sort();
  return (
    <section
      className="clew-atlas"
      data-expanded={expanded}
      data-testid="clew-architecture-map"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !(e.target instanceof HTMLSelectElement)) {
          if (selection.focus) select();
          else expand(false);
        }
      }}
    >
      <header>
        <strong>{t('title')}</strong>
        <select
          aria-label={t('language')}
          value={filter.language ?? ''}
          onChange={(e) =>
            change({ ...filter, language: SupportedLanguageSchema.safeParse(e.target.value).data })
          }
        >
          <option value="">{t('language')}</option>
          {languages.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select
          aria-label={t('kind')}
          value={filter.kind ?? ''}
          onChange={(e) =>
            change({ ...filter, kind: ImportKindSchema.safeParse(e.target.value).data })
          }
        >
          <option value="">{t('kind')}</option>
          {ImportKindSchema.options.map((k) => (
            <option key={k} value={k}>
              {t(k)}
            </option>
          ))}
        </select>
        <button onClick={() => expand(!expanded)}>{t(expanded ? 'restore' : 'expand')}</button>
      </header>
      <details className="atlas-coverage">
        <summary>
          {data.analyzedFiles} {t('source')} · {data.resolvedImports} {t('local')}
          {c.truncated && <strong> · {t('truncated')}</strong>}
          {c.invalidConfig && <strong> · {t('invalidConfig')}</strong>}
        </summary>
        <p>
          {(
            [
              'indexed',
              'skipped',
              'tests',
              'generated',
              'text',
              'fallback',
              'standard',
              'external',
              'missing',
              'unknown',
              'excluded',
            ] as const
          )
            .map((k) => t(k) + ' ' + c[k])
            .join(' · ')}{' '}
          · {t('measured')} {c.measured}/{c.functions}
        </p>
        {t('method')}
      </details>
      <div className="atlas-body">
        <Wheel {...{ graph, ...selection, t, select, inspect }} />
        <Inspector
          key={JSON.stringify([
            filter,
            selection.focus,
            selection.edge?.id,
            selection.finding?.kind,
          ])}
          {...{ data, graph, filter, ...selection, t, select, inspect }}
          open={onJump}
          show={(finding) => {
            update({});
            choose({ finding, focus: finding.modules[0] });
          }}
          ask={(text, source) => {
            expand(false);
            ask(text, source);
          }}
        />
      </div>
    </section>
  );
}
