import { useCallback, useLayoutEffect, useReducer, useRef } from 'react';
import { initialPanels, layout, updatePanels, type Side } from '../workspace.js';

export function usePanels() {
  const root = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(updatePanels, initialPanels);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => dispatch({ type: 'resize', width: el.clientWidth });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const showRight = useCallback(() => dispatch({ type: 'showRight' }), []);
  const dismiss = useCallback(() => dispatch({ type: 'dismiss' }), []);
  const toggle = useCallback((side: Side) => dispatch({ type: 'toggle', side }), []);
  const setWidth = useCallback(
    (side: Side, width: number) => dispatch({ type: 'setWidth', side, width }),
    [],
  );
  return { ...layout(state), root, showRight, dismiss, toggle, setWidth };
}
