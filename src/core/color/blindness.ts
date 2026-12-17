import { clamp, hexToRgb, rgbToHex } from './convert';
import type { BlindnessType, Hex, RGB } from './types';

// Matrizes de Machado et al. (2009), interpolation por severidade (0 = visão normal).
const MATRICES: Record<Exclude<BlindnessType, 'achromatopsia'>, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
};

const ACHROMATOPSIA = [
  [0.299, 0.587, 0.114],
  [0.299, 0.587, 0.114],
  [0.299, 0.587, 0.114],
];

const identity: number[][] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const mixMatrix = (a: number[][], b: number[][], amount: number): number[][] =>
  a.map((row, i) => row.map((value, j) => value * (1 - amount) + b[i][j] * amount));

export const BLINDNESS_LABELS: Record<BlindnessType, string> = {
  protanopia: 'Protanopia',
  deuteranopia: 'Deuteranopia',
  tritanopia: 'Tritanopia',
  achromatopsia: 'Acromatopsia',
};

/** Simulação aproximada aplicada diretamente em sRGB (rápida o bastante para preview em tempo real). */
export function simulateColor(
  color: Hex,
  type: BlindnessType,
  severity = 1,
): Hex {
  const base = type === 'achromatopsia' ? ACHROMATOPSIA : MATRICES[type];
  const matrix = mixMatrix(identity, base, clamp(severity));
  const rgb = hexToRgb(color);
  const channels: RGB = {
    r: matrix[0][0] * rgb.r + matrix[0][1] * rgb.g + matrix[0][2] * rgb.b,
    g: matrix[1][0] * rgb.r + matrix[1][1] * rgb.g + matrix[1][2] * rgb.b,
    b: matrix[2][0] * rgb.r + matrix[2][1] * rgb.g + matrix[2][2] * rgb.b,
  };
  return rgbToHex({
    r: clamp(channels.r, 0, 255),
    g: clamp(channels.g, 0, 255),
    b: clamp(channels.b, 0, 255),
  });
}

export function simulatePalette(
  colors: Hex[],
  type: BlindnessType,
  severity = 1,
): Hex[] {
  return colors.map((color) => simulateColor(color, type, severity));
}
