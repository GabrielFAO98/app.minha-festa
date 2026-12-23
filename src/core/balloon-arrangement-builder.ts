// Construtor de Modelos Realistas de Balões (Anatomia Real "Pegue e Monte")
// Calibrado na escala real do Ateliê (1 px = 0.52 cm, piso y = 510, centro painel x = 185)
// Regras de ouro: espessura de ~2 balões, esferas redondas nas guirlandas, pera+nó só nos buquês,
// tufos monocromáticos de 5" nos vãos internos e pontas embicadas sem buracos.

import type {
  BackdropGuideMode,
  BalloonFinish,
  BalloonModelTemplate,
  BalloonPaletteConfig,
  BalloonPiece,
  BalloonShape,
  BalloonSizeInches,
  BalloonSlot,
  BalloonTemplateCategory
} from './balloon-studio-engine';

const RADIUS_MAP: Record<BalloonSizeInches, number> = {
  5: 12,
  7: 17,
  9: 21,
  10: 23,
  12: 28,
  16: 37,
  18: 42,
  24: 56,
  36: 84
};

const CM_PER_PX = 0.52;

/** Converte raio em pixels (da anatomia real) para a polegada comercial mais próxima */
function radiusToInches(r: number): BalloonSizeInches {
  if (r <= 14) return 5;
  if (r <= 18) return 7;
  if (r <= 21) return 9;
  if (r <= 25) return 10;
  if (r <= 32) return 12;
  if (r <= 39) return 16;
  if (r <= 48) return 18;
  return 24;
}

interface ExtraPieceOpts {
  shape?: BalloonShape;
  rot?: number;
  finish?: BalloonFinish;
  glitterColor?: string;
  showKnot?: boolean;
  stringTo?: { x: number; y: number };
  taper?: number;
}

function createAnatomyBuilder(
  palette: BalloonPaletteConfig,
  dx: number = 0,
  dy: number = 0,
  prefix: string = 'p'
) {
  const pieces: BalloonPiece[] = [];
  let seq = 1;

  const resolveFinish = (slot: BalloonSlot, override?: BalloonFinish): BalloonFinish => {
    if (override) return override;
    if (slot !== 'custom' && palette.finishes && palette.finishes[slot]) {
      return palette.finishes[slot]!;
    }
    return 'satin';
  };

  const add = (
    x: number,
    y: number,
    rOrSize: number,
    slot: BalloonSlot,
    z: number,
    extra: ExtraPieceOpts = {},
    isInches: boolean = false
  ) => {
    const sizeInches = isInches ? (rOrSize as BalloonSizeInches) : radiusToInches(rOrSize);
    const shape = extra.shape ?? 'round';
    const px = Math.round(x + dx);
    const py = Math.round(y + dy);
    const rot = extra.rot !== undefined ? Math.round(extra.rot) : ((seq * 13) % 21) - 10;
    pieces.push({
      id: `${prefix}${seq++}`,
      x: px,
      y: py,
      z: Math.round(z),
      sizeInches,
      shape,
      slot,
      finish: resolveFinish(slot, extra.finish),
      ...(extra.glitterColor ? { glitterColor: extra.glitterColor } : {}),
      rotation: rot,
      taper: extra.taper ?? (extra.showKnot ? 0.16 : 0.05),
      ...(extra.showKnot ? { showKnot: true } : {}),
      ...(extra.stringTo
        ? { stringTo: { x: Math.round(extra.stringTo.x + dx), y: Math.round(extra.stringTo.y + dy) } }
        : {})
    });
  };

  const tuft = (
    cx: number,
    cy: number,
    slot: BalloonSlot,
    baseZ: number,
    offsets: [number, number, number, number][]
  ) => {
    offsets.forEach(([ox, oy, r, dz], i) => {
      add(cx + ox, cy + oy, r, slot, baseZ + dz, { rot: (i - 2) * 8 });
    });
  };

  return { pieces, add, tuft };
}

function measureDimensionsCm(pieces: BalloonPiece[]): { widthCm: number; heightCm: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pieces) {
    const r = RADIUS_MAP[p.sizeInches] || 28;
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
    if (p.stringTo) {
      minX = Math.min(minX, p.stringTo.x);
      maxX = Math.max(maxX, p.stringTo.x);
      minY = Math.min(minY, p.stringTo.y);
      maxY = Math.max(maxY, p.stringTo.y);
    }
  }
  const bw = isFinite(minX) ? maxX - minX + 36 : 100;
  const bh = isFinite(minY) ? maxY - minY + 36 : 100;
  return {
    widthCm: Math.round(bw * CM_PER_PX),
    heightCm: Math.round(bh * CM_PER_PX)
  };
}

function makeTemplate(cfg: {
  id: string;
  name: string;
  description: string;
  category: BalloonTemplateCategory;
  recommendedBackdrop: BackdropGuideMode;
  palette: BalloonPaletteConfig;
  pieces: BalloonPiece[];
}): BalloonModelTemplate {
  const { widthCm, heightCm } = measureDimensionsCm(cfg.pieces);
  return {
    id: cfg.id,
    name: cfg.name,
    description: cfg.description,
    category: cfg.category,
    recommendedBackdrop: cfg.recommendedBackdrop,
    palette: cfg.palette,
    pieces: cfg.pieces,
    defaultWidthCm: widthCm,
    defaultHeightCm: heightCm
  };
}

