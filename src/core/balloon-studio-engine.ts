// Motor de Criação, Renderização e Cálculo de Balões Orgânicos
// Padrão de Alto Nível para Decoração de Festas Profissionais

import { buildBalloonStudioTemplates } from './balloon-arrangement-builder';

export type BalloonSizeInches = 5 | 7 | 9 | 10 | 12 | 16 | 18 | 24 | 36;
export type BalloonShape = 'round' | 'star' | 'heart' | 'orbz' | 'bubble';
export type BalloonFinish = 'satin' | 'matte' | 'chrome' | 'crystal' | 'glitter';
export type BalloonSlot = 'A' | 'B' | 'C' | 'D' | 'E' | 'custom';
export type BalloonTemplateCategory = 'pequenos' | 'paineis' | 'grandes';
export type BackdropGuideMode = 'redondo' | 'romano' | 'cilindro' | 'livre';

export interface BalloonPiece {
  id: string;
  x: number;
  y: number;
  z?: number;
  sizeInches: BalloonSizeInches;
  shape?: BalloonShape;
  slot: BalloonSlot;
  customColor?: string;
  finish: BalloonFinish;
  glitterColor?: string;
  rotation?: number;
  source?: 'model' | 'user';
  coverUrl?: string;
  groupId?: string;
  /** Ponto de amarração inferior do fitilho para balões flutuantes (buquês) */
  stringTo?: { x: number; y: number };
  /** Exibe o nozinho / gargalo do balão (automático quando há stringTo) */
  showKnot?: boolean;
  /** Suave afinamento orgânico em formato de pera (0..0.20) */
  taper?: number;
}

export interface BalloonPaletteConfig {
  A: string;
  B: string;
  C: string;
  D: string;
  E?: string;
  colorCount?: number;
  name?: string;
  names?: Partial<Record<'A' | 'B' | 'C' | 'D' | 'E', string>>;
  finishes?: Partial<Record<'A' | 'B' | 'C' | 'D' | 'E', BalloonFinish>>;
  covers?: Partial<Record<BalloonSlot, string>>;
  coverNames?: Partial<Record<BalloonSlot, string>>;
}

export interface ArrangementStats {
  totalCount: number;
  bySize: Record<BalloonSizeInches, number>;
  bySlot: Record<BalloonSlot, number>;
  byFinish: Record<BalloonFinish, number>;
  widthCm: number;
  heightCm: number;
}

export interface BalloonModelTemplate {
  id: string;
  name: string;
  description: string;
  category?: BalloonTemplateCategory;
  recommendedBackdrop?: BackdropGuideMode;
  pieces: BalloonPiece[];
  palette: BalloonPaletteConfig;
  defaultWidthCm: number;
  defaultHeightCm: number;
}

// Conversão de polegadas para raio no canvas
export const BALLOON_SIZE_RADIUS_MAP: Record<BalloonSizeInches, number> = {
  5: 12,   // ~12.5cm
  7: 17,   // ~17.5cm
  9: 21,   // ~22.8cm (nº 9 padrão Brasil)
  10: 23,  // ~25cm
  12: 28,  // ~30cm
  16: 37,  // ~40cm
  18: 42,  // ~45cm
  24: 56,  // ~60cm
  36: 84   // ~90cm (Gigante 3ft)
};

export const CM_PER_PIXEL = 0.52; // Escala métrica (1px ≈ 0.52cm)

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '#ffffff').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export function adjustColorBrightness(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  if (amount >= 0) {
    return rgbToHex(
      r + (255 - r) * amount,
      g + (255 - g) * amount,
      b + (255 - b) * amount
    );
  } else {
    const factor = 1 + amount;
    return rgbToHex(r * factor, g * factor, b * factor);
  }
}

export function isLightColor(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 220;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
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
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (pVal: number, qVal: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return pVal + (qVal - pVal) * 6 * t;
      if (t < 1 / 2) return qVal;
      if (t < 2 / 3) return pVal + (qVal - pVal) * (2 / 3 - t) * 6;
      return pVal;
    };
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: r * 255, g: g * 255, b: b * 255 };
}

