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
