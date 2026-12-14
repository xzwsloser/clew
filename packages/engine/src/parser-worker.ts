import { ParseRequest } from './artifact-schema.js';
import { parentPort } from 'node:worker_threads';
import { parseSourceFile } from './parsers/ast-extractor.js';

parentPort?.on('message', async (args: unknown) => {
  const result = await parseSourceFile(...ParseRequest.parse(args));
  parentPort!.postMessage(result);
});
