import { randomUUID } from 'node:crypto';
import {
  TraceGraphSchema,
  isStudyGoal,
  type TraceGraph,
  type ModelRoute,
  type AnalysisUpdate,
  type UiLanguage,
} from '@clew/shared';
import { topicCatalog, retrieveTopic, retrieveSubgraph, type RepositoryIndex } from '@clew/engine';
import type { DshHostContext } from '../../types/dsh.js';
import type { ClewEventBus } from './event-bus.js';
import type { JobQueueService } from './job-queue.js';
import type { ModelCatalogService } from './model-catalog.js';
import type { ProjectService } from './project-service.js';

import { studyPlan, previewClaims, parseAnalysis, parseTerms } from './agent-evidence.js';
import { requestAnalysis } from './host-analysis.js';
import { planPrompt, analysisPrompt, collectContext, type Selection } from './trace-context.js';

export class TraceService {
  private readonly traceCache = new WeakMap<RepositoryIndex, Map<string, TraceGraph>>();
  private lastMetrics: {
    durationMs: number | null;
    filesRead: number;
    cacheHit: boolean | null;
    estimatedTokens: number;
  } = {
    durationMs: null,
    filesRead: 0,
    cacheHit: null,
    estimatedTokens: 0,
  };

  constructor(
    private readonly getAgents: () => DshHostContext['agents'] | undefined,
    private readonly projects: ProjectService,
    private readonly jobs: JobQueueService,
    private readonly bus: ClewEventBus,
    private readonly models: ModelCatalogService,
  ) {}

  getLastMetrics() {
    return this.lastMetrics;
  }

  async runTrace(
    input: {
      repoId: string;
      goal: string;
      history?: string[];
      focusSymbolId?: string;
      maxTokens?: number;
      selection?: Selection;
      modelRoute?: ModelRoute;
      language?: UiLanguage;
    },
    send?: (update: AnalysisUpdate) => void,
  ): Promise<TraceGraph> {
    const startedAt = Date.now();
    const index = await this.projects.ensureIndex(input.repoId);
    let cache = this.traceCache.get(index);
    if (!cache) {
      cache = new Map();
      this.traceCache.set(index, cache);
    }
    const model = await this.models.resolve(input.modelRoute);
    const cacheKey = JSON.stringify([
      model,
      input.language,
      input.goal.trim(),
      input.history,
      input.focusSymbolId,
      input.maxTokens ?? null,
      Boolean(this.getAgents()?.create),
    ]);
    const cached = input.selection ? undefined : cache.get(cacheKey);
    if (cached) {
      await Promise.all(
        [...new Set(cached.nodes.map((n) => n.file))].map((file) =>
          this.projects.assertIndexed(index, file),
        ),
      );
      this.lastMetrics = {
        durationMs: Date.now() - startedAt,
        filesRead: 0,
        cacheHit: true,
        estimatedTokens: cached.telemetry.estimatedTokens,
      };
      return {
        ...cached,
        telemetry: {
          ...cached.telemetry,
          durationMs: Date.now() - startedAt,
          cacheHit: true,
        },
      };
    }

    const { result } = await this.jobs.runJob(
      input.repoId,
      'trace',
      async ({ jobId, update, signal }) => {
        const agents = this.getAgents();
        const selection = input.selection;
        if (!input.focusSymbolId && agents?.create) send?.({ type: 'stage', stage: 'planning' });
        const goal = selection?.question ?? input.goal;
        const catalog = input.focusSymbolId ? [] : topicCatalog(index, goal);
        const plan =
          !input.focusSymbolId && agents?.create
            ? await requestAnalysis(
                agents,
                planPrompt(
                  index,
                  selection?.question ?? input.goal,
                  selection?.history ?? input.history,
                  catalog,
                ),
                signal,
                model,
              )
            : undefined;
        signal.throwIfAborted();
        const retrievalTerms = plan?.text ? parseTerms(plan.text) : [];
        send?.({ type: 'stage', stage: 'retrieving' });
        update('retrieving', 1, 4);
        const choice = studyPlan(plan?.text ?? '');
        const study = choice.study || isStudyGoal(goal);
        const topic =
          study && !input.focusSymbolId
            ? retrieveTopic(index, catalog, choice.picks, retrievalTerms)
            : undefined;
        const sub = topic?.nodes.length
          ? topic
          : retrieveSubgraph(index, {
              goal: [selection?.question ?? input.goal, ...retrievalTerms].join(' '),
              focusSymbolId: input.focusSymbolId,
              maxNodes: 20,
              maxDepth: 3,
            });

        const { packet, edges, commits } = await collectContext(
          this.projects,
          index,
          sub,
          input.maxTokens ?? (study ? 14000 : 4800),
          selection,
          study,
          retrievalTerms,
        );
        update('agent_analyzing', 2, 4);
        let sent = 0;
        const analyze = !plan?.reason && packet.items.length && agents?.create;
        if (analyze) send?.({ type: 'stage', stage: 'analyzing' });
        const output = plan?.reason
          ? plan
          : packet.items.length
            ? await requestAnalysis(
                agents,
                analysisPrompt(
                  input.goal,
                  selection,
                  packet.items,
                  edges,
                  commits,
                  input.language,
                  sub.nodes,
                  input.history,
                  study,
                ),
                signal,
                model,
                send
                  ? (text) => {
                      if (!text) {
                        sent = 0;
                        send({ type: 'stage', stage: 'analyzing' });
                        return;
                      }
                      const claims = previewClaims(text, packet.items);
                      for (const claim of claims.slice(sent)) send({ type: 'claim', ...claim });
                      sent = claims.length;
                    }
                  : undefined,
                study ? 120000 : 60000,
              )
            : { reason: plan?.reason ?? ('no_match' as const), text: undefined };
        signal.throwIfAborted();
        send?.({ type: 'stage', stage: 'verifying' });
        update('verifying', 3, 4);
        const analysis = output.text
          ? parseAnalysis(
              output.text,
              packet.items,
              edges,
              new Set(sub.nodes.map((n) => n.id)),
              study,
            )
          : null;
        const verified = sub;
        const narrative = analysis
          ? analysis.claims.map((c) => '- ' + c.text).join('\n')
          : this.buildDeterministicNarrative(
              selection?.question ?? input.goal,
              sub.nodes,
              sub.edges,
              input.language,
            );
        const citations = analysis
          ? analysis.claims.map(({ file, line }) => ({ file, line, verified: true }))
          : [
              ...(selection && packet.items.some((i) => i.id === 'selection')
                ? [{ file: selection.file, line: selection.startLine, verified: true }]
                : []),
              ...verified.edges
                .filter((e) => e.file && e.line && e.confidence === 'source_verified_call')
                .slice(0, 5)
                .map((e) => ({
                  file: e.file!,
                  line: e.line!,
                  verified: true,
                  symbolName: e.label,
                })),
              ...verified.seedSymbols.map((n) => ({
                file: n.file,
                line: n.startLine,
                symbolName: n.qualifiedName,
                verified: true,
              })),
            ];

        const durationMs = Date.now() - startedAt;
        const trace = TraceGraphSchema.parse({
          study,
          modelRoute: model && { provider: model.provider, model: model.model },
          retrievalTerms,
          pathEdgeIds: analysis?.pathEdgeIds ?? [],
          questions: analysis?.questions,
          partial: analysis?.partial,
          intent: analysis?.intent,
          notes: analysis?.intent === 'annotate' ? analysis.claims : undefined,
          logicSteps: analysis?.steps ?? [],
          traceId: randomUUID(),
          repoId: input.repoId,
          goal: input.goal,
          createdAt: new Date().toISOString(),
          snapshotSha: index.git.headSha,
          nodes: verified.nodes,
          edges: verified.edges,
          narrative,
          citations: [...new Map(citations.map((c) => [c.file + ':' + c.line, c])).values()],
          telemetry: {
            durationMs,
            filesRead: packet.filesRead,
            cacheHit: false,
            estimatedTokens: packet.estimatedTokens,
            trimmedItems: packet.trimmedItems,
            agentEnhanced: Boolean(analysis),
            fallbackReason: analysis ? undefined : (output.reason ?? 'invalid_evidence'),
          },
        });

        this.bus.emit('trace_ready', jobId, { traceId: trace.traceId, goal: trace.goal });
        return trace;
      },
    );

    if (
      !input.selection &&
      (result.intent !== 'flow' || result.logicSteps.length > 0) &&
      (!result.telemetry.fallbackReason || result.telemetry.fallbackReason === 'unavailable')
    ) {
      if (cache.size >= 32) cache.delete(cache.keys().next().value!);
      cache.set(cacheKey, result);
    }
    this.lastMetrics = {
      durationMs: result.telemetry.durationMs,
      filesRead: result.telemetry.filesRead,
      cacheHit: false,
      estimatedTokens: result.telemetry.estimatedTokens,
    };
    return result;
  }