function shadeLatexColor(hex: string, lDelta: number, sBoost: number = 0): string {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  // Brancos e off-whites ganham sombra quente (taupe/pérola suave) em vez de cinza sujo
  if (hsl.s < 0.10 && hsl.l > 0.86) {
    const nl = Math.max(0.08, Math.min(1, hsl.l + lDelta * 0.72));
    const rgb = hslToRgb(0.085, lDelta < 0 ? 0.13 : 0.03, nl);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  }
  // Pretos e grafites escuros ganham leve lift de brilho para preservar volume 3D
  if (hsl.l < 0.14 && lDelta > 0) {
    const nl = Math.min(0.75, hsl.l + lDelta * 1.15);
    const rgb = hslToRgb(hsl.h, Math.max(0, hsl.s * 0.6), nl);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  }
  const rgb = hslToRgb(
    hsl.h,
    Math.max(0, Math.min(1, hsl.s + sBoost)),
    Math.max(0.03, Math.min(0.99, hsl.l + lDelta))
  );
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

// Catálogo de Cores da Moda para Balões de Festa no Brasil
export interface FashionColor {
  name: string;
  hex: string;
  category: 'Rosas & Blush' | 'Azuis & Celestes' | 'Terrosos & Boho' | 'Verdes' | 'Neutros & Básicos' | 'Metálicos' | 'Doces & Candy';
}

export const FASHION_BALLOON_COLORS: FashionColor[] = [
  // Rosas & Blush
  { name: 'Rosa Quartzo', hex: '#c97a8e', category: 'Rosas & Blush' },
  { name: 'Blush Suave', hex: '#f7dbe1', category: 'Rosas & Blush' },
  { name: 'Rosa Bebê', hex: '#fbcfe8', category: 'Rosas & Blush' },
  { name: 'Rosa Doce', hex: '#f8b4d9', category: 'Rosas & Blush' },
  { name: 'Rosa Chic', hex: '#f472b6', category: 'Rosas & Blush' },
  { name: 'Pink Chic', hex: '#ec4899', category: 'Rosas & Blush' },
  { name: 'Marsala Nobre', hex: '#831843', category: 'Rosas & Blush' },
  // Azuis & Celestes
  { name: 'Azul Bebê', hex: '#bfdbfe', category: 'Azuis & Celestes' },
  { name: 'Azul Céu', hex: '#93c5fd', category: 'Azuis & Celestes' },
  { name: 'Azul Celeste', hex: '#60a5fa', category: 'Azuis & Celestes' },
  { name: 'Azul Turquesa', hex: '#38bdf8', category: 'Azuis & Celestes' },
  { name: 'Azul Royal', hex: '#1e40af', category: 'Azuis & Celestes' },
  { name: 'Azul Marinho', hex: '#1e3a8a', category: 'Azuis & Celestes' },
  // Terrosos & Boho
  { name: 'Terracota', hex: '#c2410c', category: 'Terrosos & Boho' },
  { name: 'Caramelo', hex: '#85512b', category: 'Terrosos & Boho' },
  { name: 'Caramelo Nude', hex: '#d97706', category: 'Terrosos & Boho' },
  { name: 'Areia Macaron', hex: '#fed7aa', category: 'Terrosos & Boho' },
  { name: 'Areia Nude', hex: '#f7eed7', category: 'Terrosos & Boho' },
  { name: 'Mostarda Vintage', hex: '#eab308', category: 'Terrosos & Boho' },
  // Verdes
  { name: 'Verde Eucalipto', hex: '#52796f', category: 'Verdes' },
  { name: 'Sálvia Suave', hex: '#84a98c', category: 'Verdes' },
  { name: 'Verde Oliva', hex: '#4d6b2c', category: 'Verdes' },
  { name: 'Menta Pastel', hex: '#a7f3d0', category: 'Verdes' },
  { name: 'Verde Floresta', hex: '#166534', category: 'Verdes' },
  // Neutros & Básicos
  { name: 'Branco Neve', hex: '#ffffff', category: 'Neutros & Básicos' },
  { name: 'Off-White Pérola', hex: '#fdfbf7', category: 'Neutros & Básicos' },
  { name: 'Off-White', hex: '#f8fafc', category: 'Neutros & Básicos' },
  { name: 'Cinza Prata', hex: '#cbd5e1', category: 'Neutros & Básicos' },
  { name: 'Cinza Grafite', hex: '#71717a', category: 'Neutros & Básicos' },
  { name: 'Preto Noite', hex: '#18181b', category: 'Neutros & Básicos' },
  // Metálicos
  { name: 'Ouro Nobre', hex: '#d4af37', category: 'Metálicos' },
  { name: 'Ouro Velho', hex: '#c59a3f', category: 'Metálicos' },
  { name: 'Rose Gold', hex: '#b76e79', category: 'Metálicos' },
  { name: 'Cobre Brilhante', hex: '#b45309', category: 'Metálicos' },
  { name: 'Prata Espelho', hex: '#e2e8f0', category: 'Metálicos' },
  // Doces & Candy
  { name: 'Lilás Lavanda', hex: '#d8b4fe', category: 'Doces & Candy' },
  { name: 'Lilás Mágico', hex: '#c084fc', category: 'Doces & Candy' },
  { name: 'Amarelo Candy', hex: '#fef08a', category: 'Doces & Candy' },
  { name: 'Tiffany Suave', hex: '#14b8a6', category: 'Doces & Candy' }
];

export function getFriendlyColorName(hex: string): string {
  if (!hex) return 'Cor Personalizada';
  const clean = hex.toLowerCase().trim();
  const exact = FASHION_BALLOON_COLORS.find((c) => c.hex.toLowerCase() === clean);
  if (exact) return exact.name;

  const { r: r1, g: g1, b: b1 } = hexToRgb(clean);
  let closestName = 'Cor Personalizada';
  let minDistance = Infinity;

  for (const c of FASHION_BALLOON_COLORS) {
    const { r: r2, g: g2, b: b2 } = hexToRgb(c.hex);
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    const dist = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (dist < minDistance) {
      minDistance = dist;
      closestName = c.name;
    }
  }

  return closestName;
}

// Paletas Prontas Populares de Inspiração para o Estúdio com Nomes e Acabamentos
export const STUDIO_PALETTE_PRESETS: { id: string; name: string; palette: BalloonPaletteConfig }[] = [
  {
    id: 'rose-gold-blush',
    name: 'Rose Gold, Blush & Pérola',
    palette: {
      A: '#c97a8e',
      B: '#f7dbe1',
      C: '#d4af37',
      D: '#ffffff',
      names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Cromo', D: 'Branco Neve' },
      finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte' }
    }
  },
  {
    id: 'candy-colors',
    name: 'Candy Colors Pastel',
    palette: {
      A: '#f8b4d9',
      B: '#d8b4fe',
      C: '#93c5fd',
      D: '#fef08a',
      names: { A: 'Rosa Doce', B: 'Lilás Mágico', C: 'Azul Céu', D: 'Amarelo Sol' },
      finishes: { A: 'matte', B: 'matte', C: 'satin', D: 'matte' }
    }
  },
  {
    id: 'safari-chic',
    name: 'Safari & Floresta Chic',
    palette: {
      A: '#4d6b2c',
      B: '#85512b',
      C: '#c59a3f',
      D: '#f7eed7',
      names: { A: 'Verde Oliva', B: 'Caramelo', C: 'Ouro Velho', D: 'Areia Nude' },
      finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin' }
    }
  },
  {
    id: 'boho-terracota',
    name: 'Boho Terracota & Nude',
    palette: {
      A: '#c2410c',
      B: '#d97706',
      C: '#fed7aa',
      D: '#fdfbf7',
      names: { A: 'Terracota', B: 'Caramelo Boho', C: 'Nude Macaron', D: 'Off-White' },
      finishes: { A: 'matte', B: 'matte', C: 'matte', D: 'satin' }
    }
  },
  {
    id: 'azul-real-prata',
    name: 'Azul Real, Celeste & Prata',
    palette: {
      A: '#1e40af',
      B: '#60a5fa',
      C: '#cbd5e1',
      D: '#ffffff',
      names: { A: 'Azul Real', B: 'Azul Celeste', C: 'Prata Espelho', D: 'Branco Neve' },
      finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte' }
    }
  },
  {
    id: 'cha-revelacao',
    name: 'Chá Revelação Baby',
    palette: {
      A: '#f472b6',
      B: '#38bdf8',
      C: '#ffffff',
      D: '#d4af37',
      names: { A: 'Rosa Bebê', B: 'Azul Bebê', C: 'Branco Neve', D: 'Ouro Nobre' },
      finishes: { A: 'satin', B: 'satin', C: 'matte', D: 'chrome' }
    }
  },
  {
    id: 'verde-eucalipto',
    name: 'Verde Eucalipto & Pérola',
    palette: {
      A: '#52796f',
      B: '#84a98c',
      C: '#d4af37',
      D: '#f8fafc',
      names: { A: 'Eucalipto', B: 'Sálvia Suave', C: 'Ouro Cromo', D: 'Pérola' },
      finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin' }
    }
  },
  {
    id: 'glamour-ouro-preto',
    name: 'Dourado Glamour & Preto',
    palette: {
      A: '#18181b',
      B: '#d4af37',
      C: '#ffffff',
      D: '#3f3f46',
      names: { A: 'Preto Noite', B: 'Ouro Nobre', C: 'Branco Neve', D: 'Chumbo' },
      finishes: { A: 'matte', B: 'chrome', C: 'satin', D: 'matte' }
    }
  }
];

export function escapeXml(str: string): string {
  return (str || '').replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

function sanitizeId(str: string): string {
  return (str || 'p').replace(/[^a-zA-Z0-9_-]/g, '_');
}

// ============================================================================
// DEFINIÇÕES DE ILUMINAÇÃO REALISTA DE ESTÚDIO (ZERO FILTROS SVG LENTOS!)
// ============================================================================

export function generateStudioDefs(palette: BalloonPaletteConfig, idPrefix: string = ''): string {
  let defs = `
    <radialGradient id="${idPrefix}floorShadowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1c1410" stop-opacity="0.22"/>
      <stop offset="58%" stop-color="#1c1410" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#1c1410" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${idPrefix}contactShadowGrad" cx="46%" cy="44%" r="54%">
      <stop offset="0%" stop-color="#1b100b" stop-opacity="0.34"/>
      <stop offset="52%" stop-color="#1b100b" stop-opacity="0.22"/>
      <stop offset="80%" stop-color="#1b100b" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#1b100b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${idPrefix}glare_soft" cx="45%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.58"/>
      <stop offset="48%" stop-color="#ffffff" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${idPrefix}glare_chrome" cx="42%" cy="36%" r="58%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
      <stop offset="32%" stop-color="#ffffff" stop-opacity="0.52"/>
      <stop offset="68%" stop-color="#ffffff" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${idPrefix}bubble_shell" cx="33%" cy="27%" r="72%" fx="27%" fy="21%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="14%" stop-color="#ffffff" stop-opacity="0.10"/>
      <stop offset="62%" stop-color="#e0f2fe" stop-opacity="0.06"/>
      <stop offset="82%" stop-color="#bae6fd" stop-opacity="0.22"/>
      <stop offset="92%" stop-color="#e2e8f0" stop-opacity="0.52"/>
      <stop offset="97%" stop-color="#64748b" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.78"/>
    </radialGradient>
    <linearGradient id="${idPrefix}orbz_horizon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="38%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="56%" stop-color="#2b1908" stop-opacity="0.18"/>
      <stop offset="76%" stop-color="#ffffff" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#2b1908" stop-opacity="0.10"/>
    </linearGradient>
  `;

  const slots: ('A' | 'B' | 'C' | 'D' | 'E')[] = ['A', 'B', 'C', 'D', 'E'];
  for (const slot of slots) {
    const hex = palette[slot] || (slot === 'E' ? '#f8fafc' : '#d4af37');

    // 1. SATIN: látex acetinado realista — cor pura sem esbranquiçar pastéis + luz rebatida na borda inferior
    defs += `
    <radialGradient id="${idPrefix}grad_satin_${slot}" cx="35%" cy="30%" r="70%" fx="28%" fy="23%">
      <stop offset="0%" stop-color="${shadeLatexColor(hex, 0.32, -0.05)}"/>
      <stop offset="18%" stop-color="${shadeLatexColor(hex, 0.14, -0.02)}"/>
      <stop offset="48%" stop-color="${hex}"/>
      <stop offset="78%" stop-color="${shadeLatexColor(hex, -0.17, 0.09)}"/>
      <stop offset="93%" stop-color="${shadeLatexColor(hex, -0.28, 0.13)}"/>
      <stop offset="100%" stop-color="${shadeLatexColor(hex, -0.14, 0.06)}"/>
    </radialGradient>
    `;

    // 2. MATTE / DOUBLE-STUFFED: látex aveludado moderno com volume suave e sombra rica
    defs += `
    <radialGradient id="${idPrefix}grad_matte_${slot}" cx="39%" cy="33%" r="72%" fx="34%" fy="27%">
      <stop offset="0%" stop-color="${shadeLatexColor(hex, 0.16, -0.04)}"/>
      <stop offset="34%" stop-color="${hex}"/>
      <stop offset="74%" stop-color="${shadeLatexColor(hex, -0.15, 0.08)}"/>
      <stop offset="93%" stop-color="${shadeLatexColor(hex, -0.26, 0.12)}"/>
      <stop offset="100%" stop-color="${shadeLatexColor(hex, -0.16, 0.07)}"/>
    </radialGradient>
    `;

    // 3. CHROME / REFLEX: espelhado metálico luminoso (ouro/prata/rose vivo, sem tom lamacento)
    defs += `
    <radialGradient id="${idPrefix}grad_chrome_${slot}" cx="33%" cy="27%" r="73%" fx="27%" fy="21%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
      <stop offset="12%" stop-color="${shadeLatexColor(hex, 0.36, 0.05)}"/>
      <stop offset="36%" stop-color="${shadeLatexColor(hex, 0.08, 0.06)}"/>
      <stop offset="64%" stop-color="${shadeLatexColor(hex, -0.23, 0.14)}"/>
      <stop offset="84%" stop-color="${shadeLatexColor(hex, 0.16, 0.10)}"/>
      <stop offset="95%" stop-color="${shadeLatexColor(hex, -0.10, 0.10)}"/>
      <stop offset="100%" stop-color="${shadeLatexColor(hex, 0.26, 0.05)}"/>
    </radialGradient>
    `;

    // 4. CRYSTAL: translucidez Fresnel com borda colorida nítida
    defs += `
    <radialGradient id="${idPrefix}grad_crystal_${slot}" cx="34%" cy="30%" r="70%" fx="27%" fy="22%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="14%" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="62%" stop-color="${hex}" stop-opacity="0.06"/>
      <stop offset="84%" stop-color="${hex}" stop-opacity="0.22"/>
      <stop offset="95%" stop-color="${shadeLatexColor(hex, -0.24, 0.10)}" stop-opacity="0.54"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.45"/>
    </radialGradient>
    `;

    if (palette.covers && palette.covers[slot]) {
      defs += `
    <pattern id="${idPrefix}pat_cover_${slot}" patternContentUnits="objectBoundingBox" width="1" height="1">
      <image href="${escapeXml(palette.covers[slot]!)}" width="1" height="1" preserveAspectRatio="xMidYMid slice"/>
    </pattern>
      `;
    }
  }

  return defs;
}

// ============================================================================
// GERADORES DE GEOMETRIA ORGÂNICA DOS FORMATOS DE BALÃO
// ============================================================================

/**
 * Gera contorno vetorial orgânico de balão de látex inflado (sutilmente oval/pera,
 * nunca um círculo robótico idêntico). Usa apenas 4 curvas cúbicas ultraleves.
 */
export function generateLatexBalloonPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  taper: number = 0.07
): string {
  const k = 0.55228;
  const topW = rx * (1 + taper * 0.28);
  const botW = rx * (1 - taper * 0.68);
  const bellyY = cy - ry * (taper * 0.32);

  const topY = cy - ry;
  const botY = cy + ry;
  const leftX = cx - rx;
  const rightX = cx + rx;

  const kxTop = topW * k;
  const kxBot = botW * k;
  const kyTop = (bellyY - topY) * k;
  const kyBot = (botY - bellyY) * k;

  return (
    `M ${cx.toFixed(1)} ${topY.toFixed(1)} ` +
    `C ${(cx + kxTop).toFixed(1)} ${topY.toFixed(1)}, ${rightX.toFixed(1)} ${(bellyY - kyTop).toFixed(1)}, ${rightX.toFixed(1)} ${bellyY.toFixed(1)} ` +
    `C ${rightX.toFixed(1)} ${(bellyY + kyBot).toFixed(1)}, ${(cx + kxBot).toFixed(1)} ${botY.toFixed(1)}, ${cx.toFixed(1)} ${botY.toFixed(1)} ` +
    `C ${(cx - kxBot).toFixed(1)} ${botY.toFixed(1)}, ${leftX.toFixed(1)} ${(bellyY + kyBot).toFixed(1)}, ${leftX.toFixed(1)} ${bellyY.toFixed(1)} ` +
    `C ${leftX.toFixed(1)} ${(bellyY - kyTop).toFixed(1)}, ${(cx - kxTop).toFixed(1)} ${topY.toFixed(1)}, ${cx.toFixed(1)} ${topY.toFixed(1)} Z`
  );
}

/**
 * Gera contorno estufado de Estrela Metalizada 5 pontas (Mylar Foil)
 */
export function generateStarPath(cx: number, cy: number, r: number): string {
  const outerR = r * 1.04;
  const innerR = r * 0.50;
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outerR : innerR;
    points.push({
      x: cx + Math.cos(angle) * rad,
      y: cy + Math.sin(angle) * rad
    });
  }

  let d = '';
  for (let i = 0; i < 10; i++) {
    const curr = points[i];
    const prev = points[(i - 1 + 10) % 10];
    const next = points[(i + 1) % 10];

    if (i === 0) {
      const pStartX = curr.x + (prev.x - curr.x) * 0.14;
      const pStartY = curr.y + (prev.y - curr.y) * 0.14;
      d += `M ${pStartX.toFixed(1)} ${pStartY.toFixed(1)} `;
    }

    if (i % 2 === 0) {
      const p2X = curr.x + (next.x - curr.x) * 0.14;
      const p2Y = curr.y + (next.y - curr.y) * 0.14;
      d += `Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}, ${p2X.toFixed(1)} ${p2Y.toFixed(1)} `;
    } else {
      const p1X = curr.x + (prev.x - curr.x) * 0.24;
      const p1Y = curr.y + (prev.y - curr.y) * 0.24;
      const p2X = curr.x + (next.x - curr.x) * 0.24;
      const p2Y = curr.y + (next.y - curr.y) * 0.24;
      d += `L ${p1X.toFixed(1)} ${p1Y.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}, ${p2X.toFixed(1)} ${p2Y.toFixed(1)} `;
    }
  }
  d += 'Z';
  return d;
}

