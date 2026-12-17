import { tryParseColor } from './convert';
import { extractColors } from './extract';
import type { Hex } from './types';

export interface ExtractedImage {
  /** URL temporária da prévia. Quem chama deve revogá-la. */
  url: string;
  colors: Hex[];
}

/**
 * Reduz a imagem, extrai as cores dominantes e devolve uma URL para prévia.
 * Usado tanto pelo extrator quanto pelo fallback do conta-gotas.
 */
export function extractColorsFromFile(
  file: File,
  count: number,
  maxSize = 240,
): Promise<ExtractedImage> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Escolha um arquivo de imagem.'));
      return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();

    const fail = (message: string) => {
      URL.revokeObjectURL(url);
      reject(new Error(message));
    };

    image.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) {
          fail('Não foi possível ler a imagem.');
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const data = context.getImageData(0, 0, canvas.width, canvas.height);
        const colors = extractColors(data, count, 2)
          .map((color) => tryParseColor(color))
          .filter((color): color is Hex => color !== null);

        resolve({ url, colors });
      } catch {
        fail('Não foi possível processar a imagem.');
      }
    };

    image.onerror = () => fail('Não foi possível abrir a imagem.');
    image.src = url;
  });
}
