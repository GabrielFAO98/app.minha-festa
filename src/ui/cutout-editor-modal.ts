import { encodeTransparentCanvas, type ProcessedImageResult } from '../core/image-optimizer';
import { computeOpaqueBounds } from '../core/alpha-mask-utils';

export type CutoutBrushTool = 'erase' | 'restore';

export interface CutoutEditorResult extends ProcessedImageResult {
  untrimmedDataUrl: string;
}

export interface CutoutEditorOpenOptions {
  originalDataUrl: string;
  cutoutDataUrl: string;
}

const MAX_UNDO_STEPS = 15;
const BRUSH_PRESETS = [
  { id: 'sm', label: 'P', radius: 14 },
  { id: 'md', label: 'M', radius: 30 },
  { id: 'lg', label: 'G', radius: 54 }
] as const;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem no editor de recorte.'));
    img.src = src;
  });
}

/**
 * Editor simples em tela cheia para usuárias limparem manualmente excessos (ex.: pessoas ou
 * objetos atrás da peça) ou restaurarem cantinhos apagados pela IA com o dedo ou mouse.
 */
export class CutoutEditorModal {
  private overlayEl: HTMLElement | null = null;
  private stageEl: HTMLElement | null = null;
  private viewCanvas: HTMLCanvasElement | null = null;
  private viewCtx: CanvasRenderingContext2D | null = null;
  private cursorRingEl: HTMLElement | null = null;
  private hintEl: HTMLElement | null = null;
  private btnUndo: HTMLButtonElement | null = null;
  private btnResetZoom: HTMLButtonElement | null = null;
  private btnToolErase: HTMLButtonElement | null = null;
  private btnToolRestore: HTMLButtonElement | null = null;
  private brushSlider: HTMLInputElement | null = null;
  private presetButtons: HTMLButtonElement[] = [];

  private originalCanvas: HTMLCanvasElement | null = null;
  private workCanvas: HTMLCanvasElement | null = null;
  private workCtx: CanvasRenderingContext2D | null = null;
  private restorePattern: CanvasPattern | null = null;

  private imgW = 1;
  private imgH = 1;
  private tool: CutoutBrushTool = 'erase';
  private brushRadiusImg = 30; // raio em pixels no espaço da imagem

  // Viewport (zoom & pan)
  private zoom = 1;
  private panX = 0;
  private panY = 0;
  private baseScale = 1;
  private baseOffsetX = 0;
  private baseOffsetY = 0;

  // Estado de gestos / pintura
  private activePointers = new Map<number, { x: number; y: number }>();
  private isPainting = false;
  private paintStartTime = 0;
  private lastImgPt: { x: number; y: number } | null = null;
  private strokeSavedSnapshot: ImageData | null = null;
  private undoStack: ImageData[] = [];
  private isPinching = false;
  private pinchStartDist = 0;
  private pinchStartZoom = 1;
  private pinchStartMid = { x: 0, y: 0 };
  private pinchStartPan = { x: 0, y: 0 };

  private resolveOpen: ((result: CutoutEditorResult | null) => void) | null = null;
  private resizeHandler = () => this.fitStageAndRender();

