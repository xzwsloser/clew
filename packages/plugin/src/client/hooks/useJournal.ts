import { useCallback, useEffect, useRef, useState } from 'react';
import { JournalSchema, type Journal } from '@clew/shared/contracts';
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
  return { ...state, sync };
}
