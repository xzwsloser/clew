import type { ArchitectureMap } from '@clew/shared';

// Iterative Kosaraju traversal avoids overflowing the stack on long import chains.
export function findClusters(modules: ArchitectureMap['modules'], edges: ArchitectureMap['edges']) {
  const incoming = new Map<string, string[]>(),
    outgoing = new Map<string, string[]>();
  for (const m of modules) {
    incoming.set(m.id, []);
    outgoing.set(m.id, []);
  }
  for (const e of edges) {
    outgoing.get(e.source)!.push(e.target);
    incoming.get(e.target)!.push(e.source);
  }
  const seen = new Set<string>(),
    order: string[] = [];
  for (const m of modules) {
    const stack: [string, boolean][] = [[m.id, false]];
    while (stack.length) {
      const [id, done] = stack.pop()!;
      if (done) {
        order.push(id);
        continue;
      }
      if (seen.has(id)) continue;
      seen.add(id);
      stack.push([id, true]);
      for (const child of outgoing.get(id)!) if (!seen.has(child)) stack.push([child, false]);
    }
  }
  const findings: ArchitectureMap['findings'] = [];
  seen.clear();
  for (const id of order.reverse()) {
    if (seen.has(id)) continue;
    const members: string[] = [],
      stack = [id];
    while (stack.length) {
      const current = stack.pop()!;
      if (seen.has(current)) continue;
      seen.add(current);
      members.push(current);
      for (const parent of incoming.get(current)!) if (!seen.has(parent)) stack.push(parent);
    }
    if (members.length > 1)
      findings.push({ kind: 'cycle', modules: members.sort(), score: members.length });
  }
  for (const m of modules) {
    if (m.fanIn >= 4 && m.fanOut >= 4)
      findings.push({ kind: 'hub', modules: [m.id], score: m.fanIn + m.fanOut });
    if (m.peak && m.peak.complexity >= 12)
      findings.push({ kind: 'complexity', modules: [m.id], score: m.peak.complexity });
  }
  return findings.sort((a, b) => a.kind.localeCompare(b.kind) || b.score - a.score);
}
