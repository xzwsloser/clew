// Run after pnpm run build. Only inspect a caller-supplied checkout, never run its code.
import assert from 'node:assert/strict';
import {
  buildRepositoryIndex,
  buildArchitectureMap,
  inspectAtlas,
  topicCatalog,
  retrieveTopic,
  readFileSpan,
} from '../../packages/engine/lib/index.js';
const cases = new Map([
  ['kubernetes', ['ScheduleOne', 'pkg/scheduler/schedule_one.go', 68]],
  ['openpi', ['Pi0.sample_actions', 'src/openpi/models/pi0.py', 217]],
  ['openvla', ['OpenVLA.predict_action', 'prismatic/models/vlas/openvla.py', 36]],
  ['vllm', ['PagedAttention', 'vllm/v1/attention/ops/paged_attn.py', 15]],
  ['deepseek', ['MLA.forward', 'inference/model.py', 446]],
  [
    'qwen',
    [
      'Qwen2_5_VLModel.get_image_features',
      'src/transformers/models/qwen2_5_vl/modeling_qwen2_5_vl.py',
      1066,
    ],
  ],
]);
const [repoId, root] = process.argv.slice(2);
assert(cases.has(repoId) && root, 'Pass a case name and repository path from docs/ATLAS.md');
const [search, file, line] = cases.get(repoId);
const index = await buildRepositoryIndex(root);
const map = buildArchitectureMap(repoId, index);
const row = inspectAtlas(index, map, { repoId, mode: 'files', search, offset: 0 }).rows[0];
assert.equal(row?.file, file);
assert.equal(row.line, line);
const body = await readFileSpan(index.repoRoot, file, line, line);
assert(body.lines[0].text.includes(search.split('.').at(-1)));
const catalog = topicCatalog(index, search);
assert.equal(catalog[0]?.file, file);
assert.equal(catalog[0].startLine, line);
const link = map.edges.find((e) => e.source === row.module) ?? map.edges[0];
assert(link);
const imports = inspectAtlas(index, map, { repoId, mode: 'imports', edge: link.id, offset: 0 });
assert.equal(imports.total, link.weight);
if (repoId === 'kubernetes') {
  const goal = topicCatalog(index, 'Pod 如何调度');
  assert.equal(goal[0]?.qualifiedName, 'SchedulingAlgorithm.SchedulePod');
  const graph = retrieveTopic(index, goal, [], []);
  for (const [site, name] of [
    [135, 'schedulingCycle'],
    [142, 'runBindingCycle'],
  ]) {
    assert(
      graph.edges.some(
        (e) =>
          e.file === file &&
          e.line === site &&
          e.label === name &&
          e.confidence === 'inferred_dynamic',
      ),
    );
  }
}
console.log({
  repoId,
  search,
  file,
  line,
  indexed: map.coverage.indexed,
  truncated: map.coverage.truncated,
  sources: map.analyzedFiles,
  modules: map.modules.length,
  links: map.edges.length,
  local: map.resolvedImports,
});
