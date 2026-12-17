import { clamp, rgbToHex } from './convert';
import type { RGB } from './types';

interface ColorBox {
  colors: RGB[];
}

const channelValue = (color: RGB, channel: keyof RGB): number => color[channel];

function widestChannel(colors: RGB[]): keyof RGB {
  const channels: (keyof RGB)[] = ['r', 'g', 'b'];
  let widest: keyof RGB = 'r';
  let largestRange = -1;

  channels.forEach((channel) => {
    let min = 255;
    let max = 0;
    colors.forEach((color) => {
      const value = channelValue(color, channel);
      min = Math.min(min, value);
      max = Math.max(max, value);
    });
    if (max - min > largestRange) {
      largestRange = max - min;
      widest = channel;
    }
  });

  return widest;
}

function splitBox(box: ColorBox): [ColorBox, ColorBox] {
  const channel = widestChannel(box.colors);
  const sorted = [...box.colors].sort((a, b) => a[channel] - b[channel]);
  const middle = Math.floor(sorted.length / 2);
  return [{ colors: sorted.slice(0, middle) }, { colors: sorted.slice(middle) }];
}

function averageColor(colors: RGB[]): RGB {
  const total = colors.reduce(
    (acc, color) => ({ r: acc.r + color.r, g: acc.g + color.g, b: acc.b + color.b }),
    { r: 0, g: 0, b: 0 },
  );
  const length = Math.max(1, colors.length);
  return {
    r: Math.round(total.r / length),
    g: Math.round(total.g / length),
    b: Math.round(total.b / length),
  };
}

/** Extrai as cores dominantes de um ImageData usando median cut. */
export function extractColors(data: ImageData, count = 5, sampleRate = 8): string[] {
  const pixels: RGB[] = [];
  for (let index = 0; index < data.data.length; index += 4 * sampleRate) {
    const alpha = data.data[index + 3];
    if (alpha < 128) continue;
    pixels.push({
      r: data.data[index],
      g: data.data[index + 1],
      b: data.data[index + 2],
    });
  }
  if (pixels.length === 0) return [];

  let boxes: ColorBox[] = [{ colors: pixels }];
  while (boxes.length < count) {
    const candidate = boxes
      .filter((box) => box.colors.length > 1)
      .sort(
        (a, b) =>
          widestRange(b.colors) - widestRange(a.colors),
      )[0];
    if (!candidate) break;
    boxes = boxes.filter((box) => box !== candidate).concat(splitBox(candidate));
  }

  return boxes
    .map((box) => averageColor(box.colors))
    .map((color) =>
      rgbToHex({
        r: clamp(color.r, 0, 255),
        g: clamp(color.g, 0, 255),
        b: clamp(color.b, 0, 255),
      }),
    );
}

function widestRange(colors: RGB[]): number {
  const ranges: Record<keyof RGB, [number, number]> = {
    r: [255, 0],
    g: [255, 0],
    b: [255, 0],
  };
  colors.forEach((color) => {
    (['r', 'g', 'b'] as const).forEach((channel) => {
      const value = color[channel];
      ranges[channel][0] = Math.min(ranges[channel][0], value);
      ranges[channel][1] = Math.max(ranges[channel][1], value);
    });
  });
  return Math.max(
    ranges.r[1] - ranges.r[0],
    ranges.g[1] - ranges.g[0],
    ranges.b[1] - ranges.b[0],
  );
}
