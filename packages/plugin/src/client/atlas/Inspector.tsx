import type { Ask } from './layout.js';
import { useState } from 'react';
import type { AtlasOverview } from '@clew/shared/contracts';
import type { Link, Finding, Filter, Network, Translate } from './layout.js';
import { Evidence, Pager } from './Evidence.js';

interface Props {
  data: AtlasOverview;
  graph: Network;
  filter: Filter;
  focus?: string;
  edge?: Link;
  finding?: Finding;
  t: Translate;
  select: (id?: string) => void;
  inspect: (edge: Link) => void;
  show: (item: Finding) => void;
  open: (file: string, line: number) => void;
  ask: Ask;
}

type Tab = 'modules' | 'files' | 'imports' | 'links' | 'findings';

export function Inspector({
  data,
  graph,
  filter,
  focus,
  edge,
  finding,
  t,
  select,
  inspect,
  show,
  open,
  ask,
}: Props) {
  const [tab, change] = useState<Tab>(edge ? 'imports' : focus ? 'links' : 'modules');
  const [search, query] = useState('');
  const [offset, set] = useState(0);
  const unit = focus ? graph.byId.get(focus) : undefined;
  const peak = unit?.peak;
  const tabs: Tab[] = edge
    ? ['imports']
    : focus
      ? ['links', 'files', 'imports']
      : ['modules', 'files', 'links', 'imports', 'findings'];
  const matches = (s: string) => s.toLowerCase().includes(search.trim().toLowerCase());
  const members = new Set(finding?.modules);
  const modules = tab === 'modules' ? graph.modules.filter((m) => matches(m.label)) : [];
  const findings =
    tab === 'findings'
      ? data.findings.filter((f) => matches(t(f.kind)) || f.modules.some(matches))
      : [];
  const links =
    tab === 'links'
      ? graph.links.filter(
          (l) =>
            (finding?.kind === 'cycle'
              ? members.has(l.source) && members.has(l.target)
              : !focus || l.source === focus || l.target === focus) &&
            (matches(l.source) || matches(l.target)),
        )
      : [];
  const total = modules.length + findings.length + links.length;
  const page = <T,>(items: T[]) => items.slice(offset, offset + 30);
  const target = edge ? edge.source + ' → ' + edge.target : unit?.label;
  return (
    <aside aria-label={t('inspector')}>
      <div className="atlas-nav">
        {unit && (
          <>
            <button onClick={() => select()}>← {t('all')}</button>
            <strong>{target}</strong>
            {edge ? (
              <div className="atlas-tabs">
                {[edge.source, edge.target].map((id) => (
                  <button key={id} onClick={() => select(id)}>
                    {id} ↗
                  </button>
                ))}
              </div>
            ) : (
              <>
                <small>
                  {unit.fileCount} {t('files')} · {unit.lines} {t('lines')} · {unit.symbolCount}{' '}
                  {t('symbols')} · {t('fanIn')} {unit.fanIn} · {t('fanOut')} {unit.fanOut}
                </small>
                {peak && (
                  <button onClick={() => open(peak.file, peak.line)}>
                    {t('peak')} {peak.complexity} · {peak.name} ↗
                  </button>
                )}
              </>
            )}
            <button onClick={() => ask(t('prompt') + ' ' + target)}>{t('ask')}</button>
          </>
        )}
        <div className="atlas-tabs">
          {tabs.map((k) => (
            <button
              key={k}
              aria-pressed={tab === k}
              onClick={() => {
                change(k);
                query('');
                set(0);
              }}
            >
              {t(k)}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="clew-input-full"
          maxLength={180}
          aria-label={t('search' + tab)}
          placeholder={t('search' + tab)}
          value={search}
          onChange={(e) => {
            set(0);
            query(e.target.value);
          }}
        />
      </div>
      <div className="atlas-results" key={JSON.stringify([tab, search, offset])}>
        {tab === 'files' || tab === 'imports' ? (
          <Evidence
            query={{
              repoId: data.repoId,
              mode: tab,
              module: focus,
              edge: edge?.id,
              ...filter,
              search,
            }}
            t={t}
            open={open}
            focus={select}
            ask={ask}
          />
        ) : (
          <>
            {tab === 'findings' && <p>{t('findingsHelp')}</p>}
            {finding && (
              <p>
                {t(finding.kind)} · {finding.score}
              </p>
            )}
            <Pager {...{ offset, total, set, t }} />
            {!total && <p>{t('empty')}</p>}
            {page(modules).map((m) => (
              <button key={m.id} className="atlas-item" onClick={() => select(m.id)}>
                <strong>{m.label}</strong>
                <small>
                  {m.fileCount} {t('files')} · {t('fanIn')} {m.fanIn} · {t('fanOut')} {m.fanOut}
                </small>
              </button>
            ))}
            {page(links).map((l) => (
              <button key={l.id} className="atlas-item" onClick={() => inspect(l)}>
                <strong>
                  {l.source} → {l.target}
                </strong>
                <small>
                  {l.weight} {t('imports')}
                </small>
              </button>
            ))}
            {page(findings).map((f) => (
              <button key={JSON.stringify(f)} className="atlas-item" onClick={() => show(f)}>
                <strong>
                  {t(f.kind)} · {f.score}
                </strong>
                <small>{f.modules.join(' · ')}</small>
              </button>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
