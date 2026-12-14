import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReadingPosition } from '@clew/shared/contracts';
import { callClewRpc } from '../api.js';

export function useReading(repoId: string | null, report: (message: string) => void) {
  const [size, setSize] = useState(15);
  const [busy, setBusy] = useState(false);
  const [resume, setResume] = useState<ReadingPosition | null>(null);
  const positions = useRef(new Map<string, number>());
  const timer = useRef<number | undefined>(undefined);
  const version = useRef(0);
  const scope = useRef(0);
  useEffect(() => {
    scope.current++;
    const controller = new AbortController();
    const current = version.current;
    positions.current.clear();
    setResume(null);
    void callClewRpc<{ size: number; position: ReadingPosition | null }>(
      'reading/get',
      { repoId: repoId ?? undefined },
      controller.signal,
    ).then((res) => {
      if (!res.ok || controller.signal.aborted) return;
      if (current === version.current) setSize(res.value.size);
      if (!positions.current.size) setResume(res.value.position);
    });
    return () => {
      controller.abort();
      window.clearTimeout(timer.current);
    };
  }, [repoId]);
  async function changeSize(next: number) {
    version.current++;
    setBusy(true);
    const res = await callClewRpc('reading/size', { size: next });
    if (res.ok) setSize(next);
    else report(res.error.message);
    setBusy(false);
  }
  const remember = useCallback(
    (file: string, line: number) => {
      if (!repoId) return;
      const request = scope.current;
      positions.current.set(file, line);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        const position = { file, line };
        setResume(position);
        void callClewRpc('reading/position', { repoId, position }).then((res) => {
          if (!res.ok && request === scope.current && positions.current.get(file) === line)
            report(res.error.message);
        });
      }, 600);
    },
    [repoId, report],
  );
  return {
    size,
    rowHeight: Math.ceil(size * 1.75),
    busy,
    changeSize,
    resume,
    remember,
    lineFor: (file: string) => positions.current.get(file) ?? 1,
  };
}
