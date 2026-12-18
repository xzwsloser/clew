import { it, expect } from 'vitest';
import type { Journal } from '@clew/shared';
import { JournalService } from '../src/host/services/journal.js';

it('persists bounded per-repository notifications and acknowledges only displayed notices', async () => {
  const data = new Map<string, Journal>();
  const table = {
    get: (k: string) => data.get(k),
    put: async (k: string, v: Journal) => {
      data.set(k, v);
    },
    delete: async (k: string) => data.delete(k),
    entries: () => data.entries(),
  };
  const service = new JournalService(table);
  await Promise.all(
    Array.from({ length: 52 }, (_, i) => service.notify('a', 'note', String(i), 'note')),
  );
  const second = new JournalService(table);
  expect(second.read('a').notices).toHaveLength(50);
  expect(second.read('b').notices).toEqual([]);
  const first = second.read('a').notices[0]!;
  await second.ack('a', [first.id]);
  expect(second.read('a').notices.filter((n) => n.read)).toHaveLength(1);
  await second.clear('a');
  expect(second.read('a')).toEqual({ chats: [], notices: [] });
});

import { ExchangeSchema } from '@clew/shared';
it('merges concurrent stage marks and never revives cleared history', async () => {
  const data = new Map<string, Journal>();
  const journal = new JournalService({
    get: (k) => data.get(k),
    put: async (k, v) => {
      data.set(k, v);
    },
    delete: async (k) => data.delete(k),
    entries: () => data.entries(),
  });
  const step = { title: 'a', text: 'body', nodeId: 'a', line: 1 };
  const item = ExchangeSchema.parse({
    id: 't',
    question: 'q',
    file: '',
    range: { start: 1, end: 1 },
    trace: {
      traceId: 't',
      repoId: 'r',
      goal: 'g',
      createdAt: 'date',
      snapshotSha: null,
      nodes: [],
      edges: [],
      citations: [],
      narrative: '',
      logicSteps: [step, step],
      telemetry: {
        durationMs: 0,
        filesRead: 0,
        cacheHit: false,
        estimatedTokens: 0,
        trimmedItems: 0,
        agentEnhanced: false,
      },
    },
  });
  await journal.notify('r', 'answer', 't', 'q', item);
  const change = { repoId: 'r', traceId: 't', active: 0 };
  await Promise.all([
    journal.checkpoint({ ...change, mark: 'read' }),
    journal.checkpoint({ ...change, active: 1, mark: 'review' }),
  ]);
  expect(journal.read('r').chats[0]?.checkpoint).toMatchObject({
    active: 1,
    marks: ['read', 'review'],
  });
  await expect(journal.checkpoint({ ...change, active: 2 })).rejects.toThrow();
  await expect(journal.checkpoint({ ...change, repoId: 'x' })).rejects.toThrow();
  await journal.clear('r');
  await expect(journal.checkpoint(change)).rejects.toThrow();
  expect(journal.read('r').chats).toEqual([]);
});
