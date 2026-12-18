// Run only when the target DSH Web profile is idle. Never print server output,
// launch URLs, cookies, or exception text that might contain credentials.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { tmpdir } from 'node:os';

const server = spawn('dsh', ['web', '--no-open', '--host', '127.0.0.1', '--port', '0'], {
  cwd: tmpdir(),
  stdio: ['ignore', 'pipe', 'pipe'],
});
const closed = once(server, 'close').catch(() => {});
const abort = new AbortController();
const timer = setTimeout(() => abort.abort(), 45000);
const stop = () => abort.abort();
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
let stage = 'starting DSH Web';
try {
  const url = await new Promise((resolve, reject) => {
    abort.signal.addEventListener('abort', () => reject(Error()), { once: true });
    closed.then(() => reject(Error()));
    for (const input of [server.stdout, server.stderr]) {
      createInterface({ input }).on('line', (line) => {
        const match = line.match(/^dsh web: (http:\/\/127\.0\.0\.1:\d+\/\S+)\s*$/);
        if (match) resolve(new URL(match[1]));
      });
    }
  });
  stage = 'opening a local session';
  const request = { signal: abort.signal, redirect: 'manual' };
  const login = await fetch(url, request);
  const cookie = login.headers.get('set-cookie')?.split(';')[0];
  if (!cookie) throw Error();
  stage = 'checking the Clew health endpoint';
  const res = await fetch(url.origin + '/api/clew/rpc', {
    ...request,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie, Origin: url.origin },
    body: JSON.stringify({ endpoint: 'health', payload: {} }),
  });
  if (!res.ok) throw Error();
  const { ok, value } = await res.json();
  if (
    !ok ||
    value?.plugin !== '@clew/dsh-plugin' ||
    value.readOnly !== true ||
    value.storageReady !== true ||
    !Array.isArray(value.registeredTools) ||
    !value.registeredTools.includes('clew_atlas')
  )
    throw Error();
  console.log('Clew loaded in DSH Web. Storage, read-only mode and clew_atlas verified.');
} catch {
  console.error(
    'Verification failed while ' + stage + '. Check dsh --version and the web profile plugin list.',
  );
  process.exitCode = 1;
} finally {
  clearTimeout(timer);
  if (server.pid && server.exitCode === null) {
    server.kill('SIGTERM');
    await Promise.race([closed, delay(5000, undefined, { ref: false })]);
    if (server.exitCode === null && server.signalCode === null) server.kill('SIGKILL');
  }
  await closed;
}
