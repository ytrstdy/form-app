import { hexToHsl, hslToHex, shiftHue, shiftLightness } from './convert';
import { mulberry32 } from '../utils/random';
import type { HarmonyType, Hex } from './types';

export const HARMONY_LABELS: Record<HarmonyType, string> = {
  complementary: 'Complementar',
  analogous: 'Análoga',
  triadic: 'Tríade',
  splitComplementary: 'Complementar dividida',
  tetradic: 'Tetrádica',
  monochromatic: 'Monocromática',
};

const HUE_OFFSETS: Record<HarmonyType, number[]> = {
  complementary: [0, 180],
  analogous: [-30, -15, 0, 15, 30],
  triadic: [0, 120, 240],
  splitComplementary: [0, 150, 210],
  tetradic: [0, 90, 180, 270],
  monochromatic: [0, 0, 0, 0, 0],
};

const LIGHTNESS_STEPS = [-18, -9, 0, 9, 18];

/**
 * Gera uma harmonia a partir de uma cor base. No modo monocromático a
 * diferenciação vem da luminosidade; nos demais, do ângulo de matiz.
 */
export function getHarmony(base: Hex, type: HarmonyType, count = 5): Hex[] {
  const offsets = HUE_OFFSETS[type];
  const hsl = hexToHsl(base);
  const result: Hex[] = [];

  for (let index = 0; index < count; index += 1) {
    if (type === 'monochromatic') {
      result.push(shiftLightness(base, LIGHTNESS_STEPS[index % LIGHTNESS_STEPS.length]));
      continue;
    }
    const offset = offsets[index % offsets.length];
    const extraLightness =
      index >= offsets.length ? LIGHTNESS_STEPS[index % LIGHTNESS_STEPS.length] : 0;
    result.push(
      hslToHex({
        h: (hsl.h + offset + 360) % 360,
        s: Math.max(12, Math.min(100, hsl.s)),
        l: Math.max(8, Math.min(92, hsl.l + extraLightness)),
      }),
    );
  }

  return result;
}

export function generatePalette(count = 5, seed?: number): Hex[] {
  const random = seed === undefined ? Math.random : mulberry32(seed);
  const baseHue = Math.floor(random() * 360);
  const saturation = 45 + Math.floor(random() * 40);
  const lightness = 40 + Math.floor(random() * 25);
  const base = hslToHex({ h: baseHue, s: saturation, l: lightness });
  const types: HarmonyType[] = ['analogous', 'triadic', 'splitComplementary', 'tetradic'];
  const type = types[Math.floor(random() * types.length)];
  const harmony = getHarmony(base, type, count);
  return harmony.map((hex, index) =>
    index === 0 ? hex : shiftHue(shiftLightness(hex, Math.floor(random() * 12) - 6), Math.floor(random() * 14) - 7),
  );
}

