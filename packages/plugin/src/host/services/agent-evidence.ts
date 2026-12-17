import {
  TraceGraphSchema,
  AnalysisIntentSchema,
  LogicStepSchema,
  type LogicStep,
  type TraceEdge,
} from '@clew/shared';
import { z } from 'zod';

const frameSchema = z.object({
  frame: z.object({
    chunk: z
      .union([z.string(), z.object({ type: z.literal('text-delta'), text: z.string() })])
      .optional(),
    text: z.string().optional(),
  }),
});

export function readTextDelta(event: unknown): string {
  const parsed = frameSchema.safeParse(event);
  if (!parsed.success) return '';
  const { chunk, text } = parsed.data.frame;
  return typeof chunk === 'string' ? chunk : (chunk?.text ?? text ?? '');
}

const claimsSchema = z
  .array(
    z.object({
      text: z.string().trim().min(1),
      file: z.string(),
      line: z.number().int().positive(),
    }),
  )
  .min(1)
  .max(20);

export interface SourceExcerpt {
  id?: string;
  file: string;
  content: string;
}

export function parseClaims(text: string, excerpts: SourceExcerpt[]) {
  try {
    const claims = claimsSchema.parse(JSON.parse(text));
    const supplied = new Set<string>();
    for (const excerpt of excerpts) {
      for (const line of excerpt.content.split('\n')) {
        const number = /^(\d+): /.exec(line)?.[1];
        if (number) supplied.add(`${excerpt.file}:${number}`);
      }
    }
    return claims.every((c) => supplied.has(`${c.file}:${c.line}`)) ? claims : null;
  } catch {
    return null;
  }
}

function json(text: string): unknown {
  try {
    return JSON.parse(text.trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi, ''));
  } catch {
    return null;
  }
}

export function parseTerms(text: string) {
  const plan = z
    .object({ terms: z.array(z.string().regex(/^[\p{L}\p{N}_]{2,80}$/u)).max(6) })
    .safeParse(json(text));
  return plan.success ? plan.data.terms : [];
}

