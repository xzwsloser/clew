export interface Camera {
  x: number;
  y: number;
  zoom: number;
}
export function zoomAt(view: Camera, factor: number, x: number, y: number): Camera {
  const zoom = Math.min(3, Math.max(0.02, view.zoom * factor));
  return {
    zoom,
    x: x + ((view.x - x) * zoom) / view.zoom,
    y: y + ((view.y - y) * zoom) / view.zoom,
  };
}
export function fitGraph(w: number, h: number, width: number, height: number): Camera {
  const zoom = Math.max(0.02, Math.min(1.15, (w - 28) / width, (h - 28) / height));
  return { zoom, x: (w - width * zoom) / 2, y: (h - height * zoom) / 2 };
}