  private ensureDOM(): void {
    if (this.overlayEl) return;

    const el = document.createElement('div');
    el.id = 'cutout-editor-overlay';
    el.className = 'cutout-editor-overlay';
    el.innerHTML = `
      <div class="cutout-editor-shell">
        <header class="cutout-editor-header">
          <div class="cutout-editor-header-left">
            <button type="button" id="ce-btn-cancel" class="ce-btn-back" title="Voltar sem salvar" aria-label="Voltar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <h2 class="cutout-editor-title">Ajustar recorte</h2>
          </div>

          <div class="cutout-editor-header-right">
            <button type="button" id="ce-btn-undo" class="ce-icon-btn" title="Desfazer último traço" disabled aria-label="Desfazer">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 14 4 9 9 4"></polyline>
                <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
              </svg>
            </button>
            <button type="button" id="ce-btn-done" class="ce-btn-done">Concluir</button>
          </div>
        </header>

        <div id="ce-stage" class="cutout-editor-stage">
          <canvas id="ce-view-canvas" class="cutout-editor-canvas"></canvas>
          <button type="button" id="ce-btn-reset-zoom" class="ce-zoom-pill" style="display: none;" title="Voltar ao zoom 100%">100% · Resetar</button>
          <div id="ce-brush-cursor" class="ce-brush-cursor" style="display: none;"></div>
        </div>

        <footer class="cutout-editor-dock">
          <div id="ce-hint" class="ce-hint">Passe o dedo para apagar o que sobrou. Use 2 dedos para dar zoom.</div>

          <div class="ce-tools-row">
            <button type="button" id="ce-tool-erase" class="ce-tool-btn ce-tool-erase active">
              <span class="ce-tool-icon" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16.2 3.8a2.7 2.7 0 0 1 3.8 0l.2.2a2.7 2.7 0 0 1 0 3.8L10.4 17.6a2 2 0 0 1-1.4.6H5.2a1.5 1.5 0 0 1-1.1-.4l-1.3-1.3a2.7 2.7 0 0 1 0-3.8z"></path>
                  <path d="M8.5 7.5l8 8"></path>
                  <line x1="12" y1="20" x2="21" y2="20"></line>
                </svg>
              </span>
              <span class="ce-tool-copy">
                <span class="ce-tool-name">Apagar</span>
                <span class="ce-tool-sub">Remove sobras</span>
              </span>
            </button>
            <button type="button" id="ce-tool-restore" class="ce-tool-btn ce-tool-restore">
              <span class="ce-tool-icon" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z"></path>
                  <path d="M9 8c-2 3-4 3.5-7 4l8 10c2-1 6-5 6-7"></path>
                  <path d="M14.5 17.5 4.5 15"></path>
                </svg>
              </span>
              <span class="ce-tool-copy">
                <span class="ce-tool-name">Restaurar</span>
                <span class="ce-tool-sub">Traz de volta</span>
              </span>
            </button>
          </div>

          <div class="ce-size-row">
            <span class="ce-size-label">Pincel</span>
            <div class="ce-size-presets">
              ${BRUSH_PRESETS.map(
                (p) =>
                  `<button type="button" class="ce-size-chip${p.id === 'md' ? ' active' : ''}" data-radius="${p.radius}">${p.label}</button>`
              ).join('')}
            </div>
            <input type="range" id="ce-brush-slider" class="ce-brush-slider" min="8" max="80" value="30" aria-label="Tamanho do pincel" />
          </div>
        </footer>
      </div>
    `;

    document.body.appendChild(el);
    this.overlayEl = el;
    this.stageEl = el.querySelector('#ce-stage');
    this.viewCanvas = el.querySelector('#ce-view-canvas');
    this.viewCtx = this.viewCanvas?.getContext('2d') || null;
    this.cursorRingEl = el.querySelector('#ce-brush-cursor');
    this.hintEl = el.querySelector('#ce-hint');
    this.btnUndo = el.querySelector('#ce-btn-undo');
    this.btnResetZoom = el.querySelector('#ce-btn-reset-zoom');
    this.btnToolErase = el.querySelector('#ce-tool-erase');
    this.btnToolRestore = el.querySelector('#ce-tool-restore');
    this.brushSlider = el.querySelector('#ce-brush-slider');
    this.presetButtons = Array.from(el.querySelectorAll('.ce-size-chip'));

    this.bindEvents();
  }

