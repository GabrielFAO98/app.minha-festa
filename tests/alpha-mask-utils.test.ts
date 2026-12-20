import { describe, it, expect } from 'vitest';
import {
  extractAlphaFromRgba,
  cleanAlphaMask,
  computeOpaqueBounds
} from '../src/core/alpha-mask-utils';

describe('alpha-mask-utils', () => {
  it('extrai somente o canal alpha de um buffer RGBA', () => {
    const rgba = new Uint8Array([
      255, 0, 0, 10,
      0, 255, 0, 128,
      0, 0, 255, 255
    ]);
    expect(Array.from(extractAlphaFromRgba(rgba))).toEqual([10, 128, 255]);
  });

  it('limpa névoa fraca, consolida interior opaco e remove ilhas minúsculas desconectadas', () => {
    const w = 64;
    const h = 64;
    const alpha = new Uint8Array(w * h);

    // Objeto principal grande no centro (30x30 = 900 pixels)
    for (let y = 16; y < 46; y++) {
      for (let x = 16; x < 46; x++) {
        alpha[y * w + x] = 246; // deve consolidar para 255
      }
    }

    // Névoa fraca de fundo (alpha = 10 -> deve virar 0)
    alpha[2 * w + 2] = 10;

    // Ilha minúscula desconectada no canto (2x2 = 4 pixels < 1.5% de 900)
    alpha[4 * w + 4] = 255;
    alpha[4 * w + 5] = 255;
    alpha[5 * w + 4] = 255;
    alpha[5 * w + 5] = 255;

    const cleaned = cleanAlphaMask(alpha, w, h);

    expect(cleaned[20 * w + 20]).toBe(255);
    expect(cleaned[2 * w + 2]).toBe(0);
    expect(cleaned[4 * w + 4]).toBe(0);
    expect(cleaned[5 * w + 5]).toBe(0);
  });

  it('calcula limites exatos com margem para recorte justo', () => {
    const w = 20;
    const h = 20;
    const alpha = new Uint8Array(w * h);
    for (let y = 5; y <= 10; y++) {
      for (let x = 6; x <= 12; x++) {
        alpha[y * w + x] = 200;
      }
    }

    const bounds = computeOpaqueBounds(alpha, w, h, false, 15, 2);
    expect(bounds.empty).toBe(false);
    expect(bounds.cropX).toBe(4);
    expect(bounds.cropY).toBe(3);
    expect(bounds.cropW).toBe(11); // (12 - 6 + 1) + 4
    expect(bounds.cropH).toBe(10); // (10 - 5 + 1) + 4
  });
});