/**
 * Gera contorno estufado realista de Coração Metalizado (Mylar Foil Heart)
 */
export function generateHeartPath(cx: number, cy: number, r: number): string {
  const s = r * 1.04;
  const topCleftY = cy - s * 0.42;
  const botTipY = cy + s * 0.92;
  return (
    `M ${cx.toFixed(1)} ${topCleftY.toFixed(1)} ` +
    `C ${(cx - s * 0.18).toFixed(1)} ${(cy - s * 0.98).toFixed(1)}, ${(cx - s * 1.12).toFixed(1)} ${(cy - s * 0.88).toFixed(1)}, ${(cx - s * 1.04).toFixed(1)} ${(cy - s * 0.14).toFixed(1)} ` +
    `C ${(cx - s * 0.96).toFixed(1)} ${(cy + s * 0.42).toFixed(1)}, ${(cx - s * 0.34).toFixed(1)} ${(cy + s * 0.68).toFixed(1)}, ${cx.toFixed(1)} ${botTipY.toFixed(1)} ` +
    `C ${(cx + s * 0.34).toFixed(1)} ${(cy + s * 0.68).toFixed(1)}, ${(cx + s * 0.96).toFixed(1)} ${(cy + s * 0.42).toFixed(1)}, ${(cx + s * 1.04).toFixed(1)} ${(cy - s * 0.14).toFixed(1)} ` +
    `C ${(cx + s * 1.12).toFixed(1)} ${(cy - s * 0.88).toFixed(1)}, ${(cx + s * 0.18).toFixed(1)} ${(cy - s * 0.98).toFixed(1)}, ${cx.toFixed(1)} ${topCleftY.toFixed(1)} Z`
  );
}

/**
 * Reflexo curvo estilo softbox de estúdio fotográfico acompanhando o ombro superior esquerdo
 */
function generateSoftboxHighlightPath(cx: number, cy: number, rx: number, ry: number): string {
  const p0x = cx - rx * 0.62;
  const p0y = cy - ry * 0.12;
  const p1x = cx - rx * 0.48;
  const p1y = cy - ry * 0.64;
  const p2x = cx - rx * 0.08;
  const p2y = cy - ry * 0.72;
  const p3x = cx - rx * 0.02;
  const p3y = cy - ry * 0.56;
  const p4x = cx - rx * 0.34;
  const p4y = cy - ry * 0.46;
  const p5x = cx - rx * 0.44;
  const p5y = cy - ry * 0.08;
  return (
    `M ${p0x.toFixed(1)} ${p0y.toFixed(1)} ` +
    `Q ${p1x.toFixed(1)} ${p1y.toFixed(1)}, ${p2x.toFixed(1)} ${p2y.toFixed(1)} ` +
    `Q ${p3x.toFixed(1)} ${p3y.toFixed(1)}, ${p4x.toFixed(1)} ${p4y.toFixed(1)} ` +
    `Q ${p5x.toFixed(1)} ${p5y.toFixed(1)}, ${p0x.toFixed(1)} ${p0y.toFixed(1)} Z`
  );
}

/**
 * Calcula, para cada balão já ordenado por profundidade (fundo -> frente),
 * os balões imediatamente à frente que projetam sombra de contato real sobre ele.
 * Zero halos sujos na silhueta externa!
 */
export function computeBalloonOccluders(sortedPieces: BalloonPiece[]): Map<string, BalloonPiece[]> {
  const map = new Map<string, BalloonPiece[]>();
  const n = sortedPieces.length;
  for (let i = 0; i < n; i++) {
    const back = sortedPieces[i];
    const rb = BALLOON_SIZE_RADIUS_MAP[back.sizeInches] || 28;
    const occluders: { piece: BalloonPiece; dist: number }[] = [];

    for (let j = i + 1; j < n; j++) {
      const front = sortedPieces[j];
      if (front.shape === 'bubble') continue; // Bubble transparente não projeta sombra escura pesada
      const rf = BALLOON_SIZE_RADIUS_MAP[front.sizeInches] || 28;
      const dist = Math.hypot(front.x - back.x, front.y - back.y);
      if (dist < (rb + rf) * 1.05) {
        occluders.push({ piece: front, dist });
      }
    }

    if (occluders.length > 0) {
      occluders.sort((a, b) => a.dist - b.dist);
      map.set(back.id, occluders.slice(0, 5).map((o) => o.piece));
    }
  }
  return map;
}

/**
 * Renderiza camada de fitilhos / hastes curvas de buquês flutuantes (antes dos balões)
 */
export function renderBalloonStringsLayer(
  pieces: BalloonPiece[],
  palette: BalloonPaletteConfig
): string {
  const piecesWithStrings = pieces.filter((p) => Boolean(p.stringTo));
  if (piecesWithStrings.length === 0) return '';

  const ribbonHex = palette.C || '#d4af37';
  const ribbonMain = shadeLatexColor(ribbonHex, -0.08, 0.05);
  const ribbonLight = shadeLatexColor(ribbonHex, 0.25, -0.05);

  let html = '<g class="balloon-strings-layer">';
  for (const p of piecesWithStrings) {
    const r = BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 28;
    const rotRad = ((p.rotation || 0) * Math.PI) / 180;
    const neckDist = p.shape === 'heart' ? r * 0.94 : p.shape === 'star' ? r * 0.56 : r * 1.04;
    const sx = p.x - Math.sin(rotRad) * neckDist;
    const sy = p.y + Math.cos(rotRad) * neckDist;
    const tx = p.stringTo!.x;
    const ty = p.stringTo!.y;

    const dx = tx - sx;
    const dy = ty - sy;
    const sway = clampNumber(dx * 0.28, -22, 22);
    const c1x = sx + dx * 0.22 - sway * 0.45;
    const c1y = sy + dy * 0.36;
    const c2x = sx + dx * 0.78 + sway * 0.35;
    const c2y = sy + dy * 0.72;

    const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
    html += `<path d="${d}" fill="none" stroke="${ribbonMain}" stroke-width="1.7" stroke-linecap="round" opacity="0.88"/>`;
    html += `<path d="${d}" fill="none" stroke="${ribbonLight}" stroke-width="0.65" stroke-linecap="round" opacity="0.72"/>`;
  }
  html += '</g>';
  return html;
}

