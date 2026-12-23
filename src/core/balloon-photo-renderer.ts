// Motor Fotorrealista Canvas 2D para Balões Orgânicos (Sprites de Estúdio + AO source-atop)
// Deriva todos os acabamentos (satin, matte, chrome, crystal, glitter) e formatos (round, heart, star, orbz, bubble)
// a partir de 2 sprites neutros leves em public/balloons/ (total ~22 KB).

import {
  BALLOON_SIZE_RADIUS_MAP,
  BALLOON_STUDIO_TEMPLATES,
  CM_PER_PIXEL,
  hexToRgb,
  sortPiecesByDepth,
  type BalloonFinish,
  type BalloonPaletteConfig,
  type BalloonPiece,
  type BalloonSlot
} from './balloon-studio-engine';

interface AnalyzedSprite {
  W: number;
  H: number;
  alpha: Float32Array;
  lum: Float32Array;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  isHeart: boolean;
}

interface CachedSpriteEntry {
  canvas: HTMLCanvasElement;
  dataUrl?: string;
}

const LATEX_SPRITE_URL = '/balloons/sprite-latex-neutral.jpg';
const HEART_SPRITE_URL = '/balloons/sprite-heart-neutral.jpg';
const SPRITE_ANALYSIS_SIZE = 180;
const MAX_SPRITE_CACHE = 96;

let baseLatexSprite: AnalyzedSprite | null = null;
let baseHeartSprite: AnalyzedSprite | null = null;
let loadPromise: Promise<boolean> | null = null;
let hasLoadedFailed = false;

const spriteCache = new Map<string, CachedSpriteEntry>();
const modelPhotoCache = new Map<string, string>();

// ============================================================================
// UTILITÁRIOS DE COR (HSL / RGB)
// ============================================================================

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  let r: number;
  let g: number;
  let b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue = (pv: number, qv: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return pv + (qv - pv) * 6 * t;
      if (t < 1 / 2) return qv;
      if (t < 2 / 3) return pv + (qv - pv) * (2 / 3 - t) * 6;
      return pv;
    };
    r = hue(p, q, h + 1 / 3);
    g = hue(p, q, h);
    b = hue(p, q, h - 1 / 3);
  }
  return { r: r * 255, g: g * 255, b: b * 255 };
}

function makeColorStops(hex: string, finish: BalloonFinish, depthDim: number) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const isNearWhite = hsl.s < 0.10 && hsl.l > 0.84;
  const isVeryDark = hsl.l < 0.18;
  const isSilverChrome = finish === 'chrome' && hsl.s < 0.15;
  const dim = depthDim || 0;

  const makeStop = (lDelta: number, sDelta: number) => {
    if (isNearWhite) {
      const nl = Math.max(0.22, Math.min(0.99, hsl.l + lDelta * 0.78 - dim * 0.65));
      return hslToRgb(0.085, lDelta < 0 ? 0.10 : 0.02, nl);
    }
    if (isVeryDark) {
      const nl = Math.max(0.03, Math.min(0.62, hsl.l + lDelta * 0.88 - dim * 0.35));
      return hslToRgb(hsl.h, Math.max(0, hsl.s * 0.6), nl);
    }
    if (isSilverChrome) {
      const nl = Math.max(0.14, Math.min(0.98, hsl.l + lDelta * 0.92 - dim * 0.6));
      return hslToRgb(hsl.h, hsl.s, nl);
    }
    return hslToRgb(
      hsl.h,
      Math.max(0, Math.min(1, hsl.s + sDelta + dim * 0.10)),
      Math.max(0.05, Math.min(0.98, hsl.l + lDelta - dim))
    );
  };

  return {
    hsl,
    isNearWhite,
    isVeryDark,
    colShadow: makeStop(finish === 'chrome' ? -0.34 : -0.22, finish === 'chrome' ? 0.14 : 0.08),
    colMid: makeStop(0, 0),
    colLight: makeStop(finish === 'chrome' ? 0.19 : (finish === 'matte' ? 0.14 : 0.21), -0.04),
    colRim: makeStop(finish === 'chrome' ? 0.16 : -0.05, 0.02)
  };
}

// ============================================================================
// CARREGAMENTO & ANÁLISE DOS SPRITES NEUTROS DE ESTÚDIO
// ============================================================================

