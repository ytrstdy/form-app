export interface FontMetrics {
  width: number;
  inkRatio: number;
  xHeightRatio: number;
  capHeightRatio: number;
  ascenderRatio: number;
  descenderRatio: number;
  density: number;
}

export interface FontFeatures {
  widths: Record<string, number>;
  metrics: FontMetrics;
}

export interface FontCandidateScore {
  family: string;
  distance: number;
  confidence: number;
}

export const REFERENCE_TEXT = 'Hamburgefontsiv 0123456789';

const SAMPLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function normalizeBinaryMask(data: Uint8ClampedArray, threshold = 24): Uint8Array {
  const mask = new Uint8Array(data.length / 4);
  for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const ink = a > 16 && luminance < 255 - threshold;
    mask[p] = ink ? 1 : 0;
  }
  return mask;
}

export function cropMask(mask: Uint8Array, width: number, height: number) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (mask[y * width + x] === 0) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) {
    return { mask: new Uint8Array(0), width: 0, height: 0 };
  }
  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const cropped = new Uint8Array(cropW * cropH);
  for (let y = 0; y < cropH; y += 1) {
    for (let x = 0; x < cropW; x += 1) {
      cropped[y * cropW + x] = mask[(y + minY) * width + (x + minX)];
    }
  }
  return { mask: cropped, width: cropW, height: cropH };
}

export function resizeMaskNearest(mask: Uint8Array, width: number, height: number, targetW: number, targetH: number): Uint8Array {
  if (width === 0 || height === 0 || targetW === 0 || targetH === 0) return new Uint8Array(targetW * targetH);
  const out = new Uint8Array(targetW * targetH);
  for (let y = 0; y < targetH; y += 1) {
    const srcY = Math.min(height - 1, Math.floor((y * height) / targetH));
    for (let x = 0; x < targetW; x += 1) {
      const srcX = Math.min(width - 1, Math.floor((x * width) / targetW));
      out[y * targetW + x] = mask[srcY * width + srcX];
    }
  }
  return out;
}

function inkBounds(mask: Uint8Array, width: number, height: number) {
  let minY = height;
  let maxY = -1;
  let ink = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (mask[y * width + x] === 0) continue;
      ink += 1;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { minY, maxY, ink };
}

export function measureMask(mask: Uint8Array, width: number, height: number): FontMetrics {
  const cropped = cropMask(mask, width, height);
  if (cropped.width === 0 || cropped.height === 0) {
    return { width: 0, inkRatio: 0, xHeightRatio: 0, capHeightRatio: 0, ascenderRatio: 0, descenderRatio: 0, density: 0 };
  }
  const bounds = inkBounds(cropped.mask, cropped.width, cropped.height);
  const inkHeight = Math.max(1, bounds.maxY - bounds.minY + 1);
  const inkRatio = bounds.ink / (cropped.width * cropped.height);
  const density = bounds.ink / (cropped.width * inkHeight);
  // Heurísticas: proporções relativas à caixa de tinta recortada.
  const xHeightRatio = Math.min(1, (inkHeight * 0.52) / cropped.height);
  const capHeightRatio = Math.min(1, (inkHeight * 0.72) / cropped.height);
  const ascenderRatio = Math.min(1, (bounds.minY + inkHeight * 0.1) / cropped.height);
  const descenderRatio = Math.min(1, (cropped.height - (bounds.maxY + 1) + inkHeight * 0.1) / cropped.height);
  return {
    width: cropped.width / Math.max(1, cropped.height),
    inkRatio,
    xHeightRatio,
    capHeightRatio,
    ascenderRatio,
    descenderRatio,
    density,
  };
}

export function maskDistance(a: Uint8Array, b: Uint8Array): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 1;
  let diff = 0;
  let union = 0;
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i];
    const bv = b[i];
    if (av !== bv) diff += 1;
    if (av === 1 || bv === 1) union += 1;
  }
  return union === 0 ? 1 : diff / union;
}

function metricDistance(a: FontMetrics, b: FontMetrics): number {
  const keys: Array<keyof FontMetrics> = ['width', 'inkRatio', 'xHeightRatio', 'capHeightRatio', 'ascenderRatio', 'descenderRatio', 'density'];
  const total = keys.reduce((sum, key) => sum + Math.abs(a[key] - b[key]), 0);
  return total / keys.length;
}

function widthDistance(a: Record<string, number>, b: Record<string, number>): number {
  const chars = SAMPLE_CHARS.split('');
  const total = chars.reduce((sum, char) => sum + Math.abs((a[char] ?? 0) - (b[char] ?? 0)), 0);
  return total / chars.length;
}

export function compareFeatures(target: FontFeatures, candidate: FontFeatures, targetMask?: Uint8Array, candidateMask?: Uint8Array): number {
  const m = metricDistance(target.metrics, candidate.metrics);
  const hasWidths = Object.keys(target.widths).length > 0 && Object.keys(candidate.widths).length > 0;
  const w = hasWidths ? Math.min(1, widthDistance(target.widths, candidate.widths) / 40) : m;
  const shape = targetMask && candidateMask ? maskDistance(targetMask, candidateMask) : m;
  const weights = hasWidths ? { m: 0.35, w: 0.25, shape: 0.4 } : { m: 0.45, w: 0, shape: 0.55 };
  return m * weights.m + w * weights.w + shape * weights.shape;
}

export function rankCandidates(
  target: FontFeatures,
  candidates: Array<{ family: string; features: FontFeatures; mask?: Uint8Array }>,
  targetMask?: Uint8Array,
): FontCandidateScore[] {
  const scored = candidates
    .map((candidate) => ({
      family: candidate.family,
      distance: compareFeatures(target, candidate.features, targetMask, candidate.mask),
    }))
    .sort((a, b) => a.distance - b.distance);

  const best = scored[0]?.distance ?? 1;
  const worst = scored[scored.length - 1]?.distance ?? best + 1;
  const span = Math.max(0.0001, worst - best);
  return scored.map((item, index) => {
    const normalized = (item.distance - best) / span;
    const confidence = Math.max(0.05, Math.min(0.98, 0.95 - normalized * 0.65 - index * 0.01));
    return { ...item, confidence };
  });
}

export function measureTextWidths(ctx: CanvasRenderingContext2D, chars = SAMPLE_CHARS): Record<string, number> {
  const widths: Record<string, number> = {};
  for (const char of chars.split('')) {
    widths[char] = ctx.measureText(char).width;
  }
  return widths;
}
