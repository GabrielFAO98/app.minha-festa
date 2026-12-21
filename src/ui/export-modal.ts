import {
  generateRomaneio,
  formatWhatsAppMessage,
  shareViaWhatsApp,
  downloadBlob,
  saveImageToGallery,
  type WhatsAppMessageMode
} from '../core/export-service';
import {
  buildSceneRealismContext,
  LIGHTING_PRESET_OPTIONS,
  type RealismLightingPreset
} from '../core/realism-prompt-builder';
import { db } from '../core/db';
import type { CanvasEngine } from '../core/canvas-engine';
import type { SceneElement } from '../types';

interface CachedRealismEntry {
  hash: string;
  dataUrl: string;
  createdAt: number;
}

const AI_REALISM_CACHE_KEY = 'ai_realism_cache_v7';
const MAX_CACHED_REALISM_ENTRIES = 8;
const COLLAPSED_CHECKLIST_LIMIT = 5;

export class ExportModal {
  canvasEngine: CanvasEngine;
  modalEl: HTMLElement | null;
  previewFrameEl: HTMLElement | null;
  previewImgEl: HTMLImageElement | null;
  previewBadgeEl: HTMLElement | null;
  fullscreenOverlayEl: HTMLElement | null;
  fullscreenStageEl: HTMLElement | null;
  fullscreenImgEl: HTMLImageElement | null;
  btnCloseFullscreen: HTMLElement | null;
  aiLoadingEl: HTMLElement | null;
  viewToggleEl: HTMLElement | null;
  btnViewOriginal: HTMLButtonElement | null;
  btnViewRealistic: HTMLButtonElement | null;
  btnGenerateAi: HTMLButtonElement | null;
  btnRegenerateAi: HTMLButtonElement | null;
  aiFooterRowEl: HTMLElement | null;
  lightingPresetBtns: HTMLButtonElement[];
  lightingHintEl: HTMLElement | null;
  aiStatusEl: HTMLElement | null;
  categorySummaryEl: HTMLElement | null;
  checklistContainer: HTMLElement | null;
  btnToggleChecklist: HTMLButtonElement | null;
  totalItemsBadge: HTMLElement | null;
  btnWaModeSummary: HTMLButtonElement | null;
  btnWaModeDetailed: HTMLButtonElement | null;
  btnShareImage: HTMLElement | null;
  btnDownload: HTMLElement | null;
  btnWhatsApp: HTMLElement | null;
  btnCopyWhatsApp: HTMLButtonElement | null;
  btnClose: HTMLElement | null;
  clientNameInput: HTMLInputElement | null;
  clientPhoneInput: HTMLInputElement | null;

  originalDataUrl: string | null;
  realisticDataUrl: string | null;
  activeMode: 'original' | 'realistic';
  lightingPreset: RealismLightingPreset;
  currentSceneElements: SceneElement[];
  currentSceneHash: string;
  isGeneratingAi: boolean;
  isChecklistExpanded: boolean;
  whatsappMode: WhatsAppMessageMode;
  private copyResetTimer: number | null;
  private memoryCache: Map<string, string>;
  private boundSyncFullscreenViewport: () => void;
  private boundHandleFullscreenKeydown: (e: KeyboardEvent) => void;
  currentRomaneio: ReturnType<typeof generateRomaneio> | null;