function loadImg(url: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function analyzeNeutralSprite(img: HTMLImageElement, size: number, isHeart: boolean): AnalyzedSprite | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, size, size);
  const d = ctx.getImageData(0, 0, size, size).data;
  const W = size;
  const H = size;
  const isBg = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;

  const isWhiteBg = (idx: number) => {
    const p = idx * 4;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    return (r * 0.299 + g * 0.587 + b * 0.114) > 243 && (Math.max(r, g, b) - Math.min(r, g, b)) < 14;
  };

  for (let x = 0; x < W; x++) {
    if (isWhiteBg(x)) { isBg[x] = 1; queue[tail++] = x; }
    const bi = (H - 1) * W + x;
    if (isWhiteBg(bi)) { isBg[bi] = 1; queue[tail++] = bi; }
  }
  for (let y = 1; y < H - 1; y++) {
    if (isWhiteBg(y * W)) { isBg[y * W] = 1; queue[tail++] = y * W; }
    const ri = y * W + (W - 1);
    if (isWhiteBg(ri)) { isBg[ri] = 1; queue[tail++] = ri; }
  }

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % W;
    const y = (cur - x) / W;
    const ns = [
      x > 0 ? cur - 1 : -1,
      x < W - 1 ? cur + 1 : -1,
      y > 0 ? cur - W : -1,
      y < H - 1 ? cur + W : -1
    ];
    for (let k = 0; k < 4; k++) {
      const ni = ns[k];
      if (ni >= 0 && !isBg[ni] && isWhiteBg(ni)) {
        isBg[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  const alpha = new Float32Array(W * H);
  const lum = new Float32Array(W * H);
  let minX = W;
  let minY = H;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p = idx * 4;
      const l = (d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114) / 255;
      lum[idx] = l;
      if (isBg[idx]) {
        alpha[idx] = 0;
      } else {
        const tb =
          (x > 0 && isBg[idx - 1]) ||
          (x < W - 1 && isBg[idx + 1]) ||
          (y > 0 && isBg[idx - W]) ||
          (y < H - 1 && isBg[idx + W]);
        const a = tb ? Math.max(0, Math.min(1, (0.98 - l) * 6.5)) : 1;
        alpha[idx] = a;
        if (a > 0.25) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  const bodyH = isHeart ? (maxY - minY) : (maxY - minY) * 0.935;
  return {
    W,
    H,
    alpha,
    lum,
    minX,
    minY,
    maxX,
    maxY,
    cx: (minX + maxX) * 0.5,
    cy: minY + bodyH * 0.49,
    rx: Math.max(1, (maxX - minX) * 0.5),
    ry: Math.max(1, bodyH * 0.5),
    isHeart
  };
}

export function isBalloonPhotoReady(): boolean {
  return Boolean(baseLatexSprite && baseHeartSprite);
}

export function preloadBalloonPhotoSprites(): Promise<boolean> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(false);
  }
  if (isBalloonPhotoReady()) return Promise.resolve(true);
  if (hasLoadedFailed) return Promise.resolve(false);
  if (loadPromise) return loadPromise;

  loadPromise = Promise.all([loadImg(LATEX_SPRITE_URL), loadImg(HEART_SPRITE_URL)])
    .then(([imgL, imgH]) => {
      if (!imgL || !imgH) {
        hasLoadedFailed = true;
        return false;
      }
      baseLatexSprite = analyzeNeutralSprite(imgL, SPRITE_ANALYSIS_SIZE, false);
      baseHeartSprite = analyzeNeutralSprite(imgH, SPRITE_ANALYSIS_SIZE, true);
      if (!baseLatexSprite || !baseHeartSprite) {
        hasLoadedFailed = true;
        return false;
      }
      return true;
    })
    .catch(() => {
      hasLoadedFailed = true;
      return false;
    });

  return loadPromise;
}

// ============================================================================
// SHADERS FOTORREALISTAS DE PEÇA (LÁTEX, CROMADO, FOIL, ESTRELA, ORBZ, BUBBLE)
// ============================================================================

function buildLatexOrHeartSprite(
  base: AnalyzedSprite,
  hex: string,
  finish: BalloonFinish,
  isRoundGarland: boolean,
  depthDim: number,
  glitterHex?: string,
  isOrbz: boolean = false
): HTMLCanvasElement {
  const W = base.W;
  const H = base.H;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  const out = ctx.createImageData(W, H);
  const od = out.data;

  const effectiveFinish: BalloonFinish = isOrbz ? 'chrome' : finish;
  const { isVeryDark, colShadow, colMid, colLight, colRim } = makeColorStops(hex, effectiveFinish, depthDim);
  const isCrystalOrGlitter = !base.isHeart && !isOrbz && (finish === 'crystal' || finish === 'glitter');

  const spCx = W * 0.5;
  const spCy = H * 0.5;
  const spRx = W * 0.45;
  const spRy = H * 0.445;
  const knotCutoffY = base.minY + (base.maxY - base.minY) * 0.928;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      let a: number;
      let photoL: number;
      let nx: number;
      let ny: number;
      let isKnotZone = false;

      if ((isRoundGarland || isOrbz) && !base.isHeart) {
        nx = (x - spCx) / spRx;
        ny = (y - spCy) / spRy;
        const rNorm = Math.hypot(nx, ny);
        if (rNorm > 1.015) continue;
        a = rNorm > 0.975 ? Math.max(0, Math.min(1, (1.015 - rNorm) / 0.04)) : 1;
        const sx = Math.max(0, Math.min(W - 1, Math.round(base.cx + nx * base.rx * 0.92)));
        const sy = Math.max(0, Math.min(H - 1, Math.round(base.cy + ny * base.ry * 0.88)));
        photoL = base.lum[sy * W + sx];
      } else {
        a = base.alpha[idx];
        if (a <= 0.002) continue;
        photoL = base.lum[idx];
        nx = (x - base.cx) / base.rx;
        ny = (y - base.cy) / base.ry;
        isKnotZone = !base.isHeart && y > knotCutoffY - 6;
      }

      const r2 = nx * nx + ny * ny;
      const nz = Math.sqrt(Math.max(0.02, 1 - Math.min(0.98, r2 * 0.94)));
      const keyDot = Math.max(0, nx * -0.36 + ny * -0.46 + nz * 0.81);
      const rimDot = Math.max(0, nx * 0.52 + ny * 0.50 + nz * 0.22) * Math.pow(1 - nz, 1.15);
      const fresnel = Math.pow(1 - nz, 2.0);
      let rOut: number;
      let gOut: number;
      let bOut: number;
      let outAlpha = a;

      if (base.isHeart) {
        const bl = Math.pow(photoL, 0.88);
        if (bl < 0.45) {
          const t = bl / 0.45;
          rOut = colShadow.r + (colMid.r - colShadow.r) * t;
          gOut = colShadow.g + (colMid.g - colShadow.g) * t;
          bOut = colShadow.b + (colMid.b - colShadow.b) * t;
        } else if (bl < 0.80) {
          const t = (bl - 0.45) / 0.35;
          rOut = colMid.r + (colLight.r - colMid.r) * t;
          gOut = colMid.g + (colLight.g - colMid.g) * t;
          bOut = colMid.b + (colLight.b - colMid.b) * t;
        } else {
          const t = Math.pow((bl - 0.80) / 0.20, 1.15);
          rOut = colLight.r + (255 - colLight.r) * t * 0.90;
          gOut = colLight.g + (255 - colLight.g) * t * 0.90;
          bOut = colLight.b + (255 - colLight.b) * t * 0.90;
        }
      } else if (isCrystalOrGlitter) {
        const edgeGlow = Math.pow(1 - nz, 1.45);
        const winSpec = (!isKnotZone && ny < 0.25 && photoL > 0.77)
          ? Math.max(0, (photoL - 0.77) / 0.21) * 0.85
          : 0;
        const specPeak = Math.pow(Math.max(0, nx * -0.38 + ny * -0.48 + nz * 0.78), 12) * 0.75;
        const hi = Math.min(1, winSpec + specPeak);
        rOut = colMid.r * 0.55 + colLight.r * 0.45 + (255 - colLight.r) * hi;
        gOut = colMid.g * 0.55 + colLight.g * 0.45 + (255 - colLight.g) * hi;
        bOut = colMid.b * 0.55 + colLight.b * 0.45 + (255 - colLight.b) * hi;
        const shellAlpha = isKnotZone ? 0.82 : Math.min(0.95, 0.24 + edgeGlow * 0.62 + hi * 0.54);
        outAlpha = a * shellAlpha;
      } else if (effectiveFinish === 'chrome') {
        const softSphere = 0.16 + Math.pow(keyDot, 1.35) * 0.84 + rimDot * 0.28 - fresnel * 0.22;
        const silkyPhoto = 0.22 + photoL * 0.78;
        let lum = Math.max(0, Math.min(1, softSphere * 0.62 + silkyPhoto * 0.38));

        // Costura vertical delicada característica de esfera 4D Orbz
        if (isOrbz) {
          const seamDist = Math.abs(nx - 0.04);
          if (seamDist < 0.032) {
            const seamStr = (1 - seamDist / 0.032) * 0.16;
            lum = Math.max(0.05, lum - seamStr);
          }
        }

        if (lum < 0.46) {
          const t = lum / 0.46;
          rOut = colShadow.r + (colMid.r - colShadow.r) * t;
          gOut = colShadow.g + (colMid.g - colShadow.g) * t;
          bOut = colShadow.b + (colMid.b - colShadow.b) * t;
        } else if (lum < 0.78) {
          const t = (lum - 0.46) / 0.32;
          rOut = colMid.r + (colLight.r - colMid.r) * t;
          gOut = colMid.g + (colLight.g - colMid.g) * t;
          bOut = colMid.b + (colLight.b - colMid.b) * t;
        } else {
          const t = (lum - 0.78) / 0.22;
          rOut = colLight.r + (255 - colLight.r) * t * 0.72;
          gOut = colLight.g + (255 - colLight.g) * t * 0.72;
          bOut = colLight.b + (255 - colLight.b) * t * 0.72;
        }

        const specPeak = Math.pow(Math.max(0, nx * -0.40 + ny * -0.52 + nz * 0.75), 14);
        const winSpec = (ny < 0.22 && photoL > 0.80) ? Math.max(0, (photoL - 0.80) / 0.18) * 0.42 : 0;
        const spec = Math.min(0.86, specPeak * 0.68 + winSpec) * (1 - depthDim * 2.0);
        rOut += (255 - rOut) * spec;
        gOut += (255 - gOut) * spec;
        bOut += (255 - bOut) * spec;

        if (rimDot > 0.05) {
          const rt = Math.min(0.30, rimDot * 0.36);
          rOut += (colRim.r - rOut) * rt;
          gOut += (colRim.g - gOut) * rt;
          bOut += (colRim.b - bOut) * rt;
        }
      } else {
        const wrapLight = effectiveFinish === 'matte'
          ? (0.30 + keyDot * 0.70 + rimDot * 0.20 - fresnel * 0.16)
          : (0.24 + keyDot * 0.76 + rimDot * 0.26 - fresnel * 0.18);
        const diff = isKnotZone ? (photoL * 0.82) : Math.max(0, Math.min(1, wrapLight));
        if (diff < 0.50) {
          const t = diff / 0.50;
          rOut = colShadow.r + (colMid.r - colShadow.r) * t;
          gOut = colShadow.g + (colMid.g - colShadow.g) * t;
          bOut = colShadow.b + (colMid.b - colShadow.b) * t;
        } else {
          const t = (diff - 0.50) / 0.50;
          rOut = colMid.r + (colLight.r - colMid.r) * t;
          gOut = colMid.g + (colLight.g - colMid.g) * t;
          bOut = colMid.b + (colLight.b - colMid.b) * t;
        }
        if (!isKnotZone && ny < 0.24 && photoL > 0.78) {
          const w =
            Math.max(0, (photoL - 0.78) / 0.20) *
            (effectiveFinish === 'matte' ? (isVeryDark ? 0.24 : 0.12) : 0.38) *
            (1 - depthDim * 2.0);
          rOut += (255 - rOut) * w;
          gOut += (255 - gOut) * w;
          bOut += (255 - bOut) * w;
        }
        const grain = ((((x * 73856093) ^ (y * 19349663)) & 31) / 31 - 0.5) * 2.6;
        rOut += grain;
        gOut += grain;
        bOut += grain;
      }

      const p = idx * 4;
      od[p] = Math.max(0, Math.min(255, rOut));
      od[p + 1] = Math.max(0, Math.min(255, gOut));
      od[p + 2] = Math.max(0, Math.min(255, bOut));
      od[p + 3] = Math.round(Math.max(0, Math.min(1, outAlpha)) * 255);
    }
  }

  ctx.putImageData(out, 0, 0);

  // Confetes metálicos internos para acabamento glitter (determinístico e realista)
  if (!base.isHeart && finish === 'glitter') {
    const gColor = glitterHex || '#d4af37';
    const gStops = makeColorStops(gColor, 'chrome', 0);
    const fillMain = `rgb(${Math.round(gStops.colMid.r)},${Math.round(gStops.colMid.g)},${Math.round(gStops.colMid.b)})`;
    const fillHi = `rgb(${Math.round(gStops.colLight.r)},${Math.round(gStops.colLight.g)},${Math.round(gStops.colLight.b)})`;
    const cx = isRoundGarland ? spCx : base.cx;
    const cy = isRoundGarland ? spCy : base.cy;
    const rad = isRoundGarland ? spRx * 0.76 : base.rx * 0.74;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    for (let i = 0; i < 24; i++) {
      const ang = i * 2.399963;
      const dist = Math.sqrt((i + 0.5) / 24) * rad;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist * 1.02 + rad * 0.08;
      const cr = 3.2 + (i % 3) * 1.3;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(i * 0.85);
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? fillHi : fillMain;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.ellipse(0, 0, cr, cr * 0.74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  return cv;
}

/**
 * Estrela Metalizada 18" fotorrealista (Mylar Foil) com facetas 3D infladas,
 * brilho especular metálico, vincos de selagem e válvula inferior integrada.
 */
function buildFoilStarSprite(hex: string, depthDim: number): HTMLCanvasElement {
  const S = SPRITE_ANALYSIS_SIZE;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const cx = S * 0.5;
  const cy = S * 0.5;
  const outerR = S * 0.44;
  const innerR = S * 0.215;

  const { colShadow, colMid, colLight } = makeColorStops(hex, 'chrome', depthDim);
  const rgbStr = (c: { r: number; g: number; b: number }, a = 1) =>
    `rgba(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)},${a})`;

  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }

  const traceStar = (scale: number) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const curr = {
        x: cx + (pts[i].x - cx) * scale,
        y: cy + (pts[i].y - cy) * scale
      };
      const prev = {
        x: cx + (pts[(i + 9) % 10].x - cx) * scale,
        y: cy + (pts[(i + 9) % 10].y - cy) * scale
      };
      const next = {
        x: cx + (pts[(i + 1) % 10].x - cx) * scale,
        y: cy + (pts[(i + 1) % 10].y - cy) * scale
      };
      if (i === 0) {
        ctx.moveTo(curr.x + (prev.x - curr.x) * 0.14, curr.y + (prev.y - curr.y) * 0.14);
      }
      if (i % 2 === 0) {
        ctx.quadraticCurveTo(curr.x, curr.y, curr.x + (next.x - curr.x) * 0.14, curr.y + (next.y - curr.y) * 0.14);
      } else {
        ctx.lineTo(curr.x + (prev.x - curr.x) * 0.22, curr.y + (prev.y - curr.y) * 0.22);
        ctx.quadraticCurveTo(curr.x, curr.y, curr.x + (next.x - curr.x) * 0.22, curr.y + (next.y - curr.y) * 0.22);
      }
    }
    ctx.closePath();
  };

  // Válvula inferior discreta encaixada no vale inferior (nunca sobrando para fora)
  ctx.fillStyle = rgbStr(colShadow, 0.88);
  ctx.beginPath();
  ctx.roundRect(cx - S * 0.032, cy + innerR * 0.74, S * 0.064, S * 0.068, 2.5);
  ctx.fill();

  // Borda de selagem térmica
  traceStar(1.03);
  ctx.fillStyle = rgbStr(colShadow, 0.72);
  ctx.fill();

  // Corpo principal com clip e shading de travesseiro metálico
  ctx.save();
  traceStar(1.0);
  ctx.clip();

  const baseGrad = ctx.createRadialGradient(
    cx - outerR * 0.24,
    cy - outerR * 0.24,
    outerR * 0.05,
    cx,
    cy,
    outerR * 1.1
  );
  baseGrad.addColorStop(0, '#ffffff');
  baseGrad.addColorStop(0.16, rgbStr(colLight));
  baseGrad.addColorStop(0.48, rgbStr(colMid));
  baseGrad.addColorStop(0.80, rgbStr(colShadow));
  baseGrad.addColorStop(1, rgbStr(colLight, 0.85));
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, S, S);

  // Facetas 3D infladas entre centro e pontas/vales
  for (let i = 0; i < 10; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 10];
    const midA = -Math.PI / 2 + ((i + 0.5) * Math.PI) / 5;
    const lightAlign = Math.cos(midA + Math.PI * 0.65);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.closePath();
    ctx.fillStyle = lightAlign > 0
      ? `rgba(255,255,255,${(lightAlign * 0.22).toFixed(3)})`
      : `rgba(25,14,5,${(Math.abs(lightAlign) * 0.22).toFixed(3)})`;
    ctx.fill();
  }

  // Vincos radiais nos vales (típicos de Mylar inflado)
  for (let i = 1; i < 10; i += 2) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    for (const da of [-0.11, 0, 0.11]) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a + da) * innerR * 1.02, cy + Math.sin(a + da) * innerR * 1.02);
      ctx.lineTo(cx + Math.cos(a + da * 0.5) * innerR * 0.45, cy + Math.sin(a + da * 0.5) * innerR * 0.45);
      ctx.strokeStyle = da === 0 ? rgbStr(colShadow, 0.45) : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = da === 0 ? 1.8 : 1.1;
      ctx.stroke();
    }
  }

  // Softbox especular central superior esquerdo
  const spec = ctx.createRadialGradient(
    cx - outerR * 0.22,
    cy - outerR * 0.20,
    2,
    cx - outerR * 0.14,
    cy - outerR * 0.12,
    outerR * 0.54
  );
  spec.addColorStop(0, 'rgba(255,255,255,0.94)');
  spec.addColorStop(0.32, 'rgba(255,255,255,0.42)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.fillRect(0, 0, S, S);

  ctx.restore();
  return cv;
}

