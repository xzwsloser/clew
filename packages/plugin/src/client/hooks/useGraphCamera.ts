import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { fitGraph, zoomAt } from '../graph-camera.js';

export function useGraphCamera(width: number, height: number, key: string | undefined) {
  const viewport = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const fit = useCallback(() => {
    const el = viewport.current;
    if (el) setCamera(fitGraph(el.clientWidth, el.clientHeight, width, height));
  }, [width, height]);
  const scale = (factor: number) => {
    const el = viewport.current;
    if (el) setCamera((v) => zoomAt(v, factor, el.clientWidth / 2, el.clientHeight / 2));
  };
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    let last = '';
    const resize = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      const size = el.clientWidth + 'x' + el.clientHeight;
      if (size !== last) fit();
      last = size;
    });
    resize.observe(el);
    function wheel(event: WheelEvent) {
      event.preventDefault();
      const bounds = el!.getBoundingClientRect();
      const factor = Math.exp(
        -Math.sign(event.deltaY) *
          Math.min(0.35, Math.abs(event.deltaY) * (event.deltaMode ? 0.1 : 0.002)),
      );
      setCamera((v) => zoomAt(v, factor, event.clientX - bounds.left, event.clientY - bounds.top));
    }
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      resize.disconnect();
      el.removeEventListener('wheel', wheel);
    };
  }, [fit, key]);
  return {
    camera,
    fit,
    scale,
    bindings: {
      ref: viewport,
      onPointerDown(e: PointerEvent<HTMLDivElement>) {
        if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('[role=button]'))
          return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX - camera.x, y: e.clientY - camera.y };
      },
      onPointerMove(e: PointerEvent<HTMLDivElement>) {
        const start = drag.current;
        if (start?.id !== e.pointerId) return;
        const x = e.clientX - start.x,
          y = e.clientY - start.y;
        setCamera((v) => ({ ...v, x, y }));
      },
      onLostPointerCapture() {
        drag.current = null;
      },
    },
  };
}