// ============================================================================
// 1. MEIO ARCO PAINEL REDONDO (modelo-demi-arco) — Ø 1,50 m (cx=185, cy=289)
// ============================================================================
function buildDemiArcoPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  // Alinhamento preciso no guia Painel Redondo Ø 1,50 m (dx=-43, dy=+34)
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -43, 34, 'dm');

  // Camada traseira de fechamento (zero frestas!)
  add(126, 368, 28, 'D', -16);
  add(102, 294, 28, 'A', -16);
  add(114, 206, 28, 'D', -16);
  add(176, 128, 30, 'D', -16);
  add(254, 92, 28, 'D', -16);
  add(310, 110, 22, 'B', -14);
  add(184, 424, 24, 'B', -14);

  // Coroa externa (7 balões grandes 16"–18")
  add(112, 386, 43, 'A', 4);
  add(78, 308, 43, 'B', 2);
  add(74, 226, 45, 'D', 0);
  add(112, 150, 44, 'B', 4);
  add(194, 98, 45, 'A', 8);
  add(264, 104, 35, 'B', 6);
  add(304, 86, 27, 'A', 2);

  // Fileira interna triangular
  add(126, 336, 29, 'D', 12);
  add(162, 362, 27, 'B', 14);
  add(176, 320, 26, 'B', 10);
  add(140, 298, 24, 'D', 12);
  add(116, 270, 31, 'A', 14);
  add(172, 272, 25, 'D', 8);
  add(144, 232, 25, 'B', 12);
  add(136, 196, 29, 'A', 14);
  add(176, 174, 26, 'D', 10);
  add(194, 152, 31, 'B', 16);
  add(242, 148, 27, 'D', 14);
  add(284, 148, 28, 'A', 10);

  // Ponta superior direita embicada
  add(324, 118, 28, 'D', 14);
  add(344, 102, 19, 'B', 8);
  add(350, 130, 18, 'A', 6);
  add(366, 112, 13, 'C', 4);
  add(364, 96, 12, 'A', 2);

  // Ponta inferior direita embicada
  add(162, 412, 32, 'D', 14);
  add(202, 392, 28, 'A', 12);
  add(220, 424, 25, 'B', 10);
  add(248, 412, 21, 'D', 12);
  add(266, 426, 16, 'A', 8);
  add(280, 418, 12, 'C', 6);
  add(278, 434, 11, 'D', 4);

  // 6 Tufos monocromáticos 5" nos vãos internos
  tuft(194, 386, 'C', 26, [[-9, -6, 13, 2], [8, -7, 13, 4], [-1, 6, 13, 6], [13, 4, 12, 3], [-11, 7, 11, 1]]);
  tuft(166, 322, 'B', 26, [[-9, -7, 13, 4], [8, -5, 13, 6], [-3, 7, 13, 3], [10, 7, 12, 2]]);
  tuft(154, 276, 'C', 26, [[-9, -5, 13, 4], [6, -8, 13, 6], [13, 4, 12, 3], [-2, 7, 13, 5]]);
  tuft(172, 212, 'B', 26, [[-9, -6, 13, 4], [6, -9, 13, 2], [11, 4, 13, 5], [-2, 8, 13, 6], [-12, 7, 11, 1]]);
  tuft(216, 166, 'C', 26, [[-9, -6, 13, 5], [8, -7, 13, 3], [-2, 7, 13, 6], [11, 5, 12, 4], [-12, 6, 11, 1]]);
  tuft(284, 130, 'B', 26, [[-9, -7, 13, 4], [6, -9, 13, 6], [13, 2, 12, 3], [0, 6, 13, 5], [-11, 6, 11, 2]]);

  return pieces;
}

// ============================================================================
// 2. ARCO ORGÂNICO EM L (modelo-arco-l-luxo) — Painel Romano (left=89, floor=510)
// ============================================================================
function buildArcoLPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -4, 46, 'al');

  // Traseiros de fechamento
  add(118, 420, 32, 'D', -16);
  add(102, 342, 32, 'A', -16);
  add(102, 266, 32, 'D', -16);
  add(110, 186, 32, 'B', -16);
  add(168, 128, 32, 'D', -16);
  add(246, 126, 28, 'A', -16);
  add(308, 126, 22, 'D', -14);

  // Base firme assentada no piso (y = 510)
  add(70, 422, 42, 'A', 4);
  add(118, 408, 42, 'D', 6);
  add(164, 426, 32, 'B', 10);
  add(198, 438, 23, 'D', 12);
  add(222, 446, 16, 'A', 8);
  add(236, 450, 11, 'C', 6);
  add(94, 446, 27, 'B', 14);
  add(142, 444, 28, 'A', 14);

  // Coluna esquerda externa (5 grandes 16"–18")
  add(76, 346, 43, 'B', 2);
  add(72, 270, 44, 'A', 0);
  add(80, 192, 43, 'D', 4);
  add(118, 124, 45, 'A', 8);
  add(192, 100, 43, 'B', 6);
  add(258, 108, 36, 'D', 4);

  // Fileira interna encorpada
  add(124, 368, 31, 'A', 12);
  add(130, 320, 31, 'D', 14);
  add(122, 278, 30, 'B', 12);
  add(126, 234, 31, 'A', 14);
  add(130, 186, 31, 'D', 12);
  add(162, 162, 30, 'B', 14);
  add(202, 152, 30, 'A', 14);
  add(246, 148, 28, 'C', 12);
  add(288, 142, 26, 'A', 10);

  // Braço horizontal direito embicado
  add(304, 114, 28, 'A', 8);
  add(328, 134, 24, 'D', 12);
  add(350, 118, 19, 'B', 8);
  add(366, 130, 15, 'A', 6);
  add(378, 120, 11, 'C', 4);

  // 5 Tufos monocromáticos 5" nos vãos internos
  tuft(156, 392, 'C', 24, [[-9, -6, 13, 3], [8, -7, 13, 5], [-1, 6, 13, 6], [12, 4, 11, 2]]);
  tuft(148, 318, 'B', 24, [[-8, -7, 12, 4], [8, -5, 13, 6], [-2, 7, 12, 3], [10, 6, 11, 2]]);
  tuft(148, 244, 'C', 24, [[-9, -6, 13, 4], [7, -7, 13, 6], [12, 4, 12, 3], [-2, 7, 12, 5]]);
  tuft(172, 174, 'B', 24, [[-9, -6, 13, 4], [7, -8, 13, 5], [12, 4, 12, 3], [-2, 7, 13, 6]]);
  tuft(266, 146, 'C', 24, [[-8, -6, 12, 4], [7, -7, 13, 6], [12, 3, 11, 3], [-1, 6, 12, 5]]);

  return pieces;
}

