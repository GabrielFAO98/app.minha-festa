import type { PresetItem, SceneElement } from '../types';
import { DEFAULT_PRESET_ITEMS } from './presets-data';

export type TemplatePartyCategory =
  | 'infantil'
  | 'cha-revelacao'
  | 'primeiro-aninho'
  | 'quinze-anos'
  | 'fazendinha'
  | 'batizado';

export const TEMPLATE_PARTY_CATEGORIES: ReadonlyArray<{ id: 'todos' | TemplatePartyCategory; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'infantil', label: 'Infantil' },
  { id: 'cha-revelacao', label: 'Chá Revelação' },
  { id: 'primeiro-aninho', label: '1º Aninho' },
  { id: 'quinze-anos', label: '15 Anos & Adulto' },
  { id: 'fazendinha', label: 'Fazendinha' },
  { id: 'batizado', label: 'Batizado' }
];

export interface TemplateMiniSceneLayer {
  kind: 'rug' | 'arch' | 'round-panel' | 'cylinder' | 'prop';
  style: string;
  src?: string;
}

export interface ScenarioTemplate {
  id: string;
  title: string;
  partyCategory: TemplatePartyCategory;
  partyCategoryLabel: string;
  tag: string;
  description: string;
  bgImageUrl: string;
  coverPreviewUrl: string;
  accentColor: string;
  palette: string[];
  miniLayers: TemplateMiniSceneLayer[];
  elements: SceneElement[];
}

const VIRTUAL_WIDTH = 1080;
const PX_PER_CM = VIRTUAL_WIDTH / 280; // ~3.85714 px/cm (mesma escala métrica do CanvasEngine)

const presetMap = new Map<string, PresetItem>(
  DEFAULT_PRESET_ITEMS.map((item) => [item.id, item])
);

interface TemplatePlacement {
  presetId: string;
  centerX: number;
  bottomY: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  customColor?: string;
  customCoverUrl?: string;
  tabletopColor?: string;
  modularColors?: string[];
  nameOverride?: string;
}

function buildElement(
  templateId: string,
  index: number,
  placement: TemplatePlacement
): SceneElement | null {
  const preset = presetMap.get(placement.presetId);
  if (!preset) return null;

  const scaleX = placement.scaleX ?? placement.scale ?? 1;
  const scaleY = placement.scaleY ?? placement.scale ?? 1;
  const widthPx = Math.max(70, (preset.widthCm || 60) * PX_PER_CM);
  const heightPx = Math.max(70, (preset.heightCm || 60) * PX_PER_CM);
  const renderedW = widthPx * Math.abs(scaleX);
  const renderedH = heightPx * Math.abs(scaleY);

  const x = Math.round(placement.centerX - renderedW / 2);
  const y = Math.round(placement.bottomY - renderedH);

  return {
    ...preset,
    name: placement.nameOverride || preset.name,
    instanceId: `${templateId}-el-${index + 1}`,
    x,
    y,
    scaleX,
    scaleY,
    rotation: placement.rotation ?? 0,
    zIndex: index,
    ...(placement.customColor ? { customColor: placement.customColor } : {}),
    ...(placement.customCoverUrl ? { customCoverUrl: placement.customCoverUrl } : {}),
    ...(placement.tabletopColor ? { tabletopColor: placement.tabletopColor } : {}),
    ...(placement.modularColors ? { modularColors: [...placement.modularColors] } : {})
  };
}

function buildElements(templateId: string, placements: TemplatePlacement[]): SceneElement[] {
  return placements
    .map((p, idx) => buildElement(templateId, idx, p))
    .filter((el): el is SceneElement => el !== null);
}

