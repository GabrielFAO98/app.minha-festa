import { generateMoinhoSVG, DEFAULT_PRESET_ITEMS } from '../core/presets-data';
import { createSearchBar, normalizeSearch } from './search-bar';
import { getItemCustomizationMode } from '../core/modular-svg-generator';
import { renderBalloonModelPhotoDataUrl } from '../core/balloon-photo-renderer';
import { getAllItems, getAllCovers } from '../core/db';
import { REALISTIC_ENVIRONMENTS } from '../core/textures-data';
import type { CanvasEngine } from '../core/canvas-engine';
import type { PresetItem, SceneElement } from '../types';
import type Konva from 'konva';
import { CANVA_LAYER_ICONS, setupLayersDragAndDrop } from './layers-drag-drop';

export class DesktopStudio {
  canvasEngine: CanvasEngine;
  onOpenInventoryModal: () => void;
  onOpenCoverModal: (meta: PresetItem) => void;
  onOpenBalloonModal: (node: Konva.Group | Konva.Node) => void;

  activeCatalogTab: string;
  currentPresetCategory: string;
  myItemsCategory: string;
  presetsSearchTerm = '';
  myItemsSearchTerm = '';
  coversSearchTerm = '';

  private categoriesBarEl: HTMLElement | null = null;
  private catalogContainerEl: HTMLElement | null = null;
  private renderedDesktopPillsTab: 'presets' | 'my-items' | null = null;
  private tabScrollPositions: Record<string, number> = {
    presets: 0,
    'my-items': 0,
    covers: 0,
    environment: 0
  };
  private isRestoringScroll = false;
  private scrollRestoreRafId: number | null = null;

  constructor(
    canvasEngine: CanvasEngine,
    onOpenInventoryModal: () => void,
    onOpenCoverModal: (meta: PresetItem) => void,
    onOpenBalloonModal: (node: Konva.Group | Konva.Node) => void
  ) {
    this.canvasEngine = canvasEngine;
    this.onOpenInventoryModal = onOpenInventoryModal;
    this.onOpenCoverModal = onOpenCoverModal;
    this.onOpenBalloonModal = onOpenBalloonModal;

    this.activeCatalogTab = 'presets';
    this.currentPresetCategory = 'todos';
    this.myItemsCategory = 'todos';

    this.categoriesBarEl = document.getElementById('desktop-categories-bar');
    this.catalogContainerEl = document.getElementById('desktop-catalog-content');

    this.setupUI();
  }

  setupUI(): void {
    this.initCatalogTabs();
    this.catalogContainerEl?.addEventListener(
      'scroll',
      () => {
        this.saveCurrentTabScroll();
      },
      { passive: true }
    );
    this.renderCatalogContent();
    this.initInspectorListeners();
    this.updateInspector(null, null);
    this.renderLayersList([]);

    this.canvasEngine.onLayersChange = (elements) => {
      this.renderLayersList(elements);
    };
  }

  private saveCurrentTabScroll(): void {
    if (this.isRestoringScroll || !this.catalogContainerEl) return;
    this.tabScrollPositions[this.activeCatalogTab] = this.catalogContainerEl.scrollTop;
  }

  private restoreCatalogScroll(tabName: string): void {
    if (!this.catalogContainerEl) return;
    if (this.scrollRestoreRafId !== null) {
      cancelAnimationFrame(this.scrollRestoreRafId);
      this.scrollRestoreRafId = null;
    }
    const saved = this.tabScrollPositions[tabName] || 0;
    this.isRestoringScroll = true;
    this.catalogContainerEl.scrollTop = saved;
    this.scrollRestoreRafId = requestAnimationFrame(() => {
      if (this.catalogContainerEl && this.activeCatalogTab === tabName) {
        this.catalogContainerEl.scrollTop = saved;
      }
      this.isRestoringScroll = false;
      this.scrollRestoreRafId = null;
    });
  }

