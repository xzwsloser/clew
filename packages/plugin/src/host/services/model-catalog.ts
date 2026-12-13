import { CLEW_ERROR_CODES, ClewError, ModelCatalogSchema, type ModelRoute } from '@clew/shared';
import type { DshHostContext, ModelSelection } from '../../types/dsh.js';

interface ModelDirectory {
  listProviders(): Array<{ id: string }>;
  listModels(
    provider: string,
  ): Promise<Array<{ id: string; name: string; inputModalities?: string[] }>>;
}

export class ModelCatalogService {
  constructor(private readonly ctx: DshHostContext) {}

  private current() {
    return this.ctx
      .get<{ currentSelection(): ModelSelection }>('agentDefaultModel')
      ?.currentSelection();
  }

  async list() {
    const current = this.current();
    const directory = this.ctx.get<ModelDirectory>('llm');
    const options = await Promise.all(
      (directory?.listProviders() ?? []).map(async ({ id: provider }) => {
        try {
          const models = await directory!.listModels(provider);
          return models
            .filter((m) => !m.inputModalities || m.inputModalities.includes('text'))
            .map(({ id: model, name }) => ({ provider, model, name }));
        } catch {
          // One disconnected provider must not hide the other host routes.
          return [];
        }
      }),
    );
    return ModelCatalogSchema.parse({
      current: current && { provider: current.provider, model: current.model },
      options: options.flat(),
    });
  }

  async resolve(route?: ModelRoute): Promise<ModelSelection | undefined> {
    if (!route) return this.current();
    const { options } = await this.list();
    if (!options.some((o) => o.provider === route.provider && o.model === route.model)) {
      throw new ClewError(CLEW_ERROR_CODES.INVALID_INPUT, 'Model is no longer available in DSH.');
    }
    return route;
  }
}
