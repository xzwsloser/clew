import type { AtlasOverview, AtlasQuery } from '@clew/shared/contracts';

export type Unit = AtlasOverview['modules'][number];
export type Finding = AtlasOverview['findings'][number];
export type Link = { id: string; source: string; target: string; weight: number };
export type Filter = Pick<AtlasQuery, 'language' | 'kind'>;
export type Ask = (text: string, source?: { file: string; line: number }) => void;
export type Translate = (key: string) => string;
export function network(data: AtlasOverview, filter: Filter) {
  const modules = data.modules.filter(
    (m) => !filter.language || m.languages.includes(filter.language),
  );
  const byId = new Map(modules.map((m) => [m.id, m]));
  const links: Link[] = [];
  for (const [a, b, weight, kinds, languages] of data.edges) {
    if (
      (filter.kind && !kinds.includes(filter.kind)) ||
      (filter.language && !languages.includes(filter.language))
    )
      continue;
    const source = data.modules[a]!.id,
      target = data.modules[b]!.id;
    if (byId.has(source) && byId.has(target))
      links.push({ id: JSON.stringify([source, target]), source, target, weight });
  }
  return { modules, links, byId };
}
export type Network = ReturnType<typeof network>;
const tau = Math.PI * 2;
export function point(a: number, r: number) {
  return [360 + Math.cos(a) * r, 360 + Math.sin(a) * r] as const;
}
function arc(start: number, end: number, r: number) {
  return (
    'M' +
    point(start, r) +
    ' A' +
    r +
    ' ' +
    r +
    ' 0 ' +
    Number(end - start > Math.PI) +
    ' 1 ' +
    point(end, r)
  );
}
function color(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ['#229e86', '#cb8746', '#559cb2', '#b27888', '#7ca662', '#bb9c4a', '#51988f'][h % 7]!;
}
export function wheel(graph: Network, focus?: string, edge?: Link, finding?: Finding) {
  const priority = new Set<string>();
  if (focus) priority.add(focus);
  if (edge) {
    priority.add(edge.source);
    priority.add(edge.target);
  }
  const members = new Set(finding?.modules);
  const touching = graph.links.filter((l) =>
    finding?.kind === 'cycle'
      ? members.has(l.source) && members.has(l.target)
      : !focus || l.source === focus || l.target === focus,
  );
  const add = (id: string) => {
    if (priority.size < 44 && graph.byId.has(id)) priority.add(id);
  };
  for (const e of touching) {
    add(e.source);
    add(e.target);
  }
  for (const id of members) add(id);
  for (const m of graph.modules) add(m.id);
  const visible = graph.links.filter((e) => priority.has(e.source) && priority.has(e.target));
  const relevant = new Set(touching);
  const links = [
    ...new Set([...(edge ? [edge] : []), ...visible.filter((e) => relevant.has(e)), ...visible]),
  ].slice(0, 160);
  const units = [...priority]
    .flatMap((id) => graph.byId.get(id) ?? [])
    .sort((a, b) => a.id.localeCompare(b.id));
  const weight = (m: Unit) =>
    1 + Math.log2(m.fileCount + 1) * 0.4 + (focus === m.id ? Math.min(10, units.length * 0.56) : 0);
  const sum = units.reduce((a, m) => a + weight(m), 0);
  let angle = -Math.PI / 2;
  const labels: number[] = [];
  const nodes = units.map((m) => {
    const span = (tau * weight(m)) / sum,
      gap = Math.min(0.018, span * 0.18);
    const start = angle + gap / 2,
      end = angle + span - gap / 2,
      mid = angle + span / 2;
    angle += span;
    const ticks = Math.min(m.fileCount, Math.max(1, Math.floor((end - start) * 55)));
    const bars = Array.from({ length: ticks }, (_, i) => {
      const a = start + ((end - start) * (i + 0.5)) / ticks;
      return 'M' + point(a, 214) + 'L' + point(a, 205);
    }).join('');
    const label =
      focus === m.id ||
      labels.every((a) => Math.abs(a - mid) > 0.27 && tau - Math.abs(a - mid) > 0.27);
    if (label) labels.push(mid);
    return {
      m,
      mid,
      color: color(m.id),
      path: arc(start, end, 230),
      bars,
      label,
      active: focus === m.id || members.has(m.id) || edge?.target === m.id,
    };
  });
  const byId = new Map(nodes.map((n) => [n.m.id, n]));
  const routes = links
    .flatMap((link) => {
      const a = byId.get(link.source),
        b = byId.get(link.target);
      if (!a || !b) return [];
      const selected = link.id === edge?.id;
      const incoming = focus === link.target;
      const from = a.mid + 0.012,
        to = b.mid - 0.012;
      const path =
        'M' + point(from, 201) + 'C' + point(from, 72) + ' ' + point(to, 72) + ' ' + point(to, 201);
      return [
        {
          link,
          path,
          selected,
          active: relevant.has(link),
          color: incoming ? 'var(--clew-accent-primary)' : a.color,
          end: point(to, 201),
        },
      ];
    })
    .reverse();
  return { nodes, routes };
}