  private bindEvents(): void {
    this.overlayEl?.querySelector('#ce-btn-cancel')?.addEventListener('click', () => this.cancel());
    this.overlayEl?.querySelector('#ce-btn-done')?.addEventListener('click', () => this.confirm());

    this.btnUndo?.addEventListener('click', () => this.undo());
    this.btnResetZoom?.addEventListener('click', () => {
      this.zoom = 1;
      this.panX = 0;
      this.panY = 0;
      this.updateZoomPill();
      this.render();
    });

    this.btnToolErase?.addEventListener('click', () => this.setTool('erase'));
    this.btnToolRestore?.addEventListener('click', () => this.setTool('restore'));

    this.presetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const radius = Number(btn.dataset.radius) || 30;
        this.setBrushRadius(radius);
      });
    });

    this.brushSlider?.addEventListener('input', () => {
      const val = Number(this.brushSlider?.value) || 30;
      this.setBrushRadius(val);
    });

    // Impede que toques/pinça/scroll dentro do editor vazem para os listeners globais do palco Konva
    const overlay = this.overlayEl;
    if (overlay) {
      const stopLeak = (e: Event) => e.stopPropagation();
      overlay.addEventListener('touchstart', stopLeak, { passive: true });
      overlay.addEventListener('touchmove', stopLeak, { passive: true });
      overlay.addEventListener('touchend', stopLeak, { passive: true });
      overlay.addEventListener('touchcancel', stopLeak, { passive: true });
      overlay.addEventListener('wheel', stopLeak, { passive: true });
    }

    // Gestos unificados via Pointer Events (toque mobile + mouse desktop)
    const stage = this.stageEl;
    if (!stage) return;

    stage.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement | null)?.closest('#ce-btn-reset-zoom')) return;
      this.handlePointerDown(e);
    });
    stage.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    stage.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    stage.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
    stage.addEventListener('pointerleave', () => {
      if (this.cursorRingEl) this.cursorRingEl.style.display = 'none';
    });

    // Zoom suave com scroll do mouse no desktop
    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const rect = stage.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        this.zoomAroundPoint(cx, cy, this.zoom * factor);
      },
      { passive: false }
    );
  }

  private setTool(tool: CutoutBrushTool): void {
    this.tool = tool;
    this.btnToolErase?.classList.toggle('active', tool === 'erase');
    this.btnToolRestore?.classList.toggle('active', tool === 'restore');
    if (this.hintEl) {
      this.hintEl.textContent =
        tool === 'erase'
          ? 'Passe o dedo para apagar o que sobrou. Use 2 dedos para dar zoom.'
          : 'Passe o dedo nas áreas apagadas para trazer a peça de volta.';
    }
    this.render();
  }

  private setBrushRadius(radius: number): void {
    this.brushRadiusImg = Math.max(6, Math.min(90, Math.round(radius)));
    if (this.brushSlider) this.brushSlider.value = String(this.brushRadiusImg);
    this.presetButtons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.radius) === this.brushRadiusImg);
    });
  }

  private updateUndoButton(): void {
    if (this.btnUndo) {
      this.btnUndo.disabled = this.undoStack.length === 0;
    }
  }

  private updateZoomPill(): void {
    if (!this.btnResetZoom) return;
    if (Math.abs(this.zoom - 1) > 0.05 || Math.abs(this.panX) > 4 || Math.abs(this.panY) > 4) {
      this.btnResetZoom.style.display = 'inline-flex';
      this.btnResetZoom.textContent = `${Math.round(this.zoom * 100)}% · Resetar`;
    } else {
      this.btnResetZoom.style.display = 'none';
    }
  }

  private zoomAroundPoint(stageX: number, stageY: number, nextZoom: number): void {
    const clamped = Math.max(1, Math.min(5, nextZoom));
    if (clamped === 1) {
      this.zoom = 1;
      this.panX = 0;
      this.panY = 0;
    } else {
      const ratio = clamped / this.zoom;
      const originX = this.baseOffsetX + this.panX;
      const originY = this.baseOffsetY + this.panY;
      this.panX = stageX - (stageX - originX) * ratio - this.baseOffsetX;
      this.panY = stageY - (stageY - originY) * ratio - this.baseOffsetY;
      this.zoom = clamped;
    }
    this.updateZoomPill();
    this.render();
  }

  private stageToImageCoords(stageX: number, stageY: number): { x: number; y: number } {
    const scale = this.baseScale * this.zoom;
    const drawX = this.baseOffsetX + this.panX;
    const drawY = this.baseOffsetY + this.panY;
    return {
      x: (stageX - drawX) / scale,
      y: (stageY - drawY) / scale
    };
  }

  private updateBrushCursor(stageX: number, stageY: number, visible: boolean): void {
    if (!this.cursorRingEl) return;
    if (!visible) {
      this.cursorRingEl.style.display = 'none';
      return;
    }
    const visualRadius = Math.max(4, this.brushRadiusImg * this.baseScale * this.zoom);
    const size = visualRadius * 2;
    this.cursorRingEl.style.display = 'block';
    this.cursorRingEl.style.width = `${size}px`;
    this.cursorRingEl.style.height = `${size}px`;
    this.cursorRingEl.style.transform = `translate(${stageX - visualRadius}px, ${stageY - visualRadius}px)`;
    this.cursorRingEl.classList.toggle('is-restore', this.tool === 'restore');
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.stageEl || !this.workCtx) return;
    e.preventDefault();
    this.stageEl.setPointerCapture?.(e.pointerId);

    const rect = this.stageEl.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    this.activePointers.set(e.pointerId, { x: sx, y: sy });

    if (this.activePointers.size === 2) {
      // Se o 2º dedo encostou logo após iniciar pintura, desfaz o micro-traço acidental
      if (this.isPainting && this.strokeSavedSnapshot && Date.now() - this.paintStartTime < 140) {
        this.workCtx.putImageData(this.strokeSavedSnapshot, 0, 0);
        this.strokeSavedSnapshot = null;
      } else if (this.isPainting && this.strokeSavedSnapshot) {
        this.commitUndoSnapshot(this.strokeSavedSnapshot);
        this.strokeSavedSnapshot = null;
      }
      this.isPainting = false;
      this.lastImgPt = null;
      this.updateBrushCursor(sx, sy, false);

      const pts = Array.from(this.activePointers.values());
      this.isPinching = true;
      this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      this.pinchStartZoom = this.zoom;
      this.pinchStartMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      this.pinchStartPan = { x: this.panX, y: this.panY };
      this.render();
      return;
    }

    if (this.activePointers.size === 1 && !this.isPinching) {
      // Guarda snapshot antes do traço para Undo
      this.strokeSavedSnapshot = this.workCtx.getImageData(0, 0, this.imgW, this.imgH);
      this.isPainting = true;
      this.paintStartTime = Date.now();
      const pt = this.stageToImageCoords(sx, sy);
      this.lastImgPt = pt;
      this.applyBrushStroke(pt, pt);
      this.updateBrushCursor(sx, sy, true);
      this.render();
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.stageEl) return;
    const rect = this.stageEl.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (!this.activePointers.has(e.pointerId)) {
      if (e.pointerType === 'mouse') {
        this.updateBrushCursor(sx, sy, true);
      }
      return;
    }

    e.preventDefault();
    this.activePointers.set(e.pointerId, { x: sx, y: sy });

    if (this.isPinching && this.activePointers.size >= 2) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };

      const nextZoom = Math.max(1, Math.min(5, this.pinchStartZoom * (dist / this.pinchStartDist)));
      const ratio = nextZoom / this.pinchStartZoom;
      const startOriginX = this.baseOffsetX + this.pinchStartPan.x;
      const startOriginY = this.baseOffsetY + this.pinchStartPan.y;

      this.zoom = nextZoom;
      if (nextZoom <= 1.01) {
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
      } else {
        this.panX = mid.x - (this.pinchStartMid.x - startOriginX) * ratio - this.baseOffsetX;
        this.panY = mid.y - (this.pinchStartMid.y - startOriginY) * ratio - this.baseOffsetY;
      }
      this.updateZoomPill();
      this.render();
      return;
    }

    if (this.isPainting && this.lastImgPt) {
      const pt = this.stageToImageCoords(sx, sy);
      this.applyBrushStroke(this.lastImgPt, pt);
      this.lastImgPt = pt;
      this.updateBrushCursor(sx, sy, true);
      this.render();
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    this.activePointers.delete(e.pointerId);

    if (this.isPainting) {
      if (this.strokeSavedSnapshot) {
        this.commitUndoSnapshot(this.strokeSavedSnapshot);
        this.strokeSavedSnapshot = null;
      }
      this.isPainting = false;
      this.lastImgPt = null;
    }

    if (this.activePointers.size < 2) {
      this.isPinching = false;
    }

    if (e.pointerType !== 'mouse') {
      this.updateBrushCursor(0, 0, false);
    }
  }

  private commitUndoSnapshot(snapshot: ImageData): void {
    this.undoStack.push(snapshot);
    if (this.undoStack.length > MAX_UNDO_STEPS) {
      this.undoStack.shift();
    }
    this.updateUndoButton();
  }

  private undo(): void {
    if (!this.workCtx || this.undoStack.length === 0) return;
    const prev = this.undoStack.pop()!;
    this.workCtx.putImageData(prev, 0, 0);
    this.updateUndoButton();
    this.render();
  }

  private applyBrushStroke(from: { x: number; y: number }, to: { x: number; y: number }): void {
    const ctx = this.workCtx;
    if (!ctx) return;

    const diameter = this.brushRadiusImg * 2;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = diameter;

    if (this.tool === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      if (this.restorePattern) {
        ctx.strokeStyle = this.restorePattern;
        ctx.fillStyle = this.restorePattern;
      } else {
        ctx.restore();
        return;
      }
    }

    ctx.beginPath();
    if (from.x === to.x && from.y === to.y) {
      ctx.arc(from.x, from.y, this.brushRadiusImg, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private fitStageAndRender(): void {
    if (!this.stageEl || !this.viewCanvas || !this.viewCtx) return;
    const rect = this.stageEl.getBoundingClientRect();
    const cssW = Math.max(1, Math.floor(rect.width));
    const cssH = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.viewCanvas.width = Math.round(cssW * dpr);
    this.viewCanvas.height = Math.round(cssH * dpr);
    this.viewCanvas.style.width = `${cssW}px`;
    this.viewCanvas.style.height = `${cssH}px`;
    this.viewCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = 16;
    const availW = Math.max(1, cssW - pad * 2);
    const availH = Math.max(1, cssH - pad * 2);
    this.baseScale = Math.min(availW / this.imgW, availH / this.imgH);
    this.baseOffsetX = (cssW - this.imgW * this.baseScale) / 2;
    this.baseOffsetY = (cssH - this.imgH * this.baseScale) / 2;

    this.render();
  }

  private render(): void {
    if (!this.viewCtx || !this.stageEl || !this.workCanvas) return;
    const rect = this.stageEl.getBoundingClientRect();
    const cssW = Math.max(1, Math.floor(rect.width));
    const cssH = Math.max(1, Math.floor(rect.height));
    const ctx = this.viewCtx;

    ctx.clearRect(0, 0, cssW, cssH);

    const scale = this.baseScale * this.zoom;
    const drawX = this.baseOffsetX + this.panX;
    const drawY = this.baseOffsetY + this.panY;
    const drawW = this.imgW * scale;
    const drawH = this.imgH * scale;

    // No modo Restaurar, mostra guia translúcida sutil da foto original para localizar cantinhos apagados
    if (this.tool === 'restore' && this.originalCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(this.originalCanvas, drawX, drawY, drawW, drawH);
      ctx.restore();
    }

    ctx.drawImage(this.workCanvas, drawX, drawY, drawW, drawH);
  }

  async open(options: CutoutEditorOpenOptions): Promise<CutoutEditorResult | null> {
    this.ensureDOM();

    const [origImg, cutImg] = await Promise.all([
      loadImage(options.originalDataUrl),
      loadImage(options.cutoutDataUrl)
    ]);

    const natW = origImg.naturalWidth || origImg.width;
    const natH = origImg.naturalHeight || origImg.height;
    const scale = Math.min(1, 1200 / Math.max(natW, natH));
    this.imgW = Math.max(1, Math.round(natW * scale));
    this.imgH = Math.max(1, Math.round(natH * scale));

    // Canvas da foto original intacta (para o pincel Restaurar)
    const origCanvas = document.createElement('canvas');
    origCanvas.width = this.imgW;
    origCanvas.height = this.imgH;
    const origCtx = origCanvas.getContext('2d');
    if (!origCtx) return null;
    origCtx.drawImage(origImg, 0, 0, this.imgW, this.imgH);
    this.originalCanvas = origCanvas;

    // Canvas editável do recorte
    const workCanvas = document.createElement('canvas');
    workCanvas.width = this.imgW;
    workCanvas.height = this.imgH;
    const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    if (!workCtx) return null;
    workCtx.drawImage(cutImg, 0, 0, this.imgW, this.imgH);
    this.workCanvas = workCanvas;
    this.workCtx = workCtx;
    this.restorePattern = workCtx.createPattern(origCanvas, 'no-repeat');

    this.undoStack = [];
    this.activePointers.clear();
    this.isPainting = false;
    this.isPinching = false;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.setTool('erase');
    this.setBrushRadius(Math.max(14, Math.round(Math.min(this.imgW, this.imgH) * 0.045)));
    this.updateUndoButton();
    this.updateZoomPill();

    if (this.overlayEl) {
      this.overlayEl.classList.add('open');
    }

    window.addEventListener('resize', this.resizeHandler);
    requestAnimationFrame(() => this.fitStageAndRender());

    return new Promise((resolve) => {
      this.resolveOpen = resolve;
    });
  }

  private confirm(): void {
    if (!this.workCanvas || !this.workCtx) {
      this.finish(null);
      return;
    }

    const untrimmedDataUrl = encodeTransparentCanvas(this.workCanvas, 0.9);
    const { data } = this.workCtx.getImageData(0, 0, this.imgW, this.imgH);
    const bounds = computeOpaqueBounds(data, this.imgW, this.imgH, true, 15, 2);

    if (bounds.empty) {
      this.finish({
        dataUrl: untrimmedDataUrl,
        untrimmedDataUrl,
        width: this.imgW,
        height: this.imgH,
        aspectRatio: this.imgW / Math.max(1, this.imgH)
      });
      return;
    }

    const maxTrimDim = 1024;
    const scale = Math.min(1, maxTrimDim / Math.max(bounds.cropW, bounds.cropH));
    const outW = Math.max(1, Math.round(bounds.cropW * scale));
    const outH = Math.max(1, Math.round(bounds.cropH * scale));

    const trimmedCanvas = document.createElement('canvas');
    trimmedCanvas.width = outW;
    trimmedCanvas.height = outH;
    const trimmedCtx = trimmedCanvas.getContext('2d');
    if (trimmedCtx) {
      trimmedCtx.drawImage(
        this.workCanvas,
        bounds.cropX,
        bounds.cropY,
        bounds.cropW,
        bounds.cropH,
        0,
        0,
        outW,
        outH
      );
    }

    this.finish({
      dataUrl: encodeTransparentCanvas(trimmedCanvas, 0.9),
      untrimmedDataUrl,
      width: outW,
      height: outH,
      aspectRatio: outW / Math.max(1, outH)
    });
  }

  cancel(): void {
    this.finish(null);
  }

  private finish(result: CutoutEditorResult | null): void {
    window.removeEventListener('resize', this.resizeHandler);
    this.overlayEl?.classList.remove('open');
    this.activePointers.clear();
    this.undoStack = [];
    this.originalCanvas = null;
    this.workCanvas = null;
    this.workCtx = null;
    this.restorePattern = null;

    if (this.resolveOpen) {
      const res = this.resolveOpen;
      this.resolveOpen = null;
      res(result);
    }
  }

  get isOpen(): boolean {
    return Boolean(this.overlayEl?.classList.contains('open'));
  }
}

export const cutoutEditorModal = new CutoutEditorModal();