// ============================================================================
// 3. CASCATA LATERAL PAINEL ROMANO (modelo-cascata-romana)
// ============================================================================
function buildCascataRomanaPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -16, 42, 'cr');

  // Traseiros sólidos (ombro superior 100% fechado)
  add(142, 412, 30, 'D', -16);
  add(144, 326, 30, 'B', -16);
  add(148, 236, 30, 'D', -16);
  add(152, 166, 30, 'A', -16);
  add(196, 134, 26, 'D', -14);

  // Base assentada + ponta direita embicada
  add(102, 422, 38, 'A', 4);
  add(148, 432, 34, 'D', 10);
  add(190, 438, 26, 'B', 8);
  add(218, 446, 18, 'A', 6);
  add(234, 450, 12, 'C', 4);

  // Coroa externa vertical
  add(108, 354, 43, 'B', 2);
  add(104, 276, 44, 'D', 0);
  add(114, 198, 42, 'A', 4);
  add(156, 128, 41, 'B', 6);

  // Fileira interna triangular
  add(156, 382, 29, 'A', 12);
  add(168, 336, 30, 'D', 14);
  add(154, 284, 28, 'A', 12);
  add(164, 236, 29, 'B', 14);
  add(158, 186, 29, 'D', 12);
  add(192, 158, 29, 'A', 14);

  // Ponta superior embicada acompanhando a curva romana
  add(208, 114, 31, 'D', 8);
  add(238, 134, 25, 'B', 12);
  add(254, 110, 21, 'A', 6);
  add(274, 122, 16, 'C', 10);
  add(288, 114, 12, 'B', 6);

  // 4 Tufos monocromáticos 5" nos vãos internos
  tuft(184, 396, 'C', 24, [[-8, -6, 12, 3], [8, -6, 13, 5], [-1, 6, 12, 6], [11, 4, 11, 2]]);
  tuft(180, 304, 'A', 24, [[-8, -6, 13, 4], [7, -7, 12, 6], [-2, 7, 13, 3], [10, 5, 11, 2]]);
  tuft(184, 212, 'C', 24, [[-9, -6, 12, 4], [7, -7, 13, 6], [11, 4, 12, 3], [-2, 7, 12, 5]]);
  tuft(224, 146, 'B', 24, [[-8, -6, 12, 4], [7, -6, 12, 6], [11, 3, 11, 3], [-1, 6, 12, 5]]);

  return pieces;
}

// ============================================================================
// 4. ARCO COMPLETO / PORTAL ORGÂNICO (modelo-arco-duplo) — Piso a Piso
// ============================================================================
function buildPortalPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -45, 52, 'pt');

  // Traseiros sólidos ao longo de todo o portal
  add(88, 380, 32, 'D', -16);
  add(94, 344, 30, 'B', -16);
  add(86, 296, 32, 'A', -16);
  add(98, 214, 32, 'B', -16);
  add(142, 146, 32, 'D', -16);
  add(230, 120, 32, 'A', -16);
  add(318, 146, 32, 'D', -16);
  add(362, 214, 32, 'B', -16);
  add(374, 296, 32, 'A', -16);
  add(366, 344, 30, 'A', -16);
  add(372, 380, 32, 'D', -16);

  // Coroa externa (11 balões grandes 16"–18")
  add(66, 416, 42, 'A', 4);
  add(60, 340, 43, 'B', 2);
  add(64, 260, 44, 'D', 0);
  add(90, 180, 45, 'A', 4);
  add(152, 118, 44, 'B', 6);
  add(230, 96, 44, 'D', 4);
  add(308, 118, 44, 'A', 6);
  add(370, 180, 45, 'B', 4);
  add(396, 260, 44, 'D', 0);
  add(400, 340, 43, 'A', 2);
  add(394, 416, 42, 'B', 4);

  // Fileira interna encorpada e contínua
  add(112, 424, 31, 'D', 12);
  add(110, 374, 30, 'A', 10);
  add(106, 320, 31, 'D', 12);
  add(112, 268, 30, 'B', 14);
  add(124, 216, 31, 'D', 12);
  add(156, 170, 31, 'A', 14);
  add(202, 146, 30, 'B', 12);
  add(258, 146, 30, 'A', 12);
  add(304, 170, 31, 'D', 14);
  add(336, 216, 31, 'A', 12);
  add(348, 268, 30, 'B', 14);
  add(354, 320, 31, 'D', 12);
  add(350, 374, 30, 'B', 10);
  add(348, 424, 31, 'D', 12);

  // Acabamento embicado das bases no piso
  add(142, 438, 22, 'B', 8);
  add(164, 446, 15, 'A', 6);
  add(318, 438, 22, 'A', 8);
  add(296, 446, 15, 'B', 6);

  // 6 Tufos monocromáticos 5" nos vãos internos
  tuft(126, 348, 'C', 24, [[-8, -6, 12, 4], [7, -6, 13, 6], [-2, 6, 12, 3], [10, 5, 11, 2]]);
  tuft(136, 238, 'B', 24, [[-8, -6, 13, 4], [7, -7, 12, 6], [11, 4, 12, 3], [-2, 7, 12, 5]]);
  tuft(188, 156, 'C', 24, [[-8, -6, 12, 4], [7, -7, 13, 6], [11, 3, 11, 3], [-1, 6, 12, 5]]);
  tuft(274, 156, 'A', 24, [[-8, -6, 12, 4], [7, -7, 13, 6], [11, 3, 11, 3], [-1, 6, 12, 5]]);
  tuft(324, 238, 'C', 24, [[-8, -6, 13, 4], [7, -7, 12, 6], [11, 4, 12, 3], [-2, 7, 12, 5]]);
  tuft(334, 348, 'B', 24, [[-8, -6, 12, 4], [7, -6, 13, 6], [-2, 6, 12, 3], [10, 5, 11, 2]]);

  return pieces;
}

// ============================================================================
// 5. CASCATA DE MESA & CHÃO (modelo-cascata-mesa) — Pegue e Monte
// ============================================================================
function buildCascataMesaPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -30, 86, 'cm');

  // Traseiros sólidos fechando toda a diagonal
  add(244, 206, 28, 'D', -16);
  add(210, 232, 28, 'B', -16);
  add(186, 258, 30, 'A', -16);
  add(162, 314, 30, 'D', -16);
  add(154, 372, 28, 'B', -16);

  // Ponta superior direita embicada
  add(304, 174, 12, 'C', 4);
  add(290, 184, 17, 'A', 8);
  add(272, 174, 21, 'D', 6);
  add(266, 200, 24, 'B', 12);

  // Fileira externa esquerda (4 grandes em diagonal)
  add(232, 188, 37, 'A', 4);
  add(184, 232, 40, 'D', 2);
  add(146, 294, 41, 'A', 0);
  add(118, 362, 40, 'D', 4);

  // Fileira interna direita encorpada
  add(232, 232, 30, 'D', 12);
  add(214, 272, 31, 'A', 14);
  add(186, 314, 32, 'B', 12);
  add(176, 356, 31, 'A', 14);
  add(156, 392, 30, 'D', 14);

  // Ponta inferior direita embicada no chão
  add(196, 398, 24, 'B', 10);
  add(224, 408, 17, 'A', 8);
  add(242, 412, 12, 'C', 6);

  // 3 Tufos monocromáticos 5" nos vãos frontais
  tuft(244, 224, 'C', 24, [[-8, -5, 12, 3], [7, -6, 12, 5], [-1, 6, 12, 6], [10, 3, 11, 2]]);
  tuft(196, 298, 'C', 24, [[-8, -5, 12, 4], [7, -6, 12, 6], [-2, 6, 12, 3], [11, 4, 11, 2]]);
  tuft(180, 380, 'C', 24, [[-8, -5, 12, 4], [7, -5, 12, 6], [-1, 6, 12, 5], [10, 4, 10, 2]]);

  return pieces;
}

