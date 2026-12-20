/**
 * Utilitários puros de alta performance sobre buffers de máscara Alpha (Uint8Array),
 * sem dependência de DOM — testáveis diretamente em Node/Vitest.
 */

export interface MaskBounds {
  empty: boolean;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
}

export interface CleanAlphaMaskOptions {
  lowThreshold?: number;
  highThreshold?: number;
  minIslandRatio?: number;
}

/**
 * Extrai somente o canal Alpha (1 byte por pixel) de um buffer RGBA (4 bytes por pixel).
 */
export function extractAlphaFromRgba(rgba: Uint8Array): Uint8Array {
  const pixelCount = Math.floor(rgba.length / 4);
  const alpha = new Uint8Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    alpha[i] = rgba[i * 4 + 3];
  }
  return alpha;
}

/**
 * Limpa névoa fraca de fundo, consolida miolo opaco e remove pequenas "ilhas" soltas
 * desconectadas da peça principal usando BFS em grade reduzida (<= 256px, < 3ms).
 */
export function cleanAlphaMask(
  alpha: Uint8Array,
  width: number,
  height: number,
  options: CleanAlphaMaskOptions = {}
): Uint8Array {
  const lowThreshold = options.lowThreshold ?? 14;
  const highThreshold = options.highThreshold ?? 242;
  const minIslandRatio = options.minIslandRatio ?? 0.015;
  const out = new Uint8Array(alpha.length);

  // 1. Limpeza de halo fraco e consolidação de interior sólido
  for (let i = 0; i < alpha.length; i++) {
    const a = alpha[i];
    if (a <= lowThreshold) {
      out[i] = 0;
    } else if (a >= highThreshold) {
      out[i] = 255;
    } else {
      out[i] = a;
    }
  }

  if (width <= 0 || height <= 0 || minIslandRatio <= 0) {
    return out;
  }

  // 2. Detecção rápida de componentes conectados em grade reduzida (<= 256px)
  const maxGrid = 256;
  const step = Math.max(1, Math.ceil(Math.max(width, height) / maxGrid));
  const gw = Math.max(1, Math.ceil(width / step));
  const gh = Math.max(1, Math.ceil(height / step));
  const totalGrid = gw * gh;

  const fg = new Uint8Array(totalGrid);
  for (let gy = 0; gy < gh; gy++) {
    const sy = Math.min(height - 1, Math.floor((gy + 0.5) * step));
    const rowOff = sy * width;
    const gRowOff = gy * gw;
    for (let gx = 0; gx < gw; gx++) {
      const sx = Math.min(width - 1, Math.floor((gx + 0.5) * step));
      if (out[rowOff + sx] > 20) {
        fg[gRowOff + gx] = 1;
      }
    }
  }

  const labels = new Int32Array(totalGrid);
  const compSizes: number[] = [0]; // índice 1-based
  const queue = new Int32Array(totalGrid);
  let nextLabel = 0;
  let maxCompSize = 0;

  for (let idx = 0; idx < totalGrid; idx++) {
    if (fg[idx] === 0 || labels[idx] !== 0) continue;
    nextLabel++;
    let head = 0;
    let tail = 0;
    queue[tail++] = idx;
    labels[idx] = nextLabel;

    while (head < tail) {
      const curr = queue[head++];
      const cx = curr % gw;
      const cy = (curr - cx) / gw;

      if (cx > 0) {
        const n = curr - 1;
        if (fg[n] && labels[n] === 0) {
          labels[n] = nextLabel;
          queue[tail++] = n;
        }
      }
      if (cx + 1 < gw) {
        const n = curr + 1;
        if (fg[n] && labels[n] === 0) {
          labels[n] = nextLabel;
          queue[tail++] = n;
        }
      }
      if (cy > 0) {
        const n = curr - gw;
        if (fg[n] && labels[n] === 0) {
          labels[n] = nextLabel;
          queue[tail++] = n;
        }
      }
      if (cy + 1 < gh) {
        const n = curr + gw;
        if (fg[n] && labels[n] === 0) {
          labels[n] = nextLabel;
          queue[tail++] = n;
        }
      }
    }

    compSizes[nextLabel] = tail;
    if (tail > maxCompSize) {
      maxCompSize = tail;
    }
  }

  if (nextLabel <= 1 || maxCompSize === 0) {
    return out;
  }

  const minKeepSize = Math.max(2, Math.floor(maxCompSize * minIslandRatio));
  const keepLabel = new Uint8Array(nextLabel + 1);
  let droppedAny = false;
  for (let lbl = 1; lbl <= nextLabel; lbl++) {
    if (compSizes[lbl] >= minKeepSize) {
      keepLabel[lbl] = 1;
    } else {
      droppedAny = true;
    }
  }

  if (!droppedAny) {
    return out;
  }

  // Zera pixels que caem em pequenas ilhas descartadas
  for (let y = 0; y < height; y++) {
    const gy = Math.min(gh - 1, Math.floor(y / step));
    const gRowOff = gy * gw;
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      if (out[rowOff + x] === 0) continue;
      const gx = Math.min(gw - 1, Math.floor(x / step));
      const lbl = labels[gRowOff + gx];
      if (lbl > 0 && keepLabel[lbl] === 0) {
        out[rowOff + x] = 0;
      }
    }
  }

  return out;
}

/**
 * Calcula o retângulo mínimo contendo pixels visíveis (alpha > threshold) com margem segura.
 */
export function computeOpaqueBounds(
  data: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  isRgba: boolean,
  threshold = 15,
  pad = 2
): MaskBounds {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  if (isRgba) {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width * 4;
      for (let x = 0; x < width; x++) {
        if (data[rowOffset + x * 4 + 3] > threshold) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  } else {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x++) {
        if (data[rowOffset + x] > threshold) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { empty: true, cropX: 0, cropY: 0, cropW: width, cropH: height };
  }

  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  return { empty: false, cropX, cropY, cropW, cropH };
}
