import { randomUUID } from 'node:crypto';
import { JournalSchema, type Journal, type Exchange } from '@clew/shared';
import type { DshKvTable } from '../../types/dsh.js';
type Notice = Journal['notices'][number];

export class JournalService {
  private tail = Promise.resolve();
  constructor(private readonly table: DshKvTable<Journal>) {}
  read(repoId: string): Journal {
    const state = JournalSchema.parse(this.table.get(repoId) ?? { chats: [], notices: [] });
    if (state.chats.some((c) => c.trace.repoId !== repoId))
      throw Error('Journal repository mismatch');
    return state;
  }
  // Serialize read-modify-write, including simultaneous completions from different tabs.
  private mutate(repoId: string, change: (state: Journal) => void) {
    const operation = this.tail.then(async () => {
      const state = this.read(repoId);
      change(state);
      await this.table.put(repoId, JournalSchema.parse(state));
    });
    this.tail = operation.catch(() => {});
    return operation;
  }
  notify(repoId: string, kind: Notice['kind'], target: string, label: string, exchange?: Exchange) {
    return this.mutate(repoId, (state) => {
      if (exchange) {
        if (exchange.trace.repoId !== repoId) throw Error('Journal repository mismatch');
        state.chats = [...state.chats.filter((c) => c.id !== exchange.id).slice(-19), exchange];
      }
      state.notices.unshift({
        id: randomUUID(),
        kind,
        target,
        at: new Date().toISOString(),
        read: false,
        label: label.slice(0, 200),
      });
      state.notices = state.notices.slice(0, 50);
    });
  }
  ack(repoId: string, ids: string[]) {
    return this.mutate(repoId, (s) => {
      for (const n of s.notices) if (ids.includes(n.id)) n.read = true;
    });
  }
  clear(repoId: string) {
    return this.mutate(repoId, (s) => {
      s.chats = [];
      s.notices = [];
    });
  }
}