// Preview the claims-first format only. A missing suffix is never accepted as a final answer.
export function previewClaims(text: string, excerpts: SourceExcerpt[]) {
  const start = /^\s*(?:```(?:json)?\s*)?\{\s*"claims"\s*:\s*\[/.exec(text);
  if (!start) return [];
  const claims = [];
  const entry = /\s*(\{(?:[^"{}]|"(?:[^"\\]|\\.)*")*\})\s*(,?)/gy;
  entry.lastIndex = start[0].length;
  while (claims.length < 20) {
    const match = entry.exec(text);
    if (!match) break;
    const claim = parseClaims('[' + match[1] + ']', excerpts)?.[0];
    if (!claim) break;
    claims.push(claim);
    if (!match[2]) break;
  }
  return claims;
}
const location = z.object({
  excerpt: z.number().int().nonnegative().optional(),
  file: z.string().min(1).optional(),
  line: z.number().int().positive(),
});
export function studyPlan(text: string) {
  const result = z
    .object({
      study: z.boolean().catch(false),
      picks: z.array(z.number().int().nonnegative()).max(8).catch([]),
    })
    .safeParse(json(text));
  return result.success ? result.data : { study: false, picks: [] };
}
const proposedStep = LogicStepSchema.pick({ title: true, text: true }).extend({
  ...location.shape,
  inputs: LogicStepSchema.shape.inputs.catch(undefined),
  module: LogicStepSchema.shape.module.catch(undefined),
  message: LogicStepSchema.shape.message.catch(undefined),
  after: z.array(z.number().int().nonnegative()).max(10).catch([]).optional(),
  locations: z.array(z.unknown()).max(5).catch([]).optional(),
});

const guidedClaims = z.object({
  claims: z
    .array(
      z.object({
        title: LogicStepSchema.shape.title.optional().catch(undefined),
        module: LogicStepSchema.shape.module.catch(undefined),
        watch: LogicStepSchema.shape.text.optional().catch(undefined),
        after: LogicStepSchema.shape.after.catch(undefined),
        messages: z.array(z.string().trim().min(1).max(70)).max(10).optional().catch(undefined),
        uses: z.array(z.number().int().nonnegative()).max(5).optional().catch(undefined),
        reasons: z.array(z.string().trim().min(1).max(80)).max(5).optional().catch(undefined),
        related: z.array(z.number().int().nonnegative()).max(5).optional().catch(undefined),
      }),
    )
    .min(1)
    .max(10),
});

export function parseAnalysis(
  text: string,
  excerpts: SourceExcerpt[],
  edges: TraceEdge[],
  symbols: ReadonlySet<string> = new Set(),
  study = false,
) {
  const raw = json(text);
  // Keep the original array indices until evidence verification has removed
  // invalid anchors. A dropped claim cannot become a different predecessor.
  const guided = study ? guidedClaims.safeParse(raw) : undefined;
  const result = z
    .object({
      questions: TraceGraphSchema.shape.questions.catch(undefined),
      intent: AnalysisIntentSchema.optional(),
      claims: claimsSchema,
      steps: z.array(z.unknown()).max(10).catch([]),
      path: z.array(z.number().int().nonnegative()).max(20).default([]),
    })
    .safeParse(Array.isArray(raw) ? { claims: raw } : raw);
  if (!result.success) return null;
  const claims = result.data.claims.filter((c) => parseClaims(JSON.stringify([c]), excerpts));
  if (!claims.length) return null;
  const steps: LogicStep[] = [];
  const positions = new Map<number, number>();
  function resolve(value: unknown) {
    const parsed = location.safeParse(value);
    if (!parsed.success) return;
    const { excerpt, file, line } = parsed.data;
    if (excerpt === undefined && !file) return;
    // Resolve within the submitted excerpts only. Prefer the narrowest enclosing symbol.
    const source = excerpts
      .filter(
        (item, index) =>
          (excerpt === undefined || index === excerpt) &&
          (!file || item.file === file) &&
          item.id &&
          symbols.has(item.id) &&
          item.content
            .split('\n')
            .some(
              (row) => row.startsWith(line + ': ') && row.slice(String(line).length + 2).trim(),
            ),
      )
      .sort((a, b) => a.content.length - b.content.length)[0];
    if (source?.id)
      return {
        nodeId: source.id,
        line,
        sourceLine: !study
          ? undefined
          : source.content
              .split('\n')
              .find((row) => row.startsWith(line + ': '))
              ?.slice(String(line).length + 2)
              .trim()
              .slice(0, 500),
      };
  }
  const guidedSteps =
    guided?.success && guided.data.claims.some((c) => c.title) ? guided.data.claims : undefined;
  const proposed =
    result.data.intent && result.data.intent !== 'flow'
      ? []
      : guidedSteps
        ? guidedSteps.map((claim, i) => {
            const { file, line, text } = result.data.claims[i]!;
            const after = claim.after ?? [];
            return {
              ...claim,
              file,
              line,
              text: claim.watch || text,
              locations: claim.related?.flatMap((n) => result.data.claims[n] ?? []),
              inputs: after.flatMap((from, k) =>
                claim.messages?.[k] ? [{ from, label: claim.messages[k] }] : [],
              ),
            };
          })
        : result.data.steps;
  for (const [index, item] of proposed.entries()) {
    const parsed = proposedStep.safeParse(item);
    if (!parsed.success) continue;
    const primary = resolve(parsed.data);
    if (!primary) continue;
    const { title, text, after, locations } = parsed.data;
    // Only earlier, retained stages are legal predecessors. Never connect across a discarded stage.
    const parents = after && [...new Set(after.flatMap((i) => positions.get(i) ?? []))];
    const inputs = parsed.data.inputs?.flatMap(({ from, label }) => {
      const source = positions.get(from);
      return source !== undefined && parents?.includes(source) ? [{ from: source, label }] : [];
    });
    positions.set(index, steps.length);
    steps.push({
      ...primary,
      insight: guidedSteps?.[index]?.watch
        ? result.data.claims[index]?.text.slice(0, 600)
        : undefined,
      inputs,
      module: parsed.data.module,
      message: parsed.data.message,
      title,
      text,
      after: parents,
      locations: locations?.flatMap((l) => resolve(l) ?? []),
    });
  }
  // Structural dependencies can point forward. Resolve only after all anchors are known.
  for (const [original, target] of positions) {
    const claim = guidedSteps?.[original];
    if (!claim?.uses) continue;
    steps[target]!.uses = claim.uses.flatMap((n, i) => {
      const provider = positions.get(n),
        reason = claim.reasons?.[i];
      return provider !== undefined && provider !== target && reason ? [{ provider, reason }] : [];
    });
  }
  const answer = {
    partial:
      claims.length < result.data.claims.length || steps.length < proposed.length || undefined,
    questions: study ? result.data.questions : undefined,
    intent: result.data.intent,
    claims,
    steps: steps.length ? steps : undefined,
  };
  const pathEdgeIds: string[] = [];
  let last: string | undefined;
  for (const index of result.data.path) {
    const edge = edges[index];
    if (
      !edge ||
      !['source_verified_call', 'inferred_dynamic'].includes(edge.confidence) ||
      pathEdgeIds.includes(edge.id)
    )
      return null;
    if (last && last !== edge.source) return { ...answer, pathEdgeIds: [] };
    pathEdgeIds.push(edge.id);
    last = edge.target;
  }
  return { ...answer, pathEdgeIds };
}

const streamStatus = z.object({
  frame: z.object({
    type: z.string().optional(),
    chunk: z
      .object({
        type: z.literal('finish'),
        reason: z.object({
          kind: z.literal('error'),
          failure: z.object({ code: z.string() }).optional(),
        }),
      })
      .optional(),
  }),
});

export function streamState(event: unknown) {
  const parsed = streamStatus.safeParse(event);
  if (!parsed.success) return;
  const { type, chunk } = parsed.data.frame;
  if (type === 'start') return 'start';
  if (chunk) return chunk.reason.failure?.code === 'TRANSPORT' ? 'transport' : 'failed';
}
