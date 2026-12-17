import { z } from 'zod';
import {
  ArchitectureMapSchema,
  AtlasOverviewSchema,
  AtlasPageSchema,
  AtlasQuerySchema,
  type ArchitectureMap,
  type AtlasOverview,
} from '@clew/shared';
import { buildArchitectureMap, inspectAtlas, type RepositoryIndex } from '@clew/engine';
import type { ProjectService } from './project-service.js';

export const AtlasToolInput = AtlasQuerySchema.pick({
  repoId: true,
  module: true,
  search: true,
  offset: true,
  edge: true,
})
  .extend({
    mode: z.enum(['modules', 'links', 'files', 'imports']),
  })
  .strict();

export class AtlasService {
  private readonly snapshots = new WeakMap<
    RepositoryIndex,
    { map: ArchitectureMap; overview: AtlasOverview }
  >();
  constructor(private readonly projects: Pick<ProjectService, 'ensureIndex'>) {}
  private snapshot(repoId: string, index: RepositoryIndex) {
    const cached = this.snapshots.get(index);
    if (cached) return cached;
    const map = buildArchitectureMap(repoId, index);
    const positions = new Map(map.modules.map((m, i) => [m.id, i]));
    const overview = AtlasOverviewSchema.parse({
      ...map,
      edges: map.edges.map((e) => [
        positions.get(e.source),
        positions.get(e.target),
        e.weight,
        e.kinds,
        e.languages,
      ]),
    });
    const value = { map, overview };
    this.snapshots.set(index, value);
    return value;
  }
  async overview(repoId: string, legacy = false) {
    const snapshot = this.snapshot(repoId, await this.projects.ensureIndex(repoId));
    return legacy ? ArchitectureMapSchema.parse(snapshot.map) : snapshot.overview;
  }
  // The host's interactive tools share the UI snapshot. Do not send the entire
  // overview to an agent, even for a module with thousands of neighbors.
  async inspect(input: unknown) {
    const q = AtlasToolInput.parse(input);
    if (q.mode === 'files' || q.mode === 'imports') return this.page(q);
    const { overview } = this.snapshot(q.repoId, await this.projects.ensureIndex(q.repoId));
    const { modules, edges, coverage } = overview;
    const term = q.search?.trim().toLowerCase() ?? '';
    const matches = (name: string) => name.toLowerCase().includes(term);
    if (q.mode === 'modules') {
      const rows = modules.filter((m) => (!q.module || m.id === q.module) && matches(m.id));
      return { coverage, total: rows.length, rows: rows.slice(q.offset, q.offset + 30) };
    }
    const rows = [];
    let total = 0;
    for (const [a, b, weight, kinds] of edges) {
      const source = modules[a]!.id,
        target = modules[b]!.id;
      if (q.module && source !== q.module && target !== q.module) continue;
      if (!matches(source) && !matches(target)) continue;
      if (total++ >= q.offset && rows.length < 30)
        rows.push({ source, target, weight, kinds, edge: JSON.stringify([source, target]) });
    }
    return { coverage, total, rows };
  }

  async page(input: unknown) {
    const q = AtlasQuerySchema.parse(input);
    const index = await this.projects.ensureIndex(q.repoId);
    return AtlasPageSchema.parse(inspectAtlas(index, this.snapshot(q.repoId, index).map, q));
  }
}