  async askContextualQuestion(
    input: Selection & {
      repoId: string;
      goal?: string;
      modelRoute?: ModelRoute;
      language?: UiLanguage;
    },
    send?: (update: AnalysisUpdate) => void,
  ) {
    const { repoId, goal, modelRoute, language, ...selection } = input;
    const index = await this.projects.ensureIndex(repoId, selection.file);
    await this.projects.assertIndexed(index, selection.file);
    const focus = (index.symbolsByFile.get(selection.file) ?? [])
      .filter((s) => s.startLine <= selection.startLine && s.endLine >= selection.endLine)
      .sort((a, b) => a.endLine - a.startLine - (b.endLine - b.startLine))[0];
    const trace = await this.runTrace(
      {
        repoId,
        modelRoute,
        language,
        goal: isStudyGoal(selection.question) ? selection.question : goal || selection.question,
        selection,
        focusSymbolId: focus?.id,
      },
      send,
    );
    const { estimatedTokens, agentEnhanced, fallbackReason } = trace.telemetry;
    return {
      trace,
      answer: trace.narrative,
      citations: trace.citations,
      estimatedTokens,
      agentEnhanced,
      fallbackReason,
    };
  }

  private buildDeterministicNarrative(
    goal: string,
    nodes: TraceGraph['nodes'],
    edges: TraceGraph['edges'],
    language?: UiLanguage,
  ): string {
    if (nodes.length === 0) {
      if (language === 'zh') return '未找到与目标匹配的符号，请尝试函数名或模块名。';
      return `No matching symbols found for "${goal}" in the indexed repository.`;
    }
    const verifiedCount = edges.filter((e) => e.confidence === 'source_verified_call').length;
    if (language === 'zh')
      return `静态分析找到 ${nodes.length} 个符号、${edges.length} 条关系，其中 ${verifiedCount} 处调用已通过源码核对。`;
    const entries = nodes.filter((n) => n.role === 'entry').map((n) => `\`${n.qualifiedName}\``);
    return [
      `Deterministic trace for **"${goal}"** resolved **${nodes.length} nodes** and **${edges.length} edges** (${verifiedCount} \`source_verified_call\`).`,
      ...edges
        .filter((e) => e.confidence === 'source_verified_call')
        .slice(0, 5)
        .map((e) => `Call to \`${e.label}\` at ${e.file}:${e.line}.`),
      entries.length > 0 ? `Primary entry points: ${entries.join(', ')}.` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
