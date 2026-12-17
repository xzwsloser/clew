// Node 24+, after pnpm run build. Export the pinned OpenPI case for GitHub Pages.
import { writeFile } from 'node:fs/promises';
import { buildRepositoryIndex, buildArchitectureMap } from '../../packages/engine/lib/index.js';
import { point, wheel } from '../../packages/plugin/src/client/atlas/layout.ts';
import assert from 'node:assert/strict';
const root = process.argv[2];
assert(root, 'Pass an OpenPI source directory at 215abfb');
const sha = '215abfb217dbac7d5f1273282331b9b1866c0479';
const index = await buildRepositoryIndex(root);
if (index.git.headSha) assert.equal(index.git.headSha, sha);
const { modules, edges } = buildArchitectureMap('openpi', index);
assert.deepEqual([modules.length, edges.length], [11, 15]);
const { nodes, routes } = wheel({
  modules,
  links: edges,
  byId: new Map(modules.map((m) => [m.id, m])),
});
const repo = 'https://github.com/Physical-Intelligence/openpi/';
const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const path = (s) => s.split('/').map(encodeURIComponent).join('/');
const compact = (s) => s.replace(/\d+\.\d+/g, (x) => Number(x).toFixed(1));
function anchor(url, title, body) {
  return (
    '<a target="_blank" rel="noopener noreferrer" href="' +
    escape(repo + url) +
    '"><title>' +
    escape(title) +
    '</title>' +
    body +
    '</a>'
  );
}
const links = routes.map(({ link, path: d, end, color }) => {
  const { file, line } = edges.find((e) => e.id === link.id).evidence[0];
  return anchor(
    'blob/' + sha + '/' + path(file) + '#L' + line,
    link.source + ' → ' + link.target + ' · ' + link.weight + ' · ' + file + ':' + line,
    '<path d="' +
      compact(d) +
      '" stroke="transparent" stroke-width="18"/><path d="' +
      compact(d) +
      '" stroke="' +
      color +
      '" stroke-width="' +
      (2 + Math.log2(link.weight)).toFixed(1) +
      '"/><circle cx="' +
      end[0].toFixed(1) +
      '" cy="' +
      end[1].toFixed(1) +
      '" r="5" fill="' +
      color +
      '"/>',
  );
});
const sectors = nodes.map(({ m, path: d, bars, mid, color }) => {
  const [x, y] = point(mid, 258);
  return anchor(
    'tree/' + sha + '/' + path(m.id),
    m.label + ' · ' + m.fileCount,
    '<path d="' +
      compact(d) +
      '" stroke="' +
      color +
      '" stroke-width="21"/><path d="' +
      compact(bars) +
      '" stroke="' +
      color +
      '" stroke-width="3"/><text x="' +
      x.toFixed(1) +
      '" y="' +
      (y + 6).toFixed(1) +
      '" text-anchor="' +
      (x < 360 ? 'end' : 'start') +
      '">' +
      escape(m.label.split('/').at(-1)) +
      '</text>',
  );
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-95 65 910 590" fill="none">
<title>OpenPI · Atlas · 215abfb</title>
<style>
a{cursor:pointer}
text{fill:#e4efe5;font:500 21px monospace}
a:hover path,a:focus path:last-of-type{stroke:#ffc680}
a:hover path:first-of-type:not(:only-of-type)[stroke="transparent"]{stroke:transparent}
a:hover text,a:focus text,a:hover circle,a:focus circle{fill:#ffc680}
</style>
<circle cx="360" cy="360" r="248" stroke="#5f8d7b" stroke-dasharray="2 8" stroke-width="2"/>
${links.join('\n')}
${sectors.join('\n')}
</svg>\n`;
await writeFile(new URL('../../website/assets/openpi.svg', import.meta.url), svg);
