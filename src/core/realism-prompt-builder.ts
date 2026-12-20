import type { SceneElement } from '../types';

export type RealismLightingPreset = 'warm_hall' | 'natural_day' | 'clean_studio';

export const LIGHTING_PRESET_OPTIONS: ReadonlyArray<{
  id: RealismLightingPreset;
  label: string;
  description: string;
}> = [
  {
    id: 'clean_studio',
    label: 'Foto Neutra',
    description: 'Luz branca equilibrada (estilo catálogo), mantendo as cores mais fiéis ao real.'
  },
  {
    id: 'natural_day',
    label: 'Festa de Dia',
    description: 'Luz clara de dia ou janela aberta, com sombras suaves e clima leve.'
  },
  {
    id: 'warm_hall',
    label: 'Festa à Noite',
    description: 'Luz amarelada e aconchegante de salão, destacando o brilho dos balões e do neon.'
  }
];

function describeSpatialZone(x: number, y: number, stageW: number, stageH: number): string {
  const rx = Math.max(0, Math.min(1, x / Math.max(1, stageW)));
  const ry = Math.max(0, Math.min(1, y / Math.max(1, stageH)));

  const hZone = rx < 0.36 ? 'left' : rx > 0.64 ? 'right' : 'center';
  const vZone = ry < 0.36 ? 'upper' : ry > 0.66 ? 'lower' : 'middle';
  return `${vZone}-${hZone}`;
}

function isPlushToy(el: SceneElement): boolean {
  const name = (el.name || '').toLowerCase();
  if (/display|mdf/i.test(name)) return false;
  if (/tapete|rug/i.test(name) || String(el.type || '').startsWith('rug')) return false;
  return /pel[uú]cia|plush|bichinho|ursinho/i.test(name);
}

function isNeonSign(el: SceneElement): boolean {
  const name = (el.name || '').toLowerCase();
  const type = String(el.type || '').toLowerCase();
  return /\b(neon|led)\b/i.test(name) || type.includes('neon');
}

function isMdfDisplay(el: SceneElement): boolean {
  if (isPlushToy(el) || isNeonSign(el)) return false;
  const name = (el.name || '').toLowerCase();
  return el.category === 'displays' || el.type === 'display' || /display/i.test(name);
}

function isFoliagePlant(el: SceneElement): boolean {
  const name = (el.name || '').toLowerCase();
  if (/flor|buqu[eê]|rosa|girassol|orqu[ií]dea|pampas/i.test(name)) return false;
  return /planta|folhagem|samambaia|vaso.*verde|buchinho|eucalipto/i.test(name);
}

function isCakeStandOrTray(el: SceneElement): boolean {
  const name = (el.name || '').toLowerCase();
  return /boleira|bandeja|suporte|prato|torre de doce|doceira/i.test(name);
}

function formatHexColor(hex?: string | null): string | null {
  if (!hex || typeof hex !== 'string') return null;
  const clean = hex.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(clean) ? clean.toUpperCase() : null;
}

/**
 * Gera um manifesto semântico compacto das peças reais presentes no palco (com zona espacial,
 * tipo físico real e travas de cor), evitando que a IA confunda pelúcias com displays MDF,
 * deforme saias onduladas de mesas ou troque cores de mesas/boleiras vizinhas.
 */
