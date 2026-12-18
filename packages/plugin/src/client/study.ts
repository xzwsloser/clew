import type { Checkpoint, TraceGraph, TraceNode } from '@clew/shared/contracts';

export type Place = { node: TraceNode; line: number };
export function locations(trace: TraceGraph, index: number) {
  const step = trace.logicSteps[index];
  const found = new Map<string, Place>();
  if (step)
    for (const loc of [step, ...(step.locations ?? [])]) {
      const node = trace.nodes.find((n) => n.id === loc.nodeId && n.verified);
      if (node && loc.line >= node.startLine && loc.line <= node.endLine)
        found.set(JSON.stringify([node.id, loc.line]), { node, line: loc.line });
    }
  return [...found.values()];
}
export const span = (node: TraceNode) =>
  'L' + node.startLine + (node.endLine > node.startLine ? '–' + node.endLine : '');
export const anchor = (node: TraceNode, line: number) =>
  node.startLine === node.endLine ? span(node) : span(node) + ' · L' + line;
export const base = (node: TraceNode) => node.file.split('/').pop()!;

export function interactions(trace: TraceGraph) {
  const actors = trace.logicSteps.map(
    (s, i) => s.module || locations(trace, i)[0]?.node.file.split('/').pop() || s.title,
  );
  const lanes = [...new Set(actors)];
  const events = trace.logicSteps.flatMap((s, i) =>
    (s.after ?? [])
      .filter((j) => j < i)
      .map((j) => ({
        from: lanes.indexOf(actors[j]!),
        to: lanes.indexOf(actors[i]!),
        source: j,
        target: i,
        label:
          s.inputs?.find((v) => v.from === j)?.label ||
          (s.after?.length === 1 && s.message) ||
          s.title,
      })),
  );
  return { lanes, events };
}

export function calls(trace: TraceGraph) {
  const nodes = new Map(trace.nodes.filter((n) => n.verified).map((n) => [n.id, n]));
  const important = new Set(
    trace.logicSteps.flatMap((_, i) => locations(trace, i).map((l) => l.node.id)),
  );
  const rank = (id: string) => Number(important.has(id));
  return trace.edges
    .flatMap((edge) => {
      const src = nodes.get(edge.source),
        dst = nodes.get(edge.target);
      if (
        !src ||
        !dst ||
        !edge.line ||
        edge.file !== src.file ||
        edge.line < src.startLine ||
        edge.line > src.endLine ||
        !['source_verified_call', 'inferred_dynamic'].includes(edge.confidence)
      )
        return [];
      return [
        {
          src,
          dst,
          edge,
          line: edge.line,
          score:
            2 * (rank(src.id) + rank(dst.id)) + Number(edge.confidence === 'source_verified_call'),
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}

// Keep one incoming and outgoing hop in focus. The full list remains accessible
// even when the graph consists of disconnected implementations.
export function neighborhood(relations: ReturnType<typeof calls>, index: number) {
  const current = relations[index];
  if (!current) return [];
  const before = relations.find((r) => r.dst.id === current.src.id && r.src.id !== current.dst.id);
  const after = relations.find((r) => r.src.id === current.dst.id && r.dst.id !== current.src.id);
  return [before, current, after].filter((r): r is typeof current => !!r);
}

// A logical component may consume data later from a component it feeds.
// Collapse responsibilities only after validating individual stage dependencies.
export function architecture(trace: TraceGraph) {
  const { lanes, events } = interactions(trace);
  const groups = lanes.map((name, id) => ({
    name,
    id: String(id),
    indices: trace.logicSteps.flatMap((s, i) =>
      (s.module || locations(trace, i)[0]?.node.file.split('/').pop() || s.title) === name
        ? [i]
        : [],
    ),
  }));
  const links = events.filter((e) => e.from !== e.to).map((e) => ({ ...e, structural: false }));
  const owner = (index: number) => groups.findIndex((g) => g.indices.includes(index));
  trace.logicSteps.forEach((step, target) => {
    for (const { provider: source, reason: label } of step.uses ?? []) {
      const from = owner(source),
        to = owner(target);
      if (
        from >= 0 &&
        from !== to &&
        !links.some((l) => l.from === from && l.to === to && l.label === label)
      )
        links.push({ source, target, from, to, label, structural: true });
    }
  });

  return { groups, links };
}

export function connections(trace: TraceGraph, active: number) {
  const links: { index: number; kind: 'input' | 'output' | 'uses' | 'usedBy'; label: string }[] =
    [];
  for (const e of interactions(trace).events) {
    if (e.target === active) links.push({ index: e.source, kind: 'input', label: e.label });
    if (e.source === active) links.push({ index: e.target, kind: 'output', label: e.label });
  }
  trace.logicSteps.forEach((step, index) => {
    for (const { provider, reason } of step.uses ?? []) {
      if (provider === index || !trace.logicSteps[provider]) continue;
      if (index === active) links.push({ index: provider, kind: 'uses', label: reason });
      if (provider === active) links.push({ index, kind: 'usedBy', label: reason });
    }
  });
  return links;
}
export function nextUnread(marks: string[], active: number) {
  for (let n = 1; n <= marks.length; n++) {
    const i = (active + n) % marks.length;
    if (marks[i] === 'unread') return i;
  }
}

export function studyMatches(
  trace: TraceGraph,
  checkpoint: Checkpoint | undefined,
  query: string,
  review: boolean,
) {
  const needle = query.trim().toLowerCase();
  return trace.logicSteps.flatMap((s, i) => {
    if (review && checkpoint?.marks[i] !== 'review') return [];
    if (!needle) return [i];
    const fields = [
      trace.goal,
      s.module,
      s.title,
      s.text,
      s.insight,
      ...locations(trace, i).flatMap((p) => [p.node.file, p.node.qualifiedName]),
    ];
    return fields.some((text) => text?.toLowerCase().includes(needle)) ? [i] : [];
  });
}
