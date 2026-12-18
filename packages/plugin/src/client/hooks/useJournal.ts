import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckpointSchema,
  type CheckpointChange,
  JournalSchema,
  type Journal,
} from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';

export function useJournal(repoId: string | null, report: (message: string) => void) {
  const [state, setState] = useState<Journal>({ chats: [], notices: [] });
  const serial = useRef(0);
  const sync = useCallback(
    async (action: 'get' | 'read' | 'clear' = 'get', ids?: string[]) => {
      if (!repoId) return false;
      const request = ++serial.current;
      const result = await callClewRpc('journal/' + action, { repoId, ids });
      if (request !== serial.current) return false;
      if (!result.ok) {
        report(result.error.message);
        return false;
      }
      const data = JournalSchema.safeParse(result.value);
      if (!data.success || data.data.chats.some((item) => item.trace.repoId !== repoId)) {
        report('Invalid history');
        return false;
      }
      setState(data.data);
      return true;
    },
    [repoId, report],
  );
  useEffect(() => {
    setState({ chats: [], notices: [] });
    void sync();
    return () => {
      serial.current++;
    };
  }, [sync]);
  const writes = useRef(Promise.resolve());
  const scope = useRef(0);
  useEffect(
    () => () => {
      scope.current++;
    },
    [repoId],
  );
  function checkpoint(change: Omit<CheckpointChange, 'repoId'>) {
    const epoch = scope.current;
    writes.current = writes.current.then(async () => {
      const result = await callClewRpc('journal/checkpoint', { repoId, ...change });
      if (epoch !== scope.current) return;
      if (!result.ok) {
        report(result.error.message);
        return;
      }
      const data = CheckpointSchema.safeParse(result.value);
      if (!data.success) {
        report('Invalid checkpoint');
        return;
      }
      setState((prev) => ({
        ...prev,
        chats: prev.chats.map((c) =>
          c.trace.traceId === change.traceId ? { ...c, checkpoint: data.data } : c,
        ),
      }));
    });
  }
  const latest = state.chats
    .filter((c) => c.trace.repoId === repoId && c.checkpoint)
    .sort((a, b) => b.checkpoint!.updatedAt - a.checkpoint!.updatedAt)[0];
  return { ...state, sync, checkpoint, latest };
}