/**
 * Balão Bubble Transparente 24" fotorrealista (PVC cristal com reflexo de estúdio
 * + mini balões coloridos flutuando dentro sincronizados com a paleta!).
 */
function buildBubbleSprite(palette: BalloonPaletteConfig): HTMLCanvasElement {
  const S = SPRITE_ANALYSIS_SIZE;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const cx = S * 0.5;
  const cy = S * 0.5;
  const R = S * 0.445;

  const colA = palette.A || '#c97a8e';
  const colB = palette.B || '#f7dbe1';
  const colC = palette.C || '#d4af37';
  const colD = palette.D || '#fdfbf7';

  // Mini balões brilhantes dentro do Bubble (proporção generosa e visível)
  const minis = [
    { dx: -0.26, dy: 0.18, r: 0.28, hex: colA, fin: (palette.finishes?.A || 'satin') as BalloonFinish },
    { dx: 0.25, dy: 0.16, r: 0.27, hex: colB, fin: (palette.finishes?.B || 'satin') as BalloonFinish },
    { dx: 0.02, dy: 0.32, r: 0.25, hex: colD, fin: (palette.finishes?.D || 'matte') as BalloonFinish },
    { dx: -0.02, dy: -0.10, r: 0.24, hex: colC, fin: 'chrome' as BalloonFinish }
  ];

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2);
  ctx.clip();

  for (const m of minis) {
    const mx = cx + m.dx * R;
    const my = cy + m.dy * R;
    const mr = m.r * R;
    const { colShadow, colMid, colLight } = makeColorStops(m.hex, m.fin, 0);
    const g = ctx.createRadialGradient(mx - mr * 0.32, my - mr * 0.32, mr * 0.08, mx, my, mr);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.22, `rgb(${Math.round(colLight.r)},${Math.round(colLight.g)},${Math.round(colLight.b)})`);
    g.addColorStop(0.62, `rgb(${Math.round(colMid.r)},${Math.round(colMid.g)},${Math.round(colMid.b)})`);
    g.addColorStop(1, `rgb(${Math.round(colShadow.r)},${Math.round(colShadow.g)},${Math.round(colShadow.b)})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Confetes dourados leves no interior
  ctx.fillStyle = colC;
  for (let i = 0; i < 14; i++) {
    const ang = i * 2.45;
    const dist = R * (0.28 + (i % 4) * 0.14);
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.2 + (i % 2) * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Casca cristalina Fresnel transparente
  const shell = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.28, R * 0.08, cx, cy, R);
  shell.addColorStop(0, 'rgba(255,255,255,0.45)');
  shell.addColorStop(0.18, 'rgba(255,255,255,0.06)');
  shell.addColorStop(0.68, 'rgba(224,242,254,0.08)');
  shell.addColorStop(0.86, 'rgba(186,230,253,0.26)');
  shell.addColorStop(0.95, 'rgba(148,163,184,0.42)');
  shell.addColorStop(1, 'rgba(255,255,255,0.88)');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Borda cristal fina
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Reflexo curvo tipo janela de estúdio (ombro superior esquerdo)
  ctx.save();
  ctx.translate(cx - R * 0.36, cy - R * 0.36);
  ctx.rotate(-0.68);
  const winGrad = ctx.createLinearGradient(0, -R * 0.14, 0, R * 0.14);
  winGrad.addColorStop(0, 'rgba(255,255,255,0.92)');
  winGrad.addColorStop(1, 'rgba(255,255,255,0.12)');
  ctx.fillStyle = winGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 0.30, R * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Contra-reflexo suave inferior direito
  ctx.save();
  ctx.translate(cx + R * 0.44, cy + R * 0.42);
  ctx.rotate(-0.72);
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 0.18, R * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return cv;
}

// ============================================================================
// CACHE LRU DE SPRITES
// ============================================================================

function getEffectivePieceVisual(piece: BalloonPiece, palette: BalloonPaletteConfig) {
  const slot: BalloonSlot = piece.slot || 'A';
  const effectiveSlot = slot === 'custom' ? 'A' : slot;
  const hex = piece.customColor || (palette as any)[effectiveSlot] || '#d4af37';
  const finish: BalloonFinish =
    slot !== 'custom' && palette.finishes && palette.finishes[effectiveSlot]
      ? palette.finishes[effectiveSlot]!
      : (piece.finish || 'satin');
  const shape = piece.shape || 'round';
  const hasCover = Boolean(piece.coverUrl || (palette.covers && palette.covers[effectiveSlot]));
  return { hex: hex.toLowerCase(), finish, shape, hasCover };
}

function getOrCreateSpriteEntry(piece: BalloonPiece, palette: BalloonPaletteConfig): CachedSpriteEntry | null {
  if (!baseLatexSprite || !baseHeartSprite) return null;
  const { hex, finish, shape, hasCover } = getEffectivePieceVisual(piece, palette);
  if (hasCover) return null; // Capas de tecido continuam usando o pattern SVG / fallback

  const isRG = !piece.showKnot && !piece.stringTo && shape !== 'heart' && shape !== 'star' && shape !== 'bubble';
  const depthBand = (piece.z ?? 0) < -4 ? 'b' : 'f';
  const glitterKey = finish === 'glitter' ? (piece.glitterColor || palette.C || '#d4af37').toLowerCase() : '';
  const key = shape === 'bubble'
    ? `bubble|${(palette.A || '').toLowerCase()}|${(palette.B || '').toLowerCase()}|${(palette.C || '').toLowerCase()}|${(palette.D || '').toLowerCase()}`
    : `${shape}|${hex}|${finish}|${isRG ? 'rg' : 'pk'}|${depthBand}|${glitterKey}`;

  let entry = spriteCache.get(key);
  if (entry) {
    // Promove para mais recente (LRU)
    spriteCache.delete(key);
    spriteCache.set(key, entry);
    return entry;
  }

  let canvas: HTMLCanvasElement;
  const depthDim = depthBand === 'b' ? 0.08 : 0;

  if (shape === 'bubble') {
    canvas = buildBubbleSprite(palette);
  } else if (shape === 'star') {
    canvas = buildFoilStarSprite(hex, depthDim);
  } else if (shape === 'heart') {
    canvas = buildLatexOrHeartSprite(baseHeartSprite, hex, 'chrome', false, depthDim);
  } else if (shape === 'orbz') {
    canvas = buildLatexOrHeartSprite(baseLatexSprite, hex, 'chrome', true, depthDim, undefined, true);
  } else {
    canvas = buildLatexOrHeartSprite(
      baseLatexSprite,
      hex,
      finish,
      isRG,
      depthDim,
      glitterKey || undefined,
      false
    );
  }

  entry = { canvas };
  if (spriteCache.size >= MAX_SPRITE_CACHE) {
    const oldestKey = spriteCache.keys().next().value;
    if (oldestKey !== undefined) spriteCache.delete(oldestKey);
  }
  spriteCache.set(key, entry);
  return entry;
}

function getSpriteDataUrl(entry: CachedSpriteEntry): string {
  if (!entry.dataUrl) {
    entry.dataUrl = entry.canvas.toDataURL('image/png');
  }
  return entry.dataUrl;
}

// ============================================================================
// RENDERIZAÇÃO DE PEÇA INDIVIDUAL NO EDITOR INTERATIVO SVG (60FPS + DRAG/ZOOM)
// ============================================================================

export function renderBalloonPiecePhotoSvg(
  piece: BalloonPiece,
  palette: BalloonPaletteConfig,
  idPrefix: string = '',
  occluders?: BalloonPiece[]
): string | null {
  if (!isBalloonPhotoReady() || !baseLatexSprite || !baseHeartSprite) return null;
  const entry = getOrCreateSpriteEntry(piece, palette);
  if (!entry) return null;

  const { x, y, sizeInches = 12 } = piece;
  const r = BALLOON_SIZE_RADIUS_MAP[sizeInches] || 28;
  const shape = piece.shape || 'round';
  const isRG = !piece.showKnot && !piece.stringTo && shape !== 'heart' && shape !== 'star' && shape !== 'bubble';
  const dataUrl = getSpriteDataUrl(entry);
  const spW = entry.canvas.width;
  const spH = entry.canvas.height;

  let drawX: number;
  let drawY: number;
  let drawW: number;
  let drawH: number;

  if (shape === 'star' || shape === 'bubble' || isRG) {
    const drawScale = (r * 2.04) / (spW * 0.90);
    drawW = spW * drawScale;
    drawH = spH * drawScale;
    drawX = x - drawW * 0.5;
    drawY = y - drawH * 0.5;
  } else {
    const base = shape === 'heart' ? baseHeartSprite : baseLatexSprite;
    const bodyW = Math.max(1, base.maxX - base.minX);
    const drawScale = (r * 2.04) / bodyW;
    drawW = spW * drawScale;
    drawH = spH * drawScale;
    const aox = (base.cx - spW * 0.5) * drawScale;
    const aoy = (base.cy - spH * 0.5) * drawScale;
    drawX = x - drawW * 0.5 - aox;
    drawY = y - drawH * 0.5 - aoy;
  }

  const rawRot = piece.rotation || 0;
  const appliedRot = isRG ? rawRot * 0.18 : rawRot;
  const rotAttr = Math.abs(appliedRot) > 0.2 ? ` transform="rotate(${appliedRot.toFixed(1)} ${x} ${y})"` : '';

  // Sombra de contato recortada apenas na silhueta do balão (zero halo externo!)
  let contactHtml = '';
  if (occluders && occluders.length > 0 && shape !== 'bubble') {
    const clipId = `${idPrefix}pcp-${piece.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
    let ellipses = '';
    for (const occ of occluders) {
      const or = BALLOON_SIZE_RADIUS_MAP[occ.sizeInches] || 28;
      const ox = occ.x + 2.4;
      const oy = occ.y + 3.4;
      ellipses += `<ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="${(or * 1.06).toFixed(1)}" ry="${(or * 1.08).toFixed(1)}" fill="url(#${idPrefix}contactShadowGrad)"/>`;
    }
    const clipCircle = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 1.01).toFixed(1)}"/>`;
    contactHtml = `<clipPath id="${clipId}">${clipCircle}</clipPath><g clip-path="url(#${clipId})" pointer-events="none">${ellipses}</g>`;
  }

  const shapeClass = shape !== 'round' ? ` balloon-piece-${shape}` : '';
  return `
  <g id="piece-${piece.id}" class="balloon-piece${shapeClass}">
    <image href="${dataUrl}" x="${drawX.toFixed(1)}" y="${drawY.toFixed(1)}" width="${drawW.toFixed(1)}" height="${drawH.toFixed(1)}" preserveAspectRatio="none"${rotAttr}/>
    ${contactHtml}
  </g>`;
}