// ============================================================================
// 6. MINI CACHO ORGÂNICO DE APOIO (modelo-mini-cacho)
// ============================================================================
function buildMiniCachoPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -10, 104, 'mc');

  add(152, 344, 26, 'D', -16);
  add(188, 356, 26, 'D', -16);
  add(202, 296, 24, 'A', -16);

  // Base assentada no chão
  add(140, 366, 34, 'A', 4);
  add(186, 374, 31, 'D', 10);
  add(228, 382, 24, 'B', 8);
  add(254, 390, 16, 'A', 6);
  add(268, 394, 11, 'C', 4);

  // Corpo diagonal compacto
  add(160, 312, 37, 'B', 2);
  add(206, 328, 28, 'A', 12);
  add(196, 274, 29, 'D', 6);
  add(226, 292, 23, 'B', 10);

  // Topo embicado limpo
  add(218, 242, 21, 'A', 8);
  add(240, 260, 16, 'D', 10);
  add(236, 224, 14, 'B', 6);
  add(248, 212, 10, 'C', 4);

  // 2 Tufos monocromáticos 5"
  tuft(214, 356, 'C', 24, [[-7, -5, 11, 3], [7, -6, 12, 5], [-1, 6, 11, 6], [10, 3, 10, 2]]);
  tuft(220, 278, 'C', 24, [[-7, -5, 11, 4], [6, -6, 11, 6], [-1, 5, 11, 5]]);

  return pieces;
}

// ============================================================================
// 7. MINI ARCO DE MESA (modelo-mini-arco-mesa) — Aro Pegue e Monte
// ============================================================================
function buildMiniArcoMesaPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -12, -6, 'ma');

  // Traseiros fechando toda a curva
  add(138, 290, 28, 'D', -16);
  add(132, 218, 28, 'A', -16);
  add(156, 166, 28, 'B', -14);
  add(186, 164, 28, 'D', -16);
  add(252, 166, 26, 'B', -16);

  // Ponta inferior esquerda embicada (apoia na mesa y=356)
  add(176, 352, 11, 'C', 4);
  add(162, 346, 15, 'A', 8);
  add(146, 332, 20, 'D', 10);

  // 5 balões externos desenhando meia-lua limpa
  add(118, 306, 32, 'A', 4);
  add(106, 246, 34, 'B', 2);
  add(128, 186, 35, 'D', 0);
  add(186, 146, 35, 'A', 6);
  add(244, 150, 30, 'B', 4);

  // Fileira interna encaixada em triângulo
  add(154, 292, 24, 'D', 12);
  add(144, 244, 24, 'A', 14);
  add(164, 200, 25, 'B', 12);
  add(206, 182, 24, 'D', 14);
  add(252, 182, 22, 'A', 10);

  // Ponta superior direita embicada
  add(282, 162, 21, 'D', 12);
  add(300, 174, 15, 'B', 8);
  add(312, 164, 11, 'C', 6);

  // 3 Tufos monocromáticos 5" nos vãos internos
  tuft(166, 274, 'C', 24, [[-7, -5, 10, 3], [6, -6, 11, 5], [-1, 5, 10, 6], [9, 3, 9, 2]]);
  tuft(182, 202, 'C', 24, [[-7, -5, 10, 4], [6, -6, 11, 6], [-1, 5, 10, 5]]);
  tuft(244, 174, 'C', 24, [[-6, -5, 10, 4], [6, -5, 10, 6], [0, 5, 10, 5]]);

  return pieces;
}

// ============================================================================
// 8. GUIRLANDA ORGÂNICA DE TOPO (modelo-guirlanda-suspensa)
// ============================================================================
function buildGuirlandaTopoPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -55, -66, 'gt');

  // Traseiros fechando todo o centro
  add(138, 222, 28, 'D', -16);
  add(226, 210, 30, 'B', -16);
  add(316, 222, 28, 'D', -16);

  // Ponta esquerda embicada
  add(52, 248, 12, 'C', 4);
  add(66, 240, 17, 'A', 8);
  add(84, 248, 22, 'D', 10);

  // Coroa superior (5 balões grandes em arco suave)
  add(108, 214, 36, 'A', 4);
  add(174, 192, 42, 'D', 2);
  add(246, 188, 43, 'B', 6);
  add(316, 198, 39, 'A', 4);
  add(372, 218, 31, 'D', 2);

  // Fileira inferior encaixada em triângulos
  add(134, 248, 28, 'B', 12);
  add(188, 244, 30, 'A', 14);
  add(244, 244, 30, 'D', 12);
  add(298, 244, 29, 'B', 14);
  add(348, 246, 25, 'A', 10);

  // Ponta direita embicada
  add(394, 238, 20, 'B', 10);
  add(414, 246, 15, 'A', 8);
  add(428, 242, 11, 'C', 4);

  // 3 Tufos monocromáticos 5" nos vãos frontais
  tuft(156, 236, 'C', 24, [[-8, -5, 11, 3], [7, -6, 12, 5], [-1, 6, 11, 6], [10, 3, 10, 2]]);
  tuft(234, 232, 'C', 24, [[-8, -5, 12, 4], [7, -6, 12, 6], [-1, 6, 11, 5], [10, 3, 10, 2]]);
  tuft(326, 236, 'C', 24, [[-8, -5, 11, 4], [7, -6, 11, 6], [-1, 6, 11, 5]]);

  return pieces;
}

