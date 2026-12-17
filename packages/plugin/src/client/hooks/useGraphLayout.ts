import { NODE_WIDTH, NODE_HEIGHT } from '../trace-view.js';
import { useEffect, useRef, useState } from 'react';
type TraceNode = { id: string; role: string; width?: number; height?: number };
type TraceEdge = { id: string; source: string; target: string };

export interface GraphLayoutResult {
  width: number;
  height: number;
  positions: Record<string, { x: number; y: number }>;
  edgeRoutes: Record<string, Array<{ x: number; y: number }>>;
}

function computeFallbackLayout(nodes: TraceNode[], edges: TraceEdge[]): GraphLayoutResult {
  const width = Math.max(NODE_WIDTH, ...nodes.map((n) => n.width ?? 0));
  const height = Math.max(NODE_HEIGHT, ...nodes.map((n) => n.height ?? 0));
  const depthMap = new Map<string, number>();
  for (const n of nodes) {
    depthMap.set(n.id, n.role === 'entry' ? 0 : 1);
  }
  for (let pass = 0; pass < nodes.length; pass++) {
    for (const e of edges) {
      const srcDepth = depthMap.get(e.source) ?? 0;
      const curDst = depthMap.get(e.target) ?? 0;
      if (srcDepth + 1 > curDst) {
        depthMap.set(e.target, srcDepth + 1);
      }
    }
  }

  const columns = new Map<number, TraceNode[]>();
  const depths = [...new Set(depthMap.values())].sort((a, b) => a - b);
  for (const n of nodes) {
    const col = depths.indexOf(depthMap.get(n.id) ?? 0);
    const list = columns.get(col) ?? [];
    list.push(n);
    columns.set(col, list);
  }

  const positions: Record<string, { x: number; y: number }> = {};
  let maxCol = 0;
  let maxRow = 0;
  for (const [col, list] of columns.entries()) {
    maxCol = Math.max(maxCol, col);
    list.forEach((node, rowIdx) => {
      maxRow = Math.max(maxRow, rowIdx);
      positions[node.id] = {
        x: 12 + col * (width + 34),
        y: 12 + rowIdx * (height + 28),
      };
    });
  }

  const edgeRoutes: Record<string, Array<{ x: number; y: number }>> = {};
  for (const e of edges) {
    const src = positions[e.source];
    const dst = positions[e.target];
    if (!src || !dst) continue;
    const x1 = src.x + width;
    const y1 = src.y + (nodes.find((n) => n.id === e.source)?.height ?? NODE_HEIGHT) / 2;
    const x2 = dst.x;
    const y2 = dst.y + (nodes.find((n) => n.id === e.target)?.height ?? NODE_HEIGHT) / 2;
    const midX = (x1 + x2) / 2;
    edgeRoutes[e.id] = [
      { x: x1, y: y1 },
      { x: midX, y: y1 },
      { x: midX, y: y2 },
      { x: x2, y: y2 },
    ];
  }

  return {
    width: maxCol * (width + 34) + width + 24,
    height: maxRow * (height + 28) + height + 24,
    positions,
    edgeRoutes,
  };
}

export function useGraphLayout(nodes: TraceNode[], edges: TraceEdge[]): GraphLayoutResult {
  const [layout, setLayout] = useState<GraphLayoutResult>(() =>
    computeFallbackLayout(nodes, edges),
  );
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    setLayout(computeFallbackLayout(nodes, edges));
    if (nodes.length === 0 || typeof Worker === 'undefined') return;

    const reqId = ++reqIdRef.current;
    try {
      if (!workerRef.current) {
        workerRef.current = new Worker('/api/clew/elk-worker.js');
      }
      const worker = workerRef.current;
      const onMessage = (
        evt: MessageEvent<{ requestId: number; ok: boolean } & GraphLayoutResult>,
      ) => {
        if (evt.data.requestId !== reqId || !evt.data.ok) return;
        setLayout({
          width: evt.data.width,
          height: evt.data.height,
          positions: evt.data.positions,
          edgeRoutes: evt.data.edgeRoutes,
        });
      };
      const onError = () => {
        // Fallback layout is already rendered
      };
      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
      worker.postMessage({
        requestId: reqId,
        nodes: nodes.map((n) => ({
          id: n.id,
          width: n.width ?? NODE_WIDTH,
          height: n.height ?? NODE_HEIGHT,
        })),
        edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
      });
      return () => {
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
      };
    } catch {
      return;
    }
  }, [nodes, edges]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  return layout;
}
