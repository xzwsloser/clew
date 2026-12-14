import { Artifacts } from './artifact-schema.js';
import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { parseSourceFile } from './parsers/ast-extractor.js';
import type { ParsedFileArtifacts } from './parsers/fallback-extractor.js';

const entry = new URL('./parser-worker.js', import.meta.url);
type Parse = typeof parseSourceFile;

// A lane has at most one in-flight file. Keep the queue in the parent so opening
// a file can still change its priority while other workers are busy.
export async function runLanes(
  count: number,
  signal: AbortSignal | undefined,
  consume: (parse: Parse) => Promise<void>,
) {
  const lanes =
    count >= 128 && existsSync(entry) ? Math.min(4, Math.max(1, availableParallelism() - 1)) : 1;
  if (lanes === 1) return consume(parseSourceFile);
  const workers = new Set<Worker>();
  let stopped = false;
  const stop = () => {
    stopped = true;
    for (const w of workers) void w.terminate();
  };
  signal?.addEventListener('abort', stop, { once: true });
  try {
    await Promise.all(
      Array.from({ length: lanes }, async () => {
        let worker: Worker | undefined;
        let failed = false;
        let rejectPending: ((err: Error) => void) | undefined;
        const fail = (err: Error) => {
          failed = true;
          rejectPending?.(err);
        };
        await consume(async (...args) => {
          signal?.throwIfAborted();
          if (stopped) throw new Error('Parser pool stopped');
          if (failed) return parseSourceFile(...args);
          try {
            if (!worker) {
              worker = new Worker(entry);
              workers.add(worker);
              worker.on('error', fail);
              worker.on('exit', () => fail(new Error('Parser exited')));
            }
            const lane = worker;
            return await new Promise<ParsedFileArtifacts>((resolve, reject) => {
              rejectPending = reject;
              lane.once('message', (msg: unknown) => {
                const parsed = Artifacts.safeParse(msg);
                if (parsed.success) resolve(parsed.data);
                else reject(parsed.error);
              });
              lane.postMessage(args);
            });
          } catch {
            signal?.throwIfAborted();
            if (stopped) throw new Error('Parser pool stopped');
            failed = true;
            return parseSourceFile(...args);
          } finally {
            rejectPending = undefined;
          }
        });
      }),
    );
  } finally {
    signal?.removeEventListener('abort', stop);
    stop();
  }
}