function clampNumber(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function renderContactShadows(
  clipId: string,
  clipShapeSvg: string,
  occluders: BalloonPiece[] | undefined,
  idPrefix: string
): string {
  if (!occluders || occluders.length === 0) return '';
  let ellipses = '';
  for (const occ of occluders) {
    const or = BALLOON_SIZE_RADIUS_MAP[occ.sizeInches] || 28;
    const rx = or * 1.07;
    const ry = or * 1.09;
    // Sombra direcional suave acompanhando a luz superior esquerda -> desloca p/ baixo-direita
    const ox = occ.x + 2.2;
    const oy = occ.y + 3.2;
    ellipses += `<ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#${idPrefix}contactShadowGrad)"/>`;
  }
  return `
    <clipPath id="${clipId}">${clipShapeSvg}</clipPath>
    <g clip-path="url(#${clipId})">${ellipses}</g>
  `;
}

// ============================================================================
// RENDERIZADOR REALISTA DE PEÇA INDIVIDUAL (5 FORMATOS × 5 ACABAMENTOS)
// ============================================================================

export function renderBalloonPieceSvg(
  piece: BalloonPiece,
  palette: BalloonPaletteConfig,
  idPrefix: string = '',
  occluders?: BalloonPiece[]
): string {
  const { x, y, sizeInches = 12, slot = 'A', finish = 'satin', glitterColor = '#d4af37' } = piece;
  const r = BALLOON_SIZE_RADIUS_MAP[sizeInches] || 28;

  const effectiveSlot = (slot === 'custom' || !slot) ? 'A' : slot;
  const effectiveFinish: BalloonFinish = (slot && slot !== 'custom' && palette.finishes && palette.finishes[slot])
    ? palette.finishes[slot]
    : finish;
  const baseHex = (palette as any)[effectiveSlot] || '#d4af37';
  const gradId = effectiveFinish === 'glitter'
    ? `${idPrefix}grad_crystal_${effectiveSlot}`
    : `${idPrefix}grad_${effectiveFinish}_${effectiveSlot}`;
  const chromeGradId = `${idPrefix}grad_chrome_${effectiveSlot}`;
  const clipId = `${idPrefix}cp-${sanitizeId(piece.id)}`;
  const rotAttr = piece.rotation ? ` transform="rotate(${piece.rotation} ${x} ${y})"` : '';

  // --------------------------------------------------------------------------
  // FORMATO 1: ESTRELA METALIZADA (MYLAR FOIL 18")
  // --------------------------------------------------------------------------
  if (piece.shape === 'star') {
    const starR = r;
    const darkEdge = shadeLatexColor(baseHex, -0.28, 0.14);
    const brightEdge = shadeLatexColor(baseHex, 0.34, -0.02);
    const starPathOuter = generateStarPath(x, y, starR + 2.0);
    const starPathInner = generateStarPath(x, y, starR);
    // Válvula ancorada corretamente no vale inferior central (0.48 * r, nunca flutuando!)
    const tabY = y + starR * 0.48;
    const tabW = Math.max(5.5, Math.round(starR * 0.16));
    const tabH = Math.max(6, Math.round(starR * 0.18));

    let crimpLines = '';
    for (let i = 1; i < 10; i += 2) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const vx = x + Math.cos(angle) * (starR * 0.49);
      const vy = y + Math.sin(angle) * (starR * 0.49);
      const ix = x + Math.cos(angle) * (starR * 0.22);
      const iy = y + Math.sin(angle) * (starR * 0.22);
      crimpLines += `<line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${ix.toFixed(1)}" y2="${iy.toFixed(1)}" stroke="${darkEdge}" stroke-width="1.15" opacity="0.30"/>`;
    }

    let ridgeLines = '';
    for (let i = 0; i < 10; i += 2) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const tx = x + Math.cos(angle) * (starR * 0.74);
      const ty = y + Math.sin(angle) * (starR * 0.74);
      ridgeLines += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${brightEdge}" stroke-width="1.4" opacity="0.34" stroke-linecap="round"/>`;
    }

    const starBodyClip = `<path d="${starPathInner}"${rotAttr}/>`;
    const contactHtml = renderContactShadows(clipId, starBodyClip, occluders, idPrefix);

    return `
  <g id="piece-${piece.id}" class="balloon-piece balloon-piece-star">
    <g${rotAttr}>
      <rect x="${(x - tabW / 2).toFixed(1)}" y="${tabY.toFixed(1)}" width="${tabW}" height="${tabH}" rx="1.6" fill="${darkEdge}" opacity="0.86"/>
      <path d="${starPathOuter}" fill="${darkEdge}" opacity="0.56"/>
      <path d="${starPathInner}" fill="url(#${chromeGradId})"/>
      <g>${ridgeLines}${crimpLines}</g>
      <ellipse cx="${(x - starR * 0.14).toFixed(1)}" cy="${(y - starR * 0.16).toFixed(1)}" rx="${(starR * 0.38).toFixed(1)}" ry="${(starR * 0.26).toFixed(1)}" transform="rotate(-24 ${(x - starR * 0.14).toFixed(1)} ${(y - starR * 0.16).toFixed(1)})" fill="url(#${idPrefix}glare_chrome)" opacity="0.76"/>
      <circle cx="${(x - starR * 0.18).toFixed(1)}" cy="${(y - starR * 0.28).toFixed(1)}" r="${Math.max(2, starR * 0.065).toFixed(1)}" fill="#ffffff" opacity="0.90"/>
    </g>
    ${contactHtml}
  </g>`;
  }

  // --------------------------------------------------------------------------
  // FORMATO 2: CORAÇÃO METALIZADO (MYLAR FOIL HEART 18")
  // --------------------------------------------------------------------------
  if (piece.shape === 'heart') {
    const heartR = r;
    const darkEdge = shadeLatexColor(baseHex, -0.34, 0.14);
    const heartOuter = generateHeartPath(x, y, heartR + 2.0);
    const heartInner = generateHeartPath(x, y, heartR);
    const tabY = y + heartR * 0.90;
    const tabW = Math.max(6, Math.round(heartR * 0.16));
    const tabH = Math.max(6, Math.round(heartR * 0.18));

    const heartClip = `<path d="${heartInner}"${rotAttr}/>`;
    const contactHtml = renderContactShadows(clipId, heartClip, occluders, idPrefix);

    return `
  <g id="piece-${piece.id}" class="balloon-piece balloon-piece-heart">
    <g${rotAttr}>
      <rect x="${(x - tabW / 2).toFixed(1)}" y="${tabY.toFixed(1)}" width="${tabW}" height="${tabH}" rx="1.5" fill="${darkEdge}" opacity="0.88"/>
      <path d="${heartOuter}" fill="${darkEdge}" opacity="0.58"/>
      <path d="${heartInner}" fill="url(#${chromeGradId})"/>
      <!-- Vinco central superior + leve sombreamento de dobra do foil -->
      <path d="M ${x.toFixed(1)} ${(y - heartR * 0.42).toFixed(1)} Q ${(x - heartR * 0.04).toFixed(1)} ${(y - heartR * 0.18).toFixed(1)}, ${x.toFixed(1)} ${(y - heartR * 0.04).toFixed(1)}" fill="none" stroke="${darkEdge}" stroke-width="1.3" opacity="0.34" stroke-linecap="round"/>
      <!-- Brilhos estufados nos dois lóbulos superiores -->
      <ellipse cx="${(x - heartR * 0.42).toFixed(1)}" cy="${(y - heartR * 0.36).toFixed(1)}" rx="${(heartR * 0.30).toFixed(1)}" ry="${(heartR * 0.19).toFixed(1)}" transform="rotate(-26 ${(x - heartR * 0.42).toFixed(1)} ${(y - heartR * 0.36).toFixed(1)})" fill="url(#${idPrefix}glare_chrome)" opacity="0.86"/>
      <ellipse cx="${(x + heartR * 0.40).toFixed(1)}" cy="${(y - heartR * 0.34).toFixed(1)}" rx="${(heartR * 0.22).toFixed(1)}" ry="${(heartR * 0.13).toFixed(1)}" transform="rotate(24 ${(x + heartR * 0.40).toFixed(1)} ${(y - heartR * 0.34).toFixed(1)})" fill="url(#${idPrefix}glare_soft)" opacity="0.55"/>
      <!-- Rebote inferior direito metálico -->
      <path d="M ${(x + heartR * 0.20).toFixed(1)} ${(y + heartR * 0.62).toFixed(1)} Q ${(x + heartR * 0.68).toFixed(1)} ${(y + heartR * 0.36).toFixed(1)}, ${(x + heartR * 0.78).toFixed(1)} ${(y - heartR * 0.02).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${Math.max(1.4, heartR * 0.045).toFixed(1)}" stroke-linecap="round" opacity="0.30"/>
      <circle cx="${(x - heartR * 0.48).toFixed(1)}" cy="${(y - heartR * 0.46).toFixed(1)}" r="${Math.max(2, heartR * 0.06).toFixed(1)}" fill="#ffffff" opacity="0.90"/>
    </g>
    ${contactHtml}
  </g>`;
  }

  // --------------------------------------------------------------------------
  // FORMATO 3: ESFERA 4D / ORBZ METÁLICA ESPELHADA
  // --------------------------------------------------------------------------
  if (piece.shape === 'orbz') {
    const orbR = r * 0.99;
    const darkEdge = shadeLatexColor(baseHex, -0.38, 0.16);
    const orbClip = `<circle cx="${x}" cy="${y}" r="${orbR.toFixed(1)}"/>`;
    const contactHtml = renderContactShadows(clipId, orbClip, occluders, idPrefix);
    const softboxPath = generateSoftboxHighlightPath(x, y, orbR, orbR);

    return `
  <g id="piece-${piece.id}" class="balloon-piece balloon-piece-orbz">
    <g${rotAttr}>
      <circle cx="${x}" cy="${y}" r="${orbR.toFixed(1)}" fill="url(#${chromeGradId})" stroke="${darkEdge}" stroke-width="0.9" stroke-opacity="0.36"/>
      <!-- Faixa espelhada de horizonte característica do balão 4D/Orbz -->
      <circle cx="${x}" cy="${y}" r="${orbR.toFixed(1)}" fill="url(#${idPrefix}orbz_horizon)"/>
      <!-- Costura vertical sutil 4D -->
      <path d="M ${(x + orbR * 0.14).toFixed(1)} ${(y - orbR * 0.98).toFixed(1)} Q ${(x + orbR * 0.42).toFixed(1)} ${y.toFixed(1)}, ${(x + orbR * 0.14).toFixed(1)} ${(y + orbR * 0.98).toFixed(1)}" fill="none" stroke="${darkEdge}" stroke-width="0.9" opacity="0.24"/>
      <path d="M ${(x + orbR * 0.16).toFixed(1)} ${(y - orbR * 0.97).toFixed(1)} Q ${(x + orbR * 0.44).toFixed(1)} ${y.toFixed(1)}, ${(x + orbR * 0.16).toFixed(1)} ${(y + orbR * 0.97).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.34"/>
      <!-- Reflexo janela estúdio nítido -->
      <path d="${softboxPath}" fill="url(#${idPrefix}glare_chrome)" opacity="0.92"/>
      <ellipse cx="${(x + orbR * 0.34).toFixed(1)}" cy="${(y + orbR * 0.40).toFixed(1)}" rx="${(orbR * 0.24).toFixed(1)}" ry="${(orbR * 0.11).toFixed(1)}" transform="rotate(-34 ${(x + orbR * 0.34).toFixed(1)} ${(y + orbR * 0.40).toFixed(1)})" fill="#ffffff" opacity="0.38"/>
    </g>
    ${contactHtml}
  </g>`;
  }

  // --------------------------------------------------------------------------
  // FORMATO 4: BALÃO BUBBLE TRANSPARENTE (COM MINI BALÕES / CONFETES DA PALETA!)
  // --------------------------------------------------------------------------
  if (piece.shape === 'bubble') {
    const bubR = r * 1.02;
    const softboxPath = generateSoftboxHighlightPath(x, y, bubR * 0.95, bubR * 0.95);

    // Interior com 6 mini balõezinhos preenchidos na parte central-inferior + confetes metálicos da paleta!
    const miniSlots: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const innerLayout = [
      { dx: -0.32, dy: 0.26, mr: 0.28, sl: 0 },
      { dx: 0.30, dy: 0.24, mr: 0.27, sl: 3 },
      { dx: 0.0, dy: 0.36, mr: 0.30, sl: 2 },
      { dx: -0.18, dy: -0.02, mr: 0.25, sl: 1 },
      { dx: 0.20, dy: -0.04, mr: 0.24, sl: 0 },
      { dx: 0.02, dy: 0.10, mr: 0.24, sl: 2 }
    ];
    let innerHtml = '';
    for (const item of innerLayout) {
      const sl = miniSlots[item.sl % miniSlots.length];
      const fin: BalloonFinish = (palette.finishes && palette.finishes[sl]) || (sl === 'C' ? 'chrome' : 'satin');
      const gId = fin === 'glitter' ? `${idPrefix}grad_crystal_${sl}` : `${idPrefix}grad_${fin}_${sl}`;
      const mx = x + bubR * item.dx;
      const my = y + bubR * item.dy;
      const mr = bubR * item.mr;
      innerHtml += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${mr.toFixed(1)}" fill="url(#${gId})" stroke="#0f172a" stroke-width="0.45" stroke-opacity="0.16" opacity="0.92"/>`;
      innerHtml += `<ellipse cx="${(mx - mr * 0.28).toFixed(1)}" cy="${(my - mr * 0.28).toFixed(1)}" rx="${(mr * 0.28).toFixed(1)}" ry="${(mr * 0.17).toFixed(1)}" transform="rotate(-28 ${(mx - mr * 0.28).toFixed(1)} ${(my - mr * 0.28).toFixed(1)})" fill="#ffffff" opacity="0.52"/>`;
    }

    // Confetes metálicos leves aderidos à parede interna do Bubble
    const confettiHex = palette.C || '#d4af37';
    const confettiLight = shadeLatexColor(confettiHex, 0.34, 0);
    const confettiCoords = [
      [-0.54, -0.22, 2.8], [0.52, -0.20, 2.6], [-0.36, -0.48, 2.4],
      [0.34, -0.50, 2.6], [0.02, -0.60, 2.2], [-0.60, 0.14, 2.5],
      [0.58, 0.18, 2.6], [-0.14, -0.34, 2.2], [0.22, -0.28, 2.1]
    ];
    for (let i = 0; i < confettiCoords.length; i++) {
      const [cxF, cyF, cr] = confettiCoords[i];
      innerHtml += `<circle cx="${(x + bubR * cxF).toFixed(1)}" cy="${(y + bubR * cyF).toFixed(1)}" r="${cr}" fill="${i % 2 === 0 ? confettiHex : confettiLight}" opacity="0.88"/>`;
    }

    const neckHtml = `
      <path d="M ${(x - 4.2).toFixed(1)} ${(y + bubR - 1).toFixed(1)} L ${(x + 4.2).toFixed(1)} ${(y + bubR - 1).toFixed(1)} L ${(x + 5.8).toFixed(1)} ${(y + bubR + 6.5).toFixed(1)} Q ${x.toFixed(1)} ${(y + bubR + 8.5).toFixed(1)}, ${(x - 5.8).toFixed(1)} ${(y + bubR + 6.5).toFixed(1)} Z" fill="#cbd5e1" stroke="#64748b" stroke-width="0.8" opacity="0.78"/>
    `;

    return `
  <g id="piece-${piece.id}" class="balloon-piece balloon-piece-bubble">
    <g${rotAttr}>
      ${neckHtml}
      <!-- Vidro traseiro sutil com contraste suave em fundos claros -->
      <circle cx="${x}" cy="${y}" r="${bubR.toFixed(1)}" fill="#e2e8f0" fill-opacity="0.16"/>
      <!-- Mini balões e confetes dentro do Bubble -->
      <g opacity="0.94">${innerHtml}</g>
      <!-- Película transparente Fresnel do Bubble -->
      <circle cx="${x}" cy="${y}" r="${bubR.toFixed(1)}" fill="url(#${idPrefix}bubble_shell)" stroke="#94a3b8" stroke-width="1.35" stroke-opacity="0.78"/>
      <!-- Aro interno de vidro sutil -->
      <circle cx="${x}" cy="${y}" r="${(bubR - 2.2).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-opacity="0.68"/>
      <!-- Reflexo principal em arco de vidro -->
      <path d="${softboxPath}" fill="url(#${idPrefix}glare_chrome)" opacity="0.95"/>
      <!-- Reflexo secundário na borda oposta -->
      <path d="M ${(x + bubR * 0.42).toFixed(1)} ${(y + bubR * 0.72).toFixed(1)} A ${(bubR * 0.84).toFixed(1)} ${(bubR * 0.84).toFixed(1)} 0 0 0 ${(x + bubR * 0.76).toFixed(1)} ${(y + bubR * 0.34).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${Math.max(2.0, bubR * 0.055).toFixed(1)}" stroke-linecap="round" opacity="0.74"/>
      <circle cx="${(x - bubR * 0.32).toFixed(1)}" cy="${(y - bubR * 0.56).toFixed(1)}" r="${Math.max(2.4, bubR * 0.068).toFixed(1)}" fill="#ffffff" opacity="0.96"/>
    </g>
  </g>`;
  }

  // --------------------------------------------------------------------------
  // FORMATO 5: BALÃO DE LÁTEX ORGÂNICO (PADRÃO — OVOIDE REALISTA + SOMBRA DE CONTATO)
  // --------------------------------------------------------------------------
  // Micro-variação orgânica determinística para eliminar aparência de "bolas de gude idênticas"
  let idHash = 0;
  for (let i = 0; i < piece.id.length; i++) idHash = (idHash * 31 + piece.id.charCodeAt(i)) | 0;
  const microAspect = (((idHash & 15) / 15) - 0.5) * 0.05; // -0.025 .. +0.025
  const showKnot = Boolean(piece.showKnot || piece.stringTo);
  const taper = piece.taper ?? (showKnot ? 0.16 : 0.075);

  const rx = r * (0.955 + microAspect);
  const ry = r * (1.035 - microAspect * 0.6);

  const balloonPath = generateLatexBalloonPath(x, y, rx, ry, taper);
  const softboxPath = generateSoftboxHighlightPath(x, y, rx, ry);

  const gx = x - rx * 0.27;
  const gy = y - ry * 0.30;
  const gw = rx * 0.34;
  const gh = ry * 0.21;
  const dotX = x - rx * 0.24;
  const dotY = y - ry * 0.44;
  const dotR = Math.max(1.2, r * 0.052);

  let interior = '';
  const isCrystalOrGlitter = effectiveFinish === 'crystal' || effectiveFinish === 'glitter';

  if (effectiveFinish === 'glitter') {
    const glt = glitterColor || palette.C || '#d4af37';
    const gltLight = shadeLatexColor(glt, 0.36, 0);
    const gltDark = shadeLatexColor(glt, -0.26, 0.10);
    const numSpecks = sizeInches >= 18 ? 34 : 20;
    let specks = '';

    let seed = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453);
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let i = 0; i < numSpecks; i++) {
      const angle = rnd() * Math.PI * 2;
      const dist = (0.14 + rnd() * 0.70) * (rx * 0.82);
      const sx = x + Math.cos(angle) * dist;
      const yBias = rnd() > 0.26
        ? (ry * 0.14 + rnd() * ry * 0.50)
        : (-ry * 0.30 + rnd() * ry * 0.46);
      const sy = y + yBias;

      const sr = 1.6 + rnd() * (r >= 40 ? 3.2 : 2.1);
      const col = i % 5 === 0 ? '#ffffff' : (i % 2 === 0 ? gltLight : (i % 3 === 0 ? gltDark : glt));
      const op = 0.78 + rnd() * 0.22;

      if (i % 5 === 0) {
        specks += `<polygon points="${sx.toFixed(1)},${(sy - sr * 1.7).toFixed(1)} ${(sx + sr * 0.38).toFixed(1)},${(sy - sr * 0.38).toFixed(1)} ${(sx + sr * 1.7).toFixed(1)},${sy.toFixed(1)} ${(sx + sr * 0.38).toFixed(1)},${(sy + sr * 0.38).toFixed(1)} ${sx.toFixed(1)},${(sy + sr * 1.7).toFixed(1)} ${(sx - sr * 0.38).toFixed(1)},${(sy + sr * 0.38).toFixed(1)} ${(sx - sr * 1.7).toFixed(1)},${sy.toFixed(1)} ${(sx - sr * 0.38).toFixed(1)},${(sy - sr * 0.38).toFixed(1)}" fill="${col}" opacity="${op.toFixed(2)}"/>`;
      } else {
        specks += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${sr.toFixed(1)}" fill="${col}" opacity="${op.toFixed(2)}"/>`;
      }
    }
    interior = `<g>${specks}</g>`;
  }

  const hasCover = Boolean(palette.covers && palette.covers[effectiveSlot]);
  const isMini = sizeInches === 5;
  const isMatte = !hasCover && effectiveFinish === 'matte';
  const isChrome = !hasCover && effectiveFinish === 'chrome';
  const rimStroke = shadeLatexColor(baseHex, -0.30, 0.10);

  // Nó/gargalo de látex realista para balões flutuantes ou soltos
  const knotHtml = showKnot
    ? `
      <path d="M ${(x - 2.4).toFixed(1)} ${(y + ry - 0.5).toFixed(1)} L ${(x + 2.4).toFixed(1)} ${(y + ry - 0.5).toFixed(1)} L ${(x + 4.4).toFixed(1)} ${(y + ry + 5.2).toFixed(1)} Q ${x.toFixed(1)} ${(y + ry + 6.8).toFixed(1)}, ${(x - 4.4).toFixed(1)} ${(y + ry + 5.2).toFixed(1)} Z" fill="${shadeLatexColor(baseHex, -0.18, 0.08)}" stroke="${rimStroke}" stroke-width="0.6" stroke-opacity="0.45"/>
      <ellipse cx="${x.toFixed(1)}" cy="${(y + ry + 0.6).toFixed(1)}" rx="2.6" ry="1.1" fill="${rimStroke}" opacity="0.65"/>
    `
    : '';

  const clipShapeSvg = `<path d="${balloonPath}"${rotAttr}/>`;
  const contactHtml = renderContactShadows(clipId, clipShapeSvg, occluders, idPrefix);

  // Brilho especular adaptado por material
  let highlightHtml = '';
  if (isChrome) {
    highlightHtml = `
      <path d="${softboxPath}" fill="url(#${idPrefix}glare_chrome)" opacity="0.90"/>
      ${!isMini ? `<circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${(dotR * 1.15).toFixed(1)}" fill="#ffffff" opacity="0.94"/>` : ''}
      <ellipse cx="${(x + rx * 0.28).toFixed(1)}" cy="${(y + ry * 0.34).toFixed(1)}" rx="${(rx * 0.24).toFixed(1)}" ry="${(ry * 0.10).toFixed(1)}" transform="rotate(-32 ${(x + rx * 0.28).toFixed(1)} ${(y + ry * 0.34).toFixed(1)})" fill="#ffffff" opacity="0.34"/>
    `;
  } else if (isCrystalOrGlitter) {
    highlightHtml = `
      <path d="${softboxPath}" fill="url(#${idPrefix}glare_chrome)" opacity="0.86"/>
      ${!isMini ? `<circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${dotR.toFixed(1)}" fill="#ffffff" opacity="0.90"/>` : ''}
    `;
  } else if (isMatte) {
    highlightHtml = `
      <ellipse cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(gw * 1.18).toFixed(1)}" ry="${(gh * 1.24).toFixed(1)}" transform="rotate(-28 ${gx.toFixed(1)} ${gy.toFixed(1)})" fill="url(#${idPrefix}glare_soft)" opacity="0.28"/>
    `;
  } else {
    // Satin: reflexo softbox curvo + brilho suave + rebote sutil inferior direito
    highlightHtml = `
      <path d="${softboxPath}" fill="url(#${idPrefix}glare_soft)" opacity="0.78"/>
      ${!isMini ? `<circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${dotR.toFixed(1)}" fill="#ffffff" opacity="0.62"/>` : ''}
      ${!isMini ? `<path d="M ${(x + rx * 0.26).toFixed(1)} ${(y + ry * 0.72).toFixed(1)} Q ${(x + rx * 0.66).toFixed(1)} ${(y + ry * 0.56).toFixed(1)}, ${(x + rx * 0.74).toFixed(1)} ${(y + ry * 0.18).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${Math.max(1.0, r * 0.04).toFixed(1)}" stroke-linecap="round" opacity="0.18"/>` : ''}
    `;
  }

  return `
  <g id="piece-${piece.id}" class="balloon-piece">
    <g${rotAttr}>
      ${knotHtml}
      ${hasCover
        ? `<path d="${balloonPath}" fill="url(#${idPrefix}pat_cover_${effectiveSlot})" stroke="${rimStroke}" stroke-width="0.7" stroke-opacity="0.22"/>`
        : `<path d="${balloonPath}" fill="url(#${gradId})" stroke="${rimStroke}" stroke-width="${isCrystalOrGlitter ? '0.9' : '0.75'}" stroke-opacity="${isLightColor(baseHex) ? '0.26' : '0.18'}"/>`
      }
      ${hasCover ? `<path d="${balloonPath}" fill="url(#${idPrefix}grad_satin_${effectiveSlot})" opacity="0.30"/>` : ''}
      ${interior}
      ${highlightHtml}
    </g>
    ${contactHtml}
  </g>`;
}

// Calcula estatísticas inteligentes (lista de compras) da composição
export function calculateArrangementStats(pieces: BalloonPiece[], palette?: BalloonPaletteConfig): ArrangementStats {
  const bySize: Record<BalloonSizeInches, number> = { 5: 0, 7: 0, 9: 0, 10: 0, 12: 0, 16: 0, 18: 0, 24: 0, 36: 0 };
  const bySlot: Record<BalloonSlot, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, custom: 0 };
  const byFinish: Record<BalloonFinish, number> = { satin: 0, matte: 0, chrome: 0, crystal: 0, glitter: 0 };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (const p of pieces) {
    const r = BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 28;
    if (p.x - r < minX) minX = p.x - r;
    if (p.x + r > maxX) maxX = p.x + r;
    if (p.y - r < minY) minY = p.y - r;
    if (p.y + r > maxY) maxY = p.y + r;
    if (p.stringTo) {
      if (p.stringTo.x < minX) minX = p.stringTo.x;
      if (p.stringTo.x > maxX) maxX = p.stringTo.x;
      if (p.stringTo.y < minY) minY = p.stringTo.y;
      if (p.stringTo.y > maxY) maxY = p.stringTo.y;
    }

    const effFin: BalloonFinish = (p.slot && p.slot !== 'custom' && palette?.finishes && palette.finishes[p.slot])
      ? palette.finishes[p.slot]
      : p.finish;

    bySize[p.sizeInches] = (bySize[p.sizeInches] || 0) + 1;
    bySlot[p.slot] = (bySlot[p.slot] || 0) + 1;
    byFinish[effFin] = (byFinish[effFin] || 0) + 1;
  }

  const bw = isFinite(minX) ? (maxX - minX + 40) : 0;
  const bh = isFinite(minY) ? (maxY - minY + 40) : 0;

  return {
    totalCount: pieces.length,
    bySize,
    bySlot,
    byFinish,
    widthCm: Math.round(bw * CM_PER_PIXEL),
    heightCm: Math.round(bh * CM_PER_PIXEL)
  };
}

// Ordena balões por profundidade física 3D
export function sortPiecesByDepth(pieces: BalloonPiece[]): BalloonPiece[] {
  const getEffectiveZ = (p: BalloonPiece): number => {
    if (p.shape === 'star' || p.shape === 'heart') return 100 + (p.z ?? 0);
    if (p.z !== undefined) return p.z;
    if (p.sizeInches === 5) return 45;
    if (p.sizeInches >= 18) return -15;
    return 10;
  };

  return [...pieces].sort((a, b) => {
    const za = getEffectiveZ(a);
    const zb = getEffectiveZ(b);
    if (za !== zb) return za - zb;
    return a.y - b.y;
  });
}

// Inverte o arranjo horizontalmente (espelhar L, cascatas e buquês)
export function mirrorArrangementHorizontal(pieces: BalloonPiece[]): BalloonPiece[] {
  if (pieces.length === 0) return [];
  let minX = Infinity, maxX = -Infinity;
  pieces.forEach((p) => {
    const r = BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 28;
    if (p.x - r < minX) minX = p.x - r;
    if (p.x + r > maxX) maxX = p.x + r;
    if (p.stringTo) {
      if (p.stringTo.x < minX) minX = p.stringTo.x;
      if (p.stringTo.x > maxX) maxX = p.stringTo.x;
    }
  });
  const midX = (minX + maxX) / 2;
  return pieces.map((p) => ({
    ...p,
    x: Math.round(midX - (p.x - midX)),
    ...(p.rotation ? { rotation: -p.rotation } : {}),
    ...(p.stringTo ? { stringTo: { x: Math.round(midX - (p.stringTo.x - midX)), y: p.stringTo.y } } : {})
  }));
}

interface ColorMetaPiece {
  origIdx: number;
  piece: BalloonPiece;
  slot: BalloonSlot;
  r: number;
  t: number;
  sn: number;
  kind: 'big' | 'quad' | 'mini';
  clusterIdx: number;
  rosetteIdx: number;
  locked?: boolean;
}

function getHexLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex || '#ffffff');
  return r * 0.299 + g * 0.587 + b * 0.114;
}

function cleanIsolatedIslands(structural: ColorMetaPiece[]): void {
  for (let pass = 0; pass < 2; pass++) {
    for (const m of structural) {
      if (m.locked) continue;
      const neighs = structural.filter(
        (o) =>
          o.origIdx !== m.origIdx &&
          Math.hypot(o.piece.x - m.piece.x, o.piece.y - m.piece.y) < (m.r + o.r) * 1.12
      );
      if (neighs.length < 2) continue;
      const sameCount = neighs.filter((n) => n.slot === m.slot).length;
      if (sameCount === 0) {
        const freq: Record<string, number> = {};
        for (const n of neighs) {
          if (n.locked) continue;
          freq[n.slot] = (freq[n.slot] || 0) + (n.piece.sizeInches >= 16 ? 2 : 1);
        }
        let bestSlot: BalloonSlot | null = null;
        let bestScore = 0;
        for (const [sl, sc] of Object.entries(freq)) {
          if (sc > bestScore) {
            bestScore = sc;
            bestSlot = sl as BalloonSlot;
          }
        }
        if (bestSlot && bestScore >= 2) {
          m.slot = bestSlot;
        }
      }
    }
  }
}

function getDominantNeighborSlot(
  ros: ColorMetaPiece[],
  structural: ColorMetaPiece[],
  fallback: BalloonSlot
): BalloonSlot {
  const cx = ros.reduce((s, m) => s + m.piece.x, 0) / ros.length;
  const cy = ros.reduce((s, m) => s + m.piece.y, 0) / ros.length;
  const weights: Record<string, number> = {};
  for (const s of structural) {
    const d = Math.hypot(s.piece.x - cx, s.piece.y - cy);
    if (d < s.r + 36) {
      const w = (d < s.r + 22 ? 3.0 : 1.0) * (s.piece.sizeInches >= 16 ? 1.8 : 1.0);
      weights[s.slot] = (weights[s.slot] || 0) + w;
    }
  }
  let best = fallback;
  let bestW = -1;
  for (const [sl, w] of Object.entries(weights)) {
    if (w > bestW) {
      bestW = w;
      best = sl as BalloonSlot;
    }
  }
  return best;
}

// Distribui as cores da paleta no arranjo seguindo a geometria real da curva
export function distributeColors(
  pieces: BalloonPiece[],
  mode: 'mesclado' | 'degrade' | 'blocos',
  activeCount: number = 4,
  palette?: BalloonPaletteConfig
): BalloonPiece[] {
  if (pieces.length === 0) return [];
  const allSlots: BalloonSlot[] = ['A', 'B', 'C', 'D', 'E'];
  const count = Math.max(2, Math.min(5, activeCount));
  const activeSlots = allSlots.slice(0, count);

  const meta: ColorMetaPiece[] = pieces.map((p, idx) => ({
    origIdx: idx,
    piece: p,
    slot: activeSlots.includes(p.slot) ? p.slot : activeSlots[idx % activeSlots.length],
    r: BALLOON_SIZE_RADIUS_MAP[p.sizeInches] || 23,
    t: 0,
    sn: 0,
    kind: p.sizeInches >= 16 ? 'big' : 'quad',
    clusterIdx: -1,
    rosetteIdx: -1
  }));

  // 1. Detectar rosetas compactas de 5"
  const minis = meta.filter((m) => m.piece.sizeInches === 5);
  const visited = new Set<number>();
  let rosId = 0;
  for (const m of minis) {
    if (visited.has(m.origIdx)) continue;
    const comp: ColorMetaPiece[] = [];
    const queue: ColorMetaPiece[] = [m];
    visited.add(m.origIdx);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(cur);
      for (const other of minis) {
        if (!visited.has(other.origIdx) && Math.hypot(cur.piece.x - other.piece.x, cur.piece.y - other.piece.y) < 32) {
          visited.add(other.origIdx);
          queue.push(other);
        }
      }
    }
    const cx = comp.reduce((s, b) => s + b.piece.x, 0) / comp.length;
    const cy = comp.reduce((s, b) => s + b.piece.y, 0) / comp.length;
    const nearBig = meta.some(
      (b) => b.piece.sizeInches >= 9 && Math.hypot(b.piece.x - cx, b.piece.y - cy) < b.r + 28
    );
    if (comp.length >= 3 && comp.length <= 6 && nearBig) {
      for (const b of comp) {
        b.kind = 'mini';
        b.rosetteIdx = rosId;
      }
      rosId++;
    }
  }

  // 2. Reconstruir progressão curvilínea t ∈ [0, 1]
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const m of meta) {
    if (m.piece.x < minX) minX = m.piece.x;
    if (m.piece.x > maxX) maxX = m.piece.x;
    if (m.piece.y < minY) minY = m.piece.y;
    if (m.piece.y > maxY) maxY = m.piece.y;
  }
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);

  if (spanX > spanY * 1.45) {
    const midY = (minY + maxY) / 2;
    for (const m of meta) {
      m.t = (m.piece.x - minX) / spanX;
      m.sn = m.piece.y - midY;
    }
  } else if (spanY > spanX * 1.45) {
    const midX = (minX + maxX) / 2;
    for (const m of meta) {
      m.t = (maxY - m.piece.y) / spanY;
      m.sn = m.piece.x - midX;
    }
  } else {
    const cx = minX + spanX * 0.54;
    const cy = minY + spanY * 0.58;
    const angles = meta.map((m) => {
      let a = Math.atan2(m.piece.y - cy, m.piece.x - cx);
      if (a < Math.PI * 0.35) a += Math.PI * 2;
      return a;
    });
    const minA = Math.min(...angles);
    const maxA = Math.max(...angles);
    const spanA = Math.max(0.001, maxA - minA);
    const meanR = meta.reduce((s, m) => s + Math.hypot(m.piece.x - cx, m.piece.y - cy), 0) / meta.length;
    meta.forEach((m, i) => {
      m.t = (angles[i] - minA) / spanA;
      m.sn = Math.hypot(m.piece.x - cx, m.piece.y - cy) - meanR;
    });
  }

  const bigs = meta.filter((m) => m.kind === 'big').sort((a, b) => a.t - b.t);
  const quads = meta.filter((m) => m.kind === 'quad').sort((a, b) => a.t - b.t);
  const structural = [...quads, ...bigs];
  quads.forEach((q, i) => {
    q.clusterIdx = Math.floor(i / 4);
  });

  const rosettesMap = new Map<number, ColorMetaPiece[]>();
  for (const m of meta) {
    if (m.kind === 'mini' && m.rosetteIdx >= 0) {
      const list = rosettesMap.get(m.rosetteIdx) || [];
      list.push(m);
      rosettesMap.set(m.rosetteIdx, list);
    }
  }
  const rosettes = [...rosettesMap.values()].sort((a, b) => a[0].t - b[0].t);

  // MODO 1: DEGRADÊ SUAVE
  if (mode === 'degrade') {
    const gradOrder: BalloonSlot[] = palette
      ? [...activeSlots].sort((sa, sb) => {
          const hexA = (palette as any)[sa] || '#ffffff';
          const hexB = (palette as any)[sb] || '#ffffff';
          return getHexLuminance(hexA) - getHexLuminance(hexB);
        })
      : activeSlots;

    for (const b of structural) {
      const microOrganic = Math.sin(b.piece.x * 0.11 + b.piece.y * 0.13) * 0.018;
      const u = Math.max(0, Math.min(0.9999, b.t + microOrganic));
      b.slot = gradOrder[Math.min(gradOrder.length - 1, Math.floor(u * gradOrder.length))];
    }

    cleanIsolatedIslands(structural);

    for (const ros of rosettes) {
      const avgT = ros.reduce((s, m) => s + m.t, 0) / ros.length;
      const fallback = gradOrder[Math.min(gradOrder.length - 1, Math.floor(Math.max(0, Math.min(0.9999, avgT)) * gradOrder.length))];
      const domSlot = getDominantNeighborSlot(ros, structural, fallback);
      for (const m of ros) m.slot = domSlot;
    }

    return meta.map((m) => ({ ...m.piece, slot: m.slot }));
  }

  // MODO 2: BLOCOS ORGÂNICOS
  if (mode === 'blocos') {
    const isLarge = meta.length >= 65;
    let seq: BalloonSlot[];
    let cuts: number[];

    if (count === 2) {
      seq = isLarge ? ['A', 'B', 'A', 'B'] : ['A', 'B', 'A'];
      cuts = isLarge ? [0.25, 0.50, 0.75] : [0.34, 0.67];
    } else if (count === 3) {
      seq = isLarge ? ['A', 'B', 'C', 'A'] : ['A', 'B', 'C'];
      cuts = isLarge ? [0.26, 0.52, 0.77] : [0.34, 0.67];
    } else if (count === 4) {
      seq = isLarge ? ['A', 'D', 'B', 'A'] : ['A', 'D', 'B'];
      cuts = isLarge ? [0.23, 0.48, 0.74] : [0.34, 0.67];
    } else {
      seq = isLarge ? ['A', 'D', 'B', 'E', 'A'] : ['A', 'D', 'B', 'E'];
      cuts = isLarge ? [0.20, 0.40, 0.60, 0.80] : [0.25, 0.50, 0.75];
    }

    const blockFor = (tVal: number, snVal: number, zVal: number): BalloonSlot => {
      const seamTilt = snVal / 850;
      const organicWave = Math.sin(tVal * 17 + zVal * 0.09) * 0.012;
      const u = Math.max(0, Math.min(0.9999, tVal + seamTilt + organicWave));
      for (let i = 0; i < cuts.length; i++) {
        if (u < cuts[i]) return seq[i];
      }
      return seq[seq.length - 1];
    };

    for (const b of structural) {
      b.slot = blockFor(b.t, b.sn, b.piece.z ?? 0);
    }

    cleanIsolatedIslands(structural);

    if (count >= 4) {
      const cRosCenters: { cx: number; cy: number }[] = [];
      const maxCRosettes = isLarge ? 2 : 1;

      const rosInfo = rosettes.map((ros, rIdx) => {
        const avgT = ros.reduce((s, m) => s + m.t, 0) / ros.length;
        const cx = ros.reduce((s, m) => s + m.piece.x, 0) / ros.length;
        const cy = ros.reduce((s, m) => s + m.piece.y, 0) / ros.length;
        const minSeamDist = cuts.length ? Math.min(...cuts.map((st) => Math.abs(avgT - st))) : 1;
        return { ros, rIdx, avgT, cx, cy, minSeamDist };
      });

      const cRosSet = new Set<number>();
      for (const ri of [...rosInfo].sort((a, b) => a.minSeamDist - b.minSeamDist)) {
        if (cRosSet.size >= maxCRosettes) break;
        if (ri.minSeamDist > 0.085) continue;
        if (cRosCenters.some((c) => Math.hypot(c.cx - ri.cx, c.cy - ri.cy) < 115)) continue;
        cRosSet.add(ri.rIdx);
        cRosCenters.push({ cx: ri.cx, cy: ri.cy });
      }

      for (const ri of rosInfo) {
        let rosSlot: BalloonSlot;
        if (cRosSet.has(ri.rIdx)) {
          rosSlot = 'C';
        } else {
          const fallback = blockFor(ri.avgT, 0, 10);
          rosSlot = getDominantNeighborSlot(ri.ros, structural, fallback);
        }
        for (const m of ri.ros) m.slot = rosSlot;
      }

      const chosenC: ColorMetaPiece[] = [];
      for (const st of cuts) {
        let best: ColorMetaPiece | null = null;
        let bestScore = Infinity;
        for (const q of quads) {
          if (q.piece.sizeInches < 7 || q.piece.sizeInches > 10 || (q.piece.z ?? 0) < 4) continue;
          const d = Math.abs(q.t - st);
          if (d > 0.055) continue;
          if (chosenC.some((c) => Math.hypot(c.piece.x - q.piece.x, c.piece.y - q.piece.y) < 82)) continue;
          if (cRosCenters.some((c) => Math.hypot(c.cx - q.piece.x, c.cy - q.piece.y) < 68)) continue;
          if (d < bestScore) { bestScore = d; best = q; }
        }
        if (best) {
          best.slot = 'C';
          chosenC.push(best);
        }
      }
    } else {
      for (const ros of rosettes) {
        const avgT = ros.reduce((s, m) => s + m.t, 0) / ros.length;
        const fallback = blockFor(avgT, 0, 10);
        const domSlot = getDominantNeighborSlot(ros, structural, fallback);
        for (const m of ros) m.slot = domSlot;
      }
    }

    return meta.map((m) => ({ ...m.piece, slot: m.slot }));
  }

  // MODO 3: MESCLADO ORGÂNICO
  const isChromeSlot = (s: BalloonSlot): boolean =>
    Boolean(palette?.finishes && (palette.finishes as any)[s] === 'chrome');

  const bodySlots: BalloonSlot[] =
    count === 2 ? ['A', 'B']
    : count === 3 ? ['A', 'B', 'C']
    : count === 4 ? ['A', 'B', 'D']
    : ['A', 'B', 'D', 'E'];
  const accentSlot: BalloonSlot | null = count >= 4 ? 'C' : null;

  const bigCandidates = bodySlots.filter((s) => !isChromeSlot(s));
  const bigPool = bigCandidates.length > 0 ? bigCandidates : bodySlots;
  bigs.forEach((b, idx) => {
    if (b.piece.shape === 'heart' || b.piece.shape === 'star' || b.piece.shape === 'orbz') {
      b.slot = accentSlot ?? activeSlots[activeSlots.length - 1];
      b.locked = true;
      return;
    }
    b.slot = bigPool[idx % bigPool.length];
    b.locked = true;
  });

  const cIsChromeIn3 = count === 3 && isChromeSlot('C');
  const quadRecipes: BalloonSlot[][] =
    count === 2 ? [
      ['A', 'A', 'B', 'B'],
      ['B', 'A', 'A', 'B'],
      ['A', 'B', 'B', 'A']
    ] : count === 3 ? (
      cIsChromeIn3
        ? [
            ['A', 'A', 'B', 'B'],
            ['B', 'A', 'C', 'B'],
            ['A', 'B', 'A', 'B'],
            ['B', 'A', 'B', 'C']
          ]
        : [
            ['A', 'A', 'B', 'C'],
            ['B', 'B', 'C', 'A'],
            ['C', 'A', 'B', 'A'],
            ['B', 'C', 'A', 'B']
          ]
    ) : count === 4 ? [
      ['A', 'A', 'B', 'D'],
      ['B', 'B', 'D', 'A'],
      ['D', 'A', 'A', 'B'],
      ['B', 'D', 'A', 'B'],
      ['A', 'B', 'D', 'A']
    ] : [
      ['A', 'A', 'B', 'D'],
      ['B', 'E', 'D', 'A'],
      ['D', 'A', 'E', 'B'],
      ['E', 'B', 'A', 'D']
    ];

  const clusterGroups = new Map<number, ColorMetaPiece[]>();
  for (const q of quads) {
    const cid = q.clusterIdx >= 0 ? q.clusterIdx : Math.floor(q.t * 16);
    const list = clusterGroups.get(cid) || [];
    list.push(q);
    clusterGroups.set(cid, list);
  }
  [...clusterGroups.keys()].sort((a, b) => a - b).forEach((cid, seqIdx) => {
    const members = clusterGroups.get(cid)!;
    const cx = members.reduce((s, m) => s + m.piece.x, 0) / members.length;
    const cy = members.reduce((s, m) => s + m.piece.y, 0) / members.length;
    members.sort((a, b) => Math.atan2(a.piece.y - cy, a.piece.x - cx) - Math.atan2(b.piece.y - cy, b.piece.x - cx));
    const recipe = quadRecipes[seqIdx % quadRecipes.length];
    const rotShift = (seqIdx + Math.floor(seqIdx / 2)) % 4;
    members.forEach((m, k) => {
      m.slot = recipe[(k + rotShift) % 4];
    });
  });

  const getTouching = (target: ColorMetaPiece, list: ColorMetaPiece[], factor: number = 1.05): ColorMetaPiece[] =>
    list.filter((o) => o.origIdx !== target.origIdx && Math.hypot(o.piece.x - target.piece.x, o.piece.y - target.piece.y) < (target.r + o.r) * factor);

  if (bodySlots.length >= 3) {
    for (const big of bigs) {
      for (const q of getTouching(big, quads, 1.04).filter((x) => !x.locked && (x.piece.z ?? 0) >= -8)) {
        if (q.slot === big.slot) {
          const qn = getTouching(q, structural, 1.05);
          const cands = bodySlots.filter((s) => s !== big.slot);
          q.slot = cands.sort((a, b) => qn.filter((n) => n.slot === a).length - qn.filter((n) => n.slot === b).length)[0];
        }
      }
    }
  }

  const clumpLimit = count === 2 ? 4 : 3;
  for (let pass = 0; pass < 2; pass++) {
    for (const q of quads) {
      if (q.locked) continue;
      const neighs = getTouching(q, structural, 1.05).filter((n) => (n.piece.z ?? 0) >= -10);
      const sameCnt = neighs.filter((n) => n.slot === q.slot).length;
      if (sameCnt >= clumpLimit) {
        let bestS = q.slot;
        let bestCnt = sameCnt;
        for (const s of bodySlots) {
          if (s === q.slot) continue;
          const touchesSameBig = count >= 3 && neighs.some((n) => n.kind === 'big' && n.slot === s);
          const cnt = neighs.filter((n) => n.slot === s).length + (touchesSameBig ? 3 : 0);
          if (cnt < bestCnt) { bestCnt = cnt; bestS = s; }
        }
        q.slot = bestS;
      }
    }
  }

  const rosetteMeta = rosettes.map((ros, idx) => {
    const cx = ros.reduce((s, m) => s + m.piece.x, 0) / ros.length;
    const cy = ros.reduce((s, m) => s + m.piece.y, 0) / ros.length;
    const neighborCounts: Record<string, number> = {};
    for (const s of structural) {
      const d = Math.hypot(s.piece.x - cx, s.piece.y - cy);
      if (d < s.r + 44 && (s.piece.z ?? 0) >= -8) {
        const directTouch = d < s.r + 22;
        const w = directTouch ? (s.piece.sizeInches >= 16 ? 8.0 : 6.0) : (s.piece.sizeInches >= 16 ? 3.0 : 1.0);
        neighborCounts[s.slot] = (neighborCounts[s.slot] || 0) + w;
      }
    }
    return { ros, idx, cx, cy, neighborCounts };
  });

  const cRosetteSet = new Set<number>();
  const cRosetteCenters: { cx: number; cy: number }[] = [];
  if (accentSlot && rosetteMeta.length > 0) {
    const pickIndices =
      rosetteMeta.length >= 4 ? [1, rosetteMeta.length - 1]
      : rosetteMeta.length === 3 ? [2]
      : [0];
    for (const pi of pickIndices) {
      cRosetteSet.add(rosetteMeta[pi].idx);
      cRosetteCenters.push({ cx: rosetteMeta[pi].cx, cy: rosetteMeta[pi].cy });
    }
  }

  const usedBodyRosSlots: BalloonSlot[] = [];
  rosetteMeta.forEach((rm) => {
    let chosenSlot: BalloonSlot;
    if (accentSlot && cRosetteSet.has(rm.idx)) {
      chosenSlot = accentSlot;
    } else {
      const prefOrder: BalloonSlot[] = count >= 4 ? ['D', 'B', 'A'] : bodySlots;
      let bestS = prefOrder[0];
      let bestPenalty = Infinity;
      for (const s of prefOrder) {
        const neighPen = rm.neighborCounts[s] || 0;
        const repeatPen = usedBodyRosSlots[usedBodyRosSlots.length - 1] === s ? 3.0 : 0;
        const countPen = usedBodyRosSlots.filter((x) => x === s).length * 1.5;
        const pen = neighPen + repeatPen + countPen;
        if (pen < bestPenalty) { bestPenalty = pen; bestS = s; }
      }
      chosenSlot = bestS;
      usedBodyRosSlots.push(chosenSlot);
    }
    for (const m of rm.ros) m.slot = chosenSlot;
  });

  if (accentSlot) {
    const accentPieces: ColorMetaPiece[] = [];
    const targetAccentTs = meta.length < 60 ? [0.22, 0.54, 0.85] : [0.16, 0.40, 0.62, 0.85];
    const desiredSides = [1, -1, 1, -1];

    targetAccentTs.forEach((targetT, idx) => {
      let best: ColorMetaPiece | null = null;
      let bestScore = -Infinity;
      const wantSide = desiredSides[idx % desiredSides.length];
      for (const q of quads) {
        if (q.locked) continue;
        if (q.piece.sizeInches !== 7 && q.piece.sizeInches !== 9 && q.piece.sizeInches !== 10) continue;
        if ((q.piece.z ?? 0) < 4) continue;
        if (accentPieces.some((a) => Math.hypot(a.piece.x - q.piece.x, a.piece.y - q.piece.y) < 88)) continue;
        if (cRosetteCenters.some((c) => Math.hypot(c.cx - q.piece.x, c.cy - q.piece.y) < 78)) continue;
        const dt = Math.abs(q.t - targetT);
        if (dt > 0.16) continue;
        const sideBonus = Math.sign(q.sn) === wantSide ? 0.04 : 0;
        const sizeBonus = q.piece.sizeInches === 9 ? 0.03 : q.piece.sizeInches === 10 ? 0.02 : 0.01;
        const score = -dt + sideBonus + sizeBonus;
        if (score > bestScore) { bestScore = score; best = q; }
      }
      if (best) {
        best.slot = accentSlot;
        best.locked = true;
        accentPieces.push(best);
      }
    });
  }

  return meta.map((m) => ({ ...m.piece, slot: m.slot }));
}

export function variateArrangement(pieces: BalloonPiece[]): BalloonPiece[] {
  if (pieces.length === 0) return [];
  const slots: BalloonSlot[] = ['A', 'B', 'C', 'D'];
  return pieces.map((p) => {
    let slot = p.slot;
    if (Math.random() < 0.35 && (!p.shape || p.shape === 'round')) {
      slot = slots[Math.floor(Math.random() * slots.length)];
    }
    const jx = Math.round((Math.random() - 0.5) * 6);
    const jy = Math.round((Math.random() - 0.5) * 6);
    return {
      ...p,
      x: p.x + jx,
      y: p.y + jy,
      slot
    };
  });
}

export function applyVolumeLevel(
  templatePieces: BalloonPiece[],
  volume: 'enxuto' | 'padrao' | 'cheio'
): BalloonPiece[] {
  if (volume === 'padrao') return JSON.parse(JSON.stringify(templatePieces));

  if (volume === 'enxuto') {
    return templatePieces.filter((p, idx) => (p.shape && p.shape !== 'round') || idx % 4 !== 3);
  }

  const extra: BalloonPiece[] = [];
  const baseId = Date.now();
  for (let i = 0; i < templatePieces.length; i += 3) {
    const p = templatePieces[i];
    if (p.shape && p.shape !== 'round') continue;
    extra.push({
      id: `vol-${baseId}-${i}`,
      x: p.x + Math.round(Math.sin(i) * 14),
      y: p.y + Math.round(Math.cos(i) * 14),
      z: (p.z ?? 10) + 12,
      sizeInches: p.sizeInches >= 16 ? 9 : 5,
      shape: 'round',
      slot: p.slot,
      finish: p.finish,
      source: 'model'
    });
  }
  return [...templatePieces, ...extra];
}

// Renderiza o SVG completo da montagem recortado com precisão, fitilhos e sombras de contato 3D
export function renderArrangementSvg(
  pieces: BalloonPiece[],
  palette: BalloonPaletteConfig,
  options: { pad?: number; hasFloorShadow?: boolean; idPrefix?: string } = {}
): { svg: string; widthCm: number; heightCm: number; viewBox: string; stats: ArrangementStats } {
  if (pieces.length === 0) {
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"></svg>`,
      widthCm: 50,
      heightCm: 50,
      viewBox: '0 0 200 200',
      stats: calculateArrangementStats([])
    };
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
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

  const pad = options.pad ?? 20;
  const bx = Math.floor(minX - pad);
  const by = Math.floor(minY - pad);
  const bw = Math.ceil(maxX - minX + pad * 2);
  const bh = Math.ceil(maxY - minY + pad * 2);
  const viewBox = `${bx} ${by} ${bw} ${bh}`;

  const idPrefix = options.idPrefix || '';
  const defs = generateStudioDefs(palette, idPrefix);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${bw}" height="${bh}">
    <defs>${defs}</defs>
  `;

  if (options.hasFloorShadow === true) {
    const floorY = maxY + 4;
    svg += `<ellipse cx="${((minX + maxX) / 2).toFixed(1)}" cy="${floorY.toFixed(1)}" rx="${((maxX - minX) * 0.38).toFixed(1)}" ry="10" fill="url(#${idPrefix}floorShadowGrad)"/>`;
  }

  // Fitilhos curvos atrás dos balões flutuantes
  svg += renderBalloonStringsLayer(pieces, palette);

  // Ordenação 3D + sombras de contato reais recortadas dentro de cada balão
  const sortedPieces = sortPiecesByDepth(pieces);
  const occludersMap = computeBalloonOccluders(sortedPieces);
  for (const p of sortedPieces) {
    svg += renderBalloonPieceSvg(p, palette, idPrefix, occludersMap.get(p.id));
  }

  svg += `</svg>`;

  const stats = calculateArrangementStats(pieces, palette);

  return {
    svg,
    widthCm: stats.widthCm || 50,
    heightCm: stats.heightCm || 50,
    viewBox,
    stats
  };
}

export function arrangementSvgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// ============================================================================
// OS 14 MODELOS REALISTAS E POPULARES DO ESTÚDIO DE BALÕES
// ============================================================================

export const BALLOON_STUDIO_TEMPLATES: BalloonModelTemplate[] = buildBalloonStudioTemplates();
