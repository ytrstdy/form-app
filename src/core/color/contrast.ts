import { clamp, hexToRgb, rgbToHex } from './convert';
import type { Hex } from './types';

const channelLuminance = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function relativeLuminance(color: Hex): number {
  const { r, g, b } = hexToRgb(color);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(a: Hex, b: Hex): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export type ContrastLevel = 'AA' | 'AAA' | 'Falha';

export function wcagLevel(ratio: number, largeText: boolean): ContrastLevel {
  const aa = largeText ? 3 : 4.5;
  const aaa = largeText ? 4.5 : 7;
  if (ratio >= aaa) return 'AAA';
  if (ratio >= aa) return 'AA';
  return 'Falha';
}

/** Ajusta a cor de texto até atingir o alvo, mantendo o matiz original. */
export function suggestAccessibleColor(
  foreground: Hex,
  background: Hex,
  target = 4.5,
  largeText = false,
): Hex {
  const goal = largeText ? Math.min(target, 3) : target;
  const { r, g, b } = hexToRgb(foreground);
  const bgLuminance = relativeLuminance(background);
  const direction = bgLuminance > 0.5 ? -1 : 1;

  for (let step = 0; step <= 100; step += 1) {
    const amount = (step / 100) * 255 * direction;
    const candidate = rgbToHex({
      r: clamp(r + amount, 0, 255),
      g: clamp(g + amount, 0, 255),
      b: clamp(b + amount, 0, 255),
    });
    if (contrastRatio(candidate, background) >= goal) return candidate;
  }

  return direction > 0 ? '#FFFFFF' : '#000000';
}