export function buildSceneRealismContext(
  elements: SceneElement[],
  stageWidth = 1080,
  stageHeight = 1920
): string {
  if (!Array.isArray(elements) || elements.length === 0) return '';

  const lines: string[] = [];
  let hasSkirtScallop = false;
  let hasSkirtStraight = false;
  let hasCakeStands = false;
  let hasGreenFoliage = false;
  let hasPlushToys = false;

  for (const el of elements) {
    const name = String(el.name || 'Peça').trim();
    const zone = describeSpatialZone(Number(el.x) || 0, Number(el.y) || 0, stageWidth, stageHeight);
    const topColor = formatHexColor(el.tabletopColor);
    const mainColor = formatHexColor(el.customColor || el.currentColor);

    if (isPlushToy(el)) {
      hasPlushToys = true;
      lines.push(
        `- 3D STUFFED PLUSH TOY at ${zone}: "${name}" — KEEP as a real 3D soft stuffed plush toy with exact same animal species, pose, and colors. NEVER flatten into an MDF cutout display.`
      );
      continue;
    }

    if (isNeonSign(el)) {
      lines.push(
        `- GLOWING LED NEON SIGN at ${zone}: "${name}" — MUST render as a real illuminated LED neon tube mounted on clear acrylic, actively emitting a bright warm golden-white glow halo onto the panel behind it. NEVER turn it into flat matte white lettering.`
      );
      continue;
    }

    if (isMdfDisplay(el)) {
      lines.push(
        `- PRINTED MDF CUTOUT DISPLAY at ${zone}: "${name}" — keep exact printed character/artwork as a rigid matte MDF standee.`
      );
      continue;
    }

    if (el.type === 'table_skirt_scallop') {
      hasSkirtScallop = true;
      const colorNote = [
        topColor ? `top/scalloped overhang ${topColor}` : '',
        mainColor ? `lower pleated skirt ${mainColor}` : ''
      ]
        .filter(Boolean)
        .join(', ');
      lines.push(
        `- SCALLOPED SKIRTED TABLE at ${zone}: "${name}"${colorNote ? ` (${colorNote})` : ''} — STRICTLY preserve the exact wavy/scalloped cutout silhouette on the upper overhang and vertical pleats below; do NOT flatten into a straight or messy draped tablecloth.`
      );
      continue;
    }

    if (el.type === 'table_skirt_straight') {
      hasSkirtStraight = true;
      const colorNote = [
        topColor ? `top ${topColor}` : '',
        mainColor ? `skirt ${mainColor}` : ''
      ]
        .filter(Boolean)
        .join(', ');
      lines.push(
        `- STRAIGHT PLEATED TABLE at ${zone}: "${name}"${colorNote ? ` (${colorNote})` : ''} — preserve the crisp straight rectangular top edge and neat vertical pleats.`
      );
      continue;
    }

    if (
      String(el.type || '').startsWith('panel_') &&
      !el.customCoverUrl &&
      mainColor
    ) {
      lines.push(
        `- RIGID SOLID PANEL at ${zone}: "${name}" (exact matte color ${mainColor}) — render as a flat, smooth, rigid painted MDF panel keeping this EXACT shade (${mainColor}); NEVER darken its hue and NEVER add vertical curtain/fabric wrinkles.`
      );
      continue;
    }

    if (
      String(el.type || '').startsWith('table_organic_bean') ||
      el.type === 'cylinder' ||
      el.type === 'cylinder_fluted' ||
      el.type === 'cube'
    ) {
      if (topColor || mainColor) {
        const colorParts = [
          topColor ? `tabletop ${topColor}` : '',
          mainColor ? `base/body ${mainColor}` : ''
        ]
          .filter(Boolean)
          .join(', ');
        lines.push(
          `- COLOR-LOCKED FURNITURE at ${zone}: "${name}" (${colorParts}) — keep this exact color at this exact position; NEVER swap colors with neighboring tables/cylinders.`
        );
      }
      continue;
    }

    if (el.isCustom) {
      lines.push(
        `- USER REAL PHOTO PROP at ${zone}: "${name}" — already a real photographed item; keep its exact geometry, texture, and colors, only harmonize lighting and contact shadow.`
      );
      continue;
    }

    if (isCakeStandOrTray(el)) {
      hasCakeStands = true;
    }
    if (isFoliagePlant(el)) {
      hasGreenFoliage = true;
    }
  }

  const summaryRules: string[] = [];
  if (hasPlushToys) {
    summaryRules.push(
      'CRITICAL: Keep all plush toys strictly as 3D soft fabric stuffed animals — never replace a plush toy with a flat cutout standee or a different animal.'
    );
  }
  if (hasSkirtScallop || hasSkirtStraight) {
    summaryRules.push(
      'CRITICAL: Preserve the exact geometric trim (wavy scalloped or straight) of the skirted table without sagging or deforming its outline.'
    );
  }
  if (hasCakeStands) {
    summaryRules.push(
      'CRITICAL: Lock the exact original color/material of every cake stand and tray individually — never recolor green/white/gold stands into copper, peach, or another hue.'
    );
  }
  if (hasGreenFoliage) {
    summaryRules.push(
      'CRITICAL: Keep green potted foliage plants strictly as green leaves — do NOT invent colorful flowers on them.'
    );
  }

  const combined = [...summaryRules, ...lines].join('\n');
  return combined.length > 2200 ? combined.slice(0, 2200) : combined;
}
