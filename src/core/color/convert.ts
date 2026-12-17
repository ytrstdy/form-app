import type { HSL, HSV, Hex, RGB } from './types';

export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));

export const round = (value: number, digits = 0): number => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const normalizeHex = (value: string): string => value.trim().replace(/^#/, '');

export function hexToRgb(hex: Hex): RGB {
  let value = normalizeHex(hex);
  if (value.length === 3) {
    value = value.split('').map((c) => c + c).join('');
  }
  if (!/^[0-9a-f]{6}$/i.test(value)) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RGB): Hex {
  const part = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`;
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / delta) % 6;
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hue = ((h % 360) + 360) % 360;
  const sn = clamp(s / 100);
  const ln = clamp(l / 100);
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = ln - c / 2;
  let rgb: RGB;

  if (hue < 60) rgb = { r: c, g: x, b: 0 };
  else if (hue < 120) rgb = { r: x, g: c, b: 0 };
  else if (hue < 180) rgb = { r: 0, g: c, b: x };
  else if (hue < 240) rgb = { r: 0, g: x, b: c };
  else if (hue < 300) rgb = { r: x, g: 0, b: c };
  else rgb = { r: c, g: 0, b: x };

  return {
    r: (rgb.r + m) * 255,
    g: (rgb.g + m) * 255,
    b: (rgb.b + m) * 255,
  };
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const hsl = rgbToHsl({ r, g, b });
  const max = Math.max(r, g, b) / 255;
  return {
    h: hsl.h,
    s: max === 0 ? 0 : (1 - minChannel({ r, g, b }) / max) * 100,
    v: max * 100,
  };
}

const minChannel = ({ r, g, b }: RGB): number => Math.min(r, g, b) / 255;

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const hue = ((h % 360) + 360) % 360;
  const sn = clamp(s / 100);
  const vn = clamp(v / 100);
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = vn - c;
  let rgb: RGB;

  if (hue < 60) rgb = { r: c, g: x, b: 0 };
  else if (hue < 120) rgb = { r: x, g: c, b: 0 };
  else if (hue < 180) rgb = { r: 0, g: c, b: x };
  else if (hue < 240) rgb = { r: 0, g: x, b: c };
  else if (hue < 300) rgb = { r: x, g: 0, b: c };
  else rgb = { r: c, g: 0, b: x };

  return {
    r: (rgb.r + m) * 255,
    g: (rgb.g + m) * 255,
    b: (rgb.b + m) * 255,
  };
}

export function hexToHsl(hex: Hex): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): Hex {
  return rgbToHex(hslToRgb(hsl));
}

export function hexToHsv(hex: Hex): HSV {
  return rgbToHsv(hexToRgb(hex));
}

export function hsvToHex(hsv: HSV): Hex {
  return rgbToHex(hsvToRgb(hsv));
}

export function shiftLightness(hex: Hex, amount: number): Hex {
  const hsl = hexToHsl(hex);
  return hslToHex({ ...hsl, l: clamp(hsl.l + amount, 0, 100) });
}

export function shiftHue(hex: Hex, degrees: number): Hex {
  const hsl = hexToHsl(hex);
  return hslToHex({ ...hsl, h: (hsl.h + degrees + 360) % 360 });
}

/**
 * Converte códigos .css-like em hex: #abc, #aabbcc (com ou sem #), rgb(...) e hsl(...).
 * Retorna null quando o código ainda está incompleto ou é inválido, para que
 * campos de texto não substituam o que a pessoa está digitando.
 */
export function tryParseColor(input: string): Hex | null {
  const value = input.trim().toLowerCase();
  const hex = value.replace(/^#/, '');

  if (/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(hex)) {
    return rgbToHex(hexToRgb(`#${hex}`));
  }

  const rgbMatch = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (rgbMatch) {
    return rgbToHex({
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
    });
  }

  const hslMatch = value.match(/^hsla?\(\s*([\d.]+)[,\s]+([\d.]+)%?[,\s]+([\d.]+)%?/);
  if (hslMatch) {
    return hslToHex({
      h: Number(hslMatch[1]),
      s: Number(hslMatch[2]),
      l: Number(hslMatch[3]),
    });
  }

  return null;
}

/** Versão tolerante de tryParseColor: códigos inválidos viram preto. */
export function parseColor(input: string): Hex {
  return tryParseColor(input) ?? '#000000';
}

export function readableTextColor(background: Hex): Hex {
  const { r, g, b } = hexToRgb(background);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#0B0B10' : '#FFFFFF';
}

export function randomHex(): Hex {
  return rgbToHex({
    r: Math.floor(Math.random() * 256),
    g: Math.floor(Math.random() * 256),
    b: Math.floor(Math.random() * 256),
  });
}
