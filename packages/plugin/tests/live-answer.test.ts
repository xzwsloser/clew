import { expect, it } from 'vitest';
import { previewClaims } from '../src/host/services/agent-evidence.js';
import { readAnalysis } from '../src/client/analysis-stream.js';

it('previews only complete source-linked claims before path and steps arrive', () => {
  const source = [{ file: 'a.ts', content: '5: return x' }];
  const claim = { text: '读取 "}]"', file: 'a.ts', line: 5 };
  const prefix = '{"claims":[' + JSON.stringify(claim);
  expect(previewClaims(prefix.slice(0, -1), source)).toEqual([]);
  expect(previewClaims(prefix + ',{"text":', source)).toEqual([claim]);
  expect(previewClaims(prefix + ', ' + JSON.stringify({ ...claim, line: 9 }), source)).toEqual([
    claim,
  ]);
  expect(previewClaims('{"steps":[' + JSON.stringify(claim), source)).toEqual([]);
});
it('decodes split UTF-8 and reports updates before the terminal response', async () => {
  const stream = new TransformStream<Uint8Array, Uint8Array>();
  const writer = stream.writable.getWriter();
  const updates: unknown[] = [];
  const result = readAnalysis(new Response(stream.readable), (u) => updates.push(u));
  const update = { type: 'claim', text: '中文', file: 'a', line: 5 };
  const bytes = new TextEncoder().encode(JSON.stringify(update) + '\n');
  for (const byte of bytes) await writer.write(Uint8Array.of(byte));
  await writer.write(new TextEncoder().encode('{"ok":'));
  expect(updates).toEqual([update]);
  await writer.write(
    new TextEncoder().encode('false,"error":{"code":"FAIL","message":"error","details":{}}}\n'),
  );
  expect((await result).ok).toBe(false);
});
it('rejects truncated responses and unsupported frames', async () => {
  for (const data of ['', '{"type":"reasoning","text":"private"}\n'])
    await expect(
      readAnalysis(new Response(data), () => {
        throw Error('leak');
      }),
    ).rejects.toThrow(/stream|invalid/i);
});
