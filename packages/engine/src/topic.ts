import type { SymbolRecord } from '@clew/shared';
import { posix } from 'node:path';
import { roleOf } from './atlas/boundaries.js';
import { conceptTerms, toTraceNode, type RetrievedSubgraph } from './graph.js';
import { verifyTraceEvidence, type ProposedTraceEdge } from './evidence-verifier.js';
import type { RepositoryIndex } from './symbol-index.js';

const normalize = (s: string) => s.toLowerCase().replaceAll('_', '');
function auxiliary(file: string) {
  return (
    roleOf(file) !== 'source' ||
    /(^|\/)(examples?|benchmark_[^/]*|fake[s_./]|mocks?[_./])/i.test(file)
  );
}

// Use real repository identifiers for the planning pass. Avoid filling the whole
// catalog with methods from one class or copies of an implementation in tests.
export function topicCatalog(index: RepositoryIndex, goal: string, limit = 48) {
  const terms = [
    ...new Set(
      [...(goal.match(/[a-zA-Z_][\w]{2,}/g) ?? []), ...conceptTerms(goal)]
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
  const exact = new Set((goal.match(/[a-zA-Z_]\w*/g) ?? []).map((t) => t.toLowerCase()));
  const qualified = new Set((goal.match(/[a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+/g) ?? []).map(normalize));
  const ranked: { symbol: SymbolRecord; score: number }[] = [];
  for (const symbol of index.symbolsById.values()) {
    const name = normalize(symbol.name),
      full = normalize(symbol.qualifiedName),
      file = normalize(symbol.file);
    let score = 0,
      best = 0;
    let hits = 0;
    const length = symbol.endLine - symbol.startLine;
    for (const term of terms) {
      const short = term.replace(/attention/g, 'attn');
      const relevance =
        name === term || full === term
          ? 110
          : name.includes(term)
            ? 85
            : full.includes(term)
              ? 70
              : name.includes(short)
                ? 65
                : file.includes(term) || file.includes(short)
                  ? 48
                  : 0;
      if (relevance) {
        hits++;
        score += relevance;
        best = Math.max(best, relevance);
      }
    }
    if (score)
      ranked.push({
        symbol,
        score:
          score * 0.55 +
          best * 0.45 +
          (exact.has(symbol.name.toLowerCase()) ? 12 : 0) +
          hits * 14 +
          (qualified.has(full) ? 85 : 0) +
          (file.includes('/' + name + '.') ? 4 : 0) +
          (hits > 1 && terms.every((t) => name.includes(t)) ? 15 : 0) +
          Math.min(10, Math.log2(1 + length) * 1.7) -
          Math.min(24, name.length * 0.95) -
          (auxiliary(symbol.file) ? 60 : 0),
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
  const runtime = items.filter((s) => !auxiliary(s.file));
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
  const hasRuntime = [...catalog, ...buckets.flat()].some((s) => !auxiliary(s.file));
  const seeds = new Map<string, SymbolRecord>();
  const add = (s?: SymbolRecord) => {
    if (s && seeds.size < 15 && !(hasRuntime && auxiliary(s.file) && !catalog.includes(s)))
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
    if (hasRuntime && (auxiliary(dst.file) || auxiliary(src.file))) return;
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
  const queue = [...seeds.values()].map((symbol) => ({ symbol, depth: 0 }));
  const queued = new Set(seeds.keys());
  for (const { symbol: s, depth } of queue) {
    let upstream = 0,
      downstream = 0;
    const calls = depth === 0 ? (index.callersByCalleeName.get(s.name) ?? []) : [];
    for (const call of calls) {
      if (upstream >= 3 || calls.length > 100) break;
      const caller = call.callerSymbolId && index.symbolsById.get(call.callerSymbolId);
      if (!caller || auxiliary(caller.file)) continue;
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
    // Follow repository-local implementation branches before unrelated global names.
    const candidates = [];
    const pkg = s.file.endsWith('.go') ? posix.dirname(s.file) : undefined;
    const imports = index.importsByFile.get(s.file) ?? [];
    for (const call of index.callSitesByFile.get(s.file) ?? []) {
      if (call.callerSymbolId !== s.id) continue;
      const targets = index.symbolsByName.get(call.calleeName) ?? [];
      const local = targets.filter((t) => {
        if (!pkg) return t.file === s.file || imports.some((i) => i.resolvedPath === t.file);
        const dir = posix.dirname(t.file);
        if (dir === pkg) return true;
        return (
          !!call.qualifier &&
          imports.some((i) => i.packageDir === dir && posix.basename(dir) === call.qualifier)
        );
      });
      const target =
        local.length === 1 ? local[0] : !pkg && targets.length === 1 ? targets[0] : undefined;
      if (!target || target.id === s.id || auxiliary(target.file)) continue;
      const priority =
        Number(target.file === s.file) * 12 +
        Number(pkg === posix.dirname(target.file)) * 5 +
        Number(local.length === 1) * 8 +
        Math.min(6, Math.log2(target.endLine - target.startLine + 1));
      candidates.push({ target, line: call.line, priority });
    }
    for (const { target, line } of candidates.sort((a, b) => b.priority - a.priority)) {
      if (!selected.has(target.id) && downstream >= (depth === 0 ? 6 : 3)) continue;
      const fresh = !selected.has(target.id);
      link(s, target, line);
      if (!selected.has(target.id)) continue;
      if (fresh) downstream++;
      if (depth < 2 && !queued.has(target.id)) {
        queue.push({ symbol: target, depth: depth + 1 });
        queued.add(target.id);
      }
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
