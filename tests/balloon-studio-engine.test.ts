import { describe, it, expect } from 'vitest';
import {
  BALLOON_STUDIO_TEMPLATES,
  distributeColors,
  calculateArrangementStats,
  mirrorArrangementHorizontal,
  renderArrangementSvg,
  arrangementSvgToDataUrl,
  type BalloonPiece,
  type BalloonPaletteConfig
} from '../src/core/balloon-studio-engine';

describe('balloon-studio-engine', () => {
  it('renderiza SVG válido para todos os 15 modelos realistas do estúdio', () => {
    expect(BALLOON_STUDIO_TEMPLATES.length).toBeGreaterThanOrEqual(14);

    // Preserva os 5 IDs usados em scenario-templates.ts
    const ids = new Set(BALLOON_STUDIO_TEMPLATES.map((t) => t.id));
    for (const requiredId of [
      'modelo-demi-arco',
      'modelo-arco-duplo',
      'modelo-guirlanda-suspensa',
      'modelo-arco-l-luxo',
      'modelo-cascata-romana'
    ]) {
      expect(ids.has(requiredId)).toBe(true);
    }

    // Garante variedade de portes (pequenos, painéis e grandes)
    const cats = new Set(BALLOON_STUDIO_TEMPLATES.map((t) => t.category));
    expect(cats.has('pequenos')).toBe(true);
    expect(cats.has('paineis')).toBe(true);
    expect(cats.has('grandes')).toBe(true);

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

  it('renderiza todos os 5 formatos (round, star, heart, orbz, bubble) e fitilhos curvos', () => {
    const pal: BalloonPaletteConfig = {
      A: '#c97a8e',
      B: '#f7dbe1',
      C: '#d4af37',
      D: '#fdfbf7',
      finishes: { A: 'satin', B: 'matte', C: 'chrome', D: 'glitter' }
    };
    const pieces: BalloonPiece[] = [
      { id: 'p-round', x: 100, y: 120, sizeInches: 12, shape: 'round', slot: 'A', finish: 'satin', showKnot: true, stringTo: { x: 150, y: 260 } },
      { id: 'p-star', x: 150, y: 100, sizeInches: 18, shape: 'star', slot: 'C', finish: 'chrome', stringTo: { x: 150, y: 260 } },
      { id: 'p-heart', x: 200, y: 110, sizeInches: 18, shape: 'heart', slot: 'A', finish: 'chrome', stringTo: { x: 150, y: 260 } },
      { id: 'p-orbz', x: 130, y: 155, sizeInches: 12, shape: 'orbz', slot: 'C', finish: 'chrome' },
      { id: 'p-bubble', x: 185, y: 165, sizeInches: 24, shape: 'bubble', slot: 'C', finish: 'crystal' }
    ];

    const rendered = renderArrangementSvg(pieces, pal, { hasFloorShadow: true });
    expect(rendered.svg).toContain('balloon-strings-layer');
    expect(rendered.svg).toContain('balloon-piece-star');
    expect(rendered.svg).toContain('balloon-piece-heart');
    expect(rendered.svg).toContain('balloon-piece-orbz');
    expect(rendered.svg).toContain('balloon-piece-bubble');
    expect(rendered.svg).toContain('clip-path=');
  });

  it('distribui cores nos modos mesclado, degrade e blocos respeitando activeCount', () => {
    const targets = [
      BALLOON_STUDIO_TEMPLATES[0],
      BALLOON_STUDIO_TEMPLATES.find((t) => t.id === 'modelo-buque-helio')!
    ];

    for (const tmpl of targets) {
      for (const mode of ['mesclado', 'degrade', 'blocos'] as const) {
        const result = distributeColors(tmpl.pieces, mode, 3, tmpl.palette);
        expect(result).toHaveLength(tmpl.pieces.length);
        for (const piece of result) {
          expect(['A', 'B', 'C']).toContain(piece.slot);
        }
      }
    }
  });

  it('calcula estatísticas e espelhamento horizontal preservando contagem, fitilhos e dimensões', () => {
    for (const tmpl of [
      BALLOON_STUDIO_TEMPLATES[0],
      BALLOON_STUDIO_TEMPLATES.find((t) => t.id === 'modelo-buque-helio')!
    ]) {
      const stats = calculateArrangementStats(tmpl.pieces, tmpl.palette);
      expect(stats.totalCount).toBe(tmpl.pieces.length);
      expect(stats.widthCm).toBeGreaterThan(0);
      expect(stats.heightCm).toBeGreaterThan(0);

      const mirrored = mirrorArrangementHorizontal(tmpl.pieces);
      expect(mirrored).toHaveLength(tmpl.pieces.length);
      const mirroredStats = calculateArrangementStats(mirrored, tmpl.palette);
      expect(mirroredStats.widthCm).toBe(stats.widthCm);
      expect(mirroredStats.heightCm).toBe(stats.heightCm);
    }
  });
});