  private resetCatalogScroll(tabName?: string): void {
    const targetTab = tabName || this.activeCatalogTab;
    this.tabScrollPositions[targetTab] = 0;
    if (!this.catalogContainerEl) return;
    if (this.scrollRestoreRafId !== null) {
      cancelAnimationFrame(this.scrollRestoreRafId);
      this.scrollRestoreRafId = null;
    }
    this.isRestoringScroll = true;
    this.catalogContainerEl.scrollTop = 0;
    this.scrollRestoreRafId = requestAnimationFrame(() => {
      if (this.catalogContainerEl) {
        this.catalogContainerEl.scrollTop = 0;
      }
      this.isRestoringScroll = false;
      this.scrollRestoreRafId = null;
    });
  }

  initCatalogTabs(): void {
    const tabButtons = document.querySelectorAll('.desktop-tab-btn');
    tabButtons.forEach((btnNode) => {
      const btn = btnNode as HTMLElement;
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab || 'presets';
        if (this.activeCatalogTab !== tab) {
          this.saveCurrentTabScroll();
        }
        this.activeCatalogTab = tab;
        tabButtons.forEach((b) => (b as HTMLElement).classList.toggle('active', (b as HTMLElement).dataset.tab === tab));
        this.renderCatalogContent();
      });
    });
  }

  private renderDesktopCategoryBar(): void {
    const bar = this.categoriesBarEl || document.getElementById('desktop-categories-bar');
    if (!bar) return;
    this.categoriesBarEl = bar;

    if (this.activeCatalogTab !== 'presets' && this.activeCatalogTab !== 'my-items') {
      bar.style.display = 'none';
      return;
    }

    bar.style.display = 'grid';
    const tab = this.activeCatalogTab;
    const currentSelected = tab === 'presets' ? this.currentPresetCategory : this.myItemsCategory;

    if (this.renderedDesktopPillsTab === tab && bar.children.length > 0) {
      bar.querySelectorAll<HTMLButtonElement>('.pill-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.catId === currentSelected);
      });
      return;
    }

    this.renderedDesktopPillsTab = tab;
    const categories = [
      { id: 'todos', label: 'Todos' },
      { id: 'paineis', label: 'Painéis' },
      { id: 'cilindros', label: 'Cilindros' },
      { id: 'mesas', label: 'Mesas' },
      { id: 'baloes', label: 'Balões' },
      { id: 'tapetes', label: 'Tapetes' },
      { id: 'displays', label: 'Displays' },
      { id: 'acessorios', label: 'Acessórios' }
    ];

    const frag = document.createDocumentFragment();
    categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn ${currentSelected === cat.id ? 'active' : ''}`;
      btn.dataset.catId = cat.id;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        if (tab === 'presets') {
          if (this.currentPresetCategory === cat.id) {
            this.resetCatalogScroll('presets');
            return;
          }
          this.currentPresetCategory = cat.id;
        } else {
          if (this.myItemsCategory === cat.id) {
            this.resetCatalogScroll('my-items');
            return;
          }
          this.myItemsCategory = cat.id;
        }
        this.renderDesktopCategoryBar();
        this.renderCatalogContent({ resetScroll: true });
      });
      frag.appendChild(btn);
    });

    bar.replaceChildren(frag);
  }

  async renderCatalogContent(options?: { resetScroll?: boolean; restoreSearchFocus?: boolean }): Promise<void> {
    const container = this.catalogContainerEl || document.getElementById('desktop-catalog-content');
    if (!container) return;
    this.catalogContainerEl = container;

    const targetTab = this.activeCatalogTab;
    this.renderDesktopCategoryBar();
    container.innerHTML = '';

    if (targetTab === 'presets') {
      await this.renderPresets(container);
    } else if (targetTab === 'my-items') {
      await this.renderMyItems(container);
    } else if (targetTab === 'covers') {
      await this.renderCovers(container);
    } else if (targetTab === 'environment') {
      await this.renderEnvironments(container);
    }

    if (this.activeCatalogTab !== targetTab) return;

    if (options?.resetScroll) {
      this.resetCatalogScroll(targetTab);
    } else {
      this.restoreCatalogScroll(targetTab);
    }

    if (options?.restoreSearchFocus) {
      const input = container.querySelector<HTMLInputElement>('.catalog-search-input');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  }

  // ABA 1: Presets Base
  async renderPresets(container: HTMLElement): Promise<void> {
    const searchBar = createSearchBar({
      placeholder: 'Buscar elementos...',
      initialValue: this.presetsSearchTerm,
      onSearch: (term) => {
        this.presetsSearchTerm = normalizeSearch(term);
        this.renderCatalogContent({ resetScroll: true, restoreSearchFocus: true });
      }
    });
    container.appendChild(searchBar);

    let presetItems = DEFAULT_PRESET_ITEMS;
    if (this.currentPresetCategory !== 'todos') {
      presetItems = DEFAULT_PRESET_ITEMS.filter((i) => i.category === this.currentPresetCategory);
    }
    if (this.presetsSearchTerm) {
      presetItems = presetItems.filter((i) => normalizeSearch(i.name).includes(this.presetsSearchTerm));
    }

    if (presetItems.length === 0) {
      const emptySearch = document.createElement('div');
      emptySearch.className = 'catalog-search-empty';
      emptySearch.innerHTML = `
        <div class="empty-state-title" style="font-size: 0.86rem;">Nenhum elemento encontrado</div>
        <div class="empty-state-text" style="font-size: 0.74rem;">Nenhum item corresponde à sua busca. Tente outro termo ou categoria.</div>
      `;
      container.appendChild(emptySearch);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'desktop-catalog-grid';
    const frag = document.createDocumentFragment();

    presetItems.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'desktop-item-card';
      card.innerHTML = `
        <div class="card-thumb-wrap">
          <img src="${item.previewUrl}" alt="${item.name}" loading="lazy" decoding="async"/>
        </div>
        <div class="card-title">${item.name}</div>
        <div class="card-dimensions">${item.widthCm}x${item.heightCm}cm</div>
      `;
      if (item.category === 'baloes' && (item.type.startsWith('modelo-') || item.id.startsWith('preset-modelo-'))) {
        const imgEl = card.querySelector('img');
        void renderBalloonModelPhotoDataUrl(item.type || item.id, item.modularColors, { maxDimension: 360 }).then((photoUrl) => {
          if (photoUrl && imgEl) imgEl.src = photoUrl;
        });
      }
      card.addEventListener('click', async () => {
        await this.canvasEngine.addItem(item);
      });
      frag.appendChild(card);
    });

    grid.appendChild(frag);
    container.appendChild(grid);
  }

  // ABA 2: Meu Acervo
  async renderMyItems(container: HTMLElement): Promise<void> {
    const addHeader = document.createElement('div');
    addHeader.style.padding = '4px 0 8px 0';
    addHeader.innerHTML = `
      <button class="btn-primary" style="width: 100%; height: 42px; font-size: 0.84rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px;" id="btn-desktop-add-inventory">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Cadastrar Nova Peça com Foto
      </button>
    `;
    container.appendChild(addHeader);

    addHeader.querySelector('#btn-desktop-add-inventory')?.addEventListener('click', () => {
      this.onOpenInventoryModal();
    });

    const searchBar = createSearchBar({
      placeholder: 'Buscar no meu acervo...',
      initialValue: this.myItemsSearchTerm,
      onSearch: (term) => {
        this.myItemsSearchTerm = normalizeSearch(term);
        this.renderCatalogContent({ resetScroll: true, restoreSearchFocus: true });
      }
    });
    container.appendChild(searchBar);

    const allItems = await getAllItems();
    let customItems = allItems.filter((i) => i.isCustom);
    if (this.myItemsCategory !== 'todos') {
      customItems = customItems.filter((i) => i.category === this.myItemsCategory);
    }
    if (this.myItemsSearchTerm) {
      customItems = customItems.filter((i) => normalizeSearch(i.name).includes(this.myItemsSearchTerm));
    }

    if (customItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state my-items-empty';
      empty.style.margin = '8px 12px 16px';
      empty.innerHTML = `
        <div class="empty-state-icon-badge">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
        </div>
        <div class="empty-state-title">
          ${this.myItemsSearchTerm ? 'Nenhuma peça encontrada' : (this.myItemsCategory === 'todos' ? 'Seu acervo ainda está vazio' : 'Nenhuma peça nesta categoria')}
        </div>
        <div class="empty-state-text">
          ${this.myItemsSearchTerm
            ? 'Nenhuma peça corresponde à sua busca. Tente outro termo.'
            : (this.myItemsCategory === 'todos'
              ? 'Fotografe suas peças reais de decoração para compor cenários exclusivos e orçamentos automáticos!'
              : 'Nenhuma peça cadastrada nesta categoria. Clique acima para adicionar!')}
        </div>
      `;
      container.appendChild(empty);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'desktop-catalog-grid';
    const myFrag = document.createDocumentFragment();

    customItems.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'desktop-item-card';
      const priceText = item.rentalPrice && item.rentalPrice > 0
        ? ` • R$ ${Number(item.rentalPrice).toFixed(2).replace('.', ',')}`
        : '';
      card.innerHTML = `
        <div class="card-thumb-wrap">
          <img src="${item.previewUrl}" alt="${item.name}" loading="lazy" decoding="async"/>
        </div>
        <div class="card-title">${item.name}</div>
        <div class="card-dimensions">${item.widthCm}x${item.heightCm}cm${priceText}</div>
      `;
      card.addEventListener('click', async () => {
        await this.canvasEngine.addItem(item);
      });
      myFrag.appendChild(card);
    });

    grid.appendChild(myFrag);
    container.appendChild(grid);
  }

  // ABA 3: Capas e Estampas
  async renderCovers(container: HTMLElement): Promise<void> {
    const searchBar = createSearchBar({
      placeholder: 'Buscar estampas ou temas...',
      initialValue: this.coversSearchTerm,
      onSearch: (term) => {
        this.coversSearchTerm = normalizeSearch(term);
        this.renderCatalogContent({ resetScroll: true, restoreSearchFocus: true });
      }
    });
    container.appendChild(searchBar);

    const covers = await getAllCovers();
    let filteredCovers = covers;
    if (this.coversSearchTerm) {
      filteredCovers = covers.filter((c) =>
        normalizeSearch(c.name).includes(this.coversSearchTerm) ||
        normalizeSearch(c.themeName || '').includes(this.coversSearchTerm)
      );
    }

    if (filteredCovers.length === 0) {
      const emptySearch = document.createElement('div');
      emptySearch.className = 'catalog-search-empty';
      emptySearch.innerHTML = `
        <div class="empty-state-title" style="font-size: 0.86rem;">Nenhuma estampa encontrada</div>
        <div class="empty-state-text" style="font-size: 0.74rem;">Nenhuma estampa corresponde ao termo digitado.</div>
      `;
      container.appendChild(emptySearch);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'desktop-catalog-grid';
    const coversFrag = document.createDocumentFragment();

    filteredCovers.forEach((cover) => {
      const card = document.createElement('div');
      card.className = 'desktop-item-card';
      card.innerHTML = `
        <div class="card-thumb-wrap">
          <img src="${cover.imageUrl}" alt="${cover.name}" loading="lazy" decoding="async"/>
        </div>
        <div class="card-title">${cover.name}</div>
        <div class="card-dimensions">${cover.themeName}</div>
      `;
      card.addEventListener('click', async () => {
        const node = this.canvasEngine.selectedNode;
        if (!node) {
          alert('Selecione primeiro um painel, cilindro, cubo ou tapete no palco para vestir a capa.');
          return;
        }
        const meta = node.getAttr('itemMeta') as PresetItem;
        if (getItemCustomizationMode(meta) !== 'structural') {
          alert(`A peça "${meta.name}" não utiliza capas de tecido.`);
          return;
        }
        await this.canvasEngine.applyCoverToSelected(cover.imageUrl);
      });
      coversFrag.appendChild(card);
    });

    grid.appendChild(coversFrag);
    container.appendChild(grid);
  }

  // ABA 4: Cenários
  async renderEnvironments(container: HTMLElement): Promise<void> {
    const grid = document.createElement('div');
    grid.className = 'desktop-catalog-grid desktop-env-grid';

    REALISTIC_ENVIRONMENTS.forEach((env) => {
      const card = document.createElement('div');
      card.className = 'desktop-item-card';
      card.innerHTML = `
        <div class="card-thumb-wrap" style="aspect-ratio: 9/16; max-height: 140px;">
          <img src="${env.previewThumb}" alt="${env.name}" style="object-fit: cover;" />
        </div>
        <div class="card-title">${env.name}</div>
        <div class="card-dimensions">${env.category}</div>
      `;
      card.addEventListener('click', async () => {
        if (env.bgImageUrl) {
          await this.canvasEngine.setEnvironmentScenario(env.bgImageUrl);
        } else if (env.wallTexture && env.floorTexture) {
          await this.canvasEngine.setEnvironmentTextures(env.wallTexture, env.floorTexture);
        }
      });
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  // INSPETOR DA PEÇA SELECIONADA
  initInspectorListeners(): void {
    const btnDel = document.getElementById('btn-desktop-delete');
    const btnCover = document.getElementById('btn-desktop-cover');
    const btnFront = document.getElementById('btn-desktop-front');
    const btnBack = document.getElementById('btn-desktop-back');
    const btnToFront = document.getElementById('btn-desktop-to-front');
    const btnToBack = document.getElementById('btn-desktop-to-back');

    btnDel?.addEventListener('click', () => this.canvasEngine.deleteSelected());
    btnFront?.addEventListener('click', () => this.canvasEngine.bringForward());
    btnBack?.addEventListener('click', () => this.canvasEngine.sendBackward());
    btnToFront?.addEventListener('click', () => this.canvasEngine.bringToFront());
    btnToBack?.addEventListener('click', () => this.canvasEngine.sendToBack());

    btnCover?.addEventListener('click', async () => {
      const node = this.canvasEngine.selectedNode;
      if (!node) return;
      const meta = (node.getAttr('itemMeta') || {}) as PresetItem;

      if (meta.type === 'moinho') {
        const order = ['marrom', 'branco', 'bege'];
        const current = meta.currentColor || 'marrom';
        const nextIdx = (order.indexOf(current) + 1) % order.length;
        const nextColor = order[nextIdx];
        const newUrl = generateMoinhoSVG(nextColor as any);
        await this.canvasEngine.changeItemImage(node as Konva.Group, newUrl, nextColor);
        const updatedMeta = node.getAttr('itemMeta');
        this.updateInspector(updatedMeta, node);
        return;
      }

      const mode = getItemCustomizationMode(meta);
      if (mode === 'modular') {
        this.onOpenBalloonModal(node);
      } else if (mode === 'structural') {
        this.onOpenCoverModal(meta);
      }
    });
  }

  updateInspector(meta: PresetItem | null, node: Konva.Group | Konva.Node | null): void {
    const box = document.getElementById('desktop-inspector-box');
    const emptyBox = document.getElementById('desktop-inspector-empty');
    const titleEl = document.getElementById('desktop-inspector-title');
    const sizeEl = document.getElementById('desktop-inspector-size');
    const thumbEl = document.getElementById('desktop-inspector-thumb') as HTMLImageElement | null;
    const btnCover = document.getElementById('btn-desktop-cover');
    const framingPanel = document.getElementById('desktop-cover-framing-panel');

    // Sincroniza o destaque de camada ativa na lista do painel (suporta múltipla seleção)
    const listEl = document.getElementById('desktop-layers-list');
    if (listEl) {
      const selectedIds = new Set(
        this.canvasEngine.selectedNodes
          .map((n) => (n.getAttr('itemMeta') as PresetItem | undefined)?.instanceId)
          .filter(Boolean)
      );
      if (meta?.instanceId) selectedIds.add(meta.instanceId);
      listEl.querySelectorAll('.layer-row-item').forEach((r) => {
        const itemEl = r as HTMLElement;
        itemEl.classList.toggle('selected', Boolean(itemEl.dataset.instanceId && selectedIds.has(itemEl.dataset.instanceId)));
      });
    }

    if (!node || !meta) {
      if (box) box.style.display = 'none';
      if (emptyBox) emptyBox.style.display = 'flex';
      return;
    }

    if (box) box.style.display = 'flex';
    if (emptyBox) emptyBox.style.display = 'none';

    const mode = getItemCustomizationMode(meta);

    if (titleEl) titleEl.textContent = meta.name;
    if (sizeEl) sizeEl.textContent = `${meta.widthCm}cm × ${meta.heightCm}cm`;
    if (thumbEl) thumbEl.src = meta.previewUrl;

    const paletteSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2Z"/></svg>`;

    if (btnCover) {
      btnCover.style.alignItems = 'center';
      btnCover.style.justifyContent = 'center';
      btnCover.style.gap = '6px';
      if (meta.type === 'moinho') {
        const colorLabel = (meta.currentColor || 'marrom').toUpperCase();
        btnCover.style.display = 'inline-flex';
        btnCover.innerHTML = `${paletteSvg} Cor MDF: ${colorLabel}`;
      } else if (mode === 'structural') {
        btnCover.style.display = 'inline-flex';
        btnCover.innerHTML = `${paletteSvg} Capa ou Cor`;
      } else if (mode === 'modular') {
        btnCover.style.display = 'inline-flex';
        btnCover.innerHTML = `${paletteSvg} Personalizar Cores`;
      } else {
        btnCover.style.display = 'none';
      }
    }

    if (framingPanel) {
      const hasAnyCover = Boolean(meta.customCoverUrl || meta.tabletopCoverUrl);
      if (mode === 'structural' && hasAnyCover) {
        framingPanel.style.display = 'flex';
        const isRepositioning = this.canvasEngine.isRepositioningCover;
        const isTopActive = this.canvasEngine.activeCoverRepositionPart === 'top' && Boolean(meta.tabletopCoverUrl);
        const scaleVal = isTopActive ? (meta.tabletopScale || 1) : (meta.coverScale || 1);
        framingPanel.innerHTML = `
          <div class="framing-panel-header">
            <span style="display: inline-flex; align-items: center; gap: 6px;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              Enquadramento da Capa
            </span>
            <span class="framing-zoom-tag">${Math.round(scaleVal * 100)}%</span>
          </div>
          <div class="framing-zoom-row">
            <span style="display: inline-flex; align-items: center; color: var(--text-muted);">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <input type="range" id="inspector-cover-zoom-slider" min="0.4" max="3.0" step="0.02" value="${scaleVal}" style="flex: 1; accent-color: var(--primary);" />
          </div>
          <div style="display: flex; gap: 6px;">
            <button type="button" id="btn-inspector-toggle-reposition" class="btn-inspector-action ${isRepositioning ? 'btn-inspector-highlight' : ''}" style="flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
              ${isRepositioning ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg> Concluir Arrasto' : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg> Arrastar Capa'}
            </button>
            <button type="button" id="btn-inspector-reset-cover" class="btn-inspector-action" title="Centralizar Capa" style="display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> Resetar
            </button>
          </div>
        `;

        const slider = framingPanel.querySelector('#inspector-cover-zoom-slider') as HTMLInputElement | null;
        const zoomTag = framingPanel.querySelector('.framing-zoom-tag');
        slider?.addEventListener('input', (e) => {
          const val = parseFloat((e.target as HTMLInputElement).value);
          if (zoomTag) zoomTag.textContent = `${Math.round(val * 100)}%`;
          this.canvasEngine.setCoverScale(val, false);
        });
        slider?.addEventListener('change', (e) => {
          const val = parseFloat((e.target as HTMLInputElement).value);
          this.canvasEngine.setCoverScale(val, true);
        });

        framingPanel.querySelector('#btn-inspector-toggle-reposition')?.addEventListener('click', () => {
          if (this.canvasEngine.isRepositioningCover) {
            this.canvasEngine.exitCoverRepositionMode();
          } else {
            this.canvasEngine.enterCoverRepositionMode();
          }
          this.updateInspector(this.canvasEngine.selectedNode?.getAttr('itemMeta') || meta, node);
        });

        framingPanel.querySelector('#btn-inspector-reset-cover')?.addEventListener('click', () => {
          this.canvasEngine.resetCoverTransform();
          this.updateInspector(this.canvasEngine.selectedNode?.getAttr('itemMeta') || meta, node);
        });
      } else {
        framingPanel.style.display = 'none';
        framingPanel.innerHTML = '';
      }
    }
  }

  // Helper para buscar o Konva.Group no decorLayer pelo instanceId
  getNodeByInstanceId(instanceId: string): Konva.Group | null {
    const nodes = this.canvasEngine.getSceneNodes();
    const found = nodes.find((n) => (n as any).getAttr('itemMeta')?.instanceId === instanceId);
    return (found as Konva.Group) || null;
  }

  // LISTA DE CAMADAS (LAYERS)
  renderLayersList(elements: (SceneElement | PresetItem)[]): void {
    const listEl = document.getElementById('desktop-layers-list');
    const badgeEl = document.getElementById('desktop-layers-count');
    if (!listEl) return;

    listEl.innerHTML = '';
    if (badgeEl) badgeEl.textContent = `${elements.length} peças`;

    if (elements.length === 0) {
      listEl.innerHTML = `
        <div class="desktop-inspector-empty" style="padding: 20px 10px;">
          <div class="empty-state-icon-badge" style="width: 44px; height: 44px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2"/>
              <polyline points="2 17 12 22 22 17"/>
              <polyline points="2 12 12 17 22 12"/>
            </svg>
          </div>
          <div class="empty-state-title" style="font-size: 0.84rem;">Nenhuma peça no cenário</div>
          <div class="empty-state-text" style="font-size: 0.74rem;">
            Adicione painéis, mesas e cilindros do catálogo à esquerda para começar sua composição.
          </div>
        </div>
      `;
      return;
    }

    const reversed = [...elements].reverse();

    reversed.forEach((elem) => {
      const row = document.createElement('div');
      row.className = 'layer-row-item';
      row.dataset.instanceId = elem.instanceId;

      const isSelected = this.canvasEngine.selectedNodes.some(n => n.getAttr('itemMeta')?.instanceId === elem.instanceId) || (this.canvasEngine.selectedNode as any)?.getAttr('itemMeta')?.instanceId === elem.instanceId;
      if (isSelected) row.classList.add('selected');

      const isGrouped = !!elem.groupId;
      const groupBadge = isGrouped ? `<span class="layer-group-tag" style="background: rgba(181, 137, 56, 0.15); color: var(--gold-primary, #b58938); font-size: 0.65rem; padding: 1px 5px; border-radius: 4px; font-weight: 600; margin-left: 4px;">Grupo</span>` : '';

      row.innerHTML = `
        <div class="layer-drag-handle" title="Arraste para reordenar a camada">${CANVA_LAYER_ICONS.grip}</div>
        <img class="layer-thumb" src="${elem.previewUrl}" alt="" />
        <div class="layer-info">
          <div class="layer-title" style="display: flex; align-items: center; gap: 4px;"><span>${elem.name}</span>${groupBadge}</div>
          <div class="layer-sub">${elem.widthCm}x${elem.heightCm}cm</div>
        </div>
        <div class="layer-item-actions">
          <button class="layer-mini-btn layer-btn-front" title="Trazer para frente">${CANVA_LAYER_ICONS.front}</button>
          <button class="layer-mini-btn layer-btn-back" title="Enviar para trás">${CANVA_LAYER_ICONS.back}</button>
          <button class="layer-mini-btn layer-btn-to-front" title="Trazer para o topo">${CANVA_LAYER_ICONS.toFront}</button>
          <button class="layer-mini-btn layer-btn-to-back" title="Enviar para o fundo">${CANVA_LAYER_ICONS.toBack}</button>
        </div>
      `;

      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.layer-mini-btn, .layer-drag-handle')) return;
        const targetNode = this.getNodeByInstanceId(elem.instanceId);
        if (targetNode) {
          if (elem.groupId) {
            const groupNodes = this.canvasEngine.getSceneNodes().filter(
              (n) => (n.getAttr('itemMeta') as PresetItem | undefined)?.groupId === elem.groupId
            );
            this.canvasEngine.selectNodes(groupNodes);
          } else {
            this.canvasEngine.selectNodes([targetNode]);
          }
        }
      });

      row.querySelector('.layer-btn-to-front')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetNode = this.getNodeByInstanceId(elem.instanceId);
        if (targetNode) this.canvasEngine.bringToFront(targetNode);
      });

      row.querySelector('.layer-btn-front')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetNode = this.getNodeByInstanceId(elem.instanceId);
        if (targetNode) this.canvasEngine.bringForward(targetNode);
      });

      row.querySelector('.layer-btn-back')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetNode = this.getNodeByInstanceId(elem.instanceId);
        if (targetNode) this.canvasEngine.sendBackward(targetNode);
      });

      row.querySelector('.layer-btn-to-back')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetNode = this.getNodeByInstanceId(elem.instanceId);
        if (targetNode) this.canvasEngine.sendToBack(targetNode);
      });

      listEl.appendChild(row);
    });

    setupLayersDragAndDrop(listEl, (newOrder) => {
      this.canvasEngine.reorderLayers(newOrder);
    });
  }
}
