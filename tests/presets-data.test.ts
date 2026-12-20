import { describe, it, expect } from 'vitest';
import {
  DEFAULT_PRESET_ITEMS,
  DEFAULT_THEME_COVERS,
  svgToDataUrl,
  generatePlushRugSVG,
  generateOrganicBeanTableSVG,
  generateOrganicBeanTabletopOnlySVG,
  generateSkirtTableSVG,
  generateSkirtTablePartSVG,
  getMoinhoUrl
} from '../src/core/presets-data';
import { buildBalloonStudioOverlayHtml } from '../src/ui/balloon-studio-template';

describe('presets-data modularizado', () => {
  it('mantém catálogo completo de presets com IDs únicos e dimensões válidas', () => {
    expect(DEFAULT_PRESET_ITEMS.length).toBeGreaterThanOrEqual(80);
    const ids = new Set<string>();
    for (const item of DEFAULT_PRESET_ITEMS) {
      expect(item.id).toBeTruthy();
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.previewUrl).toBeTruthy();
      expect(item.widthCm).toBeGreaterThan(0);
      expect(item.heightCm).toBeGreaterThan(0);
    }
  });

  it('mantém catálogo completo de capas padrão com IDs únicos', () => {
    expect(DEFAULT_THEME_COVERS.length).toBeGreaterThanOrEqual(30);
    const ids = new Set<string>();
    for (const cover of DEFAULT_THEME_COVERS) {
      expect(cover.id).toBeTruthy();
      expect(ids.has(cover.id)).toBe(false);
      ids.add(cover.id);
      expect(cover.imageUrl).toBeTruthy();
    }
  });

  it('gera SVGs dinâmicos e URLs válidas sem erro', () => {
    expect(svgToDataUrl('<svg></svg>')).toMatch(/^data:image\/svg\+xml/);
    expect(generatePlushRugSVG('#f8fafc')).toContain('<svg');
    expect(generateOrganicBeanTableSVG('#ffffff')).toContain('<svg');
    expect(generateOrganicBeanTabletopOnlySVG('#ffffff')).toContain('<svg');
    expect(generateSkirtTableSVG('table_skirt_scallop')).toContain('<svg');
    expect(generateSkirtTablePartSVG('table_skirt_straight', 'top')).toContain('<svg');
    expect(getMoinhoUrl('branco')).toBe('/items/moinho-mdf-branco.png');
  });

  it('renderiza o template HTML completo do Estúdio de Balões', () => {
    const html = buildBalloonStudioOverlayHtml();
    expect(html).toContain('bs-gallery-screen');
    expect(html).toContain('bs-editor-screen');
    expect(html).toContain('bs-canvas-svg');
    expect(html).toContain('bs-conclude-modal');
  });
});
