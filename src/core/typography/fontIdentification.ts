import { GOOGLE_FONTS } from '../data/fontPairings';
import {
  REFERENCE_TEXT,
  cropMask,
  measureMask,
  measureTextWidths,
  normalizeBinaryMask,
  rankCandidates,
  resizeMaskNearest,
  type FontCandidateScore,
  type FontFeatures,
} from './fontMetrics';
import { loadGoogleFontAsync } from './googleFonts';

export interface IdentifyFontOptions {
  text: string;
  families?: string[];
  onProgress?: (done: number, total: number, family: string) => void;
  signal?: AbortSignal;
}

const TARGET_W = 220;
const TARGET_H = 80;
const FONT_SIZE = 64;

function ensureContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Não foi possível inicializar o canvas.');
  return ctx;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Escolha um arquivo de imagem.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível abrir a imagem.'));
    };
    image.src = url;
  });
}

function invertMask(mask: Uint8Array): Uint8Array {
  const out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i += 1) out[i] = mask[i] ? 0 : 1;
  return out;
}

function renderToMask(ctx: CanvasRenderingContext2D, draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void, width = 900, height = 220) {
  ctx.canvas.width = width;
  ctx.canvas.height = height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#111111';
  draw(ctx, width, height);
  const data = ctx.getImageData(0, 0, width, height).data;
  let mask = normalizeBinaryMask(data);
  let ink = 0;
  for (let i = 0; i < mask.length; i += 1) ink += mask[i];
  // Se quase tudo virou "tinta", provavelmente texto claro em fundo escuro.
  if (ink > mask.length * 0.65) mask = invertMask(mask);
  const cropped = cropMask(mask, width, height);
  const normalized = resizeMaskNearest(cropped.mask, cropped.width, cropped.height, TARGET_W, TARGET_H);
  return { normalized, cropped };
}

function extractImageFeatures(file: File, ctx: CanvasRenderingContext2D) {
  return loadImage(file).then((image) => {
    const { normalized, cropped } = renderToMask(ctx, (drawCtx, width, height) => {
      const scale = Math.min(width / image.width, height / image.height);
      const w = Math.max(1, Math.round(image.width * scale));
      const h = Math.max(1, Math.round(image.height * scale));
      const x = Math.round((width - w) / 2);
      const y = Math.round((height - h) / 2);
      drawCtx.drawImage(image, x, y, w, h);
    });
    if (cropped.width === 0 || cropped.height === 0) {
      throw new Error('Não encontrei texto legível na imagem. Use uma imagem com bom contraste.');
    }
    const metrics = measureMask(cropped.mask, cropped.width, cropped.height);
    return { mask: normalized, features: { widths: {}, metrics } as FontFeatures };
  });
}

async function measureCandidate(family: string, text: string, ctx: CanvasRenderingContext2D) {
  await loadGoogleFontAsync(family);
  const font = `${FONT_SIZE}px "${family}", sans-serif`;
  const { normalized, cropped } = renderToMask(ctx, (drawCtx, width, height) => {
    drawCtx.font = font;
    drawCtx.textBaseline = 'middle';
    drawCtx.fillText(text, 30, height / 2, width - 60);
  });
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  const widths = measureTextWidths(ctx);
  const metrics = measureMask(cropped.mask, cropped.width, cropped.height);
  return { family, mask: normalized, features: { widths, metrics } as FontFeatures };
}

export async function identifyFontFromImage(file: File, options: IdentifyFontOptions): Promise<FontCandidateScore[]> {
  const text = options.text.trim() || REFERENCE_TEXT;
  const families = options.families ?? GOOGLE_FONTS;
  const canvas = document.createElement('canvas');
  const ctx = ensureContext(canvas);

  const target = await extractImageFeatures(file, ctx);
  const candidates: Array<{ family: string; features: FontFeatures; mask: Uint8Array }> = [];
  const total = families.length;

  for (let i = 0; i < families.length; i += 1) {
    if (options.signal?.aborted) throw new Error('Identificação cancelada.');
    const family = families[i];
    options.onProgress?.(i, total, family);
    try {
      const candidate = await measureCandidate(family, text, ctx);
      candidates.push(candidate);
    } catch {
      // Ignora fontes que falharam ao carregar; ranking usa as disponíveis.
    }
  }
  options.onProgress?.(total, total, '');
  if (candidates.length === 0) {
    throw new Error('Não foi possível carregar as fontes candidatas. Verifique sua conexão.');
  }
  return rankCandidates(target.features, candidates, target.mask).slice(0, 5);
}