// ============================================================================
// 9. MINI GUIRLANDA DE MESA (modelo-mini-guirlanda-mesa) — Compacta Pegue e Monte
// ============================================================================
function buildMiniGuirlandaMesaPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  // Compacta sobre tampo de mesa/cilindro (cx=185, y≈324..364)
  const { pieces, add, tuft } = createAnatomyBuilder(palette, 0, 0, 'mg');

  // Traseiros
  add(124, 344, 21, 'D', -16);
  add(185, 336, 23, 'B', -16);
  add(246, 344, 21, 'D', -16);

  // Ponta esquerda embicada
  add(66, 360, 12, 'C', 4);
  add(80, 354, 17, 'A', 8);

  // Coroa superior (5 balões 10"–12")
  add(102, 340, 23, 'A', 4);
  add(142, 326, 28, 'D', 2);
  add(188, 324, 28, 'B', 6);
  add(234, 330, 28, 'A', 4);
  add(272, 342, 23, 'D', 2);

  // Fileira inferior triangular
  add(120, 358, 21, 'B', 12);
  add(158, 356, 23, 'A', 14);
  add(196, 356, 23, 'D', 12);
  add(234, 356, 21, 'B', 14);
  add(266, 358, 17, 'A', 10);

  // Ponta direita embicada
  add(290, 354, 17, 'B', 8);
  add(304, 360, 12, 'C', 4);

  // 2 Tufos monocromáticos 5"
  tuft(144, 348, 'C', 24, [[-7, -4, 12, 3], [7, -5, 12, 5], [0, 5, 12, 6]]);
  tuft(222, 348, 'C', 24, [[-7, -4, 12, 4], [7, -5, 12, 6], [0, 5, 12, 5]]);

  return pieces;
}

// ============================================================================
// 10. BUQUÊ FLUTUANTE / VARETA (modelo-buque-helio) — Coração Foil + Fitilhos
// ============================================================================
function buildHeliumBouquetPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add } = createAnatomyBuilder(palette, -15, 69, 'bq');
  const tie = { x: 200, y: 396 };

  // Base pesinho redondinha assentada no piso (y = 510)
  add(178, 416, 21, 'A', -4, { rot: -8 });
  add(222, 416, 21, 'B', -2, { rot: 8 });
  add(192, 420, 21, 'D', 6, { rot: -3 });
  add(210, 420, 21, 'A', 8, { rot: 4 });
  add(186, 398, 12, 'C', 16, { rot: -6 });
  add(214, 398, 12, 'C', 18, { rot: 6 });
  add(198, 393, 12, 'D', 22, { rot: 0 });

  // Copa flutuante escalonada com nós e fitilhos
  add(150, 206, 28, 'D', -6, { rot: -12, showKnot: true, stringTo: { ...tie } });
  add(250, 198, 28, 'A', -4, { rot: 13, showKnot: true, stringTo: { ...tie } });
  add(138, 268, 23, 'A', 4, { rot: -15, showKnot: true, stringTo: { ...tie } });
  add(256, 262, 23, 'B', 6, { rot: 14, showKnot: true, stringTo: { ...tie } });
  add(186, 248, 28, 'D', 12, { rot: -4, showKnot: true, stringTo: { ...tie } });
  add(224, 296, 23, 'C', 18, { shape: 'orbz', finish: 'chrome', rot: 7, showKnot: true, stringTo: { ...tie } });
  add(202, 128, 42, 'C', 26, { shape: 'heart', finish: 'chrome', rot: 2, showKnot: true, stringTo: { ...tie } });

  return pieces;
}

// ============================================================================
// 11. CENTRO DE MESA COM ESTRELA (modelo-buque-mesa) — Sobre Cilindro 80 cm
// ============================================================================
function buildTabletopStarBouquetPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const cx = 185;
  const tableY = 356;
  const tie = { x: cx, y: tableY - 26 };
  const { pieces, add } = createAnatomyBuilder(palette, 0, 0, 'tb');

  // Base compacta 5" sobre o tampo da mesa/cilindro
  add(cx - 15, tableY - 12, 5, 'A', -4, { rot: -8 }, true);
  add(cx + 15, tableY - 12, 5, 'B', -2, { rot: 8 }, true);
  add(cx - 5, tableY - 10, 5, 'D', 6, { rot: -3 }, true);
  add(cx + 6, tableY - 10, 5, 'A', 8, { rot: 4 }, true);
  add(cx, tableY - 22, 5, 'C', 16, { rot: 0 }, true);

  // Copa escalonada com Estrela Mylar 18" + Orbz 4D + Látex Glitter
  add(cx - 34, tableY - 96, 9, 'A', -6, { rot: -14, showKnot: true, stringTo: { ...tie } }, true);
  add(cx + 34, tableY - 92, 9, 'B', -4, { rot: 14, showKnot: true, stringTo: { ...tie } }, true);
  add(cx - 14, tableY - 70, 7, 'D', 8, { finish: 'glitter', glitterColor: palette.C, rot: -8, showKnot: true, stringTo: { ...tie } }, true);
  add(cx + 18, tableY - 68, 7, 'C', 10, { shape: 'orbz', finish: 'chrome', rot: 8, showKnot: true, stringTo: { ...tie } }, true);
  add(cx, tableY - 138, 18, 'C', 22, { shape: 'star', finish: 'chrome', rot: -3, showKnot: true, stringTo: { ...tie } }, true);

  return pieces;
}

// ============================================================================
// 12. ARRANJO ORGÂNICO DE CHÃO (modelo-cluster-chao) — Onda baixa assentada
// ============================================================================
function buildClusterChaoPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, 0, 0, 'ch');

  // Traseiros de fechamento
  add(92, 476, 28, 'D', -16);
  add(156, 474, 28, 'A', -16);
  add(226, 480, 25, 'D', -16);

  // Coroa superior baixa em onda (4 grandes 16"–18" descendo p/ direita)
  add(64, 466, 37, 'A', 4);
  add(124, 456, 42, 'B', 6);
  add(188, 464, 37, 'D', 2);
  add(244, 476, 28, 'A', 4);

  // Fileira frontal apoiada no piso (y = 510)
  add(42, 490, 21, 'B', 10);
  add(86, 484, 28, 'D', 14);
  add(136, 486, 28, 'A', 12);
  add(182, 488, 25, 'B', 14);
  add(224, 490, 23, 'D', 12);
  add(262, 494, 21, 'B', 10);

  // Pontas embicadas esquerda e direita
  add(24, 498, 12, 'C', 6);
  add(288, 496, 17, 'A', 8);
  add(306, 498, 12, 'C', 6);

  // 3 Tufos monocromáticos 5" nos vãos frontais
  tuft(106, 478, 'C', 24, [[-8, -5, 12, 3], [7, -6, 12, 5], [-1, 6, 12, 6], [10, 3, 11, 2]]);
  tuft(168, 482, 'C', 24, [[-8, -5, 12, 4], [7, -6, 12, 6], [-1, 6, 12, 5]]);
  tuft(238, 486, 'C', 24, [[-7, -5, 11, 4], [7, -5, 11, 6], [0, 5, 11, 5]]);

  return pieces;
}

