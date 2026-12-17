import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Atlas } from '../src/client/components/ArchitectureMap.js';
import { it, expect } from 'vitest';
import { network, wheel } from '../src/client/atlas/layout.js';
import { AtlasOverviewSchema } from '@clew/shared/contracts';
import { buildRepositoryIndex } from '@clew/engine';
import { AtlasService } from '../src/host/services/atlas-service.js';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
it('keeps a searched edge visible beyond the canvas limit and returns matching evidence', async () => {
  const root = await mkdtemp(join(tmpdir(), 'clew-wheel-'));
  try {
    await Promise.all(
      Array.from({ length: 55 }, (_, i) =>
        writeFile(
          join(root, i + '.ts'),
          "import {x} from './" + ((i + 1) % 55) + ".js'\nexport const y=x",
        ),
      ),
    );
    const index = await buildRepositoryIndex(root);
    const service = new AtlasService({ ensureIndex: async () => index });
    const data = AtlasOverviewSchema.parse(await service.overview('test'));
    const html = renderToStaticMarkup(
      createElement(Atlas, {
        data,
        repoId: 'test',
        t: (key) => key,
        ask: () => {},
        onJump: () => {},
      }),
    );
    expect(html.match(/class="atlas-sector"/g)).toHaveLength(44);
    expect(html).toContain('class="atlas-route"');
    expect(html).toContain('class="atlas-pager"');
    const graph = network(data, {});
    const initial = wheel(graph);
    expect(initial.nodes).toHaveLength(44);
    const link = graph.links.find((l) => !initial.routes.some((r) => r.link.id === l.id))!;
    const focused = wheel(graph, link.source, link);
    expect(focused.routes.at(-1)).toMatchObject({ selected: true, link });
    expect(focused.nodes.filter((n) => n.active)).toHaveLength(2);
    expect(focused.routes.every((r) => !r.path.includes('NaN'))).toBe(true);
    expect(network(data, { kind: 'include' }).links).toEqual([]);
    const page = await service.page({ repoId: 'test', mode: 'imports', edge: link.id });
    expect(page.rows[0]).toMatchObject({ file: link.source, target: link.target, line: 1 });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