export const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  {
    id: 'template-safari-baby',
    title: 'Safari Baby',
    partyCategory: 'infantil',
    partyCategoryLabel: 'Infantil',
    tag: 'Mais pedido',
    description: 'Painel redondo aquarela, arco verde sálvia, cilindros neutros e bichinhos.',
    bgImageUrl: '/cenarios/cenario-boiserie-madeira.jpg',
    coverPreviewUrl: '/covers/painel-redondo-safari-aquarela-aventura.webp',
    accentColor: '#52796f',
    palette: ['#52796f', '#84a98c', '#f5efe6', '#d4af37'],
    miniLayers: [
      { kind: 'rug', style: 'background:#7d9b84;' },
      { kind: 'arch', style: 'right:12%;background:#7d9b84;' },
      { kind: 'round-panel', style: 'left:22%;top:24%;width:55%;', src: '/covers/painel-redondo-safari-aquarela-aventura.webp' },
      { kind: 'cylinder', style: 'left:39%;width:22%;height:21%;background:#f5efe6;' },
      { kind: 'cylinder', style: 'left:61%;width:17%;height:15%;background:#84a98c;' },
      { kind: 'prop', style: 'left:41%;bottom:40%;width:18%;', src: '/items/acessorio-boleira-dourada-luxo.webp' },
      { kind: 'prop', style: 'left:15%;bottom:18%;width:25%;', src: '/items/display-safari-leao.webp' }
    ],
    elements: buildElements('template-safari-baby', [
      { presetId: 'preset-tapete-redondo-pelucia', centerX: 540, bottomY: 1475, scale: 1.48, customColor: '#7d9b84' },
      { presetId: 'preset-arco-romano', centerX: 720, bottomY: 1245, customColor: '#7d9b84' },
      { presetId: 'preset-painel-redondo', centerX: 465, bottomY: 1235, customCoverUrl: '/covers/painel-redondo-safari-aquarela-aventura.webp' },
      { presetId: 'preset-modelo-demi-arco', centerX: 430, bottomY: 1245, scale: 0.94, modularColors: ['#52796f', '#84a98c', '#d4af37', '#f7eed7'] },
      { presetId: 'preset-acessorio-neon-parabens', centerX: 748, bottomY: 790, scale: 0.84 },
      { presetId: 'preset-cilindro-g', centerX: 515, bottomY: 1350, customColor: '#f5efe6' },
      { presetId: 'preset-cilindro-m', centerX: 675, bottomY: 1375, customColor: '#84a98c' },
      { presetId: 'preset-cilindro-p', centerX: 375, bottomY: 1390, customColor: '#e6d5bc' },
      { presetId: 'preset-acessorio-boleira-dourada-luxo', centerX: 515, bottomY: 1068, scale: 0.95 },
      { presetId: 'preset-acessorio-pelucia-girafa', centerX: 675, bottomY: 1170, scale: 0.88 },
      { presetId: 'preset-acessorio-arranjo-costela-adao', centerX: 375, bottomY: 1238, scale: 0.9 },
      { presetId: 'preset-display-chao-safari-leao', centerX: 255, bottomY: 1415, scale: 0.82 },
      { presetId: 'preset-display-chao-safari-elefante', centerX: 825, bottomY: 1420, scale: 0.78 }
    ])
  },
  {
    id: 'template-cha-revelacao',
    title: 'Chá Revelação',
    partyCategory: 'cha-revelacao',
    partyCategoryLabel: 'Chá Revelação',
    tag: 'Tendência',
    description: 'Arcos duplos rosa e azul bebê, mesas orgânicas, nuvem e bolo cenográfico.',
    bgImageUrl: '/cenarios/cenario-estudio-clean.jpg',
    coverPreviewUrl: '/covers/arco-iris-candy-nuvens.webp',
    accentColor: '#c97a8e',
    palette: ['#fbcfe8', '#bfdbfe', '#fdfbf7', '#d4af37'],
    miniLayers: [
      { kind: 'rug', style: 'background:#ffffff;' },
      { kind: 'arch', style: 'left:12%;background:#bfdbfe;' },
      { kind: 'arch', style: 'right:12%;background:#fbcfe8;' },
      { kind: 'round-panel', style: 'left:26%;top:28%;width:48%;', src: '/covers/arco-iris-candy-nuvens.webp' },
      { kind: 'cylinder', style: 'left:33%;width:34%;height:17%;background:#fdfbf7;border-radius:9px 9px 3px 3px;' },
      { kind: 'prop', style: 'left:39%;bottom:36%;width:22%;', src: '/items/acessorio-bolo-fake-cha-revelacao.webp' }
    ],
    elements: buildElements('template-cha-revelacao', [
      { presetId: 'preset-tapete-redondo-pelucia', centerX: 540, bottomY: 1475, scale: 1.48, customColor: '#f8fafc' },
      { presetId: 'preset-arco-romano', centerX: 335, bottomY: 1245, customColor: '#bfdbfe' },
      { presetId: 'preset-arco-romano', centerX: 745, bottomY: 1245, customColor: '#fbcfe8' },
      { presetId: 'preset-painel-redondo', centerX: 540, bottomY: 1215, scale: 0.88, customCoverUrl: '/covers/arco-iris-candy-nuvens.webp' },
      { presetId: 'preset-modelo-arco-duplo', centerX: 540, bottomY: 1235, scale: 0.94, modularColors: ['#bfdbfe', '#fbcfe8', '#d4af37', '#fdfbf7'] },
      { presetId: 'preset-mesa-organica-feijao-m', centerX: 540, bottomY: 1365, customColor: '#fdfbf7', tabletopColor: '#ffffff' },
      { presetId: 'preset-cilindro-p', centerX: 300, bottomY: 1395, customColor: '#bfdbfe' },
      { presetId: 'preset-cilindro-p', centerX: 780, bottomY: 1395, customColor: '#fbcfe8' },
      { presetId: 'preset-acessorio-bolo-fake-cha-revelacao', centerX: 540, bottomY: 1125, scale: 0.96 },
      { presetId: 'preset-acessorio-pelucia-ursinho-revelacao', centerX: 300, bottomY: 1245, scale: 0.88 },
      { presetId: 'preset-display-revelacao-nuvem', centerX: 780, bottomY: 1240, scale: 0.92 },
      { presetId: 'preset-vaso-garrafinha-1', centerX: 415, bottomY: 1110, scale: 0.85 },
      { presetId: 'preset-vaso-garrafinha-2', centerX: 665, bottomY: 1110, scale: 0.85 }
    ])
  },
  {
    id: 'template-jardim-1ano',
    title: 'Jardim & 1º Aninho',
    partyCategory: 'primeiro-aninho',
    partyCategoryLabel: '1º Aninho',
    tag: 'Infantil',
    description: 'Painel ripado, guirlanda floral pastel, mesa ondulada e bolo 1º aninho.',
    bgImageUrl: '/cenarios/cenario-jardim-gramado.jpg',
    coverPreviewUrl: '/covers/arco-iris-candy-estrelas.webp',
    accentColor: '#b58938',
    palette: ['#f7dbe1', '#fef08a', '#d4af37', '#84a98c'],
    miniLayers: [
      { kind: 'rug', style: 'background:#d8be98;' },
      { kind: 'arch', style: 'right:13%;background:#f5e6d3;' },
      { kind: 'round-panel', style: 'left:23%;top:25%;width:54%;', src: '/covers/arco-iris-candy-estrelas.webp' },
      { kind: 'cylinder', style: 'left:28%;width:44%;height:18%;background:#f4c2d7;border-radius:6px;' },
      { kind: 'prop', style: 'left:38%;bottom:37%;width:24%;', src: '/items/acessorio-bolo-fake-1ano.webp' }
    ],
    elements: buildElements('template-jardim-1ano', [
      { presetId: 'preset-tapete-redondo-juta', centerX: 540, bottomY: 1470, scale: 1.5 },
      { presetId: 'preset-painel-arco-ripado', centerX: 315, bottomY: 1245 },
      { presetId: 'preset-painel-meia-lua', centerX: 760, bottomY: 1245, customColor: '#f5e6d3' },
      { presetId: 'preset-painel-redondo', centerX: 540, bottomY: 1230, scale: 0.92, customCoverUrl: '/covers/arco-iris-candy-estrelas.webp' },
      { presetId: 'preset-modelo-guirlanda-suspensa', centerX: 540, bottomY: 665, scale: 1.02, modularColors: ['#f7dbe1', '#c97a8e', '#d4af37', '#fdfbf7'] },
      { presetId: 'preset-mesa-sobreposicao-ondulada', centerX: 530, bottomY: 1360, customColor: '#f4c2d7' },
      { presetId: 'preset-cilindro-p', centerX: 830, bottomY: 1405, customColor: '#fdfbf7' },
      { presetId: 'preset-acessorio-bolo-fake-1ano', centerX: 530, bottomY: 1095, scale: 0.94 },
      { presetId: 'preset-acessorio-boleira-ceramica-branca', centerX: 390, bottomY: 1090, scale: 0.85 },
      { presetId: 'preset-acessorio-capim-pampas-vaso', centerX: 830, bottomY: 1255, scale: 0.9 },
      { presetId: 'preset-display-borboleta-luxo', centerX: 225, bottomY: 1410, scale: 0.82 },
      { presetId: 'preset-display-jardim-cogumelo', centerX: 705, bottomY: 1420, scale: 0.8 }
    ])
  },
  {
    id: 'template-luxo-15anos',
    title: '15 Anos & Luxo',
    partyCategory: 'quinze-anos',
    partyCategoryLabel: '15 Anos & Adulto',
    tag: 'Elegante',
    description: 'Paleta nude, rose e dourado com arco em L, neon e peças nobres.',
    bgImageUrl: '/cenarios/cenario-salao-porcelanato.jpg',
    coverPreviewUrl: '/covers/aniversario.jpg',
    accentColor: '#9c732a',
    palette: ['#c97a8e', '#f5efe6', '#d6c4ae', '#d4af37'],
    miniLayers: [
      { kind: 'rug', style: 'background:#f5efe6;' },
      { kind: 'arch', style: 'left:14%;background:#d6c4ae;' },
      { kind: 'arch', style: 'left:33%;background:#f7f2ea;' },
      { kind: 'cylinder', style: 'left:40%;width:20%;height:21%;background:#f5f0e8;' },
      { kind: 'prop', style: 'left:26%;top:37%;width:48%;', src: '/items/acessorio-neon-parabens.webp' },
      { kind: 'prop', style: 'right:13%;bottom:20%;width:24%;', src: '/items/acessorio-capim-pampas-vaso.webp' }
    ],
    elements: buildElements('template-luxo-15anos', [
      { presetId: 'preset-tapete-oval', centerX: 540, bottomY: 1490, scale: 1.42, customColor: '#f5efe6' },
      { presetId: 'preset-painel-arco-ripado', centerX: 745, bottomY: 1245 },
      { presetId: 'preset-painel-retangular', centerX: 350, bottomY: 1245, customColor: '#d6c4ae' },
      { presetId: 'preset-arco-romano', centerX: 545, bottomY: 1245, customColor: '#f7f2ea' },
      { presetId: 'preset-modelo-arco-l-luxo', centerX: 485, bottomY: 1245, scale: 0.96, modularColors: ['#c97a8e', '#f7dbe1', '#d4af37', '#fdfbf7'] },
      { presetId: 'preset-acessorio-neon-feliz-aniversario', centerX: 550, bottomY: 825, scale: 0.88 },
      { presetId: 'preset-cilindro-g', centerX: 545, bottomY: 1350, customColor: '#f5f0e8' },
      { presetId: 'preset-cilindro-m', centerX: 390, bottomY: 1380, customColor: '#e7d8c5' },
      { presetId: 'preset-mesa-cone-ripada', centerX: 725, bottomY: 1370, scale: 0.92 },
      { presetId: 'preset-acessorio-boleira-dourada-luxo', centerX: 545, bottomY: 1068, scale: 0.98 },
      { presetId: 'preset-acessorio-taca-cristal-lapidado-pedestal', centerX: 390, bottomY: 1170, scale: 0.92 },
      { presetId: 'preset-acessorio-capim-pampas-vaso', centerX: 725, bottomY: 1105, scale: 0.92 },
      { presetId: 'preset-display-15anos-letreiro', centerX: 545, bottomY: 1425, scale: 0.9 },
      { presetId: 'preset-acessorio-vaso-tropical-anturio', centerX: 235, bottomY: 1415, scale: 0.85 }
    ])
  },
  {
    id: 'template-fazendinha-rustica',
    title: 'Fazendinha Rústica',
    partyCategory: 'fazendinha',
    partyCategoryLabel: 'Fazendinha',
    tag: 'Clássico',
    description: 'Moinho MDF, celeiro vermelho, mesas de pinus e balões terrosos.',
    bgImageUrl: '/cenarios/cenario-tijolinho-rustico.jpg',
    coverPreviewUrl: '/covers/fazendinha.jpg',
    accentColor: '#85512b',
    palette: ['#85512b', '#4d6b2c', '#d97706', '#f7eed7'],
    miniLayers: [
      { kind: 'rug', style: 'background:#d8be98;' },
      { kind: 'prop', style: 'right:10%;top:22%;width:34%;', src: '/items/moinho-mdf-marrom.png' },
      { kind: 'round-panel', style: 'left:18%;top:25%;width:54%;', src: '/covers/fazendinha.jpg' },
      { kind: 'prop', style: 'left:15%;bottom:18%;width:28%;', src: '/items/display-fazendinha-celeiro.webp' },
      { kind: 'prop', style: 'left:43%;bottom:20%;width:19%;', src: '/items/mesa-pedestal-pinus-g.png' },
      { kind: 'prop', style: 'left:62%;bottom:20%;width:16%;', src: '/items/mesa-pedestal-pinus-m.png' }
    ],
    elements: buildElements('template-fazendinha-rustica', [
      { presetId: 'preset-tapete-redondo-juta', centerX: 540, bottomY: 1475, scale: 1.5 },
      { presetId: 'preset-moinho-mdf-marrom', centerX: 760, bottomY: 1255, scale: 0.96 },
      { presetId: 'preset-painel-redondo', centerX: 465, bottomY: 1235, customCoverUrl: '/covers/fazendinha.jpg' },
      { presetId: 'preset-modelo-cascata-romana', centerX: 255, bottomY: 1265, scale: 0.92, modularColors: ['#4d6b2c', '#85512b', '#c59a3f', '#f7eed7'] },
      { presetId: 'preset-mesa-pedestal-pinus-g', centerX: 525, bottomY: 1365 },
      { presetId: 'preset-mesa-pedestal-pinus-m', centerX: 660, bottomY: 1385 },
      { presetId: 'preset-mesa-pedestal-pinus-p', centerX: 395, bottomY: 1395 },
      { presetId: 'preset-acessorio-boleira-ceramica-branca', centerX: 525, bottomY: 1055, scale: 0.92 },
      { presetId: 'preset-acessorio-capim-pampas-vaso', centerX: 660, bottomY: 1135, scale: 0.85 },
      { presetId: 'preset-display-fazendinha-celeiro', centerX: 250, bottomY: 1425, scale: 0.88 },
      { presetId: 'preset-escada-mesa-pinus', centerX: 830, bottomY: 1410, scale: 0.88 }
    ])
  }
];

export function getScenarioTemplateById(id: string): ScenarioTemplate | undefined {
  return SCENARIO_TEMPLATES.find((t) => t.id === id);
}
