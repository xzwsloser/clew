import { LogicStepSchema, type LogicStep, type TraceEdge } from '@clew/shared';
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

const proposedStep = LogicStepSchema.omit({ nodeId: true })
  .extend({ excerpt: z.number().int().nonnegative() })
  .strict();

export function parseAnalysis(
  text: string,
  excerpts: SourceExcerpt[],
  edges: TraceEdge[],
  symbols: ReadonlySet<string> = new Set(),
) {
  const raw = json(text);
  const result = z
    .object({
      claims: claimsSchema,
      steps: z.array(z.unknown()).max(10).catch([]),
      path: z.array(z.number().int().nonnegative()).max(20).default([]),
    })
    .safeParse(Array.isArray(raw) ? { claims: raw } : raw);
  if (!result.success) return null;
  const claims = parseClaims(JSON.stringify(result.data.claims), excerpts);
  if (!claims) return null;
  const steps: LogicStep[] = [];
  for (const item of result.data.steps) {
    const parsed = proposedStep.safeParse(item);
    if (!parsed.success) continue;
    const { excerpt, line, title, text } = parsed.data;
    const source = excerpts[excerpt];
    if (!source?.id || !symbols.has(source.id)) continue;
    if (
      !source.content
        .split('\n')
        .some((row) => row.startsWith(line + ': ') && row.slice(String(line).length + 2).trim())
    )
      continue;
    steps.push({ nodeId: source.id, line, title, text });
  }
  const answer = { claims, steps: steps.length ? steps : undefined };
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