// ============================================================================
// COMPOSITOR FOTORREALISTA COMPLETO (CANVAS 2D + GAUSSIAN AO source-atop)
// ============================================================================

export interface PhotoRenderOptions {
  /** Largura/altura máxima em pixels (padrão 640 p/ thumbs, 1280 p/ exportação/palco) */
  maxDimension?: number;
  /** Padding em unidades do canvas do estúdio (padrão 16) */
  pad?: number;
}

export interface PhotoRenderResult {
  dataUrl: string;
  widthCm: number;
  heightCm: number;
  pixelWidth: number;
  pixelHeight: number;
}

export async function renderArrangementPhoto(
  pieces: BalloonPiece[],
  palette: BalloonPaletteConfig,
  options: PhotoRenderOptions = {}
): Promise<PhotoRenderResult | null> {
  if (typeof document === 'undefined' || pieces.length === 0) return null;
  const ready = await preloadBalloonPhotoSprites();
  if (!ready || !baseLatexSprite || !baseHeartSprite) return null;

  // Se houver capa de tecido em algum slot usado, cai para o renderizador SVG (mantém 100% compatibilidade)
  const hasAnyCover = pieces.some((p) => {
    const slot = p.slot === 'custom' ? 'A' : p.slot;
    return Boolean(p.coverUrl || (palette.covers && palette.covers[slot]));
  });
  if (hasAnyCover) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of pieces) {
    const r = BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 28;
    const rxPad = r * 1.08;
    const ryPad = r * 1.14;
    if (p.x - rxPad < minX) minX = p.x - rxPad;
    if (p.x + rxPad > maxX) maxX = p.x + rxPad;
    if (p.y - ryPad < minY) minY = p.y - ryPad;
    if (p.y + ryPad > maxY) maxY = p.y + ryPad;
    if (p.stringTo) {
      if (p.stringTo.x < minX) minX = p.stringTo.x;
      if (p.stringTo.x > maxX) maxX = p.stringTo.x;
      if (p.stringTo.y < minY) minY = p.stringTo.y;
      if (p.stringTo.y > maxY) maxY = p.stringTo.y;
    }
  }

  const pad = options.pad ?? 16;
  const bw = Math.max(20, maxX - minX + pad * 2);
  const bh = Math.max(20, maxY - minY + pad * 2);
  const maxDim = options.maxDimension ?? 960;
  const scale = Math.min(maxDim / bw, maxDim / bh, 3.0);

  const outW = Math.max(64, Math.round(bw * scale));
  const outH = Math.max(64, Math.round(bh * scale));
  const offX = -(minX - pad) * scale;
  const offY = -(minY - pad) * scale;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) return null;

  // 1. Fitilhos curvos (atrás dos balões flutuantes)
  const ribbonPieces = pieces.filter((p) => Boolean(p.stringTo));
  if (ribbonPieces.length > 0) {
    const ribbonHex = palette.C || '#d4af37';
    const { colMid, colLight } = makeColorStops(ribbonHex, 'chrome', 0);
    const strokeMain = `rgba(${Math.round(colMid.r)},${Math.round(colMid.g)},${Math.round(colMid.b)},0.88)`;
    const strokeHi = `rgba(${Math.round(colLight.r)},${Math.round(colLight.g)},${Math.round(colLight.b)},0.75)`;

    ctx.save();
    ctx.lineCap = 'round';
    for (const p of ribbonPieces) {
      const r = BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 28;
      const rot = ((p.rotation || 0) * Math.PI) / 180;
      const neckDist = p.shape === 'heart' ? r * 0.86 : p.shape === 'star' ? r * 0.56 : r * 1.06;
      const sx = (p.x - Math.sin(rot) * neckDist) * scale + offX;
      const sy = (p.y + Math.cos(rot) * neckDist) * scale + offY;
      const tx = p.stringTo!.x * scale + offX;
      const ty = p.stringTo!.y * scale + offY;
      const dx = tx - sx;
      const dy = ty - sy;
      const sway = Math.max(-24, Math.min(24, dx * 0.28));

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dx * 0.22 - sway * 0.45,
        sy + dy * 0.36,
        sx + dx * 0.78 + sway * 0.35,
        sy + dy * 0.72,
        tx,
        ty
      );
      ctx.strokeStyle = strokeMain;
      ctx.lineWidth = Math.max(1.4, 1.8 * scale);
      ctx.stroke();

      ctx.strokeStyle = strokeHi;
      ctx.lineWidth = Math.max(0.6, 0.7 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Camada de balões com Gaussian Ambient Occlusion recortado (source-atop = ZERO halo externo!)
  const layer = document.createElement('canvas');
  layer.width = outW;
  layer.height = outH;
  const lctx = layer.getContext('2d');
  if (!lctx) return null;

  const supportsFilter = typeof lctx.filter === 'string';
  const sorted = sortPiecesByDepth(pieces);

  for (const p of sorted) {
    const entry = getOrCreateSpriteEntry(p, palette);
    if (!entry) continue;

    const sp = entry.canvas;
    const r = BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 28;
    const px = p.x * scale + offX;
    const py = p.y * scale + offY;
    const rr = r * scale;
    const shape = p.shape || 'round';
    const isRG = !p.showKnot && !p.stringTo && shape !== 'heart' && shape !== 'star' && shape !== 'bubble';
    const rad = ((p.rotation || 0) * Math.PI) / 180;

    // Sombra de contato orgânica projetada sobre os balões já desenhados atrás
    if (shape !== 'bubble' && p.finish !== 'crystal') {
      lctx.save();
      lctx.globalCompositeOperation = 'source-atop';
      if (supportsFilter) {
        lctx.filter = `blur(${Math.max(3, Math.round(rr * 0.28))}px)`;
        lctx.fillStyle = 'rgba(28, 18, 10, 0.36)';
        lctx.translate(px + rr * 0.09, py + rr * 0.13);
        lctx.beginPath();
        lctx.arc(0, 0, rr * 1.03, 0, Math.PI * 2);
        lctx.fill();
      } else {
        const sx = px + rr * 0.09;
        const sy = py + rr * 0.13;
        const sg = lctx.createRadialGradient(sx, sy, rr * 0.2, sx, sy, rr * 1.18);
        sg.addColorStop(0, 'rgba(28, 18, 10, 0.36)');
        sg.addColorStop(0.7, 'rgba(28, 18, 10, 0.18)');
        sg.addColorStop(1, 'rgba(28, 18, 10, 0)');
        lctx.fillStyle = sg;
        lctx.beginPath();
        lctx.arc(sx, sy, rr * 1.18, 0, Math.PI * 2);
        lctx.fill();
      }
      lctx.restore();
    }

    // Estampa do balão fotorrealista
    lctx.save();
    lctx.globalCompositeOperation = 'source-over';
    if (supportsFilter) lctx.filter = 'none';
    lctx.translate(px, py);
    lctx.rotate(isRG ? rad * 0.18 : rad);

    if (shape === 'star' || shape === 'bubble' || isRG) {
      const drawScale = (rr * 2.02) / (sp.width * 0.90);
      const dw = sp.width * drawScale;
      const dh = sp.height * drawScale;
      lctx.drawImage(sp, -dw * 0.5, -dh * 0.5, dw, dh);
    } else {
      const base = shape === 'heart' ? baseHeartSprite : baseLatexSprite;
      const bodyW = Math.max(1, base.maxX - base.minX);
      const drawScale = (rr * 2.04) / bodyW;
      const dw = sp.width * drawScale;
      const dh = sp.height * drawScale;
      const aox = (base.cx - sp.width * 0.5) * drawScale;
      const aoy = (base.cy - sp.height * 0.5) * drawScale;
      lctx.drawImage(sp, -dw * 0.5 - aox, -dh * 0.5 - aoy, dw, dh);
    }
    lctx.restore();
  }

  ctx.drawImage(layer, 0, 0);

  const widthCm = Math.max(10, Math.round((maxX - minX + 24) * CM_PER_PIXEL));
  const heightCm = Math.max(10, Math.round((maxY - minY + 24) * CM_PER_PIXEL));

  return {
    dataUrl: outCanvas.toDataURL('image/png'),
    widthCm,
    heightCm,
    pixelWidth: outW,
    pixelHeight: outH
  };
}

export async function renderArrangementPhotoDataUrl(
  pieces: BalloonPiece[],
  palette: BalloonPaletteConfig,
  options: PhotoRenderOptions = {}
): Promise<string | null> {
  const res = await renderArrangementPhoto(pieces, palette, options);
  return res ? res.dataUrl : null;
}

/**
 * Renderiza qualquer modelo do catálogo (`preset-modelo-*` ou `modelo-*`) com cores modulares
 * usando o motor fotorrealista Canvas 2D (com cache em memória para troca instantânea de cores).
 */
export async function renderBalloonModelPhotoDataUrl(
  templateIdOrType: string,
  colors?: string[] | null,
  options: PhotoRenderOptions = {}
): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const cleanId = (templateIdOrType || '').replace(/^preset-/, '');
  const tmpl = BALLOON_STUDIO_TEMPLATES.find((t) => t.id === cleanId);
  if (!tmpl) return null;

  const effColors = colors && colors.length >= 3
    ? [
        colors[0] || tmpl.palette.A,
        colors[1] || tmpl.palette.B,
        colors[2] || tmpl.palette.C,
        colors[3] || tmpl.palette.D
      ]
    : [tmpl.palette.A, tmpl.palette.B, tmpl.palette.C, tmpl.palette.D];

  const maxDim = options.maxDimension ?? 920;
  const cacheKey = `${tmpl.id}|${effColors.join(',').toLowerCase()}|${maxDim}`;
  const cached = modelPhotoCache.get(cacheKey);
  if (cached) return cached;

  // Se as cores forem as padrão do modelo, preserva finishes exatos do modelo;
  // caso o usuário/template de cenário tenha trocado as cores, aplica finishes harmônicos (A/B látex, C cromo, D fosco).
  const isDefaultColors =
    effColors[0].toLowerCase() === tmpl.palette.A.toLowerCase() &&
    effColors[1].toLowerCase() === tmpl.palette.B.toLowerCase() &&
    effColors[2].toLowerCase() === tmpl.palette.C.toLowerCase() &&
    effColors[3].toLowerCase() === tmpl.palette.D.toLowerCase();

  const palette: BalloonPaletteConfig = {
    ...tmpl.palette,
    A: effColors[0],
    B: effColors[1],
    C: effColors[2],
    D: effColors[3],
    finishes: isDefaultColors
      ? (tmpl.palette.finishes || { A: 'satin', B: 'matte', C: 'chrome', D: 'matte' })
      : { A: 'satin', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const url = await renderArrangementPhotoDataUrl(tmpl.pieces, palette, {
    maxDimension: maxDim,
    pad: options.pad ?? 14
  });
  if (url) {
    if (modelPhotoCache.size > 60) {
      const firstKey = modelPhotoCache.keys().next().value;
      if (firstKey !== undefined) modelPhotoCache.delete(firstKey);
    }
    modelPhotoCache.set(cacheKey, url);
  }
  return url;
}
