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
  async page(input: unknown) {
    const q = AtlasQuerySchema.parse(input);
    const index = await this.projects.ensureIndex(q.repoId);
    return AtlasPageSchema.parse(inspectAtlas(index, this.snapshot(q.repoId, index).map, q));
  }
}
