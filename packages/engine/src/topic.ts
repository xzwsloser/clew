import type { SymbolRecord } from '@clew/shared';
import { toTraceNode, type RetrievedSubgraph } from './graph.js';
import { verifyTraceEvidence, type ProposedTraceEdge } from './evidence-verifier.js';
import type { RepositoryIndex } from './symbol-index.js';

const normalize = (s: string) => s.toLowerCase().replaceAll('_', '');
const auxiliary =
  /(^|\/)(tests?|benchmarks?|examples?|test_[^/]*|benchmark_[^/]*|[^/]*[._]test[.][^/]*)(\/|$)/i;

// Use real repository identifiers for the planning pass. Avoid filling the whole
// catalog with methods from one class or copies of an implementation in tests.
export function topicCatalog(index: RepositoryIndex, goal: string, limit = 48) {
  const terms = [
    ...new Set(
      (goal.match(/[a-zA-Z_][\w]{2,}/g) ?? [])
        .map(normalize)
        .filter(
          (t) =>
            t.length >= 3 &&
            ![
              'want',
              'learn',
              'about',
              'teach',
              'study',
              'the',
              'how',
              'does',
              'implementation',
              'understand',
              'explain',
              'please',
              'source',
              'code',
              'from',
              'and',
            ].includes(t),
        ),
    ),
  ].slice(0, 12);
  if (!terms.length) return [];
  const ranked: { symbol: SymbolRecord; score: number }[] = [];
  for (const symbol of index.symbolsById.values()) {
    const name = normalize(symbol.name),
      full = normalize(symbol.qualifiedName),
      file = normalize(symbol.file);
    let score = 0;
    for (const term of terms) {
      const short = term.replace(/attention/g, 'attn');
      score = Math.max(
        score,
        name === term
          ? 110
          : name.includes(term)
            ? 85
            : full.includes(term)
              ? 70
              : name.includes(short)
                ? 65
                : file.includes(term) || file.includes(short)
                  ? 48
                  : 0,
      );
    }
    if (score)
      ranked.push({
        symbol,
        score:
          score -
          (auxiliary.test(symbol.file) ? 38 : 0) +
          (symbol.endLine > symbol.startLine ? 4 : 0),
      });
  }
  ranked.sort((a, b) => b.score - a.score);
  const counts = new Map<string, number>(),
    items: SymbolRecord[] = [];
  for (const { symbol } of ranked) {
    const n = counts.get(symbol.file) ?? 0;
    if (n >= 4) continue;
    items.push(symbol);
    counts.set(symbol.file, n + 1);
    if (items.length >= limit) break;
  }
  const runtime = items.filter((s) => !auxiliary.test(s.file));
  return runtime.length && !/test|benchmark|example/i.test(goal) ? runtime : items;
}

export function retrieveTopic(
  index: RepositoryIndex,
  catalog: SymbolRecord[],
  choices: number[],
  terms: string[],
): RetrievedSubgraph {
  const picks = choices.flatMap((i) => catalog[i] ?? []);
  const buckets = terms.slice(0, 6).map((t) => topicCatalog(index, t, 6));
  const hasRuntime = [...catalog, ...buckets.flat()].some((s) => !auxiliary.test(s.file));
  const seeds = new Map<string, SymbolRecord>();
  const add = (s?: SymbolRecord) => {
    if (s && seeds.size < 15 && !(hasRuntime && auxiliary.test(s.file) && !catalog.includes(s)))
      seeds.set(s.id, s);
  };
  add(catalog[0]);
  picks.slice(0, 6).forEach(add);
  for (let i = 0; i < 4; i++) {
    for (const b of buckets) add(b[i]);
    add(catalog[i + 1]);
  }
  const selected = new Map(seeds);
  const proposed = new Map<string, ProposedTraceEdge>();
  function link(src: SymbolRecord, dst: SymbolRecord, line: number) {
    if (hasRuntime && (auxiliary.test(dst.file) || auxiliary.test(src.file))) return;
    if (src.id === dst.id || proposed.size >= 48) return;
    if (selected.size >= 30 && (!selected.has(src.id) || !selected.has(dst.id))) return;
    selected.set(src.id, src);
    selected.set(dst.id, dst);
    proposed.set(JSON.stringify([src.id, dst.id, line]), {
      source: src.id,
      target: dst.id,
      line,
      file: src.file,
      label: dst.name,
    });
  }
  for (const s of seeds.values()) {
    let upstream = 0,
      downstream = 0;
    const calls = index.callersByCalleeName.get(s.name) ?? [];
    for (const call of calls) {
      if (upstream >= 3 || calls.length > 100) break;
      const caller = call.callerSymbolId && index.symbolsById.get(call.callerSymbolId);
      if (!caller || auxiliary.test(caller.file)) continue;
      if (
        caller.file !== s.file &&
        !selected.has(caller.id) &&
        !index.importsByFile.get(caller.file)?.some((i) => i.resolvedPath === s.file) &&
        (index.symbolsByName.get(s.name)?.length ?? 0) > 1
      )
        continue;
      link(caller, s, call.line);
      upstream++;
    }
    for (const call of index.callSitesByFile.get(s.file) ?? []) {
      if (call.callerSymbolId !== s.id) continue;
      const targets = index.symbolsByName.get(call.calleeName) ?? [];
      const local = targets.filter(
        (t) =>
          t.file === s.file ||
          index.importsByFile.get(s.file)?.some((i) => i.resolvedPath === t.file),
      );
      const target = local.length === 1 ? local[0] : targets.length === 1 ? targets[0] : undefined;
      if (!target || (!selected.has(target.id) && downstream >= 3)) continue;
      link(s, target, call.line);
      downstream++;
    }
  }
  const nodes = [...selected.values()].map((s) =>
    toTraceNode(s, seeds.has(s.id) ? 'entry' : 'intermediate'),
  );
  const verified = verifyTraceEvidence(index, nodes, [...proposed.values()]);
  return {
    ...verified,
    edges: verified.edges.filter(
      (e) => e.confidence === 'source_verified_call' || e.confidence === 'inferred_dynamic',
    ),
    seedSymbols: [...seeds.values()],
  };
}

// Supplement a definition with the densest implementation window. Only
// contiguous, numbered lines from the same symbol can enter a window.
export function studyWindow<T extends { number: number; text: string }>(
  body: T[],
  terms: string[],
  sites: number[],
) {
  const keywords = terms.map(normalize).filter((s) => s.length > 2);
  let best = -1,
    center = body.length - 1;
  for (const [i, line] of body.entries()) {
    const text = line.text.trim();
    if (!text || /^(#|\/\/|\*)/.test(text)) continue;
    const normalized = normalize(text);
    const matches = keywords.filter((t) => normalized.includes(t)).length;
    const score =
      matches * 4 +
      Number(sites.includes(line.number)) * 3 +
      Number(/\w\[|\breturn\b|\w+\(/.test(text)) +
      Number(/=|\/\/|%|\+|\*/.test(text));
    if (score > best) {
      best = score;
      center = i;
    }
  }
  const start = Math.max(0, Math.min(center - 8, body.length - 24));
  return body.slice(start, start + 24);
}
