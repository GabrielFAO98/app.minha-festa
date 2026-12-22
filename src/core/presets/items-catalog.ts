import type { PresetItem } from '../../types';
import {
  BALLOON_STUDIO_TEMPLATES,
  renderArrangementSvg,
  arrangementSvgToDataUrl
} from '../balloon-studio-engine';
import {
  svgToDataUrl
} from './svg-helpers';
import {
  SVG_PANEL_ROUND,
  SVG_PANEL_ARCH,
  SVG_PANEL_RECT,
  SVG_PANEL_HORIZONTAL,
  SVG_PANEL_HALF_MOON,
  SVG_CYLINDER_G,
  SVG_CYLINDER_M,
  SVG_CYLINDER_P,
  SVG_CUBE_P,
  SVG_CUBE_M,
  SVG_CUBE_G,
  SVG_TABLE_ORGANIC_BEAN_P,
  SVG_TABLE_ORGANIC_BEAN_M,
  SVG_TABLE_ORGANIC_BEAN_G,
  SVG_TABLE_SKIRT_SCALLOP,
  SVG_TABLE_SKIRT_STRAIGHT
} from './svg-structures';
import {
  SVG_RUG_OVAL,
  SVG_TAPETE_PELUCIA_BRANCO,
  SVG_VASO_CILINDRICO_VIDRO,
  SVG_RUG_RECT_250x200,
  SVG_DISPLAY_TEDDY_BALLOON,
  SVG_DISPLAY_SAFARI_LION,
  SVG_DISPLAY_BUTTERFLY_3D
} from './svg-decor';
export const DEFAULT_PRESET_ITEMS: PresetItem[] = [
  // 1. PAINÃ‰IS
  {
    id: 'preset-painel-redondo',
    name: 'Painel Redondo',
    category: 'paineis',
    type: 'panel_round',
    widthCm: 150,
    heightCm: 190,
    previewUrl: svgToDataUrl(SVG_PANEL_ROUND),
    isCustom: false,
    rentalPrice: 60
  },
  {
    id: 'preset-arco-romano',
    name: 'Painel Arco Romano',
    category: 'paineis',
    type: 'panel_arch',
    widthCm: 100,
    heightCm: 200,
    previewUrl: svgToDataUrl(SVG_PANEL_ARCH),
    isCustom: false,
    rentalPrice: 55
  },
  {
    id: 'preset-painel-retangular',
    name: 'Painel Retangular',
    category: 'paineis',
    type: 'panel_rect',
    widthCm: 100,
    heightCm: 200,
    previewUrl: svgToDataUrl(SVG_PANEL_RECT),
    isCustom: false,
    rentalPrice: 55
  },
  {
    id: 'preset-painel-horizontal-2m',
    name: 'Painel Horizontal 2m',
    category: 'paineis',
    type: 'panel_horizontal',
    widthCm: 200,
    heightCm: 130,
    previewUrl: svgToDataUrl(SVG_PANEL_HORIZONTAL),
    isCustom: false,
    rentalPrice: 65
  },
  {
    id: 'preset-painel-arco-ripado',
    name: 'Painel Arco Ripado Madeira',
    category: 'paineis',
    type: 'panel_arch',
    svgRole: 'photo',
    widthCm: 100,
    heightCm: 210,
    previewUrl: '/items/painel-arco-ripado.png',
    isCustom: false,
    rentalPrice: 65
  },
  {
    id: 'preset-painel-meia-lua',
    name: 'Painel Meia-lua / AssimÃ©trico',
    category: 'paineis',
    type: 'panel_half_moon',
    widthCm: 100,
    heightCm: 200,
    previewUrl: svgToDataUrl(SVG_PANEL_HALF_MOON),
    isCustom: false,
    rentalPrice: 55
  },
  {
    id: 'preset-moinho-mdf-marrom',
    name: 'Painel Moinho Fazendinha MDF Cru',
    category: 'paineis',
    type: 'moinho',
    currentColor: 'marrom',
    availableColors: ['marrom', 'branco', 'bege'],
    widthCm: 105,
    heightCm: 180,
    previewUrl: '/items/moinho-mdf-marrom.png',
    isCustom: false,
    rentalPrice: 65
  },
  {
    id: 'preset-moinho-mdf-branco',
    name: 'Painel Moinho Fazendinha MDF Branco',
    category: 'paineis',
    type: 'moinho',
    currentColor: 'branco',
    availableColors: ['marrom', 'branco', 'bege'],
    widthCm: 105,
    heightCm: 180,
    previewUrl: '/items/moinho-mdf-branco.png',
    isCustom: false,
    rentalPrice: 65
  },
  {
    id: 'preset-moinho-mdf-bege',
    name: 'Painel Moinho Fazendinha MDF Bege',
    category: 'paineis',
    type: 'moinho',
    currentColor: 'bege',
    availableColors: ['marrom', 'branco', 'bege'],
    widthCm: 105,
    heightCm: 180,
    previewUrl: '/items/moinho-mdf-bege.png',
    isCustom: false,
    rentalPrice: 65
  },

  // 2. CILINDROS, CUBOS E MESAS
  {
    id: 'preset-cilindro-g',
    name: 'Cilindro G',
    category: 'cilindros',
    type: 'cylinder',
    widthCm: 50,
    heightCm: 80,
    previewUrl: svgToDataUrl(SVG_CYLINDER_G),
    isCustom: false,
    rentalPrice: 30
  },
  {
    id: 'preset-cilindro-m',
    name: 'Cilindro M',
    category: 'cilindros',
    type: 'cylinder',
    widthCm: 44,
    heightCm: 60,
    previewUrl: svgToDataUrl(SVG_CYLINDER_M),
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-cilindro-p',
    name: 'Cilindro P',
    category: 'cilindros',
    type: 'cylinder',
    widthCm: 38,
    heightCm: 45,
    previewUrl: svgToDataUrl(SVG_CYLINDER_P),
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-cubo-p',
    name: 'Cubo P',
    category: 'cilindros',
    type: 'cube',
    widthCm: 35,
    heightCm: 45,
    previewUrl: svgToDataUrl(SVG_CUBE_P),
    isCustom: false,
    rentalPrice: 22
  },
  {
    id: 'preset-cubo-m',
    name: 'Cubo M',
    category: 'cilindros',
    type: 'cube',
    widthCm: 40,
    heightCm: 60,
    previewUrl: svgToDataUrl(SVG_CUBE_M),
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-cubo-g',
    name: 'Cubo G',
    category: 'cilindros',
    type: 'cube',
    widthCm: 45,
    heightCm: 80,
    previewUrl: svgToDataUrl(SVG_CUBE_G),
    isCustom: false,
    rentalPrice: 35
  },
  {
    id: 'preset-mesa-organica-feijao',
    name: 'Mesa OrgÃ¢nica FeijÃ£o Baixa',
    category: 'mesas',
    type: 'table_organic_bean',
    widthCm: 100,
    heightCm: 60,
    previewUrl: svgToDataUrl(SVG_TABLE_ORGANIC_BEAN_P),
    isCustom: false,
    rentalPrice: 50
  },
  {
    id: 'preset-mesa-organica-feijao-m',
    name: 'Mesa OrgÃ¢nica FeijÃ£o MÃ©dia',
    category: 'mesas',
    type: 'table_organic_bean_m',
    widthCm: 100,
    heightCm: 75,
    previewUrl: svgToDataUrl(SVG_TABLE_ORGANIC_BEAN_M),
    isCustom: false,
    rentalPrice: 60
  },
  {
    id: 'preset-mesa-organica-feijao-g',
    name: 'Mesa OrgÃ¢nica FeijÃ£o Alta',
    category: 'mesas',
    type: 'table_organic_bean_g',
    widthCm: 100,
    heightCm: 90,
    previewUrl: svgToDataUrl(SVG_TABLE_ORGANIC_BEAN_G),
    isCustom: false,
    rentalPrice: 70
  },
  {
    id: 'preset-mesa-sobreposicao-ondulada',
    name: 'Mesa com SobreposiÃ§Ã£o Ondulada',
    category: 'mesas',
    type: 'table_skirt_scallop',
    widthCm: 150,
    heightCm: 80,
    previewUrl: svgToDataUrl(SVG_TABLE_SKIRT_SCALLOP),
    customColor: '#f472b6',
    isCustom: false,
    rentalPrice: 85
  },
  {
    id: 'preset-mesa-saia-plissada',
    name: 'Mesa com Saia Plissada',
    category: 'mesas',
    type: 'table_skirt_straight',
    widthCm: 150,
    heightCm: 80,
    previewUrl: svgToDataUrl(SVG_TABLE_SKIRT_STRAIGHT),
    customColor: '#facc15',
    isCustom: false,
    rentalPrice: 80
  },
  {
    id: 'preset-escada-mesa-pinus',
    name: 'Estante Escada Pinus',
    category: 'mesas',
    type: 'table',
    svgRole: 'photo',
    solidHitbox: true,
    widthCm: 60,
    heightCm: 117,
    previewUrl: '/items/escada-pinus.png',
    isCustom: false,
    rentalPrice: 45
  },
  {
    id: 'preset-mesa-bistro-mdf',
    name: 'Mesa BistrÃ´ Redonda MDF',
    category: 'mesas',
    type: 'table_side',
    svgRole: 'photo',
    solidHitbox: true,
    widthCm: 58,
    heightCm: 75,
    previewUrl: '/items/mesa-bistro-mdf.png',
    isCustom: false,
    rentalPrice: 35
  },
  {
    id: 'preset-mesa-pedestal-pinus-g',
    name: 'Mesa Pedestal Pinus G',
    category: 'mesas',
    type: 'table',
    svgRole: 'photo',
    solidHitbox: true,
    widthCm: 38,
    heightCm: 85,
    previewUrl: '/items/mesa-pedestal-pinus-g.png',
    isCustom: false,
    rentalPrice: 35
  },
  {
    id: 'preset-mesa-pedestal-pinus-m',
    name: 'Mesa Pedestal Pinus M',
    category: 'mesas',
    type: 'table',
    svgRole: 'photo',
    solidHitbox: true,
    widthCm: 30,
    heightCm: 70,
    previewUrl: '/items/mesa-pedestal-pinus-m.png',
    isCustom: false,
    rentalPrice: 30
  },
  {
    id: 'preset-mesa-pedestal-pinus-p',
    name: 'Mesa Pedestal Pinus P',
    category: 'mesas',
    type: 'table',
    svgRole: 'photo',
    solidHitbox: true,
    widthCm: 28,
    heightCm: 55,
    previewUrl: '/items/mesa-pedestal-pinus-p.png',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-mesa-cone-ripada',
    name: 'Mesa Cone Ripada MDF',
    category: 'mesas',
    type: 'table',
    svgRole: 'photo',
    solidHitbox: true,
    widthCm: 65,
    heightCm: 80,
    previewUrl: '/items/mesa-cone-ripada.png',
    isCustom: false,
    rentalPrice: 45
  },


  // 4. BALÃ•ES E ARCOS ORGÃ‚NICOS DESCONSTRUÃDOS (10 MODELOS REALISTAS DO ESTÃšDIO)
  ...BALLOON_STUDIO_TEMPLATES.map((tmpl) => {
    const rendered = renderArrangementSvg(tmpl.pieces, tmpl.palette, { hasFloorShadow: false });
    return {
      id: `preset-${tmpl.id}`,
      name: tmpl.name,
      category: 'baloes' as const,
      type: tmpl.id,
      svgRole: 'modular' as const,
      widthCm: tmpl.defaultWidthCm,
      heightCm: tmpl.defaultHeightCm,
      previewUrl: arrangementSvgToDataUrl(rendered.svg),
      isCustom: false,
      rentalPrice: tmpl.defaultHeightCm >= 200 ? 120 : (tmpl.defaultHeightCm >= 100 ? 90 : 50),
      modularColors: [tmpl.palette.A, tmpl.palette.B, tmpl.palette.C, tmpl.palette.D]
    };
  }),

  // 5. PISO (TAPETES)
  {
    id: 'preset-tapete-retangular-3d',
    name: 'Tapete Retangular / Lona',
    category: 'tapetes',
    type: 'rug_rect_3d',
    widthCm: 250,
    heightCm: 200,
    previewUrl: svgToDataUrl(SVG_RUG_RECT_250x200),
    isCustom: false,
    rentalPrice: 60
  },
  {
    id: 'preset-tapete-oval',
    name: 'Tapete Oval em Perspectiva',
    category: 'tapetes',
    type: 'rug_oval',
    widthCm: 160,
    heightCm: 70,
    previewUrl: svgToDataUrl(SVG_RUG_OVAL),
    isCustom: false,
    rentalPrice: 35
  },
  {
    id: 'preset-tapete-redondo-pelucia',
    name: 'Tapete Redondo PelÃºcia Branco',
    category: 'tapetes',
    type: 'rug_plush',
    widthCm: 150,
    heightCm: 50,
    previewUrl: svgToDataUrl(SVG_TAPETE_PELUCIA_BRANCO),
    isCustom: false,
    rentalPrice: 40
  },
  {
    id: 'preset-tapete-redondo-juta',
    name: 'Tapete Redondo Juta / Sisal',
    category: 'tapetes',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 150,
    heightCm: 47,
    previewUrl: '/items/tapete-redondo-juta-sisal.webp',
    isCustom: false,
    rentalPrice: 45
  },

  // 5. BANCADA E DISPLAYS
  {
    id: 'preset-vaso-garrafinha-1',
    name: 'Vaso Garrafinha Branca - Arranjo Redondo',
    category: 'acessorios',
    type: 'generic',
    widthCm: 30,
    heightCm: 25,
    previewUrl: '/items/vaso-garrafinha-branco-1.png',
    isCustom: false,
    rentalPrice: 15
  },
  {
    id: 'preset-vaso-garrafinha-2',
    name: 'Vaso Garrafinha Branca - Arranjo Alto',
    category: 'acessorios',
    type: 'generic',
    widthCm: 25.5,
    heightCm: 30,
    previewUrl: '/items/vaso-garrafinha-branco-2.png',
    isCustom: false,
    rentalPrice: 15
  },
  {
    id: 'preset-vaso-garrafinha-3',
    name: 'Vaso Garrafinha Branca - Arranjo Delicado',
    category: 'acessorios',
    type: 'generic',
    widthCm: 21,
    heightCm: 32,
    previewUrl: '/items/vaso-garrafinha-branco-3.png',
    isCustom: false,
    rentalPrice: 15
  },

  // --- ACESSÃ“RIOS DE MESA REALISTAS (VISTA FRONTAL) ---
  {
    id: 'preset-acessorio-neon-parabens',
    name: 'Letreiro Neon LED "ParabÃ©ns"',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 75,
    heightCm: 20,
    previewUrl: '/items/acessorio-neon-parabens.webp',
    isCustom: false,
    rentalPrice: 40
  },
  {
    id: 'preset-acessorio-neon-feliz-aniversario',
    name: 'Letreiro Neon LED "Feliz AniversÃ¡rio"',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 80,
    heightCm: 32,
    previewUrl: '/items/acessorio-neon-feliz-aniversario.webp',
    isCustom: false,
    rentalPrice: 45
  },
  {
    id: 'preset-acessorio-bandeja-espelhada-retangular',
    name: 'Bandeja Retangular Espelhada Prata',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 35,
    heightCm: 5,
    previewUrl: '/items/acessorio-bandeja-espelhada-retangular.webp',
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-acessorio-vaso-grego-branco',
    name: 'Vaso Grego / Ã‚nfora Branca de Mesa',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 18,
    heightCm: 30,
    previewUrl: '/items/acessorio-vaso-grego-branco.webp',
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-acessorio-vaso-cilindrico-vidro',
    name: 'Vaso CilÃ­ndrico de Vidro Transparente',
    category: 'acessorios',
    type: 'generic',
    widthCm: 15,
    heightCm: 25,
    previewUrl: svgToDataUrl(SVG_VASO_CILINDRICO_VIDRO),
    isCustom: false,
    rentalPrice: 15
  },
  {
    id: 'preset-acessorio-arranjo-floral-classico',
    name: 'Arranjo Floral ClÃ¡ssico (Topo de Vaso)',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 35,
    heightCm: 30,
    previewUrl: '/items/acessorio-arranjo-floral-classico.webp',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-acessorio-boleira-ceramica-branca',
    name: 'Boleira CerÃ¢mica Branca ClÃ¡ssica com Pedestal',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 30,
    heightCm: 26,
    previewUrl: '/items/acessorio-boleira-ceramica-branca.webp',
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-acessorio-boleira-dourada-luxo',
    name: 'Boleira Dourada Luxo com Borda Canelada',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 30,
    heightCm: 22,
    previewUrl: '/items/acessorio-boleira-dourada-luxo.webp',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-acessorio-boleira-dourada-canelada',
    name: 'Boleira Dourada Bisotada com Pedestal',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 28,
    heightCm: 22,
    previewUrl: '/items/acessorio-boleira-dourada-canelada.webp',
    isCustom: false,
    rentalPrice: 22
  },
  {
    id: 'preset-acessorio-taca-cristal-lapidado-pedestal',
    name: 'TaÃ§a Doceira em Cristal Lapidado com Pedestal',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 22,
    heightCm: 22,
    previewUrl: '/items/acessorio-taca-cristal-lapidado-pedestal.webp',
    isCustom: false,
    rentalPrice: 18
  },
  {
    id: 'preset-acessorio-potiche-bomboniere-porcelana',
    name: 'Bomboniere Potiche de Porcelana Floral com Tampa',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 22,
    heightCm: 24,
    previewUrl: '/items/acessorio-potiche-bomboniere-porcelana.webp',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-acessorio-vaso-tropical-anturio',
    name: 'CachepÃ´ Tropical Grande - Folhagens e Flores',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 53,
    heightCm: 65,
    previewUrl: '/items/acessorio-vaso-tropical-anturio.webp',
    isCustom: false,
    rentalPrice: 35
  },
  {
    id: 'preset-acessorio-arranjo-costela-adao',
    name: 'Vaso com Folhas de Costela de AdÃ£o',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 30,
    heightCm: 40,
    previewUrl: '/items/acessorio-arranjo-costela-adao.webp',
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-acessorio-capim-pampas-vaso',
    name: 'Arranjo Capim dos Pampas com Vaso Terracota',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 34,
    heightCm: 52,
    previewUrl: '/items/acessorio-capim-pampas-vaso.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-acessorio-pelucia-girafa',
    name: 'PelÃºcia Safari Baby - Girafinha Sentada',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 32,
    heightCm: 35,
    previewUrl: '/items/acessorio-pelucia-girafa-safari.webp',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-acessorio-pelucia-elefante',
    name: 'PelÃºcia Safari Baby - Elefantinho Sentado',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 29,
    heightCm: 35,
    previewUrl: '/items/acessorio-pelucia-elefante-safari.webp',
    isCustom: false,
    rentalPrice: 25
  },

  // --- ACESSÃ“RIOS POOL PARTY ---
  {
    id: 'preset-acessorio-boia-flamingo-rosa',
    name: 'Boia InflÃ¡vel Flamingo Rosa para ChÃ£o',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 60,
    heightCm: 60,
    previewUrl: '/items/acessorio-boia-flamingo-rosa.webp',
    isCustom: false,
    rentalPrice: 20
  },
  // --- ACESSÃ“RIOS 1 ANO ---
  {
    id: 'preset-acessorio-bolo-fake-1ano',
    name: 'Bolo Fake CenogrÃ¡fico Meu 1Âº Aninho',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 35,
    heightCm: 48,
    previewUrl: '/items/acessorio-bolo-fake-1ano.webp',
    isCustom: false,
    rentalPrice: 45
  },
  // --- ACESSÃ“RIOS CHÃ REVELAÃ‡ÃƒO ---
  {
    id: 'preset-acessorio-bolo-fake-cha-revelacao',
    name: 'Bolo Fake CenogrÃ¡fico ChÃ¡ RevelaÃ§Ã£o',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 35,
    heightCm: 48,
    previewUrl: '/items/acessorio-bolo-fake-cha-revelacao.webp',
    isCustom: false,
    rentalPrice: 45
  },
  {
    id: 'preset-acessorio-pelucia-ursinho-revelacao',
    name: 'PelÃºcia Ursinho ChÃ¡ RevelaÃ§Ã£o com LaÃ§o',
    category: 'acessorios',
    type: 'generic',
    svgRole: 'photo',
    widthCm: 35,
    heightCm: 35,
    previewUrl: '/items/acessorio-pelucia-ursinho-revelacao.webp',
    isCustom: false,
    rentalPrice: 25
  },

  {
    id: 'preset-display-chao',
    name: 'Display MDF Ursinho Teddy com BalÃ£o',
    category: 'displays',
    type: 'display',
    widthCm: 50,
    heightCm: 75,
    previewUrl: svgToDataUrl(SVG_DISPLAY_TEDDY_BALLOON),
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-display-leao-safari',
    name: 'Display MDF LeÃ£ozinho Safari Baby',
    category: 'displays',
    type: 'display',
    widthCm: 55,
    heightCm: 65,
    previewUrl: svgToDataUrl(SVG_DISPLAY_SAFARI_LION),
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-display-borboleta-luxo',
    name: 'Display Borboleta Encantada Luxo 3D',
    category: 'displays',
    type: 'display',
    widthCm: 60,
    heightCm: 75,
    previewUrl: svgToDataUrl(SVG_DISPLAY_BUTTERFLY_3D),
    isCustom: false,
    rentalPrice: 35
  },
  // --- DISPLAYS SAFARI BABY REAIS DE MERCADO (MODELO CLÃSSICO DECORADORAS) ---
  // Displays de ChÃ£o Safari Baby (Totens de MDF 6mm em Estilo Aquarela Frontal)
  {
    id: 'preset-display-chao-safari-girafa',
    name: 'Display de ChÃ£o Safari Baby - Girafinha',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 54,
    heightCm: 80,
    previewUrl: '/items/display-safari-girafa.webp',
    isCustom: false,
    rentalPrice: 30
  },
  {
    id: 'preset-display-chao-safari-leao',
    name: 'Display de ChÃ£o Safari Baby - LeÃ£ozinho',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 68,
    heightCm: 70,
    previewUrl: '/items/display-safari-leao.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-display-chao-safari-elefante',
    name: 'Display de ChÃ£o Safari Baby - Elefantinho',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 74,
    heightCm: 70,
    previewUrl: '/items/display-safari-elefante.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-display-chao-safari-zebra',
    name: 'Display de ChÃ£o Safari Baby - Zebrinha',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 55,
    heightCm: 70,
    previewUrl: '/items/display-safari-zebra.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-display-chao-safari-macaco',
    name: 'Display de ChÃ£o Safari Baby - Macaquinho',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 72,
    heightCm: 70,
    previewUrl: '/items/display-safari-macaco.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-display-chao-safari-tigre',
    name: 'Display de ChÃ£o Safari Baby - Tigrezinho',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 56,
    heightCm: 70,
    previewUrl: '/items/display-safari-tigre.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-display-chao-safari-jipe',
    name: 'Display de ChÃ£o Safari Baby - Jipe com Turminha',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 72,
    heightCm: 75,
    previewUrl: '/items/display-safari-jipe.webp',
    isCustom: false,
    rentalPrice: 32
  },

  // --- DISPLAYS CEREJINHA ---
  {
    id: 'preset-display-chao-cerejinha-par',
    name: 'Display de ChÃ£o Cerejinha Doce',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 46,
    heightCm: 70,
    previewUrl: '/items/display-cerejinha-par.webp',
    isCustom: false,
    rentalPrice: 28
  },
  {
    id: 'preset-display-cerejinha-laco',
    name: 'Display Cereja Vermelha com LaÃ§o',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 28,
    heightCm: 45,
    previewUrl: '/items/display-cerejinha-laco.webp',
    isCustom: false,
    rentalPrice: 22
  },
  {
    id: 'preset-display-cerejinha-trio',
    name: 'Display Trio de Cerejas MDF',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 40,
    heightCm: 46,
    previewUrl: '/items/display-cerejinha-trio.webp',
    isCustom: false,
    rentalPrice: 25
  },

  // --- DISPLAYS TEMÃTICOS CURADOS (JARDIM, FAZENDINHA, 15 ANOS, REVELAÃ‡ÃƒO, FUTEBOL) ---
  {
    id: 'preset-display-jardim-cogumelo',
    name: 'Display Cogumelo Encantado Vermelho',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 47,
    heightCm: 46,
    previewUrl: '/items/display-jardim-cogumelo.webp',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-display-jardim-regador-flores',
    name: 'Display Regador Vintage Floral',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 32,
    heightCm: 22,
    previewUrl: '/items/display-jardim-regador-flores.webp',
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-display-fazendinha-celeiro',
    name: 'Display Celeiro Vermelho Fazendinha',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 65,
    heightCm: 64,
    previewUrl: '/items/display-fazendinha-celeiro.webp',
    isCustom: false,
    rentalPrice: 35
  },
  {
    id: 'preset-display-15anos-letreiro',
    name: 'Letreiro "Meus 15 Anos" Dourado',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 47,
    heightCm: 26,
    previewUrl: '/items/display-15anos-letreiro.webp',
    isCustom: false,
    rentalPrice: 25
  },
  {
    id: 'preset-display-revelacao-nuvem',
    name: 'Display Nuvem Madeira Pinus',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 37,
    heightCm: 22,
    previewUrl: '/items/display-revelacao-nuvem.webp',
    isCustom: false,
    rentalPrice: 20
  },
  {
    id: 'preset-display-futebol-bola',
    name: 'Bola de Futebol Realista 3D',
    category: 'displays',
    type: 'display',
    svgRole: 'photo',
    widthCm: 26,
    heightCm: 26,
    previewUrl: '/items/display-futebol-bola.webp',
    isCustom: false,
    rentalPrice: 20
  }
];