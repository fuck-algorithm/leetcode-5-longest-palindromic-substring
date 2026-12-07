import { describe, expect, it } from 'vitest';
import { clampZoom, getZoomTransform } from '../utils/canvasZoom';

describe('canvas zoom state', () => {
  it('clamps zoom to readable bounds', () => {
    expect(clampZoom(0.01)).toBe(0.5);
    expect(clampZoom(2)).toBe(2);
    expect(clampZoom(50)).toBe(4);
  });

  it('preserves pointer-relative position while scaling', () => {
    expect(getZoomTransform({ x: 10, y: 20, scale: 1 }, 2, { x: 50, y: 60 })).toEqual({ x: -30, y: -20, scale: 2 });
  });
});