// ============================================================================
// 13. NUVEM ORGÂNICA AÉREA (modelo-nuvem-suspensa) — Fofa em 2 camadas reais
// ============================================================================
function buildNuvemPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const { pieces, add, tuft } = createAnatomyBuilder(palette, 0, 0, 'nv');

  // Traseiros sólidos
  add(118, 206, 28, 'D', -16);
  add(185, 198, 30, 'B', -16);
  add(252, 206, 28, 'D', -16);

  // 5 lóbulos fofos 16"–18" formando a silhueta de nuvem
  add(82, 212, 36, 'A', 4);
  add(136, 182, 41, 'D', 6);
  add(196, 174, 43, 'B', 8);
  add(256, 186, 39, 'A', 6);
  add(296, 214, 30, 'D', 4);

  // Barriga inferior orgânica encaixada em triângulo
  add(60, 228, 21, 'B', 10);
  add(102, 234, 28, 'D', 14);
  add(152, 234, 29, 'A', 12);
  add(202, 236, 29, 'D', 14);
  add(250, 234, 28, 'B', 12);
  add(290, 232, 23, 'A', 10);
  add(314, 224, 17, 'B', 8);

  // 3 Tufos monocromáticos 5" nos vãos
  tuft(126, 220, 'C', 24, [[-8, -5, 12, 3], [7, -6, 12, 5], [-1, 6, 12, 6], [10, 3, 11, 2]]);
  tuft(188, 218, 'C', 24, [[-8, -5, 12, 4], [7, -6, 12, 6], [-1, 6, 12, 5], [10, 3, 11, 2]]);
  tuft(254, 220, 'C', 24, [[-7, -5, 11, 4], [7, -5, 11, 6], [0, 5, 11, 5]]);

  return pieces;
}

// ============================================================================
// 14. MOLDURA PAINEL REDONDO 240° (modelo-moldura-redonda) — Ø 1,50 m
// ============================================================================
function buildMolduraRedondaPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  // Parte da anatomia exata do Meio Arco (cx=185, cy=289, r=144) e estende limpo até o ombro direito!
  const { pieces, add, tuft } = createAnatomyBuilder(palette, -43, 34, 'mr');

  // Traseiros contínuos ao longo dos 240°
  add(126, 368, 28, 'D', -16);
  add(102, 294, 28, 'A', -16);
  add(114, 206, 28, 'D', -16);
  add(176, 128, 30, 'D', -16);
  add(254, 96, 28, 'B', -16);
  add(324, 134, 28, 'D', -16);
  add(344, 174, 28, 'B', -16);
  add(358, 204, 28, 'A', -16);
  add(360, 274, 28, 'D', -14);

  // Coroa externa (10 balões grandes abraçando 240° do aro)
  add(112, 386, 42, 'A', 4);
  add(78, 308, 43, 'B', 2);
  add(74, 226, 44, 'D', 0);
  add(112, 150, 44, 'B', 4);
  add(190, 98, 44, 'A', 8);
  add(266, 98, 42, 'D', 6);
  add(336, 134, 42, 'B', 4);
  add(376, 204, 41, 'A', 2);
  add(382, 280, 36, 'D', 4);

  // Fileira interna triangular
  add(126, 336, 28, 'D', 12);
  add(162, 362, 27, 'B', 14);
  add(140, 298, 24, 'D', 12);
  add(116, 270, 30, 'A', 14);
  add(144, 232, 25, 'B', 12);
  add(136, 196, 29, 'A', 14);
  add(176, 168, 26, 'D', 10);
  add(200, 148, 30, 'B', 16);
  add(252, 142, 28, 'A', 14);
  add(298, 158, 28, 'D', 12);
  add(332, 196, 28, 'B', 14);
  add(342, 246, 27, 'A', 12);
  add(344, 294, 25, 'D', 12);

  // Ponta inferior esquerda embicada
  add(162, 412, 30, 'D', 14);
  add(202, 404, 24, 'A', 12);
  add(228, 424, 19, 'B', 8);
  add(248, 420, 13, 'C', 6);

  // Ponta direita embicada descendo no ombro direito
  add(368, 330, 24, 'B', 10);
  add(352, 356, 18, 'A', 8);
  add(346, 376, 13, 'C', 6);

  // 6 Tufos monocromáticos 5" nos vãos internos
  tuft(172, 334, 'C', 26, [[-8, -6, 12, 3], [8, -6, 12, 5], [-1, 6, 12, 6], [10, 4, 11, 2]]);
  tuft(156, 268, 'B', 26, [[-8, -6, 12, 4], [7, -7, 12, 6], [-2, 6, 12, 3], [10, 5, 11, 2]]);
  tuft(176, 198, 'C', 26, [[-8, -6, 12, 4], [7, -7, 12, 6], [10, 4, 11, 3], [-1, 6, 12, 5]]);
  tuft(238, 154, 'C', 26, [[-8, -6, 12, 4], [7, -6, 12, 6], [-1, 6, 12, 5], [10, 3, 11, 2]]);
  tuft(318, 186, 'B', 26, [[-8, -5, 12, 4], [7, -6, 12, 6], [-1, 6, 12, 5]]);
  tuft(340, 274, 'C', 26, [[-7, -5, 12, 4], [7, -5, 12, 6], [0, 5, 12, 5]]);

  return pieces;
}

