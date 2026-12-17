import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  hexToHsl,
  hexToHsv,
  hexToRgb,
  hslToHex,
  hsvToHex,
  parseColor,
  rgbToHex,
  simulateColor,
  tryParseColor,
  wcagLevel,
} from './index';

describe('conversão de cores', () => {
  it('converte hex para rgb e vice-versa', () => {
    expect(hexToRgb('#ff8800')).toEqual({ r: 255, g: 136, b: 0 });
    expect(rgbToHex({ r: 255, g: 136, b: 0 })).toBe('#ff8800');
  });

  it('preserva a cor em uma ida e volta HSL', () => {
    expect(hslToHex(hexToHsl('#3b82f6'))).toBe('#3b82f6');
  });

  it('preserva a cor em uma ida e volta HSV', () => {
    expect(hsvToHex(hexToHsv('#8b5cf6'))).toBe('#8b5cf6');
  });
});

describe('código da cor digitado', () => {
  it('aceita hex de 3 e 6 dígitos, com ou sem #', () => {
    expect(tryParseColor('#fff')).toBe('#ffffff');
    expect(tryParseColor('abc')).toBe('#aabbcc');
    expect(tryParseColor('#3B82F6')).toBe('#3b82f6');
  });

  it('aceita rgb() e hsl()', () => {
    expect(tryParseColor('rgb(255, 128, 0)')).toBe('#ff8000');
    expect(tryParseColor('hsl(240, 100%, 50%)')).toBe('#0000ff');
  });

  it('não altera códigos incompletos ou inválidos', () => {
    expect(tryParseColor('#')).toBeNull();
    expect(tryParseColor('#ff00')).toBeNull();
    expect(tryParseColor('azul')).toBeNull();
    expect(parseColor('azul')).toBe('#000000');
  });
});

describe('contraste WCAG', () => {
  it('calcula a razão entre preto e branco', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
  });

  it('classifica níveis corretamente', () => {
    expect(wcagLevel(7.2, false)).toBe('AAA');
    expect(wcagLevel(4.6, false)).toBe('AA');
    expect(wcagLevel(4.6, true)).toBe('AAA');
    expect(wcagLevel(3, false)).toBe('Falha');
  });
});

describe('simulação de daltonismo', () => {
  it('mantém cinzas neutros inalterados', () => {
    expect(simulateColor('#808080', 'deuteranopia')).toBe('#808080');
  });
});

