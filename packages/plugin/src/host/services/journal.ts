import { randomUUID } from 'node:crypto';
import { CheckpointChangeSchema, JournalSchema, type Journal, type Exchange } from '@clew/shared';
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
  private mutate<T>(repoId: string, change: (state: Journal) => T) {
    const operation = this.tail.then(async () => {
      const state = this.read(repoId);
      const result = change(state);
      await this.table.put(repoId, JournalSchema.parse(state));
      return result;
    });
    this.tail = operation.then(
      () => {},
      () => {},
    );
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
  checkpoint(raw: unknown) {
    const { repoId, traceId, active, mark } = CheckpointChangeSchema.parse(raw);
    return this.mutate(repoId, (state) => {
      const chat = state.chats.find((c) => c.trace.traceId === traceId);
      if (!chat?.trace.logicSteps[active]) throw Error('Reading step unavailable');
      const marks = chat.trace.logicSteps.map((_, i) => chat.checkpoint?.marks[i] ?? 'unread');
      if (mark) marks[active] = mark;
      chat.checkpoint = { active, marks, updatedAt: Date.now() };
      return chat.checkpoint;
    });
  }
  clear(repoId: string) {
    return this.mutate(repoId, (s) => {
      s.chats = [];
      s.notices = [];
    });
  }
}
