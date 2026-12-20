import { describe, it, expect } from 'vitest';
import { buildSceneRealismContext } from '../src/core/realism-prompt-builder';
import type { SceneElement } from '../src/types';

function makeEl(overrides: Partial<SceneElement>): SceneElement {
  return {
    id: 'test',
    name: 'Peça',
    category: 'acessorios',
    type: 'generic',
    widthCm: 40,
    heightCm: 40,
    previewUrl: '/items/a.png',
    isCustom: false,
    stockQuantity: 1,
    rentalPrice: 0,
    x: 540,
    y: 1200,
    ...overrides
  };
}

describe('realism-prompt-builder', () => {
  it('diferencia pelúcias 3D de displays MDF e trava saia ondulada e cores de mesas', () => {
    const ctx = buildSceneRealismContext([
      makeEl({ name: 'Pelúcia Safari Baby - Elefantinho Sentado', category: 'acessorios', x: 520, y: 1480 }),
      makeEl({ name: 'Display de Chão Safari Baby - Leãozinho', category: 'displays', type: 'display', x: 240, y: 1420 }),
      makeEl({
        name: 'Mesa com Saia Ondulada',
        category: 'mesas',
        type: 'table_skirt_scallop',
        tabletopColor: '#86efac',
        customColor: '#ffffff',
        x: 540,
        y: 1120
      }),
      makeEl({
        name: 'Mesa Orgânica Feijão M',
        category: 'mesas',
        type: 'table_organic_bean_m',
        tabletopColor: '#fde047',
        customColor: '#e7d5c0',
        x: 720,
        y: 1320
      }),
      makeEl({ name: 'Boleira Verde Sálvia', category: 'acessorios', x: 760, y: 1250 }),
      makeEl({ name: 'Vaso Planta Verde Minimalista', category: 'acessorios', x: 180, y: 1180 }),
      makeEl({ name: 'Letreiro Neon Parabéns LED', category: 'displays', type: 'display', x: 600, y: 780 })
    ]);

    expect(ctx).toContain('3D STUFFED PLUSH TOY');
    expect(ctx).toContain('NEVER flatten into an MDF cutout display');
    expect(ctx).toContain('PRINTED MDF CUTOUT DISPLAY');
    expect(ctx).toContain('GLOWING LED NEON SIGN');
    expect(ctx).not.toContain('PRINTED MDF CUTOUT DISPLAY at middle-center: "Letreiro Neon Parabéns LED"');
    expect(ctx).toContain('SCALLOPED SKIRTED TABLE');
    expect(ctx).toContain('#FDE047');
    expect(ctx).toContain('never recolor');
    expect(ctx).toContain('do NOT invent colorful flowers');
  });

  it('retorna string vazia quando o cenário está vazio', () => {
    expect(buildSceneRealismContext([])).toBe('');
  });
});
