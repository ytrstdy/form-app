import { describe, expect, it } from 'vitest';
import {
  compareFeatures,
  cropMask,
  maskDistance,
  measureMask,
  normalizeBinaryMask,
  rankCandidates,
  resizeMaskNearest,
  type FontFeatures,
} from './fontMetrics';

function makeMask(width: number, height: number, fill: (x: number, y: number) => boolean): Uint8Array {
  const mask = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      mask[y * width + x] = fill(x, y) ? 1 : 0;
    }
  }
  return mask;
}

describe('fontMetrics', () => {
  it('normaliza pixels em máscara binária', () => {
    const data = new Uint8ClampedArray([
      0, 0, 0, 255, 255, 255, 255, 255,
      255, 255, 255, 0, 30, 30, 30, 255,
    ]);
    expect(Array.from(normalizeBinaryMask(data))).toEqual([1, 0, 0, 1]);
  });

  it('recorta área de tinta', () => {
    const mask = makeMask(5, 4, (x, y) => x >= 1 && x <= 3 && y >= 1 && y <= 2);
    const cropped = cropMask(mask, 5, 4);
    expect(cropped.width).toBe(3);
    expect(cropped.height).toBe(2);
    expect(Array.from(cropped.mask)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it('mede proporções básicas da máscara', () => {
    const mask = makeMask(20, 10, (x, y) => x >= 2 && x <= 17 && y >= 2 && y <= 7);
    const metrics = measureMask(mask, 20, 10);
    expect(metrics.width).toBeGreaterThan(1);
    expect(metrics.inkRatio).toBeGreaterThan(0.3);
    expect(metrics.density).toBeGreaterThan(0);
  });

  it('redimensiona máscara com nearest neighbor', () => {
    const mask = new Uint8Array([1, 0, 0, 1]);
    expect(Array.from(resizeMaskNearest(mask, 2, 2, 4, 4))).toEqual([
      1, 1, 0, 0,
      1, 1, 0, 0,
      0, 0, 1, 1,
      0, 0, 1, 1,
    ]);
  });

  it('calcula distância de forma e ranqueia candidatos', () => {
    const a = makeMask(10, 10, (x, y) => x === y);
    const b = makeMask(10, 10, (x, y) => x === y || x === y + 1);
    const c = makeMask(10, 10, (x) => x < 2);
    expect(maskDistance(a, b)).toBeLessThan(maskDistance(a, c));

    const target: FontFeatures = {
      widths: { A: 10, B: 10 },
      metrics: { width: 1, inkRatio: 0.2, xHeightRatio: 0.5, capHeightRatio: 0.7, ascenderRatio: 0.1, descenderRatio: 0.1, density: 0.5 },
    };
    const close: FontFeatures = {
      widths: { A: 10.2, B: 9.8 },
      metrics: { width: 1.02, inkRatio: 0.21, xHeightRatio: 0.5, capHeightRatio: 0.7, ascenderRatio: 0.1, descenderRatio: 0.1, density: 0.5 },
    };
    const far: FontFeatures = {
      widths: { A: 18, B: 4 },
      metrics: { width: 1.8, inkRatio: 0.5, xHeightRatio: 0.3, capHeightRatio: 0.9, ascenderRatio: 0.2, descenderRatio: 0.2, density: 0.8 },
    };
    expect(compareFeatures(target, close)).toBeLessThan(compareFeatures(target, far));

    const ranked = rankCandidates(target, [
      { family: 'Far', features: far },
      { family: 'Close', features: close },
    ]);
    expect(ranked[0].family).toBe('Close');
    expect(ranked[0].confidence).toBeGreaterThan(ranked[1].confidence);
  });
});
