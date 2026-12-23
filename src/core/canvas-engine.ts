import Konva from 'konva';
import {
  createClipFunction,
  calculateCoverPlacement,
  loadImageAsync,
  invalidateBitmapCacheEntry,
  isPointInsideMask,
  createShadingOverlay,
  createCylinderFloorShadow,
  createPlushRugFloorShadow,
  createPanelSupportBase,
  createOrganicBeanTabletopNodeAsync,
  createPleatedShadingOverlay,
  createTopShadingOverlay
} from './mask-renderer';
import { generateOrganicBeanTableSVG, generateOrganicBeanTabletopOnlySVG, generatePlushRugSVG, generateSkirtTableSVG, generateSkirtTablePartSVG, svgToDataUrl } from './presets-data';
export const DEFAULT_SCENARIO_BG = '/cenarios/cenario-boiserie-madeira.jpg';
import { generateBalloonArchDataUrl } from './balloon-generator';
import { getItemCustomizationMode, generateModularSvgDataUrl } from './modular-svg-generator';
import { renderBalloonModelPhotoDataUrl } from './balloon-photo-renderer';
import { SceneHistoryManager, resolveRestoredSelectionId } from './canvas/history-manager';

import type { PresetItem, SceneElement } from '../types';

// OTIMIZAÇÃO CRÍTICA PARA MOBILE:
// 1. Desativa detecção de colisão durante arraste
// 2. Limita pixelRatio (1.5x no mobile para poupar VRAM GPU e evitar crash em 2º plano; 2x no desktop)
Konva.hitOnDragEnabled = false;
if (typeof window !== 'undefined') {
  const isCompactMobile = window.innerWidth <= 900;
  Konva.pixelRatio = Math.min(window.devicePixelRatio || 1, isCompactMobile ? 1.5 : 2);
}

export class CanvasEngine {
  stage: Konva.Stage | null;
  bgLayer: Konva.Layer | null;
  decorLayer: Konva.Layer;
  uiLayer: Konva.Layer | null;
  transformer: Konva.Transformer | null;
  selectedNode: Konva.Group | null;
  selectedNodes: Konva.Group[] = [];
  isMultiSelectMode: boolean = false;
  isolatedGroupId: string | null = null;
  private dragStartNodesPositions = new Map<Konva.Group, { x: number; y: number }>();

  // Botões de Ação nos Cantos do Quadro de Seleção e Alça de Arraste
  btnCornerRotate: Konva.Group | null;
  btnCornerFlip: Konva.Group | null;
  btnCornerDuplicate: Konva.Group | null;
  btnCornerMove: Konva.Group | null;

  VIRTUAL_WIDTH: number;
  VIRTUAL_HEIGHT: number;
  WALL_HEIGHT: number;
  FLOOR_HEIGHT: number;
  pxPerCm: number;

  wallTextureUrl: string;
  floorTextureUrl: string;
  bgImageUrl: string | null;

  private history: SceneHistoryManager;
  maxHistory: number;
  isRestoringState: boolean;

  // Modo Zoom e Pan do Palco
  zoomLevel: number;
  panX: number;
  panY: number;
  baseScale: number;
  baseOffsetX: number;
  baseOffsetY: number;
  private isPinchingStage: boolean;
  private pinchStageStartDist: number;
  private pinchStageStartZoom: number;
  private pinchStageStartCenter: { x: number; y: number };
  private pinchStageStartPan: { x: number; y: number };
  private pinchStageStartVirtualFocus: { x: number; y: number };
  private pinchUnlockedBelow100: boolean = false;
  private pinchLockedAt100: boolean = false;
  private pinchZoomAnchorDist: number = 1;
  private wheel100Armed: boolean = true;
  private lastWheelZoomOutTime: number = 0;
  private wheelBelow100Ticks: number = 0;
  private hasTouchInteractionSnapshot: boolean = false;
  private touchStartSnapshotSelection: Konva.Group[] = [];
  private touchStartIsolatedGroupId: string | null = null;
  private awaitingPinchLift: boolean = false;

  // Modo Enquadrar Capa (Pinça + Arraste Direto)
  isRepositioningCover: boolean;
  activeCoverRepositionPart: 'bottom' | 'top' = 'bottom';
  private isDraggingCoverInternal: boolean;
  private isPinchingCover: boolean;
  private pinchStartDist: number;
  private pinchStartScale: number;
  private pinchStartCenterX: number;
  private pinchStartCenterY: number;
  // Modo Rotação Manual no Botão Superior Esquerdo
  private isRotatingNode: boolean;
  private rotateCenterScreenX: number;
  private rotateCenterScreenY: number;
  private rotateStartAngle: number;
  private rotateNodeStartRotation: number;
  private rotateNodeCenterParent: { x: number; y: number };
  private rotateFlipSign: number;
  private lastPinchEndTime: number;

  // Motor Direto 1:1 de Arraste (Zero Lag no Mobile)
  private draggingNode: Konva.Group | null;
  private dragStartClientX: number;
  private dragStartClientY: number;
  private dragStartNodeX: number;
  private dragStartNodeY: number;
  private dragStartCoverOffsetX: number;
  private dragStartCoverOffsetY: number;
  private dragContainerScaleX: number;
  private dragContainerScaleY: number;
  private hasMovedDuringDrag: boolean;
  private wasAlreadySelectedOnDown: boolean;
  private wasSelectedByCycleOrLayer: boolean;
  private dragCandidatesOnDown: Konva.Group[];
  private pendingDragPos: { x: number; y: number } | null;
  private pendingMultiDeselectNodes: Konva.Group[] | null = null;
  private pendingNarrowSelectNode: Konva.Group | null = null;
  private pendingCoverRefresh: boolean;
  private rafId: number | null;
  private lastTouchTime: number;

  hitCanvas: HTMLCanvasElement;
  hitCtx: CanvasRenderingContext2D | null;

  onSelectionChange: ((meta: PresetItem | null, node: Konva.Group | null, selectedNodes?: Konva.Group[]) => void) | null;
  onLayersChange: ((elements: SceneElement[]) => void) | null;
  onHistoryChange: ((canUndo: boolean, canRedo: boolean) => void) | null;
  onCoverRepositionChange: ((isActive: boolean, meta: PresetItem | null) => void) | null;
  onZoomChange: ((zoomPercent: number) => void) | null;
  onSceneChange: (() => void) | null;

  constructor() {
    this.stage = null;
    this.bgLayer = null;
    this.decorLayer = null as unknown as Konva.Layer;
    this.uiLayer = null;
    this.transformer = null;
    this.selectedNode = null;
    this.selectedNodes = [];
    this.isMultiSelectMode = false;
    this.btnCornerRotate = null;
    this.btnCornerFlip = null;
    this.btnCornerDuplicate = null;
    this.btnCornerMove = null;

    this.VIRTUAL_WIDTH = 1080;
    this.VIRTUAL_HEIGHT = 1920;
    this.WALL_HEIGHT = 1147; // Alinhado exatamente à divisa parede/chão do cenário padrão boiserie e madeira
    this.FLOOR_HEIGHT = 773;

    this.pxPerCm = this.VIRTUAL_WIDTH / 280;

    this.wallTextureUrl = '';
    this.floorTextureUrl = '';
    this.bgImageUrl = DEFAULT_SCENARIO_BG;

    this.maxHistory = typeof window !== 'undefined' && window.innerWidth <= 900 ? 18 : 35;
    this.history = new SceneHistoryManager(this.maxHistory);
    this.isRestoringState = false;

    this.zoomLevel = 1;
    this.panX = 0;
    this.panY = 0;
    this.baseScale = 1;
    this.baseOffsetX = 0;
    this.baseOffsetY = 0;
    this.isPinchingStage = false;
    this.pinchStageStartDist = 1;
    this.pinchStageStartZoom = 1;
    this.pinchStageStartCenter = { x: 0, y: 0 };
    this.pinchStageStartPan = { x: 0, y: 0 };
    this.pinchStageStartVirtualFocus = { x: 0, y: 0 };

    this.isRepositioningCover = false;
    this.activeCoverRepositionPart = 'bottom';
    this.isDraggingCoverInternal = false;
    this.isPinchingCover = false;
    this.pinchStartDist = 1;
    this.pinchStartScale = 1;
    this.pinchStartCenterX = 0;
    this.pinchStartCenterY = 0;

    this.isRotatingNode = false;
    this.rotateCenterScreenX = 0;
    this.rotateCenterScreenY = 0;
    this.rotateStartAngle = 0;
    this.rotateNodeStartRotation = 0;
    this.rotateNodeCenterParent = { x: 0, y: 0 };
    this.rotateFlipSign = 1;
    this.lastPinchEndTime = 0;

    this.draggingNode = null;
    this.dragStartClientX = 0;
    this.dragStartClientY = 0;
    this.dragStartNodeX = 0;
    this.dragStartNodeY = 0;
    this.dragStartCoverOffsetX = 0;
    this.dragStartCoverOffsetY = 0;
    this.dragContainerScaleX = 1;
    this.dragContainerScaleY = 1;
    this.hasMovedDuringDrag = false;
    this.wasAlreadySelectedOnDown = false;
    this.wasSelectedByCycleOrLayer = false;
    this.dragCandidatesOnDown = [];
    this.pendingDragPos = null;
    this.pendingCoverRefresh = false;
    this.rafId = null;
    this.lastTouchTime = 0;

    this.hitCanvas = document.createElement('canvas');
    this.hitCanvas.width = 1;
    this.hitCanvas.height = 1;
    this.hitCtx = this.hitCanvas.getContext('2d', { willReadFrequently: true });

    this.onSelectionChange = null;
    this.onLayersChange = null;
    this.onHistoryChange = null;
    this.onCoverRepositionChange = null;
    this.onZoomChange = null;
    this.onSceneChange = null;
  }

  init(container: HTMLElement | null) {
    if (!container) return;
    const containerW = container.clientWidth;
    const containerH = container.clientHeight;

    this.stage = new Konva.Stage({
      container: container as HTMLDivElement,
      width: containerW,
      height: containerH
    });

    this.bgLayer = new Konva.Layer({ listening: false });
    this.stage.add(this.bgLayer);

    // decorLayer com listening: false elimina 100% da renderização de HitCanvas e leituras getImageData do Konva
    this.decorLayer = new Konva.Layer({ listening: false });
    this.stage.add(this.decorLayer);

    // Aplica sombra de camada apenas no desktop; no mobile poupa um FBO inteiro da GPU evitando crash em 2º plano
    const decorCanvasEl = this.decorLayer.getCanvas()?._canvas;
    const isTouchOrMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 900 || (navigator.maxTouchPoints || 0) > 0);
    if (decorCanvasEl) {
      decorCanvasEl.classList.add('canvas-decor-layer');
      if (!isTouchOrMobile) {
        decorCanvasEl.style.filter = 'drop-shadow(0 8px 10px rgba(0, 0, 0, 0.18))';
      }
    }

    // Apenas uiLayer possui listening: true para as 4 âncoras de redimensionamento/rotação do Transformer
    this.uiLayer = new Konva.Layer({ listening: true });
    this.stage.add(this.uiLayer);

    // Recupera automaticamente se o Chromium/Android descartar e restaurar o contexto 2D GPU em 2º plano
    const onCanvasContextRestored = () => {
      void this.recoverAfterResume();
    };
    [this.bgLayer, this.decorLayer, this.uiLayer].forEach((layer) => {
      const canvasEl = layer?.getCanvas()?._canvas;
      canvasEl?.addEventListener('contextrestored', onCanvasContextRestored);
    });

    this.setupTransformer();
    this.setupDirectInteraction();
    this.setupKeyboardShortcuts();
    this.renderEnvironment();
    this.fitToView();

