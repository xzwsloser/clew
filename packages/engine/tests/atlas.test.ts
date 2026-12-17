import { expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  buildRepositoryIndex,
  buildArchitectureMap,
  scanRepository,
  inspectAtlas,
  topicCatalog,
} from '../src/index.js';
import { ArchitectureMapSchema } from '@clew/shared';

it('maps package imports, respects exclusions, paginates evidence and reports a real cycle', async () => {
  const root = mkdtempSync(join(tmpdir(), 'clew-atlas-'));
  function put(file: string, body: string) {
    const p = join(root, file);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body);
  }
  try {
    put('go.mod', 'module example.com/app\nreplace (\n example.com/lib => ./staging/lib\n)\n');
    put(
      'internal/main.go',
      'package main\nimport ("fmt"; "example.com/lib"; "example.com/app/missing"; "example.org/other")\nfunc Run(){if ready { fmt.Println() }}\n',
    );
    put('staging/lib/a_test.go', 'package lib_test');
    put('staging/lib/lib.go', 'package lib\nimport "example.com/app/internal"');
    put('staging/lib/zz_generated.deepcopy.go', 'package lib');
    put('site/src/main.ts', 'import type { Foo } from "./api.js"');
    put('site/src/api.ts', 'export type Foo = string');
    put('.clew-atlas.json', JSON.stringify({ groups: { ui: ['site/src/main.ts'] } }));
    for (let k = 0; k < 40; k++) put('pkg/x/' + k + '.py', 'from ..helpers.io import read');
    put('pkg/helpers/io.py', 'def read(): pass');
    const index = await buildRepositoryIndex(root);
    const m = ArchitectureMapSchema.parse(buildArchitectureMap('r', index));
    expect(m.coverage).toMatchObject({
      tests: 1,
      generated: 1,
      standard: 1,
      external: 1,
      missing: 1,
    });
    expect(m.modules.find((x) => x.id === 'internal')).toMatchObject({
      fanIn: 1,
      fanOut: 1,
      peak: { complexity: 2 },
    });
    expect(m.findings.some((f) => f.kind === 'cycle' && f.modules.includes('internal'))).toBe(true);
    expect(m.edges.find((e) => e.source === 'ui')?.kinds).toEqual(['type']);
    const e = m.edges.find((e) => e.source === 'pkg/x')!;
    expect(e.weight).toBe(40);
    expect(
      inspectAtlas(index, m, { repoId: 'r', mode: 'imports', edge: e.id, offset: 30 }).rows,
    ).toHaveLength(10);
    expect(
      inspectAtlas(index, m, { repoId: 'r', mode: 'files', module: 'pkg/x', offset: 30 }).rows,
    ).toHaveLength(10);
    expect((await scanRepository(root, { maxFiles: 1 })).truncated).toBe(true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
it('ignores escaping module metadata and never resolves a JS import to a Python file', async () => {
  const root = mkdtempSync(join(tmpdir(), 'clew-safe-'));
  try {
    symlinkSync(tmpdir(), join(root, 'go.mod'));
    writeFileSync(join(root, 'tool.py'), 'pass');
    writeFileSync(join(root, 'main.ts'), 'import "tool"');
    expect(buildArchitectureMap('r', await buildRepositoryIndex(root)).edges).toEqual([]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it('keeps exact identifiers before substrings and shows sibling imports in a script directory', async () => {
  const root = mkdtempSync(join(tmpdir(), 'clew-scripts-'));
  try {
    const dir = join(root, 'inference');
    mkdirSync(dir);
    writeFileSync(
      join(dir, 'generate.py'),
      'from model import Model\nclass FastModel:\n    def forward(self): pass\n',
    );
    writeFileSync(join(dir, 'model.py'), 'class Model:\n    def forward(self): pass\n');
    const index = await buildRepositoryIndex(root);
    const map = buildArchitectureMap('r', index);
    expect(map.edges).toMatchObject([
      { source: 'inference/generate.py', target: 'inference/model.py' },
    ]);
    const q = { repoId: 'r', mode: 'files' as const, search: 'Model.forward', offset: 0 };
    const result = inspectAtlas(index, map, q);
    expect(result.total).toBe(2);
    expect(result.rows[0]).toMatchObject({ label: 'Model.forward', line: 2 });
    expect(topicCatalog(index, 'Model.forward')[0]?.qualifiedName).toBe('Model.forward');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
