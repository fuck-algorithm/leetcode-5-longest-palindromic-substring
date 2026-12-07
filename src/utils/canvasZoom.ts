export interface ZoomTransform { x: number; y: number; scale: number; }
export interface Point { x: number; y: number; }

export function clampZoom(scale: number): number {
  return Math.max(0.5, Math.min(4, scale));
}

export function getZoomTransform(current: ZoomTransform, nextScale: number, pointer: Point): ZoomTransform {
  const scale = clampZoom(nextScale);
  const ratio = scale / current.scale;
  return {
    x: pointer.x - (pointer.x - current.x) * ratio,
    y: pointer.y - (pointer.y - current.y) * ratio,
    scale,
  };
}