// ============================================================================
// 15. COLUNA ORGÂNICA COM BUBBLE 24" (modelo-totem-coluna)
// ============================================================================
function buildColumnWithBubblePieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const cx = 185;
  const floorY = 510;
  const { pieces, add, tuft } = createAnatomyBuilder(palette, 0, 0, 'tc');

  // Traseiros sólidos centrais (coluna esguia sem buracos!)
  add(cx, floorY - 38, 28, 'D', -16);
  add(cx, floorY - 102, 28, 'A', -16);
  add(cx, floorY - 168, 25, 'D', -16);
  add(cx, floorY - 228, 21, 'A', -16);

  // Base firme assentada no chão (y = 510)
  add(cx - 32, floorY - 28, 28, 'A', 4);
  add(cx + 32, floorY - 28, 28, 'B', 4);
  add(cx - 12, floorY - 24, 25, 'D', 12);
  add(cx + 14, floorY - 24, 25, 'A', 14);

  // Camada 2 (meio-baixo)
  add(cx - 30, floorY - 76, 28, 'D', 2);
  add(cx + 30, floorY - 78, 28, 'A', 6);
  add(cx - 4, floorY - 68, 26, 'B', 14);

  // Camada 3 (cintura média)
  add(cx - 26, floorY - 124, 25, 'A', 4);
  add(cx + 26, floorY - 126, 25, 'D', 4);
  add(cx + 4, floorY - 118, 23, 'A', 12);

  // Camada 4 (afunilamento superior)
  add(cx - 22, floorY - 170, 23, 'B', 4);
  add(cx + 22, floorY - 172, 23, 'A', 6);
  add(cx - 2, floorY - 164, 21, 'D', 14);

  // Camada 5 (pescoço conectado ao colarinho, zero fresta!)
  add(cx - 18, floorY - 210, 23, 'A', 6);
  add(cx + 18, floorY - 210, 23, 'D', 8);
  add(cx, floorY - 208, 21, 'B', 14);
  add(cx, floorY - 234, 21, 'A', -10);

  // 2 Tufos monocromáticos 5" cromados na lateral orgânica da coluna
  tuft(cx - 28, floorY - 100, 'C', 24, [[-7, -5, 12, 3], [7, -5, 12, 5], [0, 6, 12, 6]]);
  tuft(cx + 26, floorY - 150, 'C', 24, [[-7, -5, 12, 4], [7, -5, 12, 6], [0, 6, 12, 5]]);

  // Colarinho 5" dourado abraçando exatamente a junção coluna ↔ Bubble 24"
  add(cx - 20, 268, 5, 'C', 32, { rot: -12 }, true);
  add(cx + 20, 268, 5, 'C', 33, { rot: 12 }, true);
  add(cx - 7, 263, 5, 'B', 38, { rot: -4 }, true);
  add(cx + 8, 263, 5, 'D', 39, { rot: 4 }, true);

  // Topo icônico: Balão Bubble Transparente 24" encaixado no colarinho!
  add(cx, 208, 24, 'C', 20, { shape: 'bubble', finish: 'crystal', rot: 0, showKnot: true }, true);

  return pieces;
}

// ============================================================================
// OS 15 MODELOS REALISTAS E POPULARES DO ESTÚDIO DE BALÕES
// ============================================================================