  constructor(canvasEngine: CanvasEngine) {
    this.canvasEngine = canvasEngine;
    this.modalEl = document.getElementById('export-modal');
    this.previewFrameEl = document.getElementById('export-preview-frame');
    this.previewImgEl = document.getElementById('export-preview-img') as HTMLImageElement | null;
    this.previewBadgeEl = document.getElementById('export-preview-badge');
    this.fullscreenOverlayEl = document.getElementById('export-fullscreen-overlay');
    this.fullscreenStageEl = document.getElementById('export-fullscreen-stage');
    this.fullscreenImgEl = document.getElementById('export-fullscreen-img') as HTMLImageElement | null;
    this.btnCloseFullscreen = document.getElementById('btn-close-export-fullscreen');
    this.aiLoadingEl = document.getElementById('export-ai-loading');
    this.viewToggleEl = document.getElementById('export-view-toggle');
    this.btnViewOriginal = document.getElementById('btn-view-original') as HTMLButtonElement | null;
    this.btnViewRealistic = document.getElementById('btn-view-realistic') as HTMLButtonElement | null;
    this.btnGenerateAi = document.getElementById('btn-generate-ai-realism') as HTMLButtonElement | null;
    this.btnRegenerateAi = document.getElementById('btn-regenerate-ai-realism') as HTMLButtonElement | null;
    this.aiFooterRowEl = document.getElementById('export-ai-footer-row');
    this.lightingPresetBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#export-lighting-presets .export-lighting-chip')
    );
    this.lightingHintEl = document.getElementById('export-lighting-hint');
    this.aiStatusEl = document.getElementById('export-ai-status');
    this.categorySummaryEl = document.getElementById('export-category-summary');
    this.checklistContainer = document.getElementById('export-checklist-items');
    this.btnToggleChecklist = document.getElementById('btn-toggle-checklist') as HTMLButtonElement | null;
    this.totalItemsBadge = document.getElementById('export-total-badge');
    this.btnWaModeSummary = document.getElementById('btn-wa-mode-summary') as HTMLButtonElement | null;
    this.btnWaModeDetailed = document.getElementById('btn-wa-mode-detailed') as HTMLButtonElement | null;
    this.btnShareImage = document.getElementById('btn-share-image');
    this.btnDownload = document.getElementById('btn-download-image');
    this.btnWhatsApp = document.getElementById('btn-share-whatsapp');
    this.btnCopyWhatsApp = document.getElementById('btn-copy-whatsapp') as HTMLButtonElement | null;
    this.btnClose = document.getElementById('btn-close-export-modal');
    this.clientNameInput = document.getElementById('export-client-name') as HTMLInputElement | null;
    this.clientPhoneInput = document.getElementById('export-client-phone') as HTMLInputElement | null;