    let resizeRaf: number | null = null;
    window.addEventListener('resize', () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        this.handleResize(container);
      });
    });
  }

  fitToView() {
    if (!this.stage) return;
    const containerW = this.stage.width();
    const containerH = this.stage.height();

    // Em telas mobile verticais, cover preenche 100% da viewport eliminando qualquer gap ou barra preta
    // No desktop studio 9:16, width e height mantêm a proporção exata, resultando na mesma escala
    this.baseScale = Math.max(containerW / this.VIRTUAL_WIDTH, containerH / this.VIRTUAL_HEIGHT);
    this.baseOffsetX = (containerW - this.VIRTUAL_WIDTH * this.baseScale) / 2;
    this.baseOffsetY = (containerH - this.VIRTUAL_HEIGHT * this.baseScale) / 2;

    this.applyViewTransform();
  }

  /**
   * Delimita o deslocamento (pan) do palco para garantir que o cenário nunca se perca fora da tela,
   * ao mesmo tempo em que oferece uma margem de respiro (bleed) generosa para posicionar e visualizar
   * Delimita o deslocamento (pan) do palco para garantir que o cenário nunca se perca fora da tela,
   * ao mesmo tempo em que oferece uma margem de respiro generosa (bleed) para posicionar, visualizar
   * e manipular elementos grandes que transbordam o palco (ex: arcos de balões, displays, painéis largos).
   */
  clampPan(): void {
    if (!this.stage) return;
    const containerW = this.stage.width();
    const containerH = this.stage.height();
    const finalScale = this.baseScale * this.zoomLevel;

    const stageScaledW = this.VIRTUAL_WIDTH * finalScale;
    const stageScaledH = this.VIRTUAL_HEIGHT * finalScale;

    // Em zoom >= 100%, mantém o cenário 100% enquadrado sem exibir margens brancas externas.
    // Só libera a margem de respiro (bleed) após o usuário forçar o zoom para menos de 100%.
    const allowOuterBleed = this.zoomLevel < 0.995;
    const bleedX = allowOuterBleed ? Math.max(containerW * 0.95, 1400 * finalScale) : 0;
    const bleedY = allowOuterBleed ? Math.max(containerH * 0.95, 1400 * finalScale) : 0;

    // Limites de Pan X (impede que o palco saia fora da tela além do limite de respiro)
    let minPanX: number;
    let maxPanX: number;
    if (stageScaledW <= containerW) {
      minPanX = -this.baseOffsetX - bleedX;
      maxPanX = (containerW - stageScaledW) - this.baseOffsetX + bleedX;
    } else {
      minPanX = containerW - this.baseOffsetX - stageScaledW - bleedX;
      maxPanX = -this.baseOffsetX + bleedX;
    }

    // Limites de Pan Y
    let minPanY: number;
    let maxPanY: number;
    if (stageScaledH <= containerH) {
      minPanY = -this.baseOffsetY - bleedY;
      maxPanY = (containerH - stageScaledH) - this.baseOffsetY + bleedY;
    } else {
      minPanY = containerH - this.baseOffsetY - stageScaledH - bleedY;
      maxPanY = -this.baseOffsetY + bleedY;
    }

    if (isNaN(this.panX)) this.panX = 0;
    if (isNaN(this.panY)) this.panY = 0;

    this.panX = Math.max(minPanX, Math.min(maxPanX, this.panX));
    this.panY = Math.max(minPanY, Math.min(maxPanY, this.panY));
  }

  applyViewTransform() {
    if (!this.stage) return;
    this.clampPan();

    const finalScale = this.baseScale * this.zoomLevel;
    const finalPosX = this.baseOffsetX + this.panX;
    const finalPosY = this.baseOffsetY + this.panY;

    [this.bgLayer, this.decorLayer, this.uiLayer].forEach((layer) => {
      if (layer) {
        layer.scale({ x: finalScale, y: finalScale });
        layer.position({ x: finalPosX, y: finalPosY });
      }
    });

    // Recalcula o Transformer e reposiciona os 4 botões de canto/mover no novo nível de zoom
    if (this.transformer && this.transformer.nodes().length > 0) {
      this.transformer.forceUpdate();
      this.updateCornerActionButtons();
    }

    [this.bgLayer, this.decorLayer, this.uiLayer].forEach((layer) => {
      layer?.batchDraw();
    });

    if (this.onZoomChange) {
      this.onZoomChange(Math.round(this.zoomLevel * 100));
    }
  }

  setZoom(newZoom: number, focusScreenX?: number, focusScreenY?: number) {
    if (!this.stage) return;
    // Permite zoom out até 0.4 (40%) para visualizar arranjos e peças gigantes, e zoom in até 3.5 (350%)
    const clampedZoom = Math.max(0.4, Math.min(3.5, newZoom));
    if (Math.abs(clampedZoom - this.zoomLevel) < 0.001) {
      return;
    }

    const containerW = this.stage.width();
    const containerH = this.stage.height();
    const screenFocusX = focusScreenX !== undefined ? focusScreenX : containerW / 2;
    const screenFocusY = focusScreenY !== undefined ? focusScreenY : containerH / 2;

    const oldScale = this.baseScale * this.zoomLevel;
    const newScale = this.baseScale * clampedZoom;

    // Converte o ponto da tela em coordenadas do palco virtual antes do zoom
    const virtualX = (screenFocusX - (this.baseOffsetX + this.panX)) / (oldScale || 1);
    const virtualY = (screenFocusY - (this.baseOffsetY + this.panY)) / (oldScale || 1);

    // Ajusta o pan para que o ponto focal da tela permaneça no mesmo local sob o novo zoom
    this.panX = screenFocusX - this.baseOffsetX - virtualX * newScale;
    this.panY = screenFocusY - this.baseOffsetY - virtualY * newScale;
    this.clampPan();

    this.zoomLevel = clampedZoom;
    this.applyViewTransform();
  }

  zoomIn() {
    let nextZoom: number;
    if (this.zoomLevel < 0.5) {
      nextZoom = 0.5;
    } else if (this.zoomLevel < 0.75) {
      nextZoom = 0.75;
    } else if (this.zoomLevel < 1.0) {
      nextZoom = 1.0;
    } else {
      nextZoom = Math.min(3.5, Math.round((this.zoomLevel + 0.25) * 4) / 4);
    }
    this.setZoom(nextZoom);
  }

  zoomOut() {
    let nextZoom: number;
    if (this.zoomLevel > 1.0) {
      nextZoom = Math.max(1.0, Math.round((this.zoomLevel - 0.25) * 4) / 4);
    } else if (this.zoomLevel > 0.75) {
      nextZoom = 0.75;
    } else if (this.zoomLevel > 0.5) {
      nextZoom = 0.5;
    } else {
      nextZoom = 0.4;
    }
    this.setZoom(nextZoom);
  }

  resetZoom() {
    this.zoomLevel = 1;
    this.panX = 0;
    this.panY = 0;
    this.wheel100Armed = true;
    this.lastWheelZoomOutTime = 0;
    this.wheelBelow100Ticks = 0;
    this.applyViewTransform();
  }

  panBy(screenDx: number, screenDy: number) {
    this.panX += screenDx;
    this.panY += screenDy;
    this.clampPan();
    this.applyViewTransform();
  }

  handleResize(container: HTMLElement | null) {
    if (!this.stage || !container) return;
    const newW = container.clientWidth;
    const newH = container.clientHeight;
    if (newW > 0 && newH > 0) {
      this.stage.width(newW);
      this.stage.height(newH);
      this.fitToView();
    }
  }

  /**
   * Realoca/limpa o backing store de cada camada Konva e reaplica ctx.scale(pixelRatio, pixelRatio).
   * Corrige o bug do Chrome Android onde o contexto 2D GPU perde a matriz de DPR ao voltar do 2º plano,
   * desenhando apenas em 1/pixelRatio (66,7%) e deixando rastros/borrões na margem direita e inferior.
   */
  private resetLayerCanvases(): void {
    if (!this.stage) return;
    const w = this.stage.width();
    const h = this.stage.height();
    if (w <= 0 || h <= 0) return;

    [this.bgLayer, this.decorLayer, this.uiLayer].forEach((layer) => {
      if (!layer) return;
      const sceneCanvas = layer.getCanvas();
      if (sceneCanvas && typeof sceneCanvas.setSize === 'function') {
        sceneCanvas.setSize(w, h);
      }
      const hitCanvas = (layer as any).hitCanvas;
      if (hitCanvas && typeof hitCanvas.setSize === 'function') {
        hitCanvas.setSize(w, h);
      }
    });
  }

  /**
   * Restaura camadas e superfícies de canvas após o retorno do app de segundo plano no mobile,
   * preservando zoom/pan e recarregando bitmaps eventualmente descartados pela GPU do sistema.
   */
  async recoverAfterResume(): Promise<void> {
    if (!this.stage) return;

    const container = this.stage.container();
    if (container && container.clientWidth > 0 && container.clientHeight > 0) {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (this.stage.width() !== w || this.stage.height() !== h) {
        this.stage.width(w);
        this.stage.height(h);
      }
      this.baseScale = Math.max(w / this.VIRTUAL_WIDTH, h / this.VIRTUAL_HEIGHT);
      this.baseOffsetX = (w - this.VIRTUAL_WIDTH * this.baseScale) / 2;
      this.baseOffsetY = (h - this.VIRTUAL_HEIGHT * this.baseScale) / 2;
    }

    // Reaplica dimensões e matriz pixelRatio nos canvases antes de redesenhar
    this.resetLayerCanvases();

    const isKonvaImageBroken = (imgNode: Konva.Image): boolean => {
      const src = imgNode.image();
      if (!src) return true;
      if (src instanceof HTMLCanvasElement) {
        return src.width === 0 || src.height === 0;
      }
      if (src instanceof HTMLImageElement) {
        return !src.complete || src.naturalWidth === 0;
      }
      return false;
    };

    const bgImages = (this.bgLayer?.find('Image') || []) as Konva.Image[];
    const needsBgRebuild = !this.bgLayer || bgImages.length === 0 || bgImages.some(isKonvaImageBroken);
    if (needsBgRebuild) {
      if (this.bgImageUrl) invalidateBitmapCacheEntry(this.bgImageUrl);
      if (this.wallTextureUrl) invalidateBitmapCacheEntry(this.wallTextureUrl);
      if (this.floorTextureUrl) invalidateBitmapCacheEntry(this.floorTextureUrl);
      await this.renderEnvironment();
    }

    const decorImages = (this.decorLayer?.find('Image') || []) as Konva.Image[];
    const hasBrokenDecor = decorImages.some(isKonvaImageBroken);
    if (hasBrokenDecor) {
      const selectedId = this.selectedNode?.getAttr('itemMeta')?.instanceId || null;
      const elements = this.getSceneElements();
      for (const el of elements) {
        if (el.previewUrl) invalidateBitmapCacheEntry(el.previewUrl);
        if (el.customCoverUrl) invalidateBitmapCacheEntry(el.customCoverUrl);
        if (el.tabletopCoverUrl) invalidateBitmapCacheEntry(el.tabletopCoverUrl);
      }
      await this.loadSceneElements(elements, selectedId);
    }

    this.applyViewTransform();
    this.bgLayer?.draw();
    this.decorLayer?.draw();
    this.uiLayer?.draw();

    // Redesenho de segurança no frame seguinte após o Chrome Custom Tab estabilizar o viewport
    requestAnimationFrame(() => {
      if (!this.stage) return;
      this.resetLayerCanvases();
      this.applyViewTransform();
      this.bgLayer?.draw();
      this.decorLayer?.draw();
      this.uiLayer?.draw();
    });
  }

  async renderEnvironment() {
    if (!this.bgLayer) return;
    this.bgLayer.destroyChildren();

    // Se nenhum cenário fotográfico e nenhuma parede personalizada estiverem definidos, garante o cenário padrão
    const effectiveBg = this.bgImageUrl || (!this.wallTextureUrl ? DEFAULT_SCENARIO_BG : null);

    // 1. Cenário Fotográfico Completo (Foto real com parede ~60% e chão ~40%)
    if (effectiveBg) {
      try {
        const bgImg = await loadImageAsync(effectiveBg);
        const bgNode = new Konva.Image({
          name: 'bg-element',
          x: 0,
          y: 0,
          width: this.VIRTUAL_WIDTH,
          height: this.VIRTUAL_HEIGHT,
          image: bgImg,
          listening: false
        });
        this.bgLayer.destroyChildren();
        this.bgLayer.add(bgNode);
        this.bgLayer.batchDraw();
        return;
      } catch (err) {
        console.warn('Falha ao carregar cenário fotográfico, usando texturas modulares:', err);
      }
    }

    // 2. Cenário Modular (Parede + Piso separados)
    const wallImg = await loadImageAsync(this.wallTextureUrl);
    const wallNode = new Konva.Image({
      name: 'bg-element',
      x: 0,
      y: 0,
      width: this.VIRTUAL_WIDTH,
      height: this.WALL_HEIGHT,
      image: wallImg,
      listening: false
    });

    const floorImg = await loadImageAsync(this.floorTextureUrl);
    const floorNode = new Konva.Image({
      name: 'bg-element',
      x: 0,
      y: this.WALL_HEIGHT,
      width: this.VIRTUAL_WIDTH,
      height: this.FLOOR_HEIGHT,
      image: floorImg,
      listening: false
    });

    this.bgLayer.destroyChildren();
    this.bgLayer.add(wallNode);
    this.bgLayer.add(floorNode);
    this.bgLayer.batchDraw();
  }

  async setEnvironmentScenario(scenarioUrl: string) {
    this.bgImageUrl = scenarioUrl;
    await this.renderEnvironment();
    this.saveSnapshot();
  }

  async setEnvironmentTextures(wallUrl: string | null, floorUrl: string | null) {
    this.bgImageUrl = null;
    if (wallUrl) this.wallTextureUrl = wallUrl;
    if (floorUrl) this.floorTextureUrl = floorUrl;
    await this.renderEnvironment();
    this.saveSnapshot();
  }

  setupTransformer() {
    if (!this.uiLayer) return;
    // Círculos reduzidos em 25% (26px -> 20px, raio 10px)
    this.transformer = new Konva.Transformer({
      rotateAnchorOffset: 0,
      enabledAnchors: ['top-right'], // Apenas top-right é âncora nativa de escala do Konva
      rotateEnabled: false, // Desativa âncora flutuante externa nativa; rotação integrada no canto superior esquerdo
      anchorSize: 20,
      anchorCornerRadius: 10,
      anchorStroke: '#B58938',
      anchorFill: '#ffffff',
      anchorStrokeWidth: 2,
      borderStroke: '#B58938',
      borderStrokeWidth: 1.8,
      borderDash: [5, 4],
      keepRatio: true,
      shouldOverdrawWholeArea: false,
      flipEnabled: false, // Impede inversão acidental de escala pelo transformer
      ignoreStroke: true,
      boundBoxFunc: (oldBox, newBox) => {
        const MIN_SIZE = 28;
        // Se a largura ou altura ficar menor que o tamanho mínimo funcional, trava no tamanho anterior
        if (Math.abs(newBox.width) < MIN_SIZE || Math.abs(newBox.height) < MIN_SIZE) {
          return oldBox;
        }
        // Impede inversão de caixa pelo transformer (evita scale negativo descontrolado)
        if (newBox.width < 0 || newBox.height < 0) {
          return oldBox;
        }
        return newBox;
      },
      anchorStyleFunc: (anchor) => {
        anchor.hitStrokeWidth(16);
        // Desenha o ícone de seta diagonal de duas pontas (⤢) no botão superior direito
        if (anchor.hasName('top-right')) {
          anchor.stroke('#B58938');
          anchor.fill('#ffffff');
          anchor.strokeWidth(2);
          anchor.cornerRadius(10);
          anchor.sceneFunc((ctx, shape) => {
            const w = shape.width();
            const h = shape.height();
            const r = typeof shape.cornerRadius() === 'number' ? (shape.cornerRadius() as number) : 10;

            // Fundo circular
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2, false);
            ctx.closePath();
            ctx.fillStrokeShape(shape);

            // Seta diagonal com 2 pontas (⤢)
            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.strokeStyle = '#B58938';
            ctx.fillStyle = '#B58938';
            ctx.lineWidth = 1.3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Linha diagonal principal (do canto inferior-esquerdo ao superior-direito)
            ctx.beginPath();
            ctx.moveTo(-4.5, 4.5);
            ctx.lineTo(4.5, -4.5);
            ctx.stroke();

            // Ponta superior direita (apontando para cima-direita)
            ctx.beginPath();
            ctx.moveTo(1.5, -4.5);
            ctx.lineTo(4.5, -4.5);
            ctx.lineTo(4.5, -1.5);
            ctx.stroke();

            // Ponta inferior esquerda (apontando para baixo-esquerda)
            ctx.beginPath();
            ctx.moveTo(-1.5, 4.5);
            ctx.lineTo(-4.5, 4.5);
            ctx.lineTo(-4.5, 1.5);
            ctx.stroke();

            ctx.restore();
          });
        }
      }
    });

    // Desativa o interceptador '.back' interno do Transformer que causava conflito de drag no mobile
    const backShape = this.transformer.findOne('.back');
    if (backShape) {
      backShape.listening(false);
      backShape.draggable(false);
    }

    this.createCornerActionButtons();

    this.transformer.on('transform', () => {
      this.updateCornerActionButtons();
      this.decorLayer?.batchDraw();
      this.uiLayer?.batchDraw();
    });

    this.transformer.on('transformend', () => {
      if (this.selectedNode && this.transformer) {
        (this.transformer as any)._resetTransformCache();
        this.transformer.update();
      }
      this.updateCornerActionButtons();
      this.decorLayer?.batchDraw();
      this.uiLayer?.draw();
      this.saveSnapshot();
      this.notifyLayersChange();
    });

    this.uiLayer.add(this.transformer);
  }

  private createCornerActionButtons() {
    if (!this.transformer) return;

    const stopEvt = (e: any) => {
      if (e && e.cancelBubble !== undefined) e.cancelBubble = true;
    };

    // 1. Botão de Rotação (Canto Superior Esquerdo - Círculo reduzido em 25%)
    this.btnCornerRotate = new Konva.Group({
      name: 'corner-btn-rotate',
      visible: false,
      listening: true
    });

    const hitRotate = new Konva.Circle({
      radius: 20,
      fill: 'transparent',
      listening: true
    });

    const circleRotate = new Konva.Circle({
      radius: 10,
      fill: '#ffffff',
      stroke: '#B58938',
      strokeWidth: 2,
      listening: false
    });

    // Ícone de Rotação: Seta curva girando no sentido horário (⟳)
    const iconRotate = new Konva.Shape({
      sceneFunc: (ctx, shape) => {
        ctx.save();
        ctx.strokeStyle = '#B58938';
        ctx.fillStyle = '#B58938';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Arco circular de rotação (~270 graus)
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, -Math.PI * 0.8, Math.PI * 0.35, false);
        ctx.stroke();

        // Seta tangencial na ponta do arco
        const endAngle = Math.PI * 0.35;
        const ex = Math.cos(endAngle) * 4.5;
        const ey = Math.sin(endAngle) * 4.5;
        const tanX = -Math.sin(endAngle);
        const tanY = Math.cos(endAngle);
        ctx.beginPath();
        ctx.moveTo(ex + tanX * 3.2, ey + tanY * 3.2);
        ctx.lineTo(ex - tanY * 2.3, ey + tanX * 2.3);
        ctx.lineTo(ex + tanY * 1.4, ey - tanX * 1.4);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      },
      listening: false
    });

    this.btnCornerRotate.add(hitRotate);
    this.btnCornerRotate.add(circleRotate);
    this.btnCornerRotate.add(iconRotate);

    this.btnCornerRotate.on('mouseenter', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = 'crosshair';
      circleRotate.fill('#fbf8f1');
      this.uiLayer?.batchDraw();
    });
    this.btnCornerRotate.on('mouseleave', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = '';
      circleRotate.fill('#ffffff');
      this.uiLayer?.batchDraw();
    });

    // 2. Botão de Espelhar (Canto Inferior Esquerdo - Círculo reduzido em 25%)
    this.btnCornerFlip = new Konva.Group({
      name: 'corner-btn-flip',
      visible: false,
      listening: true
    });

    const hitFlip = new Konva.Circle({
      radius: 20,
      fill: 'transparent',
      listening: true
    });

    const circleFlip = new Konva.Circle({
      radius: 10,
      fill: '#ffffff',
      stroke: '#B58938',
      strokeWidth: 2,
      listening: false
    });

    // Ícone de Espelhar: Dois triângulos opostos com eixo central
    const iconFlip = new Konva.Shape({
      sceneFunc: (ctx, shape) => {
        // Eixo divisor central
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(0, 5);
        ctx.strokeStyle = '#B58938';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Triângulo esquerdo (apontando para esquerda)
        ctx.beginPath();
        ctx.moveTo(-1.2, -4);
        ctx.lineTo(-5.5, 0);
        ctx.lineTo(-1.2, 4);
        ctx.closePath();
        ctx.fillStyle = '#B58938';
        ctx.fill();

        // Triângulo direito (apontando para direita)
        ctx.beginPath();
        ctx.moveTo(1.2, -4);
        ctx.lineTo(5.5, 0);
        ctx.lineTo(1.2, 4);
        ctx.closePath();
        ctx.fillStyle = '#B58938';
        ctx.fill();
      },
      listening: false
    });

    this.btnCornerFlip.add(hitFlip);
    this.btnCornerFlip.add(circleFlip);
    this.btnCornerFlip.add(iconFlip);

    this.btnCornerFlip.on('click tap', (e) => {
      stopEvt(e);
      this.flipHorizontal();
    });
    this.btnCornerFlip.on('mousedown touchstart', stopEvt);

    this.btnCornerFlip.on('mouseenter', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = 'pointer';
      circleFlip.fill('#fbf8f1');
      this.uiLayer?.batchDraw();
    });
    this.btnCornerFlip.on('mouseleave', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = '';
      circleFlip.fill('#ffffff');
      this.uiLayer?.batchDraw();
    });

    // 3. Botão de Duplicar (Canto Inferior Direito - Círculo reduzido em 25%)
    this.btnCornerDuplicate = new Konva.Group({
      name: 'corner-btn-duplicate',
      visible: false,
      listening: true
    });

    const hitDup = new Konva.Circle({
      radius: 20,
      fill: 'transparent',
      listening: true
    });

    const circleDup = new Konva.Circle({
      radius: 10,
      fill: '#ffffff',
      stroke: '#B58938',
      strokeWidth: 2,
      listening: false
    });

    // Ícone de Duplicar: Dois quadrados sobrepostos
    const iconDup = new Konva.Shape({
      sceneFunc: (ctx, shape) => {
        ctx.strokeStyle = '#B58938';
        ctx.lineWidth = 1.1;

        // Quadrado traseiro (topo-direita)
        ctx.beginPath();
        ctx.strokeRect(-0.8, -5, 5.8, 5.8);

        // Quadrado frontal (baixo-esquerda, com fundo que sobrepõe o traseiro)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-5, -0.8, 5.8, 5.8);
        ctx.strokeRect(-5, -0.8, 5.8, 5.8);
      },
      listening: false
    });

    this.btnCornerDuplicate.add(hitDup);
    this.btnCornerDuplicate.add(circleDup);
    this.btnCornerDuplicate.add(iconDup);

    this.btnCornerDuplicate.on('click tap', (e) => {
      stopEvt(e);
      this.duplicateSelected();
    });
    this.btnCornerDuplicate.on('mousedown touchstart', stopEvt);

    this.btnCornerDuplicate.on('mouseenter', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = 'pointer';
      circleDup.fill('#fbf8f1');
      this.uiLayer?.batchDraw();
    });
    this.btnCornerDuplicate.on('mouseleave', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = '';
      circleDup.fill('#ffffff');
      this.uiLayer?.batchDraw();
    });

    // 4. Alça Flutuante de Arraste / Mover (Topo-Centro - Haste e altura reduzidas para y=-26)
    this.btnCornerMove = new Konva.Group({
      name: 'handle-btn-move',
      visible: false,
      listening: true
    });

    // Haste de conexão vertical elegante (liga o topo da seleção até a alça)
    const stemMove = new Konva.Line({
      points: [0, 0, 0, 26],
      stroke: '#B58938',
      strokeWidth: 1.8,
      dash: [3, 2.5],
      listening: false
    });

    // Área de toque generosa (40px de diâmetro) para facilidade de toque no mobile
    const hitMove = new Konva.Circle({
      x: 0,
      y: 0,
      radius: 20,
      fill: 'transparent',
      listening: true
    });

    // Círculo visual reduzido em 25% com visual ouro nobre
    const circleMove = new Konva.Circle({
      x: 0,
      y: 0,
      radius: 10,
      fill: '#ffffff',
      stroke: '#B58938',
      strokeWidth: 2,
      shadowColor: 'rgba(0, 0, 0, 0.15)',
      shadowBlur: 5,
      shadowOpacity: 0.25,
      shadowOffset: { x: 0, y: 1.5 },
      listening: false
    });

    // Ícone de 4 setas direcionais em cruz (Move tool multidirecional nítida)
    const iconMove = new Konva.Shape({
      x: 0,
      y: 0,
      sceneFunc: (ctx, shape) => {
        ctx.save();
        ctx.strokeStyle = '#B58938';
        ctx.fillStyle = '#B58938';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Cruz Central
        ctx.beginPath();
        ctx.moveTo(0, -5.5);
        ctx.lineTo(0, 5.5);
        ctx.moveTo(-5.5, 0);
        ctx.lineTo(5.5, 0);
        ctx.stroke();

        // Seta Cima (preenchida em dourado #B58938)
        ctx.beginPath();
        ctx.moveTo(0, -7.0);
        ctx.lineTo(-2.5, -4.2);
        ctx.lineTo(2.5, -4.2);
        ctx.closePath();
        ctx.fill();

        // Seta Baixo (preenchida em dourado #B58938)
        ctx.beginPath();
        ctx.moveTo(0, 7.0);
        ctx.lineTo(-2.5, 4.2);
        ctx.lineTo(2.5, 4.2);
        ctx.closePath();
        ctx.fill();

        // Seta Esquerda (preenchida em dourado #B58938)
        ctx.beginPath();
        ctx.moveTo(-7.0, 0);
        ctx.lineTo(-4.2, -2.5);
        ctx.lineTo(-4.2, 2.5);
        ctx.closePath();
        ctx.fill();

        // Seta Direita (preenchida em dourado #B58938)
        ctx.beginPath();
        ctx.moveTo(7.0, 0);
        ctx.lineTo(4.2, -2.5);
        ctx.lineTo(4.2, 2.5);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      },
      listening: false
    });

    this.btnCornerMove.add(stemMove);
    this.btnCornerMove.add(hitMove);
    this.btnCornerMove.add(circleMove);
    this.btnCornerMove.add(iconMove);

    this.btnCornerMove.on('mouseenter', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = 'grab';
      circleMove.fill('#fbf8f1');
      this.uiLayer?.batchDraw();
    });

    this.btnCornerMove.on('mouseleave', () => {
      if (performance.now() - this.lastTouchTime < 600) return;
      if (this.stage?.content) this.stage.content.style.cursor = '';
      circleMove.fill('#ffffff');
      this.uiLayer?.batchDraw();
    });

    this.transformer.add(this.btnCornerRotate);
    this.transformer.add(this.btnCornerFlip);
    this.transformer.add(this.btnCornerDuplicate);
    this.transformer.add(this.btnCornerMove);
  }

  updateCornerActionButtons() {
    if (!this.selectedNode || !this.transformer || this.isRepositioningCover) {
      if (this.btnCornerRotate) this.btnCornerRotate.visible(false);
      if (this.btnCornerFlip) this.btnCornerFlip.visible(false);
      if (this.btnCornerDuplicate) this.btnCornerDuplicate.visible(false);
      if (this.btnCornerMove) this.btnCornerMove.visible(false);
      return;
    }

    const back = this.transformer.findOne('.back') as Konva.Shape | null;
    if (!back) {
      if (this.btnCornerRotate) this.btnCornerRotate.visible(false);
      if (this.btnCornerFlip) this.btnCornerFlip.visible(false);
      if (this.btnCornerDuplicate) this.btnCornerDuplicate.visible(false);
      if (this.btnCornerMove) this.btnCornerMove.visible(false);
      return;
    }

    // Obtém dimensões sem padding do nó selecionado no sistema de coordenadas do Transformer
    const nodeRect = typeof (this.transformer as any)._getNodeRect === 'function'
      ? (this.transformer as any)._getNodeRect()
      : null;
    const rawW = nodeRect && typeof nodeRect.width === 'number'
      ? nodeRect.width
      : (this.selectedNode.width() * Math.abs(this.selectedNode.scaleX() || 1));
    const rawH = nodeRect && typeof nodeRect.height === 'number'
      ? nodeRect.height
      : (this.selectedNode.height() * Math.abs(this.selectedNode.scaleY() || 1));
    const bw = Math.abs(rawW);
    const bh = Math.abs(rawH);

    // Padding fixo elegante de 4px que mantém a moldura e âncoras perfeitamente ajustadas à peça
    const pad = 4;
    if (this.transformer.padding() !== pad) {
      this.transformer.padding(pad);
    }

    // Atualiza o quadro delimitador tracejado (.back) para envolver perfeitamente o padding fixo
    back.x(-pad);
    back.y(-pad);
    back.width(bw + pad * 2);
    back.height(bh + pad * 2);

    // Ajusta a escala visual dos botões quando a peça for muito pequena para evitar sobreposição
    const minDim = Math.min(bw, bh);
    const btnScale = minDim < 65 ? Math.max(0.70, minDim / 65) : 1;

    // Canto superior esquerdo: Rotação (seta girando)
    if (this.btnCornerRotate) {
      this.btnCornerRotate.scale({ x: btnScale, y: btnScale });
      this.btnCornerRotate.position({ x: -pad, y: -pad });
      this.btnCornerRotate.visible(true);
    }

    // Canto inferior esquerdo: Espelhar
    if (this.btnCornerFlip) {
      this.btnCornerFlip.scale({ x: btnScale, y: btnScale });
      this.btnCornerFlip.position({ x: -pad, y: bh + pad });
      this.btnCornerFlip.visible(true);
    }

    // Canto inferior direito: Duplicar
    if (this.btnCornerDuplicate) {
      this.btnCornerDuplicate.scale({ x: btnScale, y: btnScale });
      this.btnCornerDuplicate.position({ x: bw + pad, y: bh + pad });
      this.btnCornerDuplicate.visible(true);
    }

    // Posiciona a alça de mover no topo-centro com altura de -26px a partir do topo delimitado
    if (this.btnCornerMove) {
      this.btnCornerMove.scale({ x: btnScale, y: btnScale });
      this.btnCornerMove.position({ x: bw / 2, y: -pad - 26 });
      this.btnCornerMove.visible(true);
    }
  }

  private isRotateHandle(target: Konva.Node | null | undefined): boolean {
    if (!target) return false;
    let curr: Konva.Node | null = target;
    while (curr) {
      const name = curr.name ? curr.name() : '';
      if (name === 'corner-btn-rotate') return true;
      if (curr === this.stage) break;
      curr = curr.getParent();
    }
    return false;
  }

  private isMoveHandle(target: Konva.Node | null | undefined): boolean {
    if (!target) return false;
    let curr: Konva.Node | null = target;
    while (curr) {
      const name = curr.name ? curr.name() : '';
      if (name === 'handle-btn-move' || name.includes('btn-move')) return true;
      if (curr === this.stage) break;
      curr = curr.getParent();
    }
    return false;
  }

  private isTransformerAnchor(target: Konva.Node | null | undefined): boolean {
    if (!target || !this.transformer) return false;
    const name = target.name ? target.name() : '';
    return target.getParent() === (this.transformer as any) && name.includes('_anchor');
  }

  private isCornerActionButton(target: Konva.Node | null | undefined): boolean {
    if (!target) return false;
    let curr: Konva.Node | null = target;
    while (curr) {
      const name = curr.name ? curr.name() : '';
      if (name === 'corner-btn-flip' || name === 'corner-btn-duplicate') return true;
      if (curr === this.stage) break;
      curr = curr.getParent();
    }
    return false;
  }

  /**
   * Agenda um único frame de renderização rápida (apenas drawScene, sem HitCanvas)
   * sincronizado com a taxa de atualização da tela (60Hz / 120Hz).
   */
  private scheduleFastDraw() {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;

      if (this.draggingNode && this.pendingDragPos) {
        this.draggingNode.position(this.pendingDragPos);
      }

      if (this.pendingCoverRefresh && this.selectedNode) {
        this.pendingCoverRefresh = false;
        this.refreshCoverPlacementOnNode(this.selectedNode, false);
        const zoomBadge = document.getElementById('stage-cover-zoom-value');
        const zoomSlider = document.getElementById('stage-cover-zoom-slider') as HTMLInputElement | null;
        const meta = this.selectedNode.getAttr('itemMeta') || {};
        const scaleVal = (this.activeCoverRepositionPart === 'top' ? meta.tabletopScale : meta.coverScale) || 1;
        if (zoomBadge) zoomBadge.textContent = `${Math.round(scaleVal * 100)}%`;
        if (zoomSlider) zoomSlider.value = String(scaleVal);
      }

      this.decorLayer?.drawScene();
      if (!this.draggingNode) {
        this.uiLayer?.drawScene();
      }
    });
  }

  // ========================================================
  // MOTOR DE SELEÇÃO E ARRASTE DIRETO 1:1 (ZERO LAG MOBILE)
  // ========================================================
  setupDirectInteraction() {
    if (!this.stage) return;

    const getTouchDistance = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const getTouchCenter = (t1: Touch, t2: Touch) => ({
      x: (t1.clientX + t2.clientX) * 0.5,
      y: (t1.clientY + t2.clientY) * 0.5
    });

    const startCoverPinch = (t1: Touch, t2: Touch) => {
      if (!this.selectedNode) return;
      const meta = this.selectedNode.getAttr('itemMeta') || {};
      const hasCover = Boolean(meta.customCoverUrl || meta.tabletopCoverUrl);
      if (!hasCover) return;
      const center = getTouchCenter(t1, t2);
      this.isDraggingCoverInternal = false;
      this.isPinchingCover = true;
      this.isPinchingStage = false;
      this.pinchStartDist = Math.max(12, getTouchDistance(t1, t2));
      this.pinchStartScale = (this.activeCoverRepositionPart === 'top' ? meta.tabletopScale : meta.coverScale) || 1;
      this.pinchStartCenterX = center.x;
      this.pinchStartCenterY = center.y;
      this.dragStartCoverOffsetX = (this.activeCoverRepositionPart === 'top' ? meta.tabletopOffsetX : meta.coverOffsetX) || 0;
      this.dragStartCoverOffsetY = (this.activeCoverRepositionPart === 'top' ? meta.tabletopOffsetY : meta.coverOffsetY) || 0;
    };

    const startStagePinch = (t1: Touch, t2: Touch) => {
      const dist = Math.max(12, getTouchDistance(t1, t2));
      const center = getTouchCenter(t1, t2);
      this.isDraggingCoverInternal = false;
      this.isPinchingCover = false;
      this.isPinchingStage = true;
      this.pinchStageStartDist = dist;
      this.pinchStageStartZoom = this.zoomLevel;
      this.pinchUnlockedBelow100 = this.zoomLevel < 0.995;
      this.pinchLockedAt100 = false;
      this.pinchZoomAnchorDist = dist;
      this.pinchStageStartCenter = { x: center.x, y: center.y };
      this.pinchStageStartPan = { x: this.panX, y: this.panY };

      const contentEl = this.stage?.content || this.stage?.container();
      const rect = contentEl ? contentEl.getBoundingClientRect() : { left: 0, top: 0 };
      const centerScreenX = (center.x - rect.left) / (this.dragContainerScaleX || 1);
      const centerScreenY = (center.y - rect.top) / (this.dragContainerScaleY || 1);
      const startScale = this.baseScale * this.zoomLevel;
      this.pinchStageStartVirtualFocus = {
        x: (centerScreenX - (this.baseOffsetX + this.panX)) / (startScale || 1),
        y: (centerScreenY - (this.baseOffsetY + this.panY)) / (startScale || 1)
      };
    };

    const startSelectedNodeDrag = (clientX: number, clientY: number, candidates: Konva.Group[]) => {
      const unlockedNodes = this.selectedNodes.filter((n) => !n.getAttr('locked'));
      if (unlockedNodes.length === 0) return;

      this.draggingNode = unlockedNodes[0];
      this.dragStartClientX = clientX;
      this.dragStartClientY = clientY;
      this.dragStartNodeX = this.draggingNode.x();
      this.dragStartNodeY = this.draggingNode.y();
      this.dragStartNodesPositions.clear();
      unlockedNodes.forEach((n) => {
        this.dragStartNodesPositions.set(n, { x: n.x(), y: n.y() });
      });
      this.hasMovedDuringDrag = false;
      this.dragCandidatesOnDown = candidates;
      this.pendingDragPos = null;
    };

    const abortTouchItemInteraction = (restorePreTouchSelection: boolean) => {
      this.pendingMultiDeselectNodes = null;
      this.pendingNarrowSelectNode = null;

      if (this.isRotatingNode && this.selectedNode) {
        this.selectedNode.rotation(this.rotateNodeStartRotation);
        this.isRotatingNode = false;
        this.updateCornerActionButtons();
        this.decorLayer?.batchDraw();
        this.uiLayer?.draw();
      } else {
        this.isRotatingNode = false;
      }

      if (this.transformer && (this.transformer as any).isTransforming && (this.transformer as any).isTransforming()) {
        (this.transformer as any).stopTransform();
      }

      if (this.draggingNode) {
        if (this.hasMovedDuringDrag) {
          if (this.dragStartNodesPositions.size > 0) {
            this.dragStartNodesPositions.forEach((pos, node) => {
              node.position({ x: pos.x, y: pos.y });
            });
          } else {
            this.draggingNode.position({ x: this.dragStartNodeX, y: this.dragStartNodeY });
          }
          if (this.transformer) {
            this.transformer.visible(true);
            (this.transformer as any)._resetTransformCache();
            this.transformer.update();
          }
          if (this.uiLayer) {
            this.uiLayer.listening(true);
          }
          this.updateCornerActionButtons();
          this.decorLayer?.batchDraw();
          this.uiLayer?.draw();
        }
        this.draggingNode = null;
        this.pendingDragPos = null;
        this.hasMovedDuringDrag = false;
      }

      if (restorePreTouchSelection && this.hasTouchInteractionSnapshot) {
        const snapshot = this.touchStartSnapshotSelection.filter((n) => Boolean(n.getLayer()));
        const changed =
          snapshot.length !== this.selectedNodes.length ||
          snapshot.some((n, i) => this.selectedNodes[i] !== n) ||
          this.isolatedGroupId !== this.touchStartIsolatedGroupId;
        this.isolatedGroupId = this.touchStartIsolatedGroupId;
        if (changed) {
          this.selectNodes(snapshot);
        }
      }
      this.hasTouchInteractionSnapshot = false;
      this.touchStartSnapshotSelection = [];
    };

    const handleDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
      if (!this.stage) return;
      const rawEvt = e.evt;
      const isTouch = rawEvt.type.startsWith('touch');

      this.pendingMultiDeselectNodes = null;
      this.pendingNarrowSelectNode = null;

      const contentEl = this.stage.content || this.stage.container();
      const rect = contentEl.getBoundingClientRect();
      this.dragContainerScaleX = (rect.width / (this.stage.width() || 1)) || 1;
      this.dragContainerScaleY = (rect.height / (this.stage.height() || 1)) || 1;

      if (isTouch) {
        this.lastTouchTime = performance.now();
        const touchEvt = rawEvt as TouchEvent;

        // GESTO COM 2 OU MAIS DEDOS NO MOBILE: EXCLUSIVO PARA ZOOM/PINÇA DO PALCO
        if (touchEvt.touches && touchEvt.touches.length >= 2) {
          if (rawEvt.cancelable) rawEvt.preventDefault();
          this.awaitingPinchLift = false;

          // Cancela qualquer seleção/arraste/rotação iniciada pelo 1º dedo milissegundos antes
          abortTouchItemInteraction(true);

          // 1. Gesto de Pinça na Capa (quando em modo Enquadrar Capa ativo)
          if (this.isRepositioningCover && this.selectedNode) {
            startCoverPinch(touchEvt.touches[0], touchEvt.touches[1]);
            return;
          }

          // 2. Gesto de Pinça e Pan do Palco Inteiro (apenas 2 dedos)
          startStagePinch(touchEvt.touches[0], touchEvt.touches[1]);
          return;
        }

        if (this.awaitingPinchLift) {
          if (rawEvt.cancelable) rawEvt.preventDefault();
          return;
        }

        // Cooldown após soltar a pinça: impede que o dedo residual toque ou arraste acidentalmente um item
        if (performance.now() - this.lastPinchEndTime < 260) {
          if (rawEvt.cancelable) rawEvt.preventDefault();
          return;
        }

        if (!this.hasTouchInteractionSnapshot) {
          this.touchStartSnapshotSelection = [...this.selectedNodes];
          this.touchStartIsolatedGroupId = this.isolatedGroupId;
          this.hasTouchInteractionSnapshot = true;
        }
      } else {
        // Ignora mousedown sintético disparado pelo navegador mobile após touchstart
        if (performance.now() - this.lastTouchTime < 500) return;
        const mouseEvt = rawEvt as MouseEvent;
        if (mouseEvt.button !== undefined && mouseEvt.button !== 0) return;
      }

      // Se clicou/tocou em um dos botões de ação de canto (Espelhar ou Duplicar), deixa o botão agir
      if (this.isCornerActionButton(e.target)) {
        return;
      }

      // Se clicou/tocou em uma das âncoras de canto ou rotação do Transformer, deixa o Transformer agir
      if (this.isTransformerAnchor(e.target)) {
        return;
      }

      if (isTouch && rawEvt.cancelable) {
        rawEvt.preventDefault();
      }

      const clientX = isTouch
        ? (rawEvt as TouchEvent).touches[0].clientX
        : (rawEvt as MouseEvent).clientX;
      const clientY = isTouch
        ? (rawEvt as TouchEvent).touches[0].clientY
        : (rawEvt as MouseEvent).clientY;

      // Se clicou/tocou no Botão de Rotação (canto superior esquerdo), inicia a rotação em torno do centro da peça com ponto de pivô fixo
      if (this.isRotateHandle(e.target) && this.selectedNode && !this.selectedNode.getAttr('locked')) {
        this.isRotatingNode = true;
        const centerLocal = { x: this.selectedNode.width() / 2, y: this.selectedNode.height() / 2 };
        this.rotateNodeCenterParent = this.selectedNode.getTransform().point(centerLocal);
        const centerStage = this.selectedNode.getAbsoluteTransform().point(centerLocal);
        this.rotateCenterScreenX = rect.left + centerStage.x * this.dragContainerScaleX;
        this.rotateCenterScreenY = rect.top + centerStage.y * this.dragContainerScaleY;

        const dx = clientX - this.rotateCenterScreenX;
        const dy = clientY - this.rotateCenterScreenY;
        this.rotateStartAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        this.rotateNodeStartRotation = this.selectedNode.rotation() || 0;
        this.rotateFlipSign = (this.selectedNode.scaleX() || 1) < 0 ? -1 : 1;
        return;
      }

      // Se clicou/tocou na Alça de Arraste (Move Handle), inicia o arraste da peça selecionada com visão 100% livre
      if (this.isMoveHandle(e.target) && this.selectedNodes.length > 0) {
        startSelectedNodeDrag(clientX, clientY, this.selectedNodes);
        return;
      }

      const pointerPos = {
        x: (clientX - rect.left) / this.dragContainerScaleX,
        y: (clientY - rect.top) / this.dragContainerScaleY
      };

      // 1. Se estamos no modo de enquadrar capa (ativado pelo botão)
      if (this.isRepositioningCover && this.selectedNode) {
        this.isDraggingCoverInternal = true;
        this.dragStartClientX = clientX;
        this.dragStartClientY = clientY;
        const meta = this.selectedNode.getAttr('itemMeta') || {};
        if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
          this.dragStartCoverOffsetX = meta.tabletopOffsetX || 0;
          this.dragStartCoverOffsetY = meta.tabletopOffsetY || 0;
        } else {
          this.dragStartCoverOffsetX = meta.coverOffsetX || 0;
          this.dragStartCoverOffsetY = meta.coverOffsetY || 0;
        }
        return;
      }

      // 2. Busca peças opacas exatamente sob o dedo/cursor
      const candidates = this.findOpaqueItemsAtPoint(pointerPos);

      if (candidates.length === 0) {
        this.deselect();
        // No touch, apenas 2 dedos em pinça arrastam o cenário (1 dedo no fundo não arrasta)
        if (!isTouch) {
          this.dragStartClientX = clientX;
          this.dragStartClientY = clientY;
          this.pinchStageStartPan = { x: this.panX, y: this.panY };
          this.isPinchingStage = true;
          this.pinchStageStartDist = 0; // Pan de 1 ponteiro apenas para mouse no desktop
        }
        return;
      }

      // Decide qual peça selecionar/arrastar imediatamente no mesmo gesto
      const clicked = candidates[0];
      const clickedMeta = clicked.getAttr('itemMeta') as PresetItem | undefined;
      const isShift = Boolean(rawEvt && (rawEvt as MouseEvent).shiftKey);
      const isMulti = isShift || this.isMultiSelectMode;

      if (clickedMeta?.groupId && !isMulti) {
        if (this.isolatedGroupId === clickedMeta.groupId) {
          // No modo de edição de peça isolada deste grupo: seleciona a peça individual clicada
          const isNodeAlreadySelected = this.selectedNode === clicked && this.selectedNodes.length === 1;
          if (isNodeAlreadySelected) {
            this.wasAlreadySelectedOnDown = true;
          } else {
            this.wasAlreadySelectedOnDown = false;
            this.wasSelectedByCycleOrLayer = false;
            this.selectNodes([clicked]);
          }
        } else {
          // Clicou em peça vinculada a um grupo: seleciona todo o grupo automaticamente (estilo Canva)
          const groupNodes = this.getSceneNodes().filter((n) => {
            const m = n.getAttr('itemMeta') as PresetItem | undefined;
            return m?.groupId && m.groupId === clickedMeta.groupId;
          });

          const isGroupAlreadySelected =
            this.selectedNodes.length === groupNodes.length &&
            groupNodes.every((n) => this.selectedNodes.includes(n));

          if (isGroupAlreadySelected) {
            this.wasAlreadySelectedOnDown = true;
          } else {
            this.wasAlreadySelectedOnDown = false;
            this.wasSelectedByCycleOrLayer = false;
            this.selectNodes(groupNodes);
          }
        }
      } else if (isMulti) {
        // Multi-seleção ativa (Shift ou botão Vários)
        this.wasAlreadySelectedOnDown = false;
        this.wasSelectedByCycleOrLayer = false;

        const targetNodes =
          clickedMeta?.groupId && this.isolatedGroupId !== clickedMeta.groupId
            ? this.getSceneNodes().filter(
                (n) => (n.getAttr('itemMeta') as PresetItem | undefined)?.groupId === clickedMeta.groupId
              )
            : [clicked];

        const isAlreadySelected = targetNodes.every((n) => this.selectedNodes.includes(n));

        if (isAlreadySelected) {
          // Adia a remoção para o handleUp (caso o usuário não arraste) para permitir arrastar todo o conjunto
          this.pendingMultiDeselectNodes = targetNodes;
        } else {
          const newSelection = [...this.selectedNodes];
          targetNodes.forEach((n) => {
            if (!newSelection.includes(n)) newSelection.push(n);
          });
          this.selectNodes(newSelection);
        }
      } else {
        if (this.selectedNodes.length > 1 && this.selectedNodes.includes(clicked)) {
          // Clicou em uma das múltiplas peças já selecionadas: mantém todas para permitir o arraste conjunto
          this.wasAlreadySelectedOnDown = false;
          this.wasSelectedByCycleOrLayer = false;
          this.pendingNarrowSelectNode = clicked;
        } else {
          const keepCurrentSelected =
            Boolean(this.selectedNode && candidates.includes(this.selectedNode)) &&
            (candidates[0] === this.selectedNode || this.wasSelectedByCycleOrLayer);

          if (keepCurrentSelected && this.selectedNode) {
            this.wasAlreadySelectedOnDown = true;
          } else {
            this.wasAlreadySelectedOnDown = false;
            this.wasSelectedByCycleOrLayer = false;
            this.selectNodes([clicked]);
          }
        }
      }

      startSelectedNodeDrag(clientX, clientY, candidates);
    };

    const handleMove = (evt: MouseEvent | TouchEvent) => {
      const isTouch = evt.type.startsWith('touch');

      // DETECÇÃO PRECOCE DE MULTI-TOQUE (2 DEDOS): CANCELA IMEDIATAMENTE QUALQUER SELEÇÃO OU ARRASTE DE ITEM
      if (isTouch) {
        const touchEvt = evt as TouchEvent;
        if (touchEvt.touches && touchEvt.touches.length >= 2) {
          if (this.awaitingPinchLift) {
            this.awaitingPinchLift = false;
          }
          abortTouchItemInteraction(true);

          if (this.isRepositioningCover && this.selectedNode) {
            if (!this.isPinchingCover) {
              startCoverPinch(touchEvt.touches[0], touchEvt.touches[1]);
            }
          } else if (!this.isPinchingStage) {
            startStagePinch(touchEvt.touches[0], touchEvt.touches[1]);
          }
        } else if (this.awaitingPinchLift) {
          return;
        }
      }

      // 1. PINCH-TO-ZOOM / PAN DO PALCO INTEIRO (Somente quando NÃO em enquadramento de capa)
      if (this.isPinchingStage && !this.isRepositioningCover) {
        if (evt.cancelable) evt.preventDefault();

        if (isTouch) {
          const touchEvt = evt as TouchEvent;
          if (touchEvt.touches.length < 2) {
            // No touch, com menos de 2 dedos nunca arrasta o palco
            return;
          }

          const t1 = touchEvt.touches[0];
          const t2 = touchEvt.touches[1];
          const dist = Math.max(12, getTouchDistance(t1, t2));
          const center = getTouchCenter(t1, t2);

          const scaleRatio = dist / this.pinchStageStartDist;
          const rawTargetZoom = Math.max(0.4, Math.min(3.5, this.pinchStageStartZoom * scaleRatio));

          // Trava firme em 100%: vindo acima de 100%, trava em 100% na mesma pinça;
          // partindo de 100%, exige pinça bem intencional e forte (>38% de fechamento) para descer abaixo de 100%.
          let targetZoom = rawTargetZoom;
          if (!this.pinchUnlockedBelow100) {
            if (this.pinchStageStartZoom > 1.002) {
              if (this.pinchLockedAt100) {
                if (rawTargetZoom > 1.03) {
                  this.pinchLockedAt100 = false;
                  targetZoom = rawTargetZoom;
                } else {
                  targetZoom = 1.0;
                }
              } else if (rawTargetZoom <= 1.0) {
                this.pinchLockedAt100 = true;
                targetZoom = 1.0;
              }
            } else if (rawTargetZoom < 1.0) {
              const strongPinchDelta = this.pinchStageStartDist - dist;
              if (scaleRatio <= 0.62 && (strongPinchDelta >= 45 || dist <= 45)) {
                this.pinchUnlockedBelow100 = true;
                this.pinchZoomAnchorDist = dist;
                targetZoom = 1.0;
              } else {
                targetZoom = 1.0;
              }
            }
          } else if (this.pinchStageStartZoom >= 0.995) {
            targetZoom = Math.max(0.4, Math.min(3.5, dist / this.pinchZoomAnchorDist));
          }

          this.zoomLevel = targetZoom;

          // Mantém o centro focal original exatamente estável sob os dois dedos
          const contentEl = this.stage?.content || this.stage?.container();
          const rect = contentEl ? contentEl.getBoundingClientRect() : { left: 0, top: 0 };
          const currentScreenX = (center.x - rect.left) / (this.dragContainerScaleX || 1);
          const currentScreenY = (center.y - rect.top) / (this.dragContainerScaleY || 1);
          const newScale = this.baseScale * targetZoom;

          this.panX = currentScreenX - this.baseOffsetX - this.pinchStageStartVirtualFocus.x * newScale;
          this.panY = currentScreenY - this.baseOffsetY - this.pinchStageStartVirtualFocus.y * newScale;
          this.clampPan();
          this.applyViewTransform();
          return;
        }

        // Pan com 1 ponteiro (apenas mouse no desktop em fundo vazio)
        const mouseEvt = evt as MouseEvent;
        const screenDx = (mouseEvt.clientX - this.dragStartClientX) / (this.dragContainerScaleX || 1);
        const screenDy = (mouseEvt.clientY - this.dragStartClientY) / (this.dragContainerScaleY || 1);
        this.panX = this.pinchStageStartPan.x + screenDx;
        this.panY = this.pinchStageStartPan.y + screenDy;
        this.clampPan();
        this.applyViewTransform();
        return;
      }

      if (!this.draggingNode && !this.isDraggingCoverInternal && !this.isPinchingCover && !this.isRotatingNode) return;
      if (this.transformer && (this.transformer as any).isTransforming && (this.transformer as any).isTransforming()) {
        this.draggingNode = null;
        return;
      }

      // ROTAÇÃO DIRETA PELO BOTÃO SUPERIOR ESQUERDO COM CENTRO FIXO DETERMINÍSTICO (ZERO DRIFT)
      if (this.isRotatingNode && this.selectedNode) {
        if (evt.cancelable) evt.preventDefault();

        const clientX = isTouch
          ? (evt as TouchEvent).touches[0].clientX
          : (evt as MouseEvent).clientX;
        const clientY = isTouch
          ? (evt as TouchEvent).touches[0].clientY
          : (evt as MouseEvent).clientY;

        const dx = clientX - this.rotateCenterScreenX;
        const dy = clientY - this.rotateCenterScreenY;
        const currentAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const deltaAngle = (currentAngle - this.rotateStartAngle) * this.rotateFlipSign;

        let newAngle = this.rotateNodeStartRotation + deltaAngle;
        let normalizedAngle = ((newAngle % 360) + 360) % 360;

        // Snapping suave a cada 45 graus (0, 45, 90, 135, 180, etc.) com tolerância magnética de 4.5 graus
        const snaps = [0, 45, 90, 135, 180, 225, 270, 315, 360];
        for (const snap of snaps) {
          if (Math.abs(normalizedAngle - snap) < 4.5) {
            newAngle = newAngle + ((snap === 360 ? 0 : snap) - normalizedAngle);
            break;
          }
        }

        const centerLocal = { x: this.selectedNode.width() / 2, y: this.selectedNode.height() / 2 };
        this.selectedNode.rotation(newAngle);

        const currentCenterParent = this.selectedNode.getTransform().point(centerLocal);
        const shiftX = this.rotateNodeCenterParent.x - currentCenterParent.x;
        const shiftY = this.rotateNodeCenterParent.y - currentCenterParent.y;

        this.selectedNode.position({
          x: this.selectedNode.x() + shiftX,
          y: this.selectedNode.y() + shiftY
        });

        if (this.transformer) {
          (this.transformer as any)._resetTransformCache();
          this.transformer.update();
        }
        this.updateCornerActionButtons();
        this.decorLayer?.batchDraw();
        this.uiLayer?.batchDraw();
        return;
      }

      if (isTouch) {
        const touchEvt = evt as TouchEvent;
        if (!touchEvt.touches || touchEvt.touches.length === 0) return;

        // PINCH-TO-ZOOM COM 2 DEDOS NA CAPA
        if (this.isPinchingCover && this.selectedNode && touchEvt.touches.length >= 2) {
          if (evt.cancelable) evt.preventDefault();

          const t1 = touchEvt.touches[0];
          const t2 = touchEvt.touches[1];
          const dist = Math.max(12, getTouchDistance(t1, t2));
          const center = getTouchCenter(t1, t2);

          const scaleRatio = dist / this.pinchStartDist;
          const newScale = Math.max(0.4, Math.min(3.5, this.pinchStartScale * scaleRatio));

          const screenDx = center.x - this.pinchStartCenterX;
          const screenDy = center.y - this.pinchStartCenterY;
          const layerScale = this.decorLayer?.scaleX() || 1;
          const virtualDx = screenDx / (layerScale * (this.dragContainerScaleX || 1));
          const virtualDy = screenDy / (layerScale * (this.dragContainerScaleY || 1));

          const nodeScaleX = Math.abs(this.selectedNode.scaleX() || 1);
          const nodeScaleY = Math.abs(this.selectedNode.scaleY() || 1);
          const flipSignX = (this.selectedNode.scaleX() || 1) < 0 ? -1 : 1;

          const meta = this.selectedNode.getAttr('itemMeta') || {};
          if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
            meta.tabletopScale = newScale;
            meta.tabletopOffsetX = this.dragStartCoverOffsetX + (virtualDx / nodeScaleX) * flipSignX;
            meta.tabletopOffsetY = this.dragStartCoverOffsetY + (virtualDy / nodeScaleY);
          } else {
            meta.coverScale = newScale;
            meta.coverOffsetX = this.dragStartCoverOffsetX + (virtualDx / nodeScaleX) * flipSignX;
            meta.coverOffsetY = this.dragStartCoverOffsetY + (virtualDy / nodeScaleY);
          }
          this.selectedNode.setAttr('itemMeta', meta);

          this.pendingCoverRefresh = true;
          this.scheduleFastDraw();
          return;
        }
      }

      if (evt.cancelable) {
        evt.preventDefault();
      }

      const clientX = isTouch
        ? (evt as TouchEvent).touches[0].clientX
        : (evt as MouseEvent).clientX;
      const clientY = isTouch
        ? (evt as TouchEvent).touches[0].clientY
        : (evt as MouseEvent).clientY;

      const screenDx = clientX - this.dragStartClientX;
      const screenDy = clientY - this.dragStartClientY;

      const layerScale = this.decorLayer?.scaleX() || 1;
      const virtualDx = screenDx / (layerScale * (this.dragContainerScaleX || 1));
      const virtualDy = screenDy / (layerScale * (this.dragContainerScaleY || 1));

      // Arraste interno de capa com 1 dedo / mouse
      if (this.isDraggingCoverInternal && this.selectedNode) {
        const nodeScaleX = Math.abs(this.selectedNode.scaleX() || 1);
        const nodeScaleY = Math.abs(this.selectedNode.scaleY() || 1);
        const flipSignX = (this.selectedNode.scaleX() || 1) < 0 ? -1 : 1;
        const meta = this.selectedNode.getAttr('itemMeta') || {};
        if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
          meta.tabletopOffsetX = this.dragStartCoverOffsetX + (virtualDx / nodeScaleX) * flipSignX;
          meta.tabletopOffsetY = this.dragStartCoverOffsetY + (virtualDy / nodeScaleY);
        } else {
          meta.coverOffsetX = this.dragStartCoverOffsetX + (virtualDx / nodeScaleX) * flipSignX;
          meta.coverOffsetY = this.dragStartCoverOffsetY + (virtualDy / nodeScaleY);
        }
        this.selectedNode.setAttr('itemMeta', meta);
        this.pendingCoverRefresh = true;
        this.scheduleFastDraw();
        return;
      }

      // Arraste 1:1 da peça no palco
      if (this.draggingNode) {
        if (!this.hasMovedDuringDrag) {
          if (Math.abs(screenDx) < 2 && Math.abs(screenDy) < 2) return;
          this.hasMovedDuringDrag = true;
          // Otimização Zero-Lag Mobile: oculta transformer e botões durante o arraste e desativa listening
          if (this.transformer) this.transformer.visible(false);
          if (this.btnCornerFlip) this.btnCornerFlip.visible(false);
          if (this.btnCornerDuplicate) this.btnCornerDuplicate.visible(false);
          if (this.btnCornerMove) this.btnCornerMove.visible(false);
          if (this.uiLayer) this.uiLayer.listening(false);
          this.uiLayer?.drawScene();
        }

        // Permite transbordamento generoso para elementos decorativos grandes (arcos de balões, tapetes, displays)
        const MARGIN = 1400;
        if (this.dragStartNodesPositions.size > 1) {
          this.dragStartNodesPositions.forEach((startPos, n) => {
            const nx = Math.max(-MARGIN, Math.min(this.VIRTUAL_WIDTH + MARGIN, startPos.x + virtualDx));
            const ny = Math.max(-MARGIN, Math.min(this.VIRTUAL_HEIGHT + MARGIN, startPos.y + virtualDy));
            n.position({ x: nx, y: ny });
          });
          this.scheduleFastDraw();
        } else {
          const newX = Math.max(-MARGIN, Math.min(this.VIRTUAL_WIDTH + MARGIN, this.dragStartNodeX + virtualDx));
          const newY = Math.max(-MARGIN, Math.min(this.VIRTUAL_HEIGHT + MARGIN, this.dragStartNodeY + virtualDy));
          this.pendingDragPos = { x: newX, y: newY };
          this.scheduleFastDraw();
        }
      }
    };

    const handleUp = (evt?: MouseEvent | TouchEvent) => {
      if (this.isRotatingNode) {
        this.isRotatingNode = false;
        if (this.transformer) {
          (this.transformer as any)._resetTransformCache();
          this.transformer.update();
        }
        this.updateCornerActionButtons();
        this.decorLayer?.batchDraw();
        this.uiLayer?.draw();
        this.saveSnapshot();
        this.notifyLayersChange();
        return;
      }

      const isTouch = evt && evt.type.startsWith('touch');
      const remainingTouches = isTouch ? ((evt as TouchEvent).touches?.length ?? 0) : 0;

      if (this.isPinchingStage) {
        this.isPinchingStage = false;
        this.pinchLockedAt100 = false;
        this.lastPinchEndTime = performance.now();
        this.awaitingPinchLift = isTouch && remainingTouches > 0;
        this.hasTouchInteractionSnapshot = false;
        this.touchStartSnapshotSelection = [];
        this.clampPan();
        this.applyViewTransform();
        return;
      }

      if (this.awaitingPinchLift) {
        if (!isTouch || remainingTouches === 0) {
          this.awaitingPinchLift = false;
          this.lastPinchEndTime = performance.now();
        }
        return;
      }

      if (!isTouch || remainingTouches === 0) {
        this.hasTouchInteractionSnapshot = false;
        this.touchStartSnapshotSelection = [];
      }

      if (this.isPinchingCover) {
        const isTouch = evt && evt.type.startsWith('touch');
        const touchEvt = isTouch ? (evt as TouchEvent) : null;

        // Se soltou 1 dedo e ainda resta 1 dedo na tela, continua o arraste de 1 dedo sem salto
        if (touchEvt && touchEvt.touches && touchEvt.touches.length === 1 && this.isRepositioningCover && this.selectedNode) {
          this.isPinchingCover = false;
          this.isDraggingCoverInternal = true;
          this.dragStartClientX = touchEvt.touches[0].clientX;
          this.dragStartClientY = touchEvt.touches[0].clientY;
          const meta = this.selectedNode.getAttr('itemMeta') || {};
          if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
            this.dragStartCoverOffsetX = meta.tabletopOffsetX || 0;
            this.dragStartCoverOffsetY = meta.tabletopOffsetY || 0;
          } else {
            this.dragStartCoverOffsetX = meta.coverOffsetX || 0;
            this.dragStartCoverOffsetY = meta.coverOffsetY || 0;
          }
          return;
        }

        this.isPinchingCover = false;
        this.decorLayer?.batchDraw();
        if (this.onCoverRepositionChange && this.selectedNode) {
          this.onCoverRepositionChange(this.isRepositioningCover, this.selectedNode.getAttr('itemMeta'));
        }
        return;
      }

      if (this.isDraggingCoverInternal) {
        this.isDraggingCoverInternal = false;
        this.decorLayer?.batchDraw();
        return;
      }

      const pendingDeselect = this.pendingMultiDeselectNodes;
      const pendingNarrow = this.pendingNarrowSelectNode;
      this.pendingMultiDeselectNodes = null;
      this.pendingNarrowSelectNode = null;

      if (!this.draggingNode) {
        if (pendingDeselect && pendingDeselect.length > 0) {
          const remaining = this.selectedNodes.filter((n) => !pendingDeselect.includes(n));
          this.selectNodes(remaining);
        } else if (pendingNarrow) {
          this.selectNodes([pendingNarrow]);
        }
        return;
      }

      const moved = this.hasMovedDuringDrag;
      const finalPos = this.pendingDragPos;
      const node = this.draggingNode;

      this.draggingNode = null;
      this.pendingDragPos = null;
      this.hasMovedDuringDrag = false;

      if (moved) {
        if (finalPos) {
          node.position(finalPos);
        }
        if (this.transformer) {
          this.transformer.visible(true);
          (this.transformer as any)._resetTransformCache();
          this.transformer.update();
        }
        if (this.uiLayer) {
          this.uiLayer.listening(true);
        }
        this.updateCornerActionButtons();
        this.decorLayer?.batchDraw();
        this.uiLayer?.draw();
        this.saveSnapshot();
        this.notifyLayersChange();
      } else {
        if (this.transformer) {
          this.transformer.visible(true);
        }
        if (this.uiLayer) {
          this.uiLayer.listening(true);
        }
        this.updateCornerActionButtons();
        this.uiLayer?.draw();

        if (pendingDeselect && pendingDeselect.length > 0) {
          const remaining = this.selectedNodes.filter((n) => !pendingDeselect.includes(n));
          this.selectNodes(remaining);
        } else if (pendingNarrow) {
          this.selectNodes([pendingNarrow]);
        } else if (
          this.wasAlreadySelectedOnDown &&
          this.dragCandidatesOnDown.length > 1 &&
          this.selectedNode &&
          this.selectedNodes.length === 1 &&
          !this.isMultiSelectMode
        ) {
          // Toque rápido sem arrastar em peça única: se havia mais de 1 peça sobreposta, alterna para a peça de baixo
          const currentIndex = this.dragCandidatesOnDown.indexOf(this.selectedNode);
          const nextIndex = (currentIndex + 1) % this.dragCandidatesOnDown.length;
          this.wasSelectedByCycleOrLayer = true;
          this.selectNode(this.dragCandidatesOnDown[nextIndex]);
        }
      }
    };

    const handleGlobalTouchStart = (evt: TouchEvent) => {
      if (!evt.touches || evt.touches.length < 2) return;
      const targetNode = evt.target as Node | null;
      if (
        targetNode instanceof Element &&
        targetNode.closest('.cutout-editor-overlay.open, .modal-backdrop.open, .balloon-studio-overlay')
      ) {
        return;
      }
      const stageContainer = this.stage?.container();
      const insideStage = Boolean(stageContainer && targetNode && stageContainer.contains(targetNode));
      if (!this.hasTouchInteractionSnapshot && !this.awaitingPinchLift && !insideStage) return;
      if (this.isPinchingStage || this.isPinchingCover) return;

      if (evt.cancelable) evt.preventDefault();
      this.lastTouchTime = performance.now();
      this.awaitingPinchLift = false;
      abortTouchItemInteraction(true);

      if (this.isRepositioningCover && this.selectedNode) {
        startCoverPinch(evt.touches[0], evt.touches[1]);
      } else {
        startStagePinch(evt.touches[0], evt.touches[1]);
      }
    };

    this.stage.on('mousedown touchstart', handleDown);
    window.addEventListener('touchstart', handleGlobalTouchStart, { passive: false });
    window.addEventListener('mousemove', handleMove, { passive: false });
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    window.addEventListener('touchcancel', handleUp);

    // Zoom com a roda do mouse (seja no palco inteiro ou na capa quando em Modo Enquadrar)
    this.stage.on('wheel', (e) => {
      e.evt.preventDefault();
      if (this.isRepositioningCover && this.selectedNode) {
        const meta = this.selectedNode.getAttr('itemMeta') || {};
        if (meta.customCoverUrl || meta.tabletopCoverUrl) {
          const currentScale = (this.activeCoverRepositionPart === 'top' ? meta.tabletopScale : meta.coverScale) || 1;
          const delta = e.evt.deltaY < 0 ? 0.08 : -0.08;
          this.setCoverScale(currentScale + delta, false);
          return;
        }
      }

      // Zoom do palco inteiro com roda do mouse focado na posição do cursor
      const contentEl = this.stage?.content || this.stage?.container();
      const rect = contentEl ? contentEl.getBoundingClientRect() : { left: 0, top: 0 };
      const mouseX = (e.evt.clientX - rect.left) / (this.dragContainerScaleX || 1);
      const mouseY = (e.evt.clientY - rect.top) / (this.dragContainerScaleY || 1);
      const isZoomingOut = e.evt.deltaY > 0;
      const zoomFactor = isZoomingOut ? 0.87 : 1.15;
      const now = performance.now();

      // Trava firme no 100% ao diminuir zoom com scroll/trackpad:
      // para exatamente em 100% na primeira tentativa e exige pausa + múltiplas tentativas intencionais para descer
      if (isZoomingOut) {
        if (this.zoomLevel > 1.005) {
          this.wheel100Armed = true;
          this.wheelBelow100Ticks = 0;
          if (this.zoomLevel * zoomFactor <= 1.005) {
            this.lastWheelZoomOutTime = now;
            this.setZoom(1.0, mouseX, mouseY);
            return;
          }
        } else if (Math.abs(this.zoomLevel - 1.0) <= 0.005) {
          if (this.wheel100Armed) {
            const elapsed = now - this.lastWheelZoomOutTime;
            if (this.wheelBelow100Ticks === 0) {
              if (this.lastWheelZoomOutTime === 0 || elapsed < 450) {
                this.lastWheelZoomOutTime = now;
                return;
              }
              this.wheelBelow100Ticks = 1;
            } else if (elapsed > 900) {
              this.wheelBelow100Ticks = 1;
            } else {
              this.wheelBelow100Ticks += 1;
            }
            this.lastWheelZoomOutTime = now;
            if (this.wheelBelow100Ticks < 4) {
              return;
            }
            this.wheel100Armed = false;
            this.wheelBelow100Ticks = 0;
          }
        }
      } else if (this.zoomLevel * zoomFactor >= 0.995) {
        this.wheel100Armed = true;
        this.wheelBelow100Ticks = 0;
      }

      this.setZoom(this.zoomLevel * zoomFactor, mouseX, mouseY);
    });
  }

  enterCoverRepositionMode(targetPart?: 'bottom' | 'top') {
    if (!this.selectedNode) return;
    const meta = this.selectedNode.getAttr('itemMeta') || {};
    if (!meta.customCoverUrl && !meta.tabletopCoverUrl) return;

    if (targetPart) {
      this.activeCoverRepositionPart = targetPart;
    } else if (meta.tabletopCoverUrl && !meta.customCoverUrl) {
      this.activeCoverRepositionPart = 'top';
    } else {
      this.activeCoverRepositionPart = 'bottom';
    }

    this.isRepositioningCover = true;
    this.draggingNode = null;

    // Cria máscara escura de enquadramento (estilo avatar/crop do Facebook)
    let dimOverlay = this.uiLayer?.findOne('.cover-reposition-dim') as Konva.Shape | null;
    if (!dimOverlay && this.uiLayer) {
      dimOverlay = new Konva.Shape({
        name: 'cover-reposition-dim',
        listening: false,
        sceneFunc: (ctx, shape) => {
          if (!this.selectedNode || !this.isRepositioningCover) return;
          const node = this.selectedNode;
          const itemMeta = node.getAttr('itemMeta') as PresetItem | undefined;

          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'; // Fundo escuro imersivo

          // 1. Retângulo exterior gigante cobrindo todo o palco
          ctx.beginPath();
          ctx.rect(-50000, -50000, 100000, 100000);

          const w = node.width();
          const h = node.height();
          const rawType = this.resolveStructuralType(itemMeta);
          let effectiveType = rawType;
          if (rawType.startsWith('table_skirt')) {
            effectiveType = this.activeCoverRepositionPart === 'top' ? (rawType + '_top') : (rawType + '_bottom');
          }

          const clipFunc = createClipFunction(effectiveType, w, h);

          // 2. Aplica a matriz de transformação do nó selecionado
          const m = node.getTransform().getMatrix();
          ctx.save();
          ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);

          // Executa a função de recorte exata da estampa da peça
          const origBeginPath = ctx.beginPath;
          ctx.beginPath = () => {};
          if (clipFunc) {
            clipFunc(ctx);
          } else {
            ctx.rect(0, 0, w, h);
            ctx.closePath();
          }
          ctx.beginPath = origBeginPath;
          ctx.restore();

          // 3. Preenche usando 'evenodd': o exterior escurece e a área da estampa fica perfeitamente vazada
          (ctx as any).fill('evenodd');

          // 4. Desenha a moldura pontilhada branca exatamente no contorno da área recortada
          ctx.save();
          ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          if (clipFunc) {
            clipFunc(ctx);
          } else {
            ctx.rect(0, 0, w, h);
            ctx.closePath();
          }
          ctx.stroke();
          ctx.restore();

          ctx.restore();
        }
      });
      this.uiLayer.add(dimOverlay);
      dimOverlay.moveToBottom();
    }

    if (this.transformer) {
      this.transformer.visible(false);
      if (this.btnCornerFlip) this.btnCornerFlip.visible(false);
      if (this.btnCornerDuplicate) this.btnCornerDuplicate.visible(false);
      if (this.btnCornerMove) this.btnCornerMove.visible(false);
      this.uiLayer?.draw();
    }
    if (this.stage) {
      this.stage.container().style.cursor = 'grab';
    }
    if (this.onCoverRepositionChange) {
      this.onCoverRepositionChange(true, meta);
    }
  }

  exitCoverRepositionMode(saveSnap: boolean = true) {
    if (!this.isRepositioningCover) return;
    this.isRepositioningCover = false;
    this.isDraggingCoverInternal = false;
    this.isPinchingCover = false;

    const dimOverlay = this.uiLayer?.findOne('.cover-reposition-dim');
    if (dimOverlay) {
      dimOverlay.destroy();
    }

    if (this.transformer) {
      this.transformer.borderStroke('#B58938');
      this.transformer.borderDash([5, 4]);
      this.transformer.enabledAnchors(['top-right']);
      this.transformer.rotateEnabled(false);
      this.updateCornerActionButtons();
      this.uiLayer?.draw();
    }
    if (this.stage) {
      this.stage.container().style.cursor = 'default';
    }
    if (saveSnap) {
      this.saveSnapshot();
    }
    const meta = this.selectedNode ? this.selectedNode.getAttr('itemMeta') : null;
    if (this.onCoverRepositionChange) {
      this.onCoverRepositionChange(false, meta);
    }
  }

  panSelectedCoverBy(dx: number, dy: number) {
    if (!this.selectedNode) return;
    const meta = this.selectedNode.getAttr('itemMeta') || {};
    if (!meta.customCoverUrl && !meta.tabletopCoverUrl) return;

    if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
      meta.tabletopOffsetX = (meta.tabletopOffsetX || 0) + dx;
      meta.tabletopOffsetY = (meta.tabletopOffsetY || 0) + dy;
    } else {
      meta.coverOffsetX = (meta.coverOffsetX || 0) + dx;
      meta.coverOffsetY = (meta.coverOffsetY || 0) + dy;
    }
    this.selectedNode.setAttr('itemMeta', meta);

    this.refreshCoverPlacementOnNode(this.selectedNode);
  }

  setCoverScale(newScale: number, saveSnap: boolean = false) {
    if (!this.selectedNode) return;
    const meta = this.selectedNode.getAttr('itemMeta') || {};
    if (!meta.customCoverUrl && !meta.tabletopCoverUrl) return;

    const clamped = Math.max(0.4, Math.min(3.2, newScale));
    if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
      meta.tabletopScale = clamped;
    } else {
      meta.coverScale = clamped;
    }
    this.selectedNode.setAttr('itemMeta', meta);

    this.refreshCoverPlacementOnNode(this.selectedNode);
    if (saveSnap) {
      this.saveSnapshot();
    }
    if (this.onCoverRepositionChange && this.isRepositioningCover) {
      this.onCoverRepositionChange(true, meta);
    }
  }

  coverZoomIn(step: number = 0.1) {
    if (!this.selectedNode) return;
    const meta = this.selectedNode.getAttr('itemMeta') || {};
    const curScale = (this.activeCoverRepositionPart === 'top' ? meta.tabletopScale : meta.coverScale) || 1;
    this.setCoverScale(Math.round((curScale + step) * 100) / 100, true);
  }

  coverZoomOut(step: number = 0.1) {
    if (!this.selectedNode) return;
    const meta = this.selectedNode.getAttr('itemMeta') || {};
    const curScale = (this.activeCoverRepositionPart === 'top' ? meta.tabletopScale : meta.coverScale) || 1;
    this.setCoverScale(Math.round((curScale - step) * 100) / 100, true);
  }

  resetCoverTransform() {
    if (!this.selectedNode) return;
    const meta = this.selectedNode.getAttr('itemMeta') || {};
    if (!meta.customCoverUrl && !meta.tabletopCoverUrl) return;

    if (this.activeCoverRepositionPart === 'top' && meta.tabletopCoverUrl) {
      meta.tabletopOffsetX = 0;
      meta.tabletopOffsetY = 0;
      meta.tabletopScale = 1;
    } else {
      meta.coverOffsetX = 0;
      meta.coverOffsetY = 0;
      meta.coverScale = 1;
    }
    this.selectedNode.setAttr('itemMeta', meta);

    this.refreshCoverPlacementOnNode(this.selectedNode);
    this.saveSnapshot();
    if (this.onCoverRepositionChange && this.isRepositioningCover) {
      this.onCoverRepositionChange(true, meta);
    }
  }

  refreshCoverPlacementOnNode(node: Konva.Group, redraw: boolean = true) {
    const meta = node.getAttr('itemMeta') || {};
    const w = node.width();
    const h = node.height();

    // 1. Reposicionamento do tampo / sobreposição
    const topGroup = node.findOne('.skirt-top-group') as Konva.Group | null;
    if (topGroup) {
      const topImgNode = topGroup.findOne('.tabletop-cover-image-node') as Konva.Image | null;
      if (topImgNode) {
        const topImgEl = topImgNode.image() as HTMLImageElement | null;
        if (topImgEl) {
          const natW = (topImgEl as any).naturalWidth || topImgEl.width;
          const natH = (topImgEl as any).naturalHeight || topImgEl.height;
          const placement = calculateCoverPlacement(
            meta.type + '_top',
            w,
            h,
            natW,
            natH,
            meta.tabletopScale || 1,
            meta.tabletopOffsetX || 0,
            meta.tabletopOffsetY || 0
          );
          topImgNode.x(placement.x);
          topImgNode.y(placement.y);
          topImgNode.width(placement.width);
          topImgNode.height(placement.height);
        }
      }
    }

    // 2. Reposicionamento da saia / base
    const coverGroup = (node.findOne('.skirt-bottom-group') || node.findOne('.cover-group')) as Konva.Group | null;
    if (coverGroup) {
      const coverImgNode = coverGroup.findOne('.cover-image-node') as Konva.Image | null;
      if (coverImgNode) {
        const imgEl = coverImgNode.image() as HTMLImageElement | null;
        if (imgEl) {
          const imgNatW = (imgEl as any).naturalWidth || imgEl.width;
          const imgNatH = (imgEl as any).naturalHeight || imgEl.height;
          const effectiveType = this.resolveStructuralType(meta);
          const placement = calculateCoverPlacement(
            effectiveType.startsWith('table_skirt') ? (effectiveType + '_bottom') : effectiveType,
            w,
            h,
            imgNatW,
            imgNatH,
            meta.coverScale || 1,
            meta.coverOffsetX || 0,
            meta.coverOffsetY || 0
          );
          coverImgNode.x(placement.x);
          coverImgNode.y(placement.y);
          coverImgNode.width(placement.width);
          coverImgNode.height(placement.height);
        }
      }
    }

    if (redraw) {
      this.decorLayer.batchDraw();
      if (this.isRepositioningCover) {
        this.uiLayer?.batchDraw();
      }
    }
  }

  isPointOpaqueInGroup(group: Konva.Group, stagePoint: { x: number; y: number }, tolerance: number = 0): boolean {
    const transform = group.getAbsoluteTransform().copy().invert();
    const localPt = transform.point(stagePoint);

    const w = group.width();
    const h = group.height();

    // Se estiver fora dos limites mesmo com a tolerância de toque expandida
    if (localPt.x < -tolerance || localPt.x > w + tolerance || localPt.y < -tolerance || localPt.y > h + tolerance) {
      return false;
    }

    // Se o ponto está na margem de tolerância externa expandida, já considera acerto para facilitar peças pequenas
    if (tolerance > 0 && (localPt.x < 0 || localPt.x > w || localPt.y < 0 || localPt.y > h)) {
      return true;
    }

    const meta = group.getAttr('itemMeta') || {};

    // Hitbox sólido para peças vazadas (ex: mesas pedestal, bistrô, cone ripado, estante escada) facilitando a seleção pelo interior
    if (meta.solidHitbox || (meta.id && (meta.id.includes('pedestal') || meta.id.includes('escada') || meta.id.includes('cone-ripada') || meta.id.includes('bistro')))) {
      return localPt.x >= 0 && localPt.x <= w && localPt.y >= 0 && localPt.y <= h;
    }

    const effectiveType = this.resolveStructuralType(meta);
    const geometricTypes = ['panel_round', 'panel_arch', 'panel_rect', 'panel_horizontal', 'panel_half_moon', 'cylinder', 'cylinder_fluted', 'rug_oval', 'rug_plush', 'rug_round', 'rug_rect_3d'];
    if (effectiveType && (geometricTypes.includes(effectiveType) || effectiveType.startsWith('rug'))) {
      return isPointInsideMask(effectiveType, localPt.x, localPt.y, w, h);
    }

    if (meta.customColor || meta.customCoverUrl) {
      return isPointInsideMask(effectiveType, localPt.x, localPt.y, w, h);
    }

    const baseImgNode = group.findOne('.base-image') as Konva.Image | null;
    if (!baseImgNode) return true;

    const imgEl = baseImgNode.image() as any;
    if (!imgEl) return true;

    // Consulta O(1) na grade 64x64 de opacidade pré-calculada em RAM (Zero chamadas GPU getImageData!)
    const alphaGrid: Uint8Array | undefined = imgEl.__alphaGrid;
    const gridSize: number | undefined = imgEl.__alphaGridSize;
    if (alphaGrid && gridSize) {
      const gx = Math.min(gridSize - 1, Math.max(0, Math.floor((localPt.x / w) * gridSize)));
      const gy = Math.min(gridSize - 1, Math.max(0, Math.floor((localPt.y / h) * gridSize)));
      return alphaGrid[gy * gridSize + gx] > 20 || tolerance > 0;
    }

    const imgW = imgEl.naturalWidth || imgEl.width || 0;
    const imgH = imgEl.naturalHeight || imgEl.height || 0;
    if (!imgW || !imgH || !this.hitCtx) return true;

    const natX = Math.floor((localPt.x / w) * imgW);
    const natY = Math.floor((localPt.y / h) * imgH);

    if (natX < 0 || natX >= imgW || natY < 0 || natY >= imgH) {
      return tolerance > 0;
    }

    try {
      this.hitCtx.clearRect(0, 0, 1, 1);
      this.hitCtx.drawImage(imgEl, natX, natY, 1, 1, 0, 0, 1, 1);
      const alpha = this.hitCtx.getImageData(0, 0, 1, 1).data[3];
      return alpha > 25 || tolerance > 0;
    } catch {
      return true;
    }
  }

  findOpaqueItemsAtPoint(stagePoint: { x: number; y: number }): Konva.Group[] {
    const children = this.decorLayer.getChildren();
    const directMatches: Konva.Group[] = [];
    const proximityMatches: Konva.Group[] = [];

    // Tolerância em pixels virtuais para facilitar o toque de dedos no mobile (~38px virtual = ~13px na tela do celular)
    const TOUCH_TOLERANCE = 38;

    for (let i = children.length - 1; i >= 0; i--) {
      const child = children[i] as Konva.Group;
      if (child.name() !== 'decor-item') continue;

      // 1. Testa acerto direto (dentro da forma opaca da peça)
      if (this.isPointOpaqueInGroup(child, stagePoint, 0)) {
        directMatches.push(child);
      } else {
        // 2. Se for item pequeno (largura/altura < 160px ou área < 35000), testa com tolerância expandida
        const w = child.width() * Math.abs(child.scaleX() || 1);
        const h = child.height() * Math.abs(child.scaleY() || 1);
        const isSmallItem = w < 160 || h < 160 || (w * h < 35000);

        if (isSmallItem && this.isPointOpaqueInGroup(child, stagePoint, TOUCH_TOLERANCE)) {
          proximityMatches.push(child);
        }
      }
    }

    // Prioridade estrita à peça visível mais à frente (maior zIndex no topo visual).
    // directMatches já está naturalmente ordenado da camada mais à frente para a mais ao fundo
    // pois o loop acima percorre children de length - 1 até 0.
    // Proximidade só é consultada se o toque não tiver atingido diretamente nenhuma forma opaca.
    if (directMatches.length > 0) {
      return directMatches;
    }

    return proximityMatches;
  }

  setupKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName ? targetEl.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        if (this.isRepositioningCover) {
          this.exitCoverRepositionMode();
        } else {
          this.deselect();
        }
        return;
      }

      if (e.key === 'Enter' && this.isRepositioningCover) {
        this.exitCoverRepositionMode();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          this.redo();
        } else {
          this.undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        this.redo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.selectedNode && !this.isRepositioningCover) {
          e.preventDefault();
          this.deleteSelected();
        }
      }
    });
  }

  // ========================================================
  // ADIÇÃO E MANIPULAÇÃO DE ITENS NO PALCO
  // ========================================================
  async addItem(itemData: PresetItem, position: { x: number; y: number } | null = null, saveHistory: boolean = true, selectAfterAdd: boolean = true) {
    if (this.isRepositioningCover) {
      this.exitCoverRepositionMode(false);
    }

    const widthPx = Math.max(70, (itemData.widthCm || 60) * this.pxPerCm);
    const heightPx = Math.max(70, (itemData.heightCm || 60) * this.pxPerCm);

    const isRug = (itemData.category === 'tapetes' || (itemData.type && itemData.type.startsWith('rug')));

    let posX = 0;
    let posY = 0;

    if (position) {
      posX = position.x;
      posY = position.y;
    } else if (this.stage && (this.zoomLevel > 1.05 || Math.abs(this.panX) > 15 || Math.abs(this.panY) > 15)) {
      // Quando há zoom ou pan ativo no palco, insere o item exatamente dentro da tela visível do usuário
      const currentScale = this.baseScale * this.zoomLevel;
      const stageW = this.stage.width();
      let visibleH = this.stage.height();

      // Desconta altura do bottom-sheet mobile se estiver aberto
      const bottomSheet = typeof document !== 'undefined' ? document.getElementById('bottom-sheet') : null;
      if (bottomSheet && bottomSheet.classList.contains('open')) {
        const sheetRect = bottomSheet.getBoundingClientRect();
        const stageContainer = this.stage.container();
        if (stageContainer) {
          const stageRect = stageContainer.getBoundingClientRect();
          if (sheetRect.top < stageRect.bottom && sheetRect.top > stageRect.top) {
            visibleH = Math.max(100, sheetRect.top - stageRect.top);
          }
        }
      }

      const screenCenterX = stageW / 2;
      const screenCenterY = visibleH / 2;

      // Coordenadas virtuais correspondentes ao centro da viewport atual
      const virtualCenterX = (screenCenterX - (this.baseOffsetX + this.panX)) / currentScale;
      const virtualCenterY = (screenCenterY - (this.baseOffsetY + this.panY)) / currentScale;

      // Limites visíveis da janela atual em coordenadas virtuais
      const viewLeft = (0 - (this.baseOffsetX + this.panX)) / currentScale;
      const viewRight = (stageW - (this.baseOffsetX + this.panX)) / currentScale;
      const viewTop = (0 - (this.baseOffsetY + this.panY)) / currentScale;
      const viewBottom = (visibleH - (this.baseOffsetY + this.panY)) / currentScale;

      // Leve jitter (-15px a +15px) para não empilhar múltiplos itens perfeitamente no mesmo pixel
      let targetX = virtualCenterX - widthPx / 2 + (Math.random() * 30 - 15);
      let targetY = virtualCenterY - heightPx / 2 + (Math.random() * 30 - 15);

      // Garante que o item fique dentro da viewport visível
      if (widthPx < (viewRight - viewLeft)) {
        targetX = Math.max(viewLeft + 15, Math.min(viewRight - widthPx - 15, targetX));
      }
      if (heightPx < (viewBottom - viewTop)) {
        targetY = Math.max(viewTop + 15, Math.min(viewBottom - heightPx - 15, targetY));
      }

      posX = targetX;
      posY = targetY;
    } else {
      // Visão geral padrão (sem zoom): insere centralizado na parede (painéis horizontais) ou na linha de contato do piso/parede
      const isWallPanel = itemData.type === 'panel_horizontal';
      const defaultPosY = isRug
        ? (this.WALL_HEIGHT + 20)
        : isWallPanel
          ? (this.WALL_HEIGHT - 110 - heightPx + (Math.random() * 20 - 10))
          : (this.WALL_HEIGHT + 80 - heightPx + (Math.random() * 30 - 15));
      posX = this.VIRTUAL_WIDTH / 2 - widthPx / 2 + (isRug ? 0 : (Math.random() * 40 - 20));
      posY = defaultPosY;
    }

    const group = new Konva.Group({
      x: posX,
      y: posY,
      width: widthPx,
      height: heightPx,
      draggable: false,
      listening: false,
      name: 'decor-item'
    });

    // Otimização O(1) para getClientRect: impede que o Transformer percorra filhos recursivamente
    // a cada frame de movimento e impede que capas com zoom expandam a caixa de seleção
    (group as any).getClientRect = function (config: any = {}) {
      const selfRect = {
        x: 0,
        y: 0,
        width: this.width(),
        height: this.height()
      };
      if (!config.skipTransform) {
        return this._transformedRect(selfRect, config.relativeTo);
      }
      return selfRect;
    };

    // Impede que o Transformer do Konva inverta a orientação (rot=180°) ao espelhar horizontalmente (scaleX: -1)
    (group as any).getAbsoluteRotation = function () {
      return this.rotation() || 0;
    };

    const normalizedItemData: PresetItem = itemData.id === 'preset-tapete-redondo-pelucia' && itemData.type === 'rug_oval'
      ? { ...itemData, type: 'rug_plush' }
      : itemData;
    const svgRole = getItemCustomizationMode(normalizedItemData);

    group.setAttr('itemMeta', {
      ...normalizedItemData,
      svgRole,
      instanceId: itemData.instanceId || ('inst-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5)),
      customCoverUrl: itemData.customCoverUrl || null,
      customColor: itemData.customColor || (itemData.type === 'table_skirt_scallop' ? '#f472b6' : (itemData.type === 'table_skirt_straight' ? '#facc15' : null)),
      coverOffsetX: itemData.coverOffsetX || 0,
      coverOffsetY: itemData.coverOffsetY || 0,
      coverScale: itemData.coverScale || 1,
      modularColors: itemData.modularColors || null,
      balloonColors: itemData.balloonColors || null
    });

    let currentPreviewUrl = itemData.previewUrl;
    const isStudioBalloonModel =
      itemData.category === 'baloes' &&
      ((itemData.type || '').startsWith('modelo-') || (itemData.id || '').startsWith('preset-modelo-'));

    if (itemData.type === 'balloon_arch' && itemData.balloonColors) {
      currentPreviewUrl = generateBalloonArchDataUrl(itemData.balloonColors as string[]);
    } else if (isStudioBalloonModel) {
      const photoUrl = await renderBalloonModelPhotoDataUrl(
        itemData.type || itemData.id,
        itemData.modularColors,
        { maxDimension: 1080 }
      );
      if (photoUrl) {
        currentPreviewUrl = photoUrl;
      } else if (svgRole === 'modular' && itemData.modularColors && itemData.modularColors.length > 0) {
        currentPreviewUrl = generateModularSvgDataUrl(itemData, itemData.modularColors);
      }
    } else if (svgRole === 'modular' && itemData.modularColors && itemData.modularColors.length > 0) {
      currentPreviewUrl = generateModularSvgDataUrl(itemData, itemData.modularColors);
    }

    if (itemData.type === 'cylinder' || itemData.type === 'cylinder_fluted') {
      const floorShadow = createCylinderFloorShadow(widthPx, heightPx);
      group.add(floorShadow);
    } else if (itemData.type === 'panel_round') {
      const supportBase = createPanelSupportBase(itemData.type, widthPx, heightPx);
      supportBase.visible(false);
      group.add(supportBase);
    }

    const imgElement = await loadImageAsync(currentPreviewUrl);
    const baseImage = new Konva.Image({
      name: 'base-image',
      image: imgElement,
      width: widthPx,
      height: heightPx,
      listening: false
    });
    group.add(baseImage);

    if (itemData.type.startsWith('table_organic_bean')) {
      const tabletopOverlay = await createOrganicBeanTabletopNodeAsync(
        widthPx,
        heightPx,
        itemData.tabletopColor || '#FAF8F5',
        itemData.type
      );
      tabletopOverlay.visible(!!(itemData.customCoverUrl || itemData.customColor));
      group.add(tabletopOverlay);
    } else if (itemData.type === 'table_skirt_scallop' || itemData.type === 'table_skirt_straight') {
      const meta = group.getAttr('itemMeta') as PresetItem;
      if (meta.customCoverUrl || meta.customColor || meta.tabletopCoverUrl || meta.tabletopColor) {
        await this.updateSkirtTableNode(group);
      }
    }

    if (svgRole === 'structural' && itemData.type !== 'table_skirt_scallop' && itemData.type !== 'table_skirt_straight') {
      if (itemData.customCoverUrl) {
        await this.attachCoverToNode(group, itemData.customCoverUrl);
      } else if (itemData.customColor) {
        this.attachSolidColorToNode(group, itemData.customColor);
      }
    }

    this.decorLayer.add(group);
    if (isRug && !position) {
      group.moveToBottom();
    }
    this.decorLayer.batchDraw();

    if (selectAfterAdd) {
      this.selectNode(group);
    }
    this.notifyLayersChange();

    if (saveHistory) {
      this.saveSnapshot();
    }

    return group;
  }

  selectNodes(nodes: Konva.Group[]) {
    if (this.isRepositioningCover) {
      this.exitCoverRepositionMode(false);
    }

    const cleanNodes = Array.from(new Set(nodes.filter((n) => n && Boolean(n.getLayer()))));

    if (this.isolatedGroupId && (!cleanNodes[0] || (cleanNodes[0].getAttr('itemMeta') as PresetItem | undefined)?.groupId !== this.isolatedGroupId)) {
      this.isolatedGroupId = null;
    }

    cleanNodes.forEach((node) => {
      if (node && !(node as any).__patchedRotation) {
        (node as any).__patchedRotation = true;
        (node as any).getAbsoluteRotation = function () {
          return this.rotation() || 0;
        };
      }
    });

    this.selectedNodes = cleanNodes;
    this.selectedNode = cleanNodes[0] || null;

    if (this.transformer && cleanNodes.length > 0) {
      this.transformer.padding(4);
      this.transformer.nodes(cleanNodes);
    } else {
      this.transformer?.nodes([]);
    }

    this.updateCornerActionButtons();
    this.uiLayer?.draw();

    if (this.onSelectionChange) {
      const meta = this.selectedNode ? this.selectedNode.getAttr('itemMeta') : null;
      this.onSelectionChange(meta, this.selectedNode, this.selectedNodes);
    }
  }

  selectNode(node: Konva.Group | Konva.Node | null) {
    this.selectNodes(node ? [node as Konva.Group] : []);
  }

  deselect() {
    if (this.isRepositioningCover) {
      this.exitCoverRepositionMode(false);
    }
    this.isRotatingNode = false;
    this.draggingNode = null;
    this.selectedNode = null;
    this.selectedNodes = [];
    this.isMultiSelectMode = false;
    this.isolatedGroupId = null;
    this.wasSelectedByCycleOrLayer = false;
    if (this.transformer) {
      this.transformer.padding(4);
      this.transformer.nodes([]);
    }
    this.updateCornerActionButtons();
    this.uiLayer?.draw();

    if (this.onSelectionChange) {
      this.onSelectionChange(null, null, []);
    }
  }

  // ========================================================
  // AGRUPAMENTO E DESAGRUPAMENTO DE PEÇAS (ESTILO CANVA)
  // ========================================================

  groupSelected(): boolean {
    if (this.selectedNodes.length < 2) return false;
    const groupId = 'grp-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    this.selectedNodes.forEach((node) => {
      const meta = node.getAttr('itemMeta') as PresetItem;
      if (meta) {
        meta.groupId = groupId;
        node.setAttr('itemMeta', meta);
      }
    });
    this.isMultiSelectMode = false;
    this.saveSnapshot();
    this.notifyLayersChange();
    if (this.onSelectionChange) {
      this.onSelectionChange(this.selectedNode?.getAttr('itemMeta') || null, this.selectedNode, this.selectedNodes);
    }
    return true;
  }

  ungroupSelected(): boolean {
    if (this.selectedNodes.length === 0) return false;
    this.selectedNodes.forEach((node) => {
      const meta = node.getAttr('itemMeta') as PresetItem;
      if (meta && meta.groupId) {
        delete meta.groupId;
        node.setAttr('itemMeta', meta);
      }
    });
    this.isolatedGroupId = null;
    this.saveSnapshot();
    this.notifyLayersChange();
    if (this.onSelectionChange) {
      this.onSelectionChange(this.selectedNode?.getAttr('itemMeta') || null, this.selectedNode, this.selectedNodes);
    }
    return true;
  }

  isGroupSelected(): boolean {
    if (this.isolatedGroupId) return false;
    if (this.selectedNodes.length === 0) return false;
    if (this.selectedNodes.length === 1) {
      const meta = this.selectedNodes[0].getAttr('itemMeta') as PresetItem | undefined;
      return Boolean(meta?.groupId);
    }
    const firstGroup = (this.selectedNodes[0].getAttr('itemMeta') as PresetItem | undefined)?.groupId;
    if (!firstGroup) return false;
    return this.selectedNodes.every((n) => (n.getAttr('itemMeta') as PresetItem | undefined)?.groupId === firstGroup);
  }

  isolateGroupMember(node?: Konva.Group): boolean {
    const target = node || this.selectedNode || this.selectedNodes[0];
    if (!target) return false;
    const meta = target.getAttr('itemMeta') as PresetItem | undefined;
    if (!meta?.groupId) return false;
    this.isolatedGroupId = meta.groupId;
    this.selectNodes([target]);
    return true;
  }

  exitGroupMemberIsolation(): boolean {
    const gid = this.isolatedGroupId;
    this.isolatedGroupId = null;
    if (!gid) return false;
    const groupNodes = this.getSceneNodes().filter(
      (n) => (n.getAttr('itemMeta') as PresetItem | undefined)?.groupId === gid
    );
    if (groupNodes.length > 0) {
      this.selectNodes(groupNodes);
    }
    return true;
  }

  toggleMultiSelectMode(): boolean {
    this.isMultiSelectMode = !this.isMultiSelectMode;
    return this.isMultiSelectMode;
  }

  // ========================================================
  // CAPAS E PINTURA DE COR SÓLIDA (APENAS SVG ESTRUTURAL)
  // ========================================================
  async applyCoverToSelected(coverImageUrl: string | null): Promise<boolean> {
    if (!this.selectedNode) return false;
    const meta = this.selectedNode.getAttr('itemMeta') as PresetItem;

    if (coverImageUrl && getItemCustomizationMode(meta) !== 'structural') {
      return false;
    }

    if (coverImageUrl !== meta.customCoverUrl) {
      meta.coverOffsetX = 0;
      meta.coverOffsetY = 0;
      meta.coverScale = 1;
    }
    meta.customColor = null;
    this.selectedNode.setAttr('itemMeta', meta);

    await this.attachCoverToNode(this.selectedNode, coverImageUrl);
    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();

    if (this.onSelectionChange) {
      this.onSelectionChange(this.selectedNode.getAttr('itemMeta'), this.selectedNode);
    }
    return true;
  }

  applySolidColorToSelected(colorHex: string | null): boolean {
    if (!this.selectedNode) return false;
    const meta = this.selectedNode.getAttr('itemMeta') as PresetItem;

    if (colorHex && getItemCustomizationMode(meta) !== 'structural') {
      return false;
    }

    if (this.isRepositioningCover) {
      this.exitCoverRepositionMode(false);
    }

    meta.customCoverUrl = null;
    meta.customColor = colorHex;
    meta.coverOffsetX = 0;
    meta.coverOffsetY = 0;
    meta.coverScale = 1;
    this.selectedNode.setAttr('itemMeta', meta);

    this.attachSolidColorToNode(this.selectedNode, colorHex);
    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();

    if (this.onSelectionChange) {
      this.onSelectionChange(this.selectedNode.getAttr('itemMeta'), this.selectedNode);
    }
    return true;
  }

  private resolveStructuralType(meta: PresetItem | null | undefined): string {
    if (!meta) return '';
    if (meta.id === 'preset-tapete-redondo-pelucia' || meta.type === 'rug_plush') {
      return 'rug_plush';
    }
    return meta.type || '';
  }

  attachSolidColorToNode(node: Konva.Group, colorHex: string | null) {
    const meta = node.getAttr('itemMeta') as PresetItem;
    if (meta.type === 'table_skirt_scallop' || meta.type === 'table_skirt_straight') {
      meta.customColor = colorHex;
      if (colorHex) meta.customCoverUrl = null;
      node.setAttr('itemMeta', meta);
      this.updateSkirtTableNode(node);
      return;
    }
    const effectiveType = this.resolveStructuralType(meta);
    if (effectiveType === 'rug_plush' && meta.type !== 'rug_plush') {
      meta.type = 'rug_plush';
    }
    meta.customColor = colorHex;
    if (colorHex) meta.customCoverUrl = null;
    node.setAttr('itemMeta', meta);

    const existingCoverGroup = node.findOne('.cover-group');
    if (existingCoverGroup) {
      existingCoverGroup.destroy();
    }
    const existingRugShadow = node.findOne('.rug-floor-shadow');
    if (existingRugShadow) {
      existingRugShadow.destroy();
    }

    const baseImage = node.findOne('.base-image') as Konva.Image | null;
    const supportBase = node.findOne('.panel-support-base');
    const tabletopOverlay = node.findOne('.tabletop-overlay') as Konva.Image | null;

    if (!colorHex) {
      if (baseImage) {
        if (effectiveType.startsWith('table_organic_bean')) {
          const fullSvg = generateOrganicBeanTableSVG(meta.tabletopColor || '#FAF8F5', '#FFFFFF', effectiveType);
          loadImageAsync(svgToDataUrl(fullSvg)).then((img) => {
            baseImage.image(img);
            this.decorLayer.batchDraw();
          });
        }
        baseImage.visible(true);
      }
      if (supportBase) supportBase.visible(false);
      if (tabletopOverlay) tabletopOverlay.visible(false);
      return;
    }

    if (effectiveType === 'rug_plush') {
      if (baseImage) baseImage.visible(true);
      if (supportBase) supportBase.visible(false);
      if (tabletopOverlay) tabletopOverlay.visible(false);

      const coloredPlushUrl = svgToDataUrl(generatePlushRugSVG(colorHex));
      void loadImageAsync(coloredPlushUrl).then((coloredImg) => {
        const latestMeta = node.getAttr('itemMeta') as PresetItem | undefined;
        if (!latestMeta || latestMeta.customColor !== colorHex || latestMeta.customCoverUrl) {
          return;
        }
        const staleCover = node.findOne('.cover-group');
        if (staleCover) staleCover.destroy();
        const staleShadow = node.findOne('.rug-floor-shadow');
        if (staleShadow) staleShadow.destroy();

        const coverGroup = new Konva.Group({
          name: 'cover-group',
          listening: false
        });
        coverGroup.add(new Konva.Image({
          name: 'solid-color-node',
          image: coloredImg,
          x: 0,
          y: 0,
          width: node.width(),
          height: node.height(),
          listening: false
        }));
        node.add(coverGroup);
        if (baseImage) baseImage.visible(false);
        this.decorLayer.batchDraw();
      });
      return;
    }

    if (baseImage) baseImage.visible(false);
    if (supportBase) supportBase.visible(true);

    const w = node.width();
    const h = node.height();
    const clipFunc = createClipFunction(effectiveType, w, h);

    const coverGroup = new Konva.Group({
      name: 'cover-group',
      clipFunc: clipFunc,
      listening: false
    });

    const colorRect = new Konva.Rect({
      name: 'solid-color-node',
      x: 0,
      y: 0,
      width: w,
      height: h,
      fill: colorHex,
      listening: false
    });
    coverGroup.add(colorRect);

    const shadingOverlay = createShadingOverlay(effectiveType, w, h);
    if (shadingOverlay) {
      coverGroup.add(shadingOverlay);
    }

    node.add(coverGroup);

    if (tabletopOverlay) {
      tabletopOverlay.visible(true);
      tabletopOverlay.moveToTop();
    }
  }

  async attachCoverToNode(node: Konva.Group, coverImageUrl: string | null) {
    const meta = node.getAttr('itemMeta') as PresetItem;
    if (meta.type === 'table_skirt_scallop' || meta.type === 'table_skirt_straight') {
      meta.customCoverUrl = coverImageUrl;
      if (coverImageUrl) meta.customColor = null;
      node.setAttr('itemMeta', meta);
      await this.updateSkirtTableNode(node);
      return;
    }
    const effectiveType = this.resolveStructuralType(meta);
    if (effectiveType === 'rug_plush' && meta.type !== 'rug_plush') {
      meta.type = 'rug_plush';
    }
    meta.customCoverUrl = coverImageUrl;
    if (coverImageUrl) meta.customColor = null;
    node.setAttr('itemMeta', meta);

    const existingCoverGroup = node.findOne('.cover-group');
    if (existingCoverGroup) {
      existingCoverGroup.destroy();
    }
    const existingRugShadow = node.findOne('.rug-floor-shadow');
    if (existingRugShadow) {
      existingRugShadow.destroy();
    }

    const baseImage = node.findOne('.base-image') as Konva.Image | null;
    const supportBase = node.findOne('.panel-support-base');
    const tabletopOverlay = node.findOne('.tabletop-overlay') as Konva.Image | null;

    if (!coverImageUrl) {
      if (baseImage) {
        if (effectiveType.startsWith('table_organic_bean')) {
          const fullSvg = generateOrganicBeanTableSVG(meta.tabletopColor || '#FAF8F5', '#FFFFFF', effectiveType);
          loadImageAsync(svgToDataUrl(fullSvg)).then((img) => {
            baseImage.image(img);
            this.decorLayer.batchDraw();
          });
        }
        baseImage.visible(true);
      }
      if (supportBase) supportBase.visible(false);
      if (tabletopOverlay) tabletopOverlay.visible(false);
      return;
    }

    if (baseImage) baseImage.visible(false);
    if (supportBase) supportBase.visible(true);

    const w = node.width();
    const h = node.height();
    const coverImg = await loadImageAsync(coverImageUrl);
    const latestMeta = node.getAttr('itemMeta') as PresetItem | undefined;
    if (latestMeta && latestMeta.customCoverUrl !== coverImageUrl) {
      return;
    }

    const staleCover = node.findOne('.cover-group');
    if (staleCover) staleCover.destroy();
    const staleShadow = node.findOne('.rug-floor-shadow');
    if (staleShadow) staleShadow.destroy();

    if (effectiveType === 'rug_plush') {
      const floorShadow = createPlushRugFloorShadow(w, h);
      node.add(floorShadow);
    }

    const clipFunc = createClipFunction(effectiveType, w, h);

    const imgNatW = (coverImg as any).naturalWidth || coverImg.width;
    const imgNatH = (coverImg as any).naturalHeight || coverImg.height;
    const placement = calculateCoverPlacement(
      effectiveType,
      w,
      h,
      imgNatW,
      imgNatH,
      meta.coverScale || 1,
      meta.coverOffsetX || 0,
      meta.coverOffsetY || 0
    );

    const coverGroup = new Konva.Group({
      name: 'cover-group',
      clipFunc: clipFunc,
      listening: false
    });

    const coverImageNode = new Konva.Image({
      name: 'cover-image-node',
      image: coverImg,
      x: placement.x,
      y: placement.y,
      width: placement.width,
      height: placement.height,
      listening: false
    });

    coverGroup.add(coverImageNode);

    const shadingOverlay = createShadingOverlay(effectiveType, w, h);
    if (shadingOverlay) {
      coverGroup.add(shadingOverlay);
    }

    node.add(coverGroup);

    if (tabletopOverlay) {
      tabletopOverlay.visible(true);
      tabletopOverlay.moveToTop();
    }

    this.decorLayer.batchDraw();
  }

  /**
   * Atualiza as camadas 3D modulares (saia inferior e sobreposição/tampo) de mesas com capa
   */
  async updateSkirtTableNode(node: Konva.Group) {
    const meta = node.getAttr('itemMeta') as PresetItem;
    if (!meta) return;

    const baseImage = node.findOne('.base-image') as Konva.Image | null;
    const hasBottomCustom = Boolean(meta.customColor || meta.customCoverUrl);
    const hasTopCustom = Boolean(meta.tabletopColor || meta.tabletopCoverUrl);

    // Se nenhuma parte for customizada, exibe a ilustração SVG padrão de altíssima fidelidade
    if (!hasBottomCustom && !hasTopCustom) {
      const bGroup = node.findOne('.skirt-bottom-group');
      if (bGroup) bGroup.destroy();
      const tGroup = node.findOne('.skirt-top-group');
      if (tGroup) tGroup.destroy();
      if (baseImage) baseImage.visible(true);
      this.decorLayer.batchDraw();
      return;
    }

    if (baseImage) baseImage.visible(false);

    const w = node.width();
    const h = node.height();

    // 1. ATUALIZA A CAMADA DA SAIA PLISSADA INFERIOR
    let bottomGroup = node.findOne('.skirt-bottom-group') as Konva.Group | null;
    if (bottomGroup) bottomGroup.destroy();

    bottomGroup = new Konva.Group({
      name: 'skirt-bottom-group',
      clipFunc: createClipFunction(meta.type + '_bottom', w, h),
      listening: false
    });

    if (meta.customCoverUrl) {
      const coverImg = await loadImageAsync(meta.customCoverUrl);
      const imgNatW = (coverImg as any).naturalWidth || coverImg.width;
      const imgNatH = (coverImg as any).naturalHeight || coverImg.height;
      const placement = calculateCoverPlacement(
        meta.type + '_bottom',
        w,
        h,
        imgNatW,
        imgNatH,
        meta.coverScale || 1,
        meta.coverOffsetX || 0,
        meta.coverOffsetY || 0
      );
      const imgNode = new Konva.Image({
        name: 'cover-image-node',
        image: coverImg,
        x: placement.x,
        y: placement.y,
        width: placement.width,
        height: placement.height,
        listening: false
      });
      bottomGroup.add(imgNode);
      bottomGroup.add(createPleatedShadingOverlay(meta.type, w, h));
    } else if (meta.customColor) {
      const colorRect = new Konva.Rect({
        name: 'solid-color-node',
        x: 0,
        y: 0,
        width: w,
        height: h,
        fill: meta.customColor,
        listening: false
      });
      bottomGroup.add(colorRect);
      bottomGroup.add(createPleatedShadingOverlay(meta.type, w, h));
    } else {
      // Saia padrão quando apenas a parte de cima foi customizada
      const defaultSkirtColor = meta.type === 'table_skirt_straight' ? '#facc15' : '#f472b6';
      const colorRect = new Konva.Rect({
        name: 'solid-color-node',
        x: 0,
        y: 0,
        width: w,
        height: h,
        fill: defaultSkirtColor,
        listening: false
      });
      bottomGroup.add(colorRect);
      bottomGroup.add(createPleatedShadingOverlay(meta.type, w, h));
    }
    node.add(bottomGroup);

    // 2. ATUALIZA A CAMADA DA SOBREPOSIÇÃO / TAMPO SUPERIOR
    let topGroup = node.findOne('.skirt-top-group') as Konva.Group | null;
    if (topGroup) topGroup.destroy();

    topGroup = new Konva.Group({
      name: 'skirt-top-group',
      clipFunc: createClipFunction(meta.type + '_top', w, h),
      listening: false
    });

    if (meta.tabletopCoverUrl) {
      const topCoverImg = await loadImageAsync(meta.tabletopCoverUrl);
      const imgNatW = (topCoverImg as any).naturalWidth || topCoverImg.width;
      const imgNatH = (topCoverImg as any).naturalHeight || topCoverImg.height;
      const placement = calculateCoverPlacement(
        meta.type + '_top',
        w,
        h,
        imgNatW,
        imgNatH,
        meta.tabletopScale || 1,
        meta.tabletopOffsetX || 0,
        meta.tabletopOffsetY || 0
      );
      const imgNode = new Konva.Image({
        name: 'tabletop-cover-image-node',
        image: topCoverImg,
        x: placement.x,
        y: placement.y,
        width: placement.width,
        height: placement.height,
        listening: false
      });
      topGroup.add(imgNode);
      topGroup.add(createTopShadingOverlay(meta.type, w, h, meta.tabletopColor));
    } else if (meta.tabletopColor) {
      const colorRect = new Konva.Rect({
        name: 'tabletop-color-node',
        x: 0,
        y: 0,
        width: w,
        height: h,
        fill: meta.tabletopColor,
        listening: false
      });
      topGroup.add(colorRect);
      topGroup.add(createTopShadingOverlay(meta.type, w, h, meta.tabletopColor));
    } else {
      // Topo padrão quando apenas a saia foi customizada
      const defaultTopSvg = generateSkirtTablePartSVG(meta.type, 'top');
      const defaultTopImg = await loadImageAsync(svgToDataUrl(defaultTopSvg));
      const defNode = new Konva.Image({
        name: 'default-top-node',
        image: defaultTopImg,
        x: 0,
        y: 0,
        width: w,
        height: h,
        listening: false
      });
      topGroup.add(defNode);
    }
    node.add(topGroup);

    // Garante que o topo fique sempre sobreposto à saia
    topGroup.moveToTop();
    this.decorLayer.batchDraw();
  }

  /**
   * Aplica estampa sublimada na parte de cima (sobreposição / tampo) da mesa
   */
  async applyTabletopCoverToSelected(coverImageUrl: string | null): Promise<boolean> {
    if (!this.selectedNode) return false;
    const meta = this.selectedNode.getAttr('itemMeta') as PresetItem;
    if (!meta) return false;
    if (meta.type !== 'table_skirt_scallop' && meta.type !== 'table_skirt_straight') return false;

    meta.tabletopCoverUrl = coverImageUrl;
    if (coverImageUrl) {
      meta.tabletopColor = null;
      meta.tabletopOffsetX = 0;
      meta.tabletopOffsetY = 0;
      meta.tabletopScale = 1;
    }
    this.selectedNode.setAttr('itemMeta', meta);
    await this.updateSkirtTableNode(this.selectedNode as Konva.Group);

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();

    if (this.onSelectionChange) {
      this.onSelectionChange(this.selectedNode.getAttr('itemMeta'), this.selectedNode);
    }
    return true;
  }

  /**
   * Aplica cor sólida no tampo feijão da mesa orgânica ou no topo da mesa com capa
   */
  async applyTabletopColorToSelected(colorHex: string | null) {
    if (!this.selectedNode) return false;
    const meta = this.selectedNode.getAttr('itemMeta') as PresetItem;
    if (!meta) return false;

    if (meta.type === 'table_skirt_scallop' || meta.type === 'table_skirt_straight') {
      meta.tabletopColor = colorHex;
      if (colorHex) meta.tabletopCoverUrl = null;
      this.selectedNode.setAttr('itemMeta', meta);
      await this.updateSkirtTableNode(this.selectedNode as Konva.Group);
      this.decorLayer.batchDraw();
      this.saveSnapshot();
      this.notifyLayersChange();
      if (this.onSelectionChange) {
        this.onSelectionChange(this.selectedNode.getAttr('itemMeta'), this.selectedNode);
      }
      return true;
    }

    if (!meta.type.startsWith('table_organic_bean')) return false;

    meta.tabletopColor = colorHex;
    this.selectedNode.setAttr('itemMeta', meta);

    // 1. Atualiza ou cria o tabletop-overlay
    let tabletopOverlay = this.selectedNode.findOne('.tabletop-overlay') as Konva.Image | null;
    if (!tabletopOverlay) {
      tabletopOverlay = await createOrganicBeanTabletopNodeAsync(
        this.selectedNode.width(),
        this.selectedNode.height(),
        colorHex,
        meta.type
      );
      this.selectedNode.add(tabletopOverlay);
    } else {
      const topImg = await loadImageAsync(svgToDataUrl(generateOrganicBeanTabletopOnlySVG(colorHex, meta.type)));
      tabletopOverlay.image(topImg);
    }

    // 2. Atualiza a base-image
    const baseImg = this.selectedNode.findOne('.base-image') as Konva.Image | null;
    if (baseImg) {
      const fullSvg = generateOrganicBeanTableSVG(colorHex, meta.customColor || '#FFFFFF', meta.type);
      const fullImg = await loadImageAsync(svgToDataUrl(fullSvg));
      baseImg.image(fullImg);
    }

    const hasCoverOrColor = !!(meta.customCoverUrl || meta.customColor);
    tabletopOverlay.visible(hasCoverOrColor);
    if (hasCoverOrColor) {
      tabletopOverlay.moveToTop();
    }

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();

    if (this.onSelectionChange) {
      this.onSelectionChange(meta, this.selectedNode);
    }
    return true;
  }

  // ========================================================
  // ATUALIZAÇÃO MODULAR DE CORES (ITENS SVG AUTOSSUFICIENTES)
  // ========================================================
  async applyModularColorsToNode(group: Konva.Group | Konva.Node, colors: string[], saveHistory: boolean = true) {
    const meta = group.getAttr('itemMeta') as PresetItem;
    meta.modularColors = [...colors];
    const isStudioBalloonModel =
      meta.category === 'baloes' &&
      ((meta.type || '').startsWith('modelo-') || (meta.id || '').startsWith('preset-modelo-'));
    const photoUrl = isStudioBalloonModel
      ? await renderBalloonModelPhotoDataUrl(meta.type || meta.id, colors, { maxDimension: 1080 })
      : null;
    const newUrl = photoUrl || generateModularSvgDataUrl(meta, colors);
    meta.previewUrl = newUrl;
    group.setAttr('itemMeta', meta);

    const baseImgNode = (group as Konva.Group).findOne('.base-image') as Konva.Image | null;
    if (baseImgNode) {
      const newImg = await loadImageAsync(newUrl);
      baseImgNode.image(newImg);
      this.decorLayer.batchDraw();
    }

    if (saveHistory) {
      this.saveSnapshot();
    }
    this.notifyLayersChange();
    if (this.onSelectionChange && this.selectedNode === group) {
      this.onSelectionChange(meta, this.selectedNode);
    }
  }

  async applyBalloonColorsToNode(group: Konva.Group | Konva.Node, colors: string[], saveHistory: boolean = true) {
    const meta = group.getAttr('itemMeta') as PresetItem;
    if (getItemCustomizationMode(meta) === 'modular') {
      await this.applyModularColorsToNode(group, colors, saveHistory);
      return;
    }

    meta.balloonColors = colors;
    meta.type = 'balloon_arch';
    group.setAttr('itemMeta', meta);

    const newUrl = generateBalloonArchDataUrl(colors);
    meta.previewUrl = newUrl;

    const baseImgNode = (group as Konva.Group).findOne('.base-image') as Konva.Image | null;
    if (baseImgNode) {
      const newImg = await loadImageAsync(newUrl);
      baseImgNode.image(newImg);
      this.decorLayer.batchDraw();
    }

    if (saveHistory) {
      this.saveSnapshot();
    }
    this.notifyLayersChange();
  }

  async applyBalloonColorsToSelected(colors: string[]) {
    if (!this.selectedNode) return;
    await this.applyBalloonColorsToNode(this.selectedNode, colors, true);
  }

  async changeItemImage(group: Konva.Group, newUrl: string, newColor?: string) {
    const meta = (group.getAttr('itemMeta') || {}) as any;
    if (newColor) {
      meta.currentColor = newColor;
    }
    meta.previewUrl = newUrl;
    group.setAttr('itemMeta', meta);

    const baseImgNode = group.findOne('.base-image') as Konva.Image;
    if (baseImgNode) {
      const newImg = await loadImageAsync(newUrl);
      baseImgNode.image(newImg);
      this.decorLayer.batchDraw();
      this.saveSnapshot();
      this.notifyLayersChange();
    }
  }

  private getTargetLayerNodes(targetNode?: Konva.Group | null): Konva.Group[] {
    const primary = targetNode || this.selectedNode;
    if (!primary) return [];
    const meta = primary.getAttr('itemMeta') as PresetItem | undefined;
    const isIsolated = Boolean(this.isolatedGroupId && meta?.groupId === this.isolatedGroupId);

    // Se estiver isolado editando apenas 1 peça do grupo, opera só nela
    if (isIsolated) {
      return [primary];
    }

    // Se pertence a um grupo, move todos os itens do grupo juntos
    if (meta?.groupId) {
      const groupNodes = this.getSceneNodes().filter(
        (n) => (n.getAttr('itemMeta') as PresetItem | undefined)?.groupId === meta.groupId
      );
      if (groupNodes.length > 0) return groupNodes;
    }

    // Se há múltiplos itens selecionados e o nó primário está na seleção
    if (this.selectedNodes.length > 1 && this.selectedNodes.includes(primary)) {
      return [...this.selectedNodes];
    }

    return [primary];
  }

  bringForward(targetNode?: Konva.Group | null) {
    const targets = this.getTargetLayerNodes(targetNode);
    if (targets.length === 0) return;

    if (targets.length === 1) {
      targets[0].moveUp();
      this.decorLayer.batchDraw();
      this.saveSnapshot();
      this.notifyLayersChange();
      return;
    }

    const allChildren = (this.decorLayer.getChildren() as Konva.Group[]).slice();
    const targetSet = new Set(targets);
    const sortedTargets = [...targets].sort((a, b) => a.zIndex() - b.zIndex());

    let maxIdx = -1;
    allChildren.forEach((c, idx) => {
      if (targetSet.has(c) && idx > maxIdx) {
        maxIdx = idx;
      }
    });

    if (maxIdx >= allChildren.length - 1) return;

    let swapNode: Konva.Group | null = null;
    for (let i = maxIdx + 1; i < allChildren.length; i++) {
      if (!targetSet.has(allChildren[i])) {
        swapNode = allChildren[i];
        break;
      }
    }
    if (!swapNode) return;

    const remaining = allChildren.filter((c) => !targetSet.has(c));
    const insertIdx = remaining.indexOf(swapNode) + 1;
    remaining.splice(insertIdx, 0, ...sortedTargets);

    remaining.forEach((node, idx) => {
      node.zIndex(idx);
    });

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();
  }

  sendBackward(targetNode?: Konva.Group | null) {
    const targets = this.getTargetLayerNodes(targetNode);
    if (targets.length === 0) return;

    if (targets.length === 1) {
      targets[0].moveDown();
      this.decorLayer.batchDraw();
      this.saveSnapshot();
      this.notifyLayersChange();
      return;
    }

    const allChildren = (this.decorLayer.getChildren() as Konva.Group[]).slice();
    const targetSet = new Set(targets);
    const sortedTargets = [...targets].sort((a, b) => a.zIndex() - b.zIndex());

    let minIdx = allChildren.length;
    allChildren.forEach((c, idx) => {
      if (targetSet.has(c) && idx < minIdx) {
        minIdx = idx;
      }
    });

    if (minIdx <= 0) return;

    let swapNode: Konva.Group | null = null;
    for (let i = minIdx - 1; i >= 0; i--) {
      if (!targetSet.has(allChildren[i])) {
        swapNode = allChildren[i];
        break;
      }
    }
    if (!swapNode) return;

    const remaining = allChildren.filter((c) => !targetSet.has(c));
    const insertIdx = remaining.indexOf(swapNode);
    remaining.splice(insertIdx, 0, ...sortedTargets);

    remaining.forEach((node, idx) => {
      node.zIndex(idx);
    });

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();
  }

  bringToFront(targetNode?: Konva.Group | null) {
    const targets = this.getTargetLayerNodes(targetNode);
    if (targets.length === 0) return;

    if (targets.length === 1) {
      targets[0].moveToTop();
    } else {
      const sorted = [...targets].sort((a, b) => a.zIndex() - b.zIndex());
      sorted.forEach((node) => node.moveToTop());
    }

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();
  }

  sendToBack(targetNode?: Konva.Group | null) {
    const targets = this.getTargetLayerNodes(targetNode);
    if (targets.length === 0) return;

    if (targets.length === 1) {
      targets[0].moveToBottom();
    } else {
      const sorted = [...targets].sort((a, b) => b.zIndex() - a.zIndex());
      sorted.forEach((node) => node.moveToBottom());
    }

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();
  }

  reorderLayers(instanceIdsFromTopToBottom: string[]) {
    // No decorLayer: children[0] é o fundo (menor zIndex), children[length-1] é o topo (maior zIndex).
    // instanceIdsFromTopToBottom vem na ordem visual do usuário (topo primeiro, fundo por último).
    // Portanto invertemos para [fundo, ..., topo] e atribuímos o zIndex crescente:
    const fromBottomToTop = [...instanceIdsFromTopToBottom].reverse();
    const children = this.decorLayer.getChildren();
    const nodeMap = new Map<string, Konva.Group>();

    children.forEach((c) => {
      const id = c.getAttr('itemMeta')?.instanceId;
      if (id) nodeMap.set(id, c as Konva.Group);
    });

    fromBottomToTop.forEach((id, zIndex) => {
      const node = nodeMap.get(id);
      if (node) {
        node.zIndex(zIndex);
      }
    });

    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();
  }

  flipHorizontal() {
    if (!this.selectedNode) return;
    const currentScale = this.selectedNode.scaleX();
    this.selectedNode.scaleX(-currentScale);

    if (currentScale > 0) {
      this.selectedNode.offsetX(this.selectedNode.width());
    } else {
      this.selectedNode.offsetX(0);
    }
    if (this.transformer) {
      (this.transformer as any)._resetTransformCache();
      this.transformer.update();
      this.updateCornerActionButtons();
      this.uiLayer?.draw();
    }
    this.decorLayer.batchDraw();
    this.saveSnapshot();
  }

  toggleLockNode(node: Konva.Node | Konva.Group): boolean {
    const isLocked = Boolean(node.getAttr('locked'));
    node.setAttr('locked', !isLocked);
    if (!isLocked && this.selectedNode === node) {
      this.transformer?.nodes([]);
      this.uiLayer?.draw();
    }
    this.decorLayer.batchDraw();
    return !isLocked;
  }

  async duplicateSelected() {
    if (this.selectedNodes.length === 0) return;
    const groupMap = new Map<string, string>();
    const newNodes: Konva.Group[] = [];

    for (const node of this.selectedNodes) {
      const meta = node.getAttr('itemMeta') as PresetItem;
      if (!meta) continue;
      let newGrp = meta.groupId;
      if (meta.groupId) {
        if (!groupMap.has(meta.groupId)) {
          groupMap.set(meta.groupId, 'grp-' + Date.now() + '-' + Math.floor(Math.random() * 1000));
        }
        newGrp = groupMap.get(meta.groupId);
      }
      const newPos = {
        x: Math.min(this.VIRTUAL_WIDTH - 120, node.x() + 40),
        y: Math.min(this.VIRTUAL_HEIGHT - 120, node.y() + 40)
      };
      const cloned = await this.addItem(
        { ...meta, instanceId: undefined, groupId: newGrp },
        newPos,
        false,
        false
      );
      if (cloned) {
        cloned.scaleX(node.scaleX());
        cloned.scaleY(node.scaleY());
        cloned.rotation(node.rotation());
        cloned.offsetX(node.offsetX());
        cloned.offsetY(node.offsetY());
        newNodes.push(cloned as Konva.Group);
      }
    }

    if (newNodes.length > 0) {
      this.selectNodes(newNodes);
      this.decorLayer.batchDraw();
      this.saveSnapshot();
      this.notifyLayersChange();
    }
  }

  async updateItemMeta(updatedItem: PresetItem) {
    const nodes = this.decorLayer.getChildren((node) => {
      const meta = node.getAttr('itemMeta');
      return meta && meta.id === updatedItem.id;
    });

    for (const node of nodes) {
      const currentMeta = node.getAttr('itemMeta') || {};
      const newMeta = {
        ...currentMeta,
        name: updatedItem.name,
        category: updatedItem.category,
        rentalPrice: updatedItem.rentalPrice,
        widthCm: updatedItem.widthCm,
        heightCm: updatedItem.heightCm
      };
      node.setAttr('itemMeta', newMeta);

      if (updatedItem.previewUrl && updatedItem.previewUrl !== currentMeta.previewUrl) {
        newMeta.previewUrl = updatedItem.previewUrl;
        const baseImg = (node as Konva.Group).findOne ? ((node as Konva.Group).findOne('.base-image') as Konva.Image | null) : null;
        if (baseImg) {
          try {
            const imgElement = await loadImageAsync(updatedItem.previewUrl);
            baseImg.image(imgElement);
          } catch (e) {
            console.error('Erro ao atualizar imagem do item no palco:', e);
          }
        }
      }
    }
    this.decorLayer.batchDraw();
    this.notifyLayersChange();
    if (this.selectedNode && this.onSelectionChange) {
      this.onSelectionChange(this.selectedNode.getAttr('itemMeta'), this.selectedNode, this.selectedNodes);
    }
  }

  deleteSelected() {
    if (this.selectedNodes.length === 0) return;
    const nodesToDelete = [...this.selectedNodes];
    this.deselect();
    nodesToDelete.forEach((node) => node.destroy());
    this.decorLayer.batchDraw();
    this.saveSnapshot();
    this.notifyLayersChange();
  }

  clearScene(resetBackground = true) {
    this.deselect();
    this.decorLayer.destroyChildren();
    this.decorLayer.batchDraw();
    this.notifyLayersChange();
    if (resetBackground) {
      this.bgImageUrl = DEFAULT_SCENARIO_BG;
      this.wallTextureUrl = '';
      this.floorTextureUrl = '';
      this.renderEnvironment();
    }
    this.saveSnapshot();
  }

  exportHDImage(): string {
    if (!this.stage) return '';

    // Salva o estado de visibilidade da camada de interface (transformer e alças de seleção)
    const wasUiVisible = this.uiLayer?.visible() ?? true;
    if (this.uiLayer) {
      this.uiLayer.visible(false);
    }

    // Salva o zoom/pan atual do usuário
    const prevZoom = this.zoomLevel;
    const prevPanX = this.panX;
    const prevPanY = this.panY;
    const needsTransformReset = prevZoom !== 1 || prevPanX !== 0 || prevPanY !== 0;

    let dataUrl = '';
    try {
      // Reseta temporariamente para o enquadramento completo 100%
      if (needsTransformReset) {
        this.zoomLevel = 1;
        this.panX = 0;
        this.panY = 0;
        this.applyViewTransform();
      }

      const exportScale = this.baseScale;
      const exportX = this.baseOffsetX;
      const exportY = this.baseOffsetY;
      const exportW = this.VIRTUAL_WIDTH * exportScale;
      const exportH = this.VIRTUAL_HEIGHT * exportScale;
      const pixelRatio = Math.max(1, 1 / exportScale);

      // Composição com sombra de contato realista para exportação HD
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = exportW * pixelRatio;
      exportCanvas.height = exportH * pixelRatio;
      const exportCtx = exportCanvas.getContext('2d');

      if (exportCtx && this.bgLayer && this.decorLayer) {
        exportCtx.imageSmoothingEnabled = true;
        exportCtx.imageSmoothingQuality = 'high';

        // 1. Renderiza o fundo do cenário (piso e parede)
        const bgCanvas = this.bgLayer.toCanvas({
          x: exportX,
          y: exportY,
          width: exportW,
          height: exportH,
          pixelRatio
        });
        exportCtx.drawImage(bgCanvas, 0, 0);

        // 2. Renderiza as peças decorativas com sombra de contato realista
        exportCtx.save();
        exportCtx.filter = 'drop-shadow(0 8px 10px rgba(0, 0, 0, 0.18))';
        const decorCanvas = this.decorLayer.toCanvas({
          x: exportX,
          y: exportY,
          width: exportW,
          height: exportH,
          pixelRatio
        });
        exportCtx.drawImage(decorCanvas, 0, 0);
        exportCtx.restore();

        bgCanvas.width = 0;
        bgCanvas.height = 0;
        decorCanvas.width = 0;
        decorCanvas.height = 0;

        dataUrl = exportCanvas.toDataURL('image/png') || '';
        exportCanvas.width = 0;
        exportCanvas.height = 0;
      }

      if (!dataUrl && this.stage) {
        dataUrl = this.stage.toDataURL({
          x: exportX,
          y: exportY,
          width: exportW,
          height: exportH,
          pixelRatio,
          mimeType: 'image/png'
        }) || '';
      }
    } catch {
      dataUrl = '';
    } finally {
      // Restaura a visibilidade da interface mantendo a seleção intacta
      if (this.uiLayer) {
        this.uiLayer.visible(wasUiVisible);
        this.uiLayer.draw();
      }

      // Restaura o zoom e pan que o usuário estava usando
      if (needsTransformReset) {
        this.zoomLevel = prevZoom;
        this.panX = prevPanX;
        this.panY = prevPanY;
        this.applyViewTransform();
      }
    }

    return dataUrl;
  }

  /**
   * Gera miniatura leve (360×640 JPEG) para cards e autosave sem sobrecarregar a GPU/RAM mobile.
   */
  exportThumbnailImage(targetWidth: number = 360): string {
    if (!this.stage || !this.bgLayer || !this.decorLayer) return '';

    const wasUiVisible = this.uiLayer?.visible() ?? true;
    const prevZoom = this.zoomLevel;
    const prevPanX = this.panX;
    const prevPanY = this.panY;
    const needsReset = prevZoom !== 1 || prevPanX !== 0 || prevPanY !== 0;

    let thumbUrl = '';
    try {
      if (this.uiLayer) this.uiLayer.visible(false);
      if (needsReset) {
        this.zoomLevel = 1;
        this.panX = 0;
        this.panY = 0;
        this.applyViewTransform();
      }

      const ratio = targetWidth / this.VIRTUAL_WIDTH;
      const thumbW = Math.round(targetWidth);
      const thumbH = Math.round(this.VIRTUAL_HEIGHT * ratio);
      const cropScale = this.baseScale || 1;
      const pixelRatio = Math.max(0.25, ratio / cropScale);

      const outCanvas = document.createElement('canvas');
      outCanvas.width = thumbW;
      outCanvas.height = thumbH;
      const ctx = outCanvas.getContext('2d');
      if (ctx) {
        const crop = {
          x: this.baseOffsetX,
          y: this.baseOffsetY,
          width: this.VIRTUAL_WIDTH * cropScale,
          height: this.VIRTUAL_HEIGHT * cropScale,
          pixelRatio
        };
        const bgCanvas = this.bgLayer.toCanvas(crop);
        ctx.drawImage(bgCanvas, 0, 0, thumbW, thumbH);
        const decorCanvas = this.decorLayer.toCanvas(crop);
        ctx.drawImage(decorCanvas, 0, 0, thumbW, thumbH);

        // Libera canvases intermediários imediatamente para GC móvel
        bgCanvas.width = 0;
        bgCanvas.height = 0;
        decorCanvas.width = 0;
        decorCanvas.height = 0;

        thumbUrl = outCanvas.toDataURL('image/jpeg', 0.78) || '';
        outCanvas.width = 0;
        outCanvas.height = 0;
      }
    } catch {
      thumbUrl = '';
    } finally {
      if (this.uiLayer) {
        this.uiLayer.visible(wasUiVisible);
        this.uiLayer.draw();
      }
      if (needsReset) {
        this.zoomLevel = prevZoom;
        this.panX = prevPanX;
        this.panY = prevPanY;
        this.applyViewTransform();
      }
    }

    return thumbUrl;
  }

  getSceneNodes(): Konva.Group[] {
    return this.decorLayer.getChildren((node) => Boolean(node.getAttr('itemMeta'))) as unknown as Konva.Group[];
  }

  getSceneElements(): SceneElement[] {
    const items: SceneElement[] = [];
    const children = this.decorLayer.getChildren();
    children.forEach((child, index) => {
      const meta = child.getAttr('itemMeta');
      if (meta) {
        items.push({
          ...meta,
          instanceId: meta.instanceId,
          id: meta.id || meta.itemId,
          name: meta.name,
          category: meta.category,
          type: meta.type,
          svgRole: meta.svgRole,
          widthCm: meta.widthCm,
          heightCm: meta.heightCm,
          previewUrl: meta.previewUrl,
          customCoverUrl: meta.customCoverUrl || null,
          customColor: meta.customColor || null,
          coverOffsetX: meta.coverOffsetX || 0,
          coverOffsetY: meta.coverOffsetY || 0,
          coverScale: meta.coverScale || 1,
          modularColors: meta.modularColors || null,
          balloonColors: meta.balloonColors || null,
          groupId: meta.groupId || null,
          tabletopColor: meta.tabletopColor || null,
          tabletopCoverUrl: meta.tabletopCoverUrl || null,
          tabletopOffsetX: meta.tabletopOffsetX || 0,
          tabletopOffsetY: meta.tabletopOffsetY || 0,
          tabletopScale: meta.tabletopScale || 1,
          currentColor: meta.currentColor,
          availableColors: meta.availableColors,
          rentalPrice: meta.rentalPrice,
          x: child.x(),
          y: child.y(),
          scaleX: child.scaleX(),
          scaleY: child.scaleY(),
          rotation: child.rotation(),
          zIndex: index
        });
      }
    });
    return items;
  }

  async loadSceneElements(elements: SceneElement[], targetSelectedInstanceId: string | null = null) {
    this.deselect();
    this.decorLayer.destroyChildren();

    for (const elem of elements) {
      try {
        const node = await this.addItem(elem, { x: elem.x, y: elem.y }, false, false);
        if (node) {
          node.scaleX(elem.scaleX || 1);
          node.scaleY(elem.scaleY || 1);
          node.rotation(elem.rotation || 0);
          if ((elem.scaleX || 1) < 0) {
            node.offsetX(node.width());
          }
        }
      } catch (err) {
        console.warn('Falha ao restaurar peça do cenário:', elem?.id, err);
      }
    }

    if (targetSelectedInstanceId) {
      const targetNode = this.decorLayer.getChildren().find((c) => {
        const meta = c.getAttr('itemMeta');
        return (
          (meta?.instanceId && meta.instanceId === targetSelectedInstanceId) ||
          c.id() === targetSelectedInstanceId ||
          (meta?.id && meta.id === targetSelectedInstanceId)
        );
      });
      if (targetNode) {
        this.selectNode(targetNode as Konva.Group);
      } else {
        this.deselect();
      }
    } else {
      this.deselect();
    }

    this.decorLayer.batchDraw();
    this.notifyLayersChange();
  }

  saveSnapshot() {
    if (this.isRestoringState) return;

    const selectedMeta = this.selectedNode?.getAttr('itemMeta');
    const selectedInstanceId = selectedMeta?.instanceId || this.selectedNode?.id() || null;

    const currentSnapshot = JSON.stringify({
      elements: this.getSceneElements(),
      selectedInstanceId,
      wallTextureUrl: this.wallTextureUrl,
      floorTextureUrl: this.floorTextureUrl,
      bgImageUrl: this.bgImageUrl
    });

    if (!this.history.push(currentSnapshot)) return;

    this.notifyHistoryChange();
    this.onSceneChange?.();
  }

  async undo() {
    if (!this.canUndo()) return;

    // Preserva o ID do elemento atualmente selecionado antes de desfazer
    const currentlySelectedId = this.selectedNode?.getAttr('itemMeta')?.instanceId || this.selectedNode?.id() || null;
    const previousState = this.history.undo();
    if (!previousState) return;

    await this.restoreSnapshot(previousState, currentlySelectedId);
  }

  async redo() {
    if (!this.canRedo()) return;

    const nextState = this.history.redo();
    if (!nextState) return;

    await this.restoreSnapshot(nextState);
  }

  async restoreSnapshot(jsonString: string, preferredSelectionId: string | null = null) {
    this.isRestoringState = true;
    try {
      const data = JSON.parse(jsonString);
      if (
        data.wallTextureUrl !== this.wallTextureUrl ||
        data.floorTextureUrl !== this.floorTextureUrl ||
        data.bgImageUrl !== this.bgImageUrl
      ) {
        this.wallTextureUrl = data.wallTextureUrl || this.wallTextureUrl;
        this.floorTextureUrl = data.floorTextureUrl || this.floorTextureUrl;
        this.bgImageUrl = data.bgImageUrl !== undefined ? data.bgImageUrl : this.bgImageUrl;
        await this.renderEnvironment();
      }

      const elements: SceneElement[] = data.elements || [];
      const targetId = resolveRestoredSelectionId(
        elements,
        preferredSelectionId,
        data.selectedInstanceId || null
      );

      await this.loadSceneElements(elements, targetId);
    } finally {
      this.isRestoringState = false;
      this.notifyHistoryChange();
    }
  }

  canUndo() {
    return this.history.canUndo();
  }

  canRedo() {
    return this.history.canRedo();
  }

  notifyHistoryChange() {
    if (this.onHistoryChange) {
      this.onHistoryChange(this.canUndo(), this.canRedo());
    }
  }

  notifyLayersChange() {
    if (this.onLayersChange) {
      this.onLayersChange(this.getSceneElements());
    }
  }
}