export function buildBalloonStudioTemplates(): BalloonModelTemplate[] {
  const palDemiArco: BalloonPaletteConfig = {
    A: '#a67536',
    B: '#9aa0a8',
    C: '#d4af37',
    D: '#f2eee8',
    E: '#ffffff',
    names: { A: 'Ouro Bronze', B: 'Prata Espelho', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Branco Neve' },
    finishes: { A: 'chrome', B: 'chrome', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palArcoL: BalloonPaletteConfig = {
    A: '#c97a8e',
    B: '#f7dbe1',
    C: '#d4af37',
    D: '#fdfbf7',
    E: '#fbcfe8',
    names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Rosa Bebê' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palCascataRomana: BalloonPaletteConfig = {
    A: '#52796f',
    B: '#84a98c',
    C: '#c99c45',
    D: '#f3ede0',
    E: '#fdfbf7',
    names: { A: 'Verde Eucalipto', B: 'Sálvia Suave', C: 'Ouro Velho', D: 'Areia Nude', E: 'Pérola' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palPortal: BalloonPaletteConfig = {
    A: '#7d9b76',
    B: '#e8b4c4',
    C: '#d4af37',
    D: '#f5efe6',
    E: '#fdfbf7',
    names: { A: 'Verde Sálvia', B: 'Rosa Doce', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Branco Neve' },
    finishes: { A: 'matte', B: 'satin', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palCascataMesa: BalloonPaletteConfig = {
    A: '#b83228',
    B: '#d9534f',
    C: '#c99c45',
    D: '#f8f2ec',
    E: '#18181b',
    names: { A: 'Vermelho Rubi', B: 'Vermelho Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Preto Noite' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'matte' }
  };

  const palMiniCacho: BalloonPaletteConfig = {
    A: '#5b92cc',
    B: '#b3d4f5',
    C: '#c99c45',
    D: '#f4f6f9',
    E: '#ffffff',
    names: { A: 'Azul Celeste', B: 'Azul Bebê', C: 'Ouro Nobre', D: 'Off-White', E: 'Branco Neve' },
    finishes: { A: 'satin', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palMiniArcoMesa: BalloonPaletteConfig = {
    A: '#242428',
    B: '#4a4a52',
    C: '#c99c45',
    D: '#f2efe9',
    E: '#ffffff',
    names: { A: 'Preto Noite', B: 'Cinza Grafite', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Branco Neve' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palGuirlandaTopo: BalloonPaletteConfig = {
    A: '#e8a8bc',
    B: '#c97a8e',
    C: '#c99c45',
    D: '#f7f4f0',
    E: '#fdfbf7',
    names: { A: 'Rosa Doce', B: 'Rosa Quartzo', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Branco Neve' },
    finishes: { A: 'matte', B: 'satin', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palMiniGuirlanda: BalloonPaletteConfig = {
    A: '#c2593a',
    B: '#e8c29e',
    C: '#c99c45',
    D: '#f7f3ec',
    E: '#d97706',
    names: { A: 'Terracota', B: 'Areia Macaron', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Caramelo Nude' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'matte', E: 'matte' }
  };

  const palBuque: BalloonPaletteConfig = {
    A: '#c97a8e',
    B: '#f4c6d4',
    C: '#c99c45',
    D: '#f8f2f4',
    E: '#f8b4d9',
    names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Rosa Doce' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'matte' }
  };

  const palBuqueMesa: BalloonPaletteConfig = {
    A: '#60a5fa',
    B: '#bfdbfe',
    C: '#d4af37',
    D: '#fdfbf7',
    E: '#93c5fd',
    names: { A: 'Azul Celeste', B: 'Azul Bebê', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Azul Céu' },
    finishes: { A: 'satin', B: 'matte', C: 'chrome', D: 'satin', E: 'satin' }
  };

  const palClusterChao: BalloonPaletteConfig = {
    A: '#c2410c',
    B: '#d97706',
    C: '#d4af37',
    D: '#fed7aa',
    E: '#fdfbf7',
    names: { A: 'Terracota', B: 'Caramelo Nude', C: 'Ouro Nobre', D: 'Areia Macaron', E: 'Off-White' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palNuvem: BalloonPaletteConfig = {
    A: '#fdfbf7',
    B: '#bfdbfe',
    C: '#d4af37',
    D: '#ffffff',
    E: '#f7dbe1',
    names: { A: 'Off-White Pérola', B: 'Azul Bebê', C: 'Ouro Nobre', D: 'Branco Neve', E: 'Blush Suave' },
    finishes: { A: 'matte', B: 'satin', C: 'chrome', D: 'matte', E: 'matte' }
  };

  const palMolduraRedonda: BalloonPaletteConfig = {
    A: '#60a5fa',
    B: '#bfdbfe',
    C: '#cbd5e1',
    D: '#ffffff',
    E: '#1e40af',
    names: { A: 'Azul Celeste', B: 'Azul Bebê', C: 'Prata Espelho', D: 'Branco Neve', E: 'Azul Real' },
    finishes: { A: 'satin', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };

  const palTotemColuna: BalloonPaletteConfig = {
    A: '#18181b',
    B: '#d4af37',
    C: '#d4af37',
    D: '#fdfbf7',
    E: '#52525b',
    names: { A: 'Preto Noite', B: 'Ouro Nobre', C: 'Ouro Cromo', D: 'Off-White Pérola', E: 'Chumbo' },
    finishes: { A: 'matte', B: 'chrome', C: 'chrome', D: 'matte', E: 'matte' }
  };

  return [
    makeTemplate({
      id: 'modelo-demi-arco',
      name: 'Meio Arco Painel Redondo',
      description: 'Desconstruído real que abraça o painel redondo Ø 1,50 m com pontas embicadas e tufos de 5".',
      category: 'paineis',
      recommendedBackdrop: 'redondo',
      palette: palDemiArco,
      pieces: buildDemiArcoPieces(palDemiArco)
    }),
    makeTemplate({
      id: 'modelo-arco-l-luxo',
      name: 'Arco Orgânico em L',
      description: 'Base firme no piso, coluna encorpada e braço superior embicado para painéis romanos e retangulares.',
      category: 'grandes',
      recommendedBackdrop: 'romano',
      palette: palArcoL,
      pieces: buildArcoLPieces(palArcoL)
    }),
    makeTemplate({
      id: 'modelo-cascata-romana',
      name: 'Cascata Lateral (Romano)',
      description: 'Acompanha a lateral e a curva superior do painel romano 1 × 2 m com acabamento leve.',
      category: 'paineis',
      recommendedBackdrop: 'romano',
      palette: palCascataRomana,
      pieces: buildCascataRomanaPieces(palCascataRomana)
    }),
    makeTemplate({
      id: 'modelo-arco-duplo',
      name: 'Arco Completo / Portal',
      description: 'Portal orgânico inteiro de piso a piso com volume equilibrado para entradas e chá revelação.',
      category: 'grandes',
      recommendedBackdrop: 'romano',
      palette: palPortal,
      pieces: buildPortalPieces(palPortal)
    }),
    makeTemplate({
      id: 'modelo-cascata-mesa',
      name: 'Cascata de Mesa & Chão',
      description: 'Clássico Pegue e Monte em diagonal encorpada com tufos metálicos da mesa até o piso.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palCascataMesa,
      pieces: buildCascataMesaPieces(palCascataMesa)
    }),
    makeTemplate({
      id: 'modelo-mini-cacho',
      name: 'Mini Cacho Orgânico',
      description: 'Arranjo compacto e charmoso para pé de cilindro, canto de mesa ou composição secundária.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palMiniCacho,
      pieces: buildMiniCachoPieces(palMiniCacho)
    }),
    makeTemplate({
      id: 'modelo-mini-arco-mesa',
      name: 'Mini Arco de Mesa',
      description: 'Mini arco desconstruído para aro de mesa e kits Pegue e Monte com pontas embicadas.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palMiniArcoMesa,
      pieces: buildMiniArcoMesaPieces(palMiniArcoMesa)
    }),
    makeTemplate({
      id: 'modelo-guirlanda-suspensa',
      name: 'Guirlanda Orgânica de Topo',
      description: 'Guirlanda horizontal leve com pontas embicadas para topo de painéis, paredes e mesas.',
      category: 'paineis',
      recommendedBackdrop: 'romano',
      palette: palGuirlandaTopo,
      pieces: buildGuirlandaTopoPieces(palGuirlandaTopo)
    }),
    makeTemplate({
      id: 'modelo-buque-helio',
      name: 'Buquê Flutuante / Vareta',
      description: 'Clássico buquê com coração metalizado foil, esfera 4D, fitilhos curvos e base de balões.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palBuque,
      pieces: buildHeliumBouquetPieces(palBuque)
    }),
    makeTemplate({
      id: 'modelo-buque-mesa',
      name: 'Centro de Mesa com Estrela',
      description: 'Mini buquê compacto com estrela metalizada 18" e esfera 4D para tampo de cilindros e mesas.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palBuqueMesa,
      pieces: buildTabletopStarBouquetPieces(palBuqueMesa)
    }),
    makeTemplate({
      id: 'modelo-mini-guirlanda-mesa',
      name: 'Mini Guirlanda de Mesa',
      description: 'Guirlanda compacta e delicada ideal para frente de mesa de bolo e kits Pegue e Monte.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palMiniGuirlanda,
      pieces: buildMiniGuirlandaMesaPieces(palMiniGuirlanda)
    }),
    makeTemplate({
      id: 'modelo-cluster-chao',
      name: 'Arranjo Orgânico de Chão',
      description: 'Onda baixa assimétrica assentada no piso para acabamento em frente a painéis e cilindros.',
      category: 'paineis',
      recommendedBackdrop: 'cilindro',
      palette: palClusterChao,
      pieces: buildClusterChaoPieces(palClusterChao)
    }),
    makeTemplate({
      id: 'modelo-nuvem-suspensa',
      name: 'Nuvem Orgânica Aérea',
      description: 'Volume fofo em lóbulos suspensos ideal para teto, chá de bebê e mesversário.',
      category: 'paineis',
      recommendedBackdrop: 'livre',
      palette: palNuvem,
      pieces: buildNuvemPieces(palNuvem)
    }),
    makeTemplate({
      id: 'modelo-moldura-redonda',
      name: 'Moldura Painel Redondo 240°',
      description: 'Contorno orgânico contínuo em 240° abraçando o painel redondo Ø 1,50 m com pontas embicadas.',
      category: 'grandes',
      recommendedBackdrop: 'redondo',
      palette: palMolduraRedonda,
      pieces: buildMolduraRedondaPieces(palMolduraRedonda)
    }),
    makeTemplate({
      id: 'modelo-totem-coluna',
      name: 'Coluna Orgânica com Bubble',
      description: 'Totem esguio moderno com colarinho metálico e balão Bubble transparente 24" no topo.',
      category: 'grandes',
      recommendedBackdrop: 'cilindro',
      palette: palTotemColuna,
      pieces: buildColumnWithBubblePieces(palTotemColuna)
    })
  ];
}
