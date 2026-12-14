import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, lstat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { CLEW_ERROR_CODES, ClewError } from '@clew/shared';
import type { JobUpdate } from './job-queue.js';

export function gitProgress(line: string) {
  const match = /Receiving objects:\s*\d+%\s*\((\d+)\/(\d+)\)/.exec(line);
  return match ? ([Number(match[1]), Number(match[2])] as const) : null;
}
export function retryable(message: string) {
  return /curl (?:18|28|35|52|55|56|92)\b|early EOF|timed out|connection reset|unexpected disconnect|HTTP (?:408|429|50[0234])\b/i.test(
    message,
  );
}

function run(args: string[], signal: AbortSignal, progress: (n: number, total: number) => void) {
  signal.throwIfAborted();
  return new Promise<boolean>((resolve, reject) => {
    const detached = process.platform !== 'win32';
    const child = spawn(
      'git',
      ['-c', 'http.version=HTTP/1.1', '-c', 'core.hooksPath=/dev/null', ...args],
      {
        detached,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' },
      },
    );
    let stderr = '',
      partial = '',
      hasOutput = false,
      timedOut = false;
    const stop = () => {
      if (!child.pid) return;
      try {
        if (detached) process.kill(-child.pid, 'SIGKILL');
        else child.kill('SIGKILL');
      } catch {
        /* already exited */
      }
    };
    // Inactivity timeout, not a wall-clock limit for slow but healthy transfers.
    const timer = setTimeout(() => {
      timedOut = true;
      stop();
    }, 90000);
    signal.addEventListener('abort', stop, { once: true });
    child.stdout.on('data', () => {
      timer.refresh();
      hasOutput = true;
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      timer.refresh();
      stderr = (stderr + chunk).slice(-8192);
      const lines = (partial + chunk).split(/[\r\n]/);
      partial = lines.pop()!.slice(-512);
      for (const line of lines) {
        const pair = gitProgress(line);
        if (pair) progress(...pair);
      }
    });
    child.on('error', () => {
      stderr = 'Git could not start';
    });
    child.once('close', (code) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
      if (signal.aborted) reject(new ClewError(CLEW_ERROR_CODES.CANCELLED, 'Import cancelled'));
      else if (timedOut) reject(new Error('Git timed out'));
      else if (code === 0) resolve(hasOutput);
      else reject(new Error(stderr));
    });
  });
}

export async function transfer(url: string, root: string, signal: AbortSignal, update: JobUpdate) {
  const parent = dirname(root);
  await mkdir(parent, { recursive: true });
  const existing = await lstat(root).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'ENOENT') throw err;
    return null;
  });
  if (existing && !existing.isDirectory()) throw new Error('Invalid managed clone directory');
  const local = ['-C', root];
  for (let attempt = 1; attempt <= 3; attempt++) {
    signal.throwIfAborted();
    update('downloading', 0, 0, { attempt });
    const progress = (n: number, total: number) => update('receiving', n, total);
    const scratch = existing ? null : await mkdtemp(join(parent, '.clew-download-'));
    try {
      if (existing) {
        if (await run([...local, 'status', '--porcelain'], signal, progress))
          throw new ClewError(
            CLEW_ERROR_CODES.INVALID_INPUT,
            'Cannot refresh a managed clone with local changes.',
          );
        await run([...local, 'fetch', '--progress', 'origin'], signal, progress);
        await run([...local, 'merge', '--ff-only', '@{upstream}'], signal, progress);
      } else {
        await run(
          [
            'clone',
            '--depth',
            '1',
            '--progress',
            '--config',
            'core.hooksPath=/dev/null',
            '--',
            url,
            scratch!,
          ],
          signal,
          progress,
        );
        signal.throwIfAborted();
        await rename(scratch!, root);
      }
      return;
    } catch (err) {
      signal.throwIfAborted();
      if (err instanceof ClewError) throw err;
      const transient = err instanceof Error && retryable(err.message);
      if (!transient || attempt === 3)
        throw new ClewError(
          CLEW_ERROR_CODES.INVALID_INPUT,
          transient ? 'GIT_NETWORK' : 'GIT_ACCESS',
        );
      update('retrying', 0, 0, { attempt });
    } finally {
      if (scratch) await rm(scratch, { force: true, recursive: true });
    }
    await delay(attempt * 1000, undefined, { signal });
  }
}
