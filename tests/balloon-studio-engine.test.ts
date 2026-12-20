import { describe, it, expect } from 'vitest';
import {
  BALLOON_STUDIO_TEMPLATES,
  distributeColors,
  calculateArrangementStats,
  mirrorArrangementHorizontal,
  renderArrangementSvg,
  arrangementSvgToDataUrl
} from '../src/core/balloon-studio-engine';

describe('balloon-studio-engine', () => {
  it('renderiza SVG válido para todos os modelos padrão do estúdio', () => {
    expect(BALLOON_STUDIO_TEMPLATES.length).toBeGreaterThanOrEqual(10);

    for (const tmpl of BALLOON_STUDIO_TEMPLATES) {
      const rendered = renderArrangementSvg(tmpl.pieces, tmpl.palette, { hasFloorShadow: false });
      expect(rendered.svg).toContain('<svg');
      expect(rendered.svg).toContain('</svg>');
      expect(rendered.widthCm).toBeGreaterThan(0);
      expect(rendered.heightCm).toBeGreaterThan(0);

      const dataUrl = arrangementSvgToDataUrl(rendered.svg);
      expect(dataUrl.startsWith('data:image/svg+xml')).toBe(true);
    }
  });

  it('distribui cores nos modos mesclado, degrade e blocos respeitando activeCount', () => {
    const baseTemplate = BALLOON_STUDIO_TEMPLATES[0];

    for (const mode of ['mesclado', 'degrade', 'blocos'] as const) {
      const result = distributeColors(baseTemplate.pieces, mode, 3, baseTemplate.palette);
      expect(result).toHaveLength(baseTemplate.pieces.length);
      for (const piece of result) {
        expect(['A', 'B', 'C']).toContain(piece.slot);
      }
    }
  });

  it('calcula estatísticas e espelhamento horizontal preservando contagem e dimensões', () => {
    const baseTemplate = BALLOON_STUDIO_TEMPLATES[0];
    const stats = calculateArrangementStats(baseTemplate.pieces, baseTemplate.palette);
    expect(stats.totalCount).toBe(baseTemplate.pieces.length);
    expect(stats.widthCm).toBeGreaterThan(0);
    expect(stats.heightCm).toBeGreaterThan(0);

    const mirrored = mirrorArrangementHorizontal(baseTemplate.pieces);
    expect(mirrored).toHaveLength(baseTemplate.pieces.length);
    const mirroredStats = calculateArrangementStats(mirrored, baseTemplate.palette);
    expect(mirroredStats.widthCm).toBe(stats.widthCm);
    expect(mirroredStats.heightCm).toBe(stats.heightCm);
  });
});
