import { describe, it, expect } from 'vitest';
import { generateRomaneio, formatWhatsAppMessage } from '../src/core/export-service';
import type { SceneElement } from '../src/types';

function makeElement(overrides: Partial<SceneElement> = {}): SceneElement {
  return {
    id: 'preset-cilindro-g',
    name: 'Cilindro Grande',
    category: 'cilindros',
    type: 'cylinder',
    widthCm: 50,
    heightCm: 80,
    previewUrl: '/items/cilindro.png',
    isCustom: false,
    stockQuantity: 1,
    rentalPrice: 40,
    x: 100,
    y: 200,
    ...overrides
  };
}

describe('export-service', () => {
  it('agrupa itens repetidos por categoria e nome, contabilizando capas personalizadas', () => {
    const elements: SceneElement[] = [
      makeElement({ name: 'Painel Redondo', category: 'paineis', type: 'panel_round', widthCm: 150, heightCm: 150, customCoverUrl: '/covers/safari.jpg' }),
      makeElement({ name: 'Cilindro G', category: 'cilindros', widthCm: 50, heightCm: 80, customCoverUrl: '/covers/verde.jpg' }),
      makeElement({ name: 'Cilindro G', category: 'cilindros', widthCm: 50, heightCm: 80 }),
      makeElement({ name: 'Boleira Branca', category: 'acessorios', widthCm: 30, heightCm: 18 })
    ];

    const romaneio = generateRomaneio(elements);

    expect(romaneio.totalItems).toBe(4);
    expect(romaneio.uniqueItems).toBe(3);
    expect(romaneio.coversCount).toBe(2);
    expect(romaneio.categories.map((c) => c.key)).toEqual(['paineis', 'cilindros', 'acessorios']);
    expect(romaneio.categories[1].totalQty).toBe(2);
    expect(romaneio.categories[1].items[0].quantity).toBe(2);
    expect(romaneio.summaryText).toContain('1 painel');
    expect(romaneio.summaryText).toContain('2 cilindros');
  });

  it('formata mensagem resumida e detalhada de WhatsApp preservando cliente e medidas', () => {
    const romaneio = generateRomaneio([
      makeElement({ name: 'Painel Arco', category: 'paineis', widthCm: 120, heightCm: 210, customCoverUrl: '/covers/arco.jpg' }),
      makeElement({ name: 'Cilindro M', category: 'cilindros', widthCm: 44, heightCm: 65 })
    ]);

    const summary = formatWhatsAppMessage('Festa Safari', romaneio, 'Ana', 'summary');
    expect(summary).toContain('Olá, *Ana*!');
    expect(summary).toContain('*Festa Safari*');
    expect(summary).toContain('*Resumo do cenário (2 peças):*');
    expect(summary).toContain('*Capas personalizadas:* 1 peça');

    const detailed = formatWhatsAppMessage('Festa Safari', romaneio, '', 'detailed');
    expect(detailed).toContain('*Projeto de Decoração — Festa Safari*');
    expect(detailed).toContain('• *1x* Painel Arco (120x210cm)');
    expect(detailed).toContain('• *1x* Cilindro M (44x65cm)');
  });
});
