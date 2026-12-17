/**
 * Gerador do ícone FRM — estilo cyberpunk, sem dependências externas.
 * Roxo `#5e24e5` como marca, verde-neon `#14e614` como destaque.
 * Desenha o monograma em vetor, rasteriza em alta resolução e exporta PNG/ICO.
 * Uso: npm run icon
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ICON_DIR = resolve(ROOT, 'src-tauri/icons');
const MASTER = 1024;

const hex = (value) => [
  Number.parseInt(value.slice(1, 3), 16),
  Number.parseInt(value.slice(3, 5), 16),
  Number.parseInt(value.slice(5, 7), 16),
];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const name = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([size, name, data, crc]);
}

function encodePng(width, height, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function inRoundedRect(x, y, side, radius) {
  const dx = Math.max(radius - x, 0, x - (side - radius));
  const dy = Math.max(radius - y, 0, y - (side - radius));
  return dx * dx + dy * dy <= radius * radius;
}

function inPolygon(px, py, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// Contornos em uma grade 100×100 (eixo Y para baixo).
const GLYPHS = {
  F: [
    [[18, 12], [82, 12], [82, 28], [34, 28], [34, 46], [72, 46], [72, 60], [34, 60], [34, 88], [18, 88]],
  ],
  R: [
    [[18, 12], [34, 12], [34, 88], [18, 88]],
    [[18, 12], [76, 12], [76, 28], [34, 28]],
    [[60, 20], [76, 20], [76, 50], [60, 50]],
    [[18, 42], [76, 42], [76, 58], [18, 58]],
    [[50, 50], [66, 50], [86, 88], [70, 88]],
  ],
  M: [
    [[12, 88], [12, 12], [28, 12], [50, 50], [72, 12], [88, 12], [88, 88], [72, 88], [72, 38], [54, 73], [46, 73], [28, 38], [28, 88]],
  ],
};

function renderMaster() {
  const pixels = Buffer.alloc(MASTER * MASTER * 4);
  const top = hex('#5e24e5');
  const bottom = hex('#0b031c');
  const paper = hex('#f2ecff');
  const neon = hex('#14e614');

  const scale = 1.95;
  const textWidth = (100 * 3 + 12 * 2) * scale;
  const startX = (MASTER - textWidth) / 2;
  const startY = (MASTER - 76 * scale) / 2 - 20;
  const dot = {
    x: startX + textWidth + 18,
    y: startY + 76 * scale * 0.78,
    r: 26,
  };

  for (let y = 0; y < MASTER; y += 1) {
    for (let x = 0; x < MASTER; x += 1) {
      const offset = (y * MASTER + x) * 4;
      if (!inRoundedRect(x, y, MASTER, 224)) continue;

      let color = mix(top, bottom, y / MASTER);

      for (let index = 0; index < 3; index += 1) {
        const glyphX = (x - startX - index * 112 * scale) / scale;
        const glyphY = (y - startY) / scale;
        if (glyphX < 0 || glyphX > 100 || glyphY < 0 || glyphY > 100) continue;
        const name = ['F', 'R', 'M'][index];
        if (GLYPHS[name].some((polygon) => inPolygon(glyphX, glyphY, polygon))) {
          color = paper;
          break;
        }
      }

      const dx = x - dot.x;
      const dy = y - dot.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= dot.r) {
        color = neon;
      } else if (distance <= dot.r * 1.9) {
        const glow = 1 - (distance - dot.r) / (dot.r * 0.9);
        color = mix(color, neon, glow * 0.28);
      }

      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = 255;
    }
  }
  return pixels;
}

function downsample(source, from, to) {
  const output = Buffer.alloc(to * to * 4);
  const ratio = from / to;
  for (let y = 0; y < to; y += 1) {
    const y0 = Math.floor(y * ratio);
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * ratio));
    for (let x = 0; x < to; x += 1) {
      const x0 = Math.floor(x * ratio);
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * ratio));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let yy = y0; yy < y1; yy += 1) {
        for (let xx = x0; xx < x1; xx += 1) {
          const i = (yy * from + xx) * 4;
          const weight = source[i + 3] / 255;
          r += source[i] * weight;
          g += source[i + 1] * weight;
          b += source[i + 2] * weight;
          a += source[i + 3];
        }
      }
      const count = (x1 - x0) * (y1 - y0);
      const o = (y * to + x) * 4;
      if (a > 0) {
        output[o] = Math.round(r / (a / 255));
        output[o + 1] = Math.round(g / (a / 255));
        output[o + 2] = Math.round(b / (a / 255));
      }
      output[o + 3] = Math.round(a / count);
    }
  }
  return output;
}

function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = [];
  const data = [];
  for (const [size, png] of images) {
    const entry = Buffer.alloc(16);
    entry[0] = size === 256 ? 0 : size;
    entry[1] = size === 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    data.push(png);
    offset += png.length;
  }
  return Buffer.concat([header, ...entries, ...data]);
}

const master = renderMaster();
mkdirSync(ICON_DIR, { recursive: true });
writeFileSync(resolve(ICON_DIR, 'icon.png'), encodePng(512, 512, downsample(master, MASTER, 512)));

const sizes = [16, 24, 32, 48, 64, 128, 256];
const images = sizes.map((size) => [size, encodePng(size, size, downsample(master, MASTER, size))]);
writeFileSync(resolve(ICON_DIR, 'icon.ico'), buildIco(images));

console.log(`Ícone FRM gerado em ${ICON_DIR} (PNG 512px + ICO ${sizes.join('/')}px)`);