    this.originalDataUrl = null;
    this.realisticDataUrl = null;
    this.activeMode = 'original';
    this.lightingPreset = 'clean_studio';
    this.currentSceneElements = [];
    this.currentSceneHash = '';
    this.isGeneratingAi = false;
    this.isChecklistExpanded = false;
    this.whatsappMode = 'summary';
    this.copyResetTimer = null;
    this.memoryCache = new Map();
    this.boundSyncFullscreenViewport = () => this.syncFullscreenViewport();
    this.boundHandleFullscreenKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.fullscreenOverlayEl?.classList.contains('open')) {
        this.closeFullscreenPreview();
      }
    };
    this.currentRomaneio = null;

    this.setupEvents();
  }

  setupEvents(): void {
    this.btnClose?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });

    this.previewFrameEl?.addEventListener('click', () => {
      if (this.isGeneratingAi) return;
      this.openFullscreenPreview();
    });
    this.previewFrameEl?.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.isGeneratingAi) {
        e.preventDefault();
        this.openFullscreenPreview();
      }
    });

    this.btnCloseFullscreen?.addEventListener('click', () => this.closeFullscreenPreview());
    this.fullscreenOverlayEl?.addEventListener('click', (e) => {
      if (e.target === this.fullscreenOverlayEl || e.target === this.fullscreenStageEl) {
        this.closeFullscreenPreview();
      }
    });
    this.fullscreenImgEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.fullscreenOverlayEl?.classList.toggle('clean-mode');
      this.syncFullscreenViewport();
    });

    this.btnGenerateAi?.addEventListener('click', async () => {
      await this.handleGenerateRealism(false);
    });

    this.btnRegenerateAi?.addEventListener('click', async () => {
      await this.handleGenerateRealism(true);
    });

    this.lightingPresetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.isGeneratingAi) return;
        const preset = btn.dataset.lighting as RealismLightingPreset | undefined;
        if (preset) {
          void this.setLightingPreset(preset);
        }
      });
    });

    this.btnViewOriginal?.addEventListener('click', () => {
      this.setViewMode('original');
    });

    this.btnViewRealistic?.addEventListener('click', () => {
      if (this.realisticDataUrl) {
        this.setViewMode('realistic');
      }
    });

    this.btnToggleChecklist?.addEventListener('click', () => {
      this.isChecklistExpanded = !this.isChecklistExpanded;
      this.renderRomaneioChecklist();
    });

    this.btnWaModeSummary?.addEventListener('click', () => {
      this.setWhatsAppMode('summary');
    });

    this.btnWaModeDetailed?.addEventListener('click', () => {
      this.setWhatsAppMode('detailed');
    });

    this.btnShareImage?.addEventListener('click', async () => {
      await this.handleShareImage();
    });

    this.btnDownload?.addEventListener('click', async () => {
      await this.handleSavePhoto();
    });

    this.btnWhatsApp?.addEventListener('click', () => {
      const message = this.buildCurrentWhatsAppMessage();
      if (!message) return;
      const clientPhone = this.clientPhoneInput?.value.trim() || '';
      shareViaWhatsApp(clientPhone, message);
    });

    this.btnCopyWhatsApp?.addEventListener('click', async () => {
      await this.handleCopyWhatsApp();
    });
  }

  private buildCurrentWhatsAppMessage(): string | null {
    if (!this.currentRomaneio) return null;
    const title = document.getElementById('project-title-display')?.textContent?.trim() || 'Minha Decoração';
    const clientName = this.clientNameInput?.value.trim() || '';
    return formatWhatsAppMessage(title, this.currentRomaneio, clientName, this.whatsappMode);
  }

  private async handleCopyWhatsApp(): Promise<void> {
    const message = this.buildCurrentWhatsAppMessage();
    if (!message) return;

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        copied = true;
      }
    } catch {}

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = message;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      copied = document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    if (copied && this.btnCopyWhatsApp) {
      const span = this.btnCopyWhatsApp.querySelector('span');
      if (span) span.textContent = 'Copiado!';
      this.btnCopyWhatsApp.classList.add('copied');
      if (this.copyResetTimer !== null) window.clearTimeout(this.copyResetTimer);
      this.copyResetTimer = window.setTimeout(() => {
        const label = this.btnCopyWhatsApp?.querySelector('span');
        if (label) label.textContent = 'Copiar';
        this.btnCopyWhatsApp?.classList.remove('copied');
        this.copyResetTimer = null;
      }, 2200);
    }
  }

  private getActiveExportData(): { dataUrl: string; mimeType: string; ext: string; suffix: string } | null {
    const isRealistic = this.activeMode === 'realistic' && Boolean(this.realisticDataUrl);
    const dataUrl = isRealistic ? this.realisticDataUrl : this.originalDataUrl;
    if (!dataUrl) return null;

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    const mimeType = match?.[1] || 'image/png';
    const ext = mimeType === 'image/jpeg' ? 'jpg' : mimeType === 'image/webp' ? 'webp' : 'png';
    const suffix = isRealistic ? '-realista' : '';

    return { dataUrl, mimeType, ext, suffix };
  }

  private computeSceneHash(elements: SceneElement[]): string {
    const fingerprint = JSON.stringify({
      bg: this.canvasEngine.bgImageUrl || '',
      wall: this.canvasEngine.wallTextureUrl || '',
      floor: this.canvasEngine.floorTextureUrl || '',
      items: elements.map((el) => ({
        id: el.id,
        type: el.type,
        x: Math.round(el.x || 0),
        y: Math.round(el.y || 0),
        sx: Math.round((el.scaleX || 1) * 100),
        sy: Math.round((el.scaleY || 1) * 100),
        r: Math.round(el.rotation || 0),
        z: el.zIndex || 0,
        cc: el.customColor || '',
        cu: el.customCoverUrl || '',
        cx: Math.round(el.coverOffsetX || 0),
        cy: Math.round(el.coverOffsetY || 0),
        cs: Math.round((el.coverScale || 1) * 100),
        tc: el.tabletopColor || '',
        tu: el.tabletopCoverUrl || '',
        mc: el.modularColors || null,
        bc: el.balloonColors || null,
        cur: el.currentColor || ''
      }))
    });

    // Hash FNV-1a 32-bit compacto para indexação em cache local
    let hash = 2166136261;
    for (let i = 0; i < fingerprint.length; i++) {
      hash ^= fingerprint.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `sc_${(hash >>> 0).toString(36)}_${elements.length}`;
  }

  private async getCachedRealism(hash: string): Promise<string | null> {
    const inMemory = this.memoryCache.get(hash);
    if (inMemory) return inMemory;

    try {
      const record = await db.settings.get(AI_REALISM_CACHE_KEY);
      const entries: CachedRealismEntry[] = Array.isArray(record?.value) ? record.value : [];
      const found = entries.find((e) => e.hash === hash);
      if (found?.dataUrl) {
        this.memoryCache.set(hash, found.dataUrl);
        return found.dataUrl;
      }
    } catch {
      // Cache persistente indisponível, segue apenas em memória
    }
    return null;
  }

  private async saveCachedRealism(hash: string, dataUrl: string): Promise<void> {
    this.memoryCache.set(hash, dataUrl);
    try {
      const record = await db.settings.get(AI_REALISM_CACHE_KEY);
      const entries: CachedRealismEntry[] = Array.isArray(record?.value) ? record.value : [];
      const filtered = entries.filter((e) => e.hash !== hash);
      filtered.unshift({ hash, dataUrl, createdAt: Date.now() });
      await db.settings.put({
        key: AI_REALISM_CACHE_KEY,
        value: filtered.slice(0, MAX_CACHED_REALISM_ENTRIES)
      });
    } catch {
      // Ignora erro de cota do IndexedDB sem impactar o usuário
    }
  }

  private async renderDataUrlToCanvas(dataUrl: string, maxW = 1080, maxH = 1920): Promise<HTMLCanvasElement | null> {
    return await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || maxW;
        const h = img.naturalHeight || maxH;
        const scale = Math.min(1, maxW / w, maxH / h);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas);
      };
      img.onerror = () => reject(new Error('Falha ao preparar imagem.'));
      img.src = dataUrl;
    });
  }

  private async convertToUploadJpeg(dataUrl: string): Promise<string> {
    const canvas = await this.renderDataUrlToCanvas(dataUrl, 1080, 1920);
    return canvas ? canvas.toDataURL('image/jpeg', 0.88) : dataUrl;
  }

  private async dataUrlToPngBlob(dataUrl: string, fallbackBlob: Blob): Promise<Blob> {
    if (fallbackBlob.type === 'image/png') return fallbackBlob;
    const canvas = await this.renderDataUrlToCanvas(dataUrl, 2160, 3840);
    if (!canvas) return fallbackBlob;
    return await new Promise((resolve) => {
      canvas.toBlob((png) => resolve(png || fallbackBlob), 'image/png');
    });
  }

  private setViewMode(mode: 'original' | 'realistic'): void {
    this.activeMode = mode === 'realistic' && this.realisticDataUrl ? 'realistic' : 'original';
    const showRealistic = this.activeMode === 'realistic';

    if (this.previewImgEl) {
      this.previewImgEl.src = (showRealistic ? this.realisticDataUrl : this.originalDataUrl) || '';
    }
    if (this.previewBadgeEl) {
      this.previewBadgeEl.textContent = showRealistic ? '9:16 • Realista IA' : '9:16 HD';
    }
    this.btnViewOriginal?.classList.toggle('active', !showRealistic);
    this.btnViewRealistic?.classList.toggle('active', showRealistic);
  }

  private getActiveCacheKey(): string {
    return `${this.currentSceneHash}_${this.lightingPreset}`;
  }

  private updateLightingHint(): void {
    if (!this.lightingHintEl) return;
    const found = LIGHTING_PRESET_OPTIONS.find((opt) => opt.id === this.lightingPreset);
    if (found) {
      this.lightingHintEl.textContent = found.description;
    }
  }

  private async setLightingPreset(preset: RealismLightingPreset): Promise<void> {
    if (this.lightingPreset === preset && this.currentSceneHash) return;
    this.lightingPreset = preset;
    this.lightingPresetBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lighting === preset);
    });
    this.updateLightingHint();

    if (!this.currentSceneHash) return;
    const targetKey = this.getActiveCacheKey();
    const cachedUrl = await this.getCachedRealism(targetKey);
    if (this.getActiveCacheKey() !== targetKey || this.isGeneratingAi) return;

    if (cachedUrl) {
      this.realisticDataUrl = cachedUrl;
      this.updateAiControls();
      this.setViewMode('realistic');
      this.setAiStatus('Versão realista salva para este estilo de luz.', 'success');
    } else {
      this.realisticDataUrl = null;
      this.setViewMode('original');
      this.setAiStatus('');
      this.updateAiControls();
    }
  }

  private setAiStatus(message: string, variant: 'neutral' | 'success' | 'error' = 'neutral'): void {
    if (!this.aiStatusEl) return;
    if (!message) {
      this.aiStatusEl.textContent = '';
      this.aiStatusEl.style.display = 'none';
      this.aiStatusEl.className = 'export-ai-status';
    } else {
      this.aiStatusEl.textContent = message;
      this.aiStatusEl.style.display = 'block';
      this.aiStatusEl.className = `export-ai-status ${variant === 'neutral' ? '' : variant}`.trim();
    }
    this.syncFooterRowVisibility();
  }

  private syncFooterRowVisibility(): void {
    if (!this.aiFooterRowEl) return;
    const hasStatus = Boolean(this.aiStatusEl && this.aiStatusEl.style.display !== 'none' && this.aiStatusEl.textContent);
    const hasRegen = Boolean(this.btnRegenerateAi && this.btnRegenerateAi.style.display !== 'none');
    this.aiFooterRowEl.style.display = hasStatus || hasRegen ? 'flex' : 'none';
  }

  private updateAiControls(): void {
    const hasRealistic = Boolean(this.realisticDataUrl);

    if (this.aiLoadingEl) {
      this.aiLoadingEl.style.display = this.isGeneratingAi ? 'flex' : 'none';
    }
    if (this.viewToggleEl) {
      this.viewToggleEl.style.display = hasRealistic ? 'grid' : 'none';
    }
    if (this.btnRegenerateAi) {
      this.btnRegenerateAi.style.display = hasRealistic ? 'inline-flex' : 'none';
      this.btnRegenerateAi.disabled = this.isGeneratingAi;
    }
    this.lightingPresetBtns.forEach((btn) => {
      btn.disabled = this.isGeneratingAi;
      btn.classList.toggle('active', btn.dataset.lighting === this.lightingPreset);
    });
    this.updateLightingHint();
    if (this.btnGenerateAi) {
      this.btnGenerateAi.style.display = hasRealistic ? 'none' : 'inline-flex';
      this.btnGenerateAi.disabled = this.isGeneratingAi;
      const span = this.btnGenerateAi.querySelector('span');
      if (span) {
        span.textContent = this.isGeneratingAi
          ? 'Gerando versão realista (~10s)...'
          : 'Gerar Versão Realista (IA)';
      }
    }
    this.syncFooterRowVisibility();
  }

  async handleGenerateRealism(forceRegenerate = false): Promise<void> {
    if (this.isGeneratingAi || !this.originalDataUrl) return;
    const targetCacheKey = this.getActiveCacheKey();
    const targetPreset = this.lightingPreset;

    // Verificação dupla para evitar consumo duplicado no mesmo cenário e estilo de luz
    if (!forceRegenerate) {
      const alreadyCached = await this.getCachedRealism(targetCacheKey);
      if (alreadyCached) {
        this.realisticDataUrl = alreadyCached;
        this.updateAiControls();
        this.setViewMode('realistic');
        this.setAiStatus('Versão realista recuperada do cache deste cenário.', 'success');
        return;
      }
    }

    this.isGeneratingAi = true;
    this.setAiStatus(forceRegenerate ? 'Gerando nova variação realista (~10s)...' : '');
    this.updateAiControls();

    try {
      const jpegDataUrl = await this.convertToUploadJpeg(this.originalDataUrl);
      const sceneContext = buildSceneRealismContext(
        this.currentSceneElements,
        this.canvasEngine.VIRTUAL_WIDTH || 1080,
        this.canvasEngine.VIRTUAL_HEIGHT || 1920
      );

      const response = await fetch('/api/enhance-realism', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Decoraly-Client': 'web'
        },
        body: JSON.stringify({
          imageBase64: jpegDataUrl,
          mimeType: 'image/jpeg',
          lightingPreset: targetPreset,
          sceneContext
        })
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.realisticDataUrl) {
        throw new Error(payload?.error || 'Não foi possível gerar a imagem realista.');
      }

      if (payload?.usage) {
        console.info('[Decoraly IA Realismo] Consumo da geração:', payload.usage);
      }

      await this.saveCachedRealism(targetCacheKey, payload.realisticDataUrl);

      if (this.getActiveCacheKey() === targetCacheKey) {
        this.realisticDataUrl = payload.realisticDataUrl;
        this.isGeneratingAi = false;
        this.updateAiControls();
        this.setViewMode('realistic');
        this.setAiStatus('Versão realista salva para este cenário.', 'success');
      }
    } catch (err: any) {
      if (this.getActiveCacheKey() === targetCacheKey) {
        this.isGeneratingAi = false;
        this.updateAiControls();
        this.setAiStatus(err?.message || 'Erro ao gerar versão realista. Tente novamente.', 'error');
      }
    }
  }

  private async dataUrlToGalleryJpegBlob(dataUrl: string): Promise<Blob> {
    const canvas = await this.renderDataUrlToCanvas(dataUrl, 2160, 3840);
    if (canvas) {
      const jpg = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.95);
      });
      if (jpg) return jpg;
    }
    return await fetch(dataUrl).then((r) => r.blob());
  }

  private async handleSavePhoto(): Promise<void> {
    const exportData = this.getActiveExportData();
    if (!exportData) return;

    const title = document.getElementById('project-title-display')?.textContent?.trim() || 'Decoração Decoraly';
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'decoracao';
    const jpgBlob = await this.dataUrlToGalleryJpegBlob(exportData.dataUrl);
    const filename = `${baseSlug}${exportData.suffix}.jpg`;

    const outcome = await saveImageToGallery(jpgBlob, filename, title);
    if (outcome === 'downloaded' && this.btnDownload) {
      const span = this.btnDownload.querySelector('span');
      const prevText = span?.textContent || 'Salvar Foto';
      if (span) span.textContent = 'Foto Salva!';
      setTimeout(() => {
        if (span) span.textContent = prevText;
      }, 2200);
    }
  }

  async handleShareImage(): Promise<void> {
    const exportData = this.getActiveExportData();
    if (!exportData) return;

    const title = document.getElementById('project-title-display')?.textContent?.trim() || 'Decoração Decoraly';
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'decoracao';
    const safeFilename = `${baseSlug}${exportData.suffix}.jpg`;

    const jpgBlob = await this.dataUrlToGalleryJpegBlob(exportData.dataUrl);

    try {
      const file = new File([jpgBlob], safeFilename, { type: 'image/jpeg' });

      // Web Share API nativo (WhatsApp, Stories, AirDrop, Galeria/Fotos no Celular)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: title,
          text: `Decoração: ${title}`
        });
        return;
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
    }

    // Fallback Área de Transferência (Desktop colar direto no WhatsApp Web com Ctrl+V; ClipboardItem exige image/png)
    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        const pngBlob = await this.dataUrlToPngBlob(exportData.dataUrl, jpgBlob);
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
        alert('Foto copiada para a área de transferência! Você já pode colar (Ctrl+V) no WhatsApp ou redes sociais.');
        return;
      }
    } catch {}

    // Fallback Download direto via Blob JPEG
    downloadBlob(jpgBlob, safeFilename);
  }

  open(): void {
    const elements = this.canvasEngine.getSceneElements();
    if (elements.length === 0) {
      alert('Seu cenário está vazio! Adicione peças antes de exportar.');
      return;
    }

    // 1. Gera imagem 2D em alta resolução imediatamente
    this.originalDataUrl = this.canvasEngine.exportHDImage();
    this.realisticDataUrl = null;
    this.isGeneratingAi = false;
    this.currentSceneElements = elements;
    this.currentSceneHash = this.computeSceneHash(elements);

    this.setViewMode('original');
    this.setAiStatus('');
    this.updateAiControls();

    // Verifica se este cenário exato + estilo de luz já tem versão realista salva (custo zero)
    const openingCacheKey = this.getActiveCacheKey();
    this.getCachedRealism(openingCacheKey).then((cachedUrl) => {
      if (cachedUrl && this.getActiveCacheKey() === openingCacheKey && !this.isGeneratingAi) {
        this.realisticDataUrl = cachedUrl;
        this.updateAiControls();
        this.setViewMode('realistic');
        this.setAiStatus('Versão realista salva para este cenário.', 'success');
      }
    });

    // 2. Gera romaneio agrupado e resumido dos itens utilizados
    this.currentRomaneio = generateRomaneio(elements);
    this.isChecklistExpanded = false;
    this.setWhatsAppMode(this.whatsappMode);
    this.renderRomaneioChecklist();

    this.modalEl?.classList.add('open');
  }

  private setWhatsAppMode(mode: WhatsAppMessageMode): void {
    this.whatsappMode = mode;
    this.btnWaModeSummary?.classList.toggle('active', mode === 'summary');
    this.btnWaModeDetailed?.classList.toggle('active', mode === 'detailed');
  }

  private renderRomaneioChecklist(): void {
    if (!this.currentRomaneio) return;
    const { totalItems, categories, checklist } = this.currentRomaneio;

    if (this.totalItemsBadge) {
      this.totalItemsBadge.textContent = `${totalItems} ${totalItems === 1 ? 'peça' : 'peças'}`;
    }

    if (this.categorySummaryEl) {
      this.categorySummaryEl.innerHTML = '';
      categories.forEach((cat) => {
        const pill = document.createElement('span');
        pill.className = 'checklist-summary-pill';
        const label = cat.totalQty === 1 ? cat.singular : cat.plural;
        pill.textContent = `${cat.totalQty} ${label}`;
        this.categorySummaryEl?.appendChild(pill);
      });
      this.categorySummaryEl.style.display = categories.length > 0 ? 'flex' : 'none';
    }

    const canCollapse = checklist.length > COLLAPSED_CHECKLIST_LIMIT + 1;
    const visibleItems = canCollapse && !this.isChecklistExpanded
      ? checklist.slice(0, COLLAPSED_CHECKLIST_LIMIT)
      : checklist;

    if (this.checklistContainer) {
      this.checklistContainer.innerHTML = '';
      this.checklistContainer.classList.toggle('expanded', canCollapse && this.isChecklistExpanded);

      visibleItems.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'checklist-item';

        const info = document.createElement('div');
        info.className = 'checklist-item-info';

        const nameEl = document.createElement('span');
        nameEl.className = 'checklist-item-name';
        nameEl.textContent = item.name;

        const metaEl = document.createElement('span');
        metaEl.className = 'checklist-item-meta';
        const sizeLabel = item.widthCm > 0 && item.heightCm > 0 ? ` · ${item.widthCm}x${item.heightCm}cm` : '';
        metaEl.textContent = `${item.categoryLabel}${sizeLabel}`;

        info.append(nameEl, metaEl);

        const qtyBadge = document.createElement('span');
        qtyBadge.className = 'checklist-item-qty';
        qtyBadge.textContent = `${item.quantity}x`;

        li.append(info, qtyBadge);
        this.checklistContainer?.appendChild(li);
      });
    }

    if (this.btnToggleChecklist) {
      if (!canCollapse) {
        this.btnToggleChecklist.style.display = 'none';
      } else {
        this.btnToggleChecklist.style.display = 'block';
        const hiddenCount = checklist.length - COLLAPSED_CHECKLIST_LIMIT;
        this.btnToggleChecklist.textContent = this.isChecklistExpanded
          ? 'Recolher lista (ver resumo)'
          : `Ver lista completa (${checklist.length} tipos · +${hiddenCount} itens)`;
      }
    }
  }

  private syncFullscreenViewport(): void {
    if (!this.fullscreenOverlayEl || !this.fullscreenOverlayEl.classList.contains('open')) return;
    const vv = window.visualViewport;
    if (vv && (!vv.scale || vv.scale <= 1.02)) {
      this.fullscreenOverlayEl.style.top = `${Math.max(0, Math.round(vv.offsetTop))}px`;
      this.fullscreenOverlayEl.style.height = `${Math.round(vv.height)}px`;
    } else if (!vv) {
      this.fullscreenOverlayEl.style.top = '0px';
      this.fullscreenOverlayEl.style.height = '100dvh';
    }
  }

  private openFullscreenPreview(): void {
    const active = this.getActiveExportData();
    if (!active || !this.fullscreenOverlayEl || !this.fullscreenImgEl) return;

    this.fullscreenImgEl.src = active.dataUrl;
    this.fullscreenOverlayEl.classList.remove('clean-mode');
    this.fullscreenOverlayEl.classList.add('open');
    this.syncFullscreenViewport();

    window.visualViewport?.addEventListener('resize', this.boundSyncFullscreenViewport);
    window.visualViewport?.addEventListener('scroll', this.boundSyncFullscreenViewport);
    window.addEventListener('resize', this.boundSyncFullscreenViewport);
    window.addEventListener('keydown', this.boundHandleFullscreenKeydown);
  }

  private closeFullscreenPreview(): void {
    if (!this.fullscreenOverlayEl) return;
    this.fullscreenOverlayEl.classList.remove('open', 'clean-mode');
    this.fullscreenOverlayEl.style.top = '';
    this.fullscreenOverlayEl.style.height = '';

    window.visualViewport?.removeEventListener('resize', this.boundSyncFullscreenViewport);
    window.visualViewport?.removeEventListener('scroll', this.boundSyncFullscreenViewport);
    window.removeEventListener('resize', this.boundSyncFullscreenViewport);
    window.removeEventListener('keydown', this.boundHandleFullscreenKeydown);
  }

  close(): void {
    this.closeFullscreenPreview();
    this.modalEl?.classList.remove('open');
  }
}

