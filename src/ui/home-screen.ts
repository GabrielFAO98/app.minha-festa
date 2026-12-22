import { getAllItems, getScenarioProjects } from '../core/db';
import { SCENARIO_TEMPLATES, type ScenarioTemplate } from '../core/scenario-templates';
import { buildTemplateMiniSceneEl } from './templates-screen';
import type { PresetItem, ProjectData } from '../types';

export interface HomeScreenCallbacks {
  onNewScene: () => Promise<void> | void;
  onOpenProjects: () => void;
  onOpenProject: (project: ProjectData) => Promise<void> | void;
  onOpenTemplates: () => void;
  onOpenTemplate: (template: ScenarioTemplate) => Promise<void> | void;
  onOpenBalloonStudio: () => Promise<void> | void;
  onOpenMyInventory: () => Promise<void> | void;
  onQuickAddInventoryItem: () => void;
  onOpenAccount: () => void;
  onBeforeExitToHome?: () => Promise<boolean>;
  onReturnToHome?: () => void;
}

function formatRelativeDate(timestamp?: number): string {
  if (!timestamp) return 'Recente';
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 2) return 'Agora';
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return 'Hoje';
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `há ${diffDays} dias`;
  return new Date(timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export class HomeScreen {
  homeEl: HTMLElement | null;
  scrollAreaEl: HTMLElement | null;
  btnAccount: HTMLElement | null;
  cardNewScene: HTMLElement | null;
  cardBalloonStudio: HTMLElement | null;
  recentSectionEl: HTMLElement | null;
  recentGridEl: HTMLElement | null;
  btnViewAllProjects: HTMLElement | null;
  templatesGridEl: HTMLElement | null;
  btnViewAllTemplates: HTMLElement | null;
  inventoryFeaturesCardEl: HTMLElement | null;
  btnAcervoCardAdd: HTMLElement | null;
  acervoCardAddLabelEl: HTMLElement | null;
  inventoryPreviewEl: HTMLElement | null;
  btnOpenMyInventory: HTMLElement | null;
  btnOpenPro: HTMLElement | null;
  proBannerEl: HTMLElement | null;
  btnHeaderHome: HTMLElement | null;
  brandHeaderClick: HTMLElement | null;

  // Barra inferior mobile
  btnNavStart: HTMLElement | null;
  btnNavProjects: HTMLElement | null;
  btnNavCreate: HTMLElement | null;
  btnNavBalloons: HTMLElement | null;
  btnNavInventory: HTMLElement | null;

  private isVisible = true;
  private callbacks: HomeScreenCallbacks;

  constructor(callbacks: HomeScreenCallbacks) {
    this.callbacks = callbacks;
    this.homeEl = document.getElementById('home-screen');
    this.scrollAreaEl = document.getElementById('home-scroll-area');
    this.btnAccount = document.getElementById('btn-home-account');
    this.cardNewScene = document.getElementById('btn-home-new-scene');
    this.cardBalloonStudio = document.getElementById('home-balloon-banner');
    this.recentSectionEl = document.getElementById('home-recent-section');
    this.recentGridEl = document.getElementById('home-recent-grid');
    this.btnViewAllProjects = document.getElementById('btn-home-view-all-projects');
    this.templatesGridEl = document.getElementById('home-templates-grid');
    this.btnViewAllTemplates = document.getElementById('btn-home-view-all-templates');
    this.inventoryFeaturesCardEl = document.getElementById('home-inventory-features-card');
    this.btnAcervoCardAdd = document.getElementById('btn-home-acervo-card-add');
    this.acervoCardAddLabelEl = document.getElementById('home-acervo-card-add-label');
    this.inventoryPreviewEl = document.getElementById('home-inventory-preview');
    this.btnOpenMyInventory = document.getElementById('btn-home-open-inventory');
    this.btnOpenPro = document.getElementById('btn-home-open-pro');
    this.proBannerEl = document.getElementById('home-pro-banner');
    this.btnHeaderHome = document.getElementById('btn-header-home');
    this.brandHeaderClick = document.getElementById('brand-header-click');

    this.btnNavStart = document.getElementById('btn-home-nav-start');
    this.btnNavProjects = document.getElementById('btn-home-nav-projects');
    this.btnNavCreate = document.getElementById('btn-home-nav-create');
    this.btnNavBalloons = document.getElementById('btn-home-nav-balloons');
    this.btnNavInventory = document.getElementById('btn-home-nav-inventory');

    this.setupEvents();
    this.renderTemplatesCarousel();
    void this.refresh();
  }

  private bindCardActivate(el: HTMLElement | null, handler: () => void | Promise<void>): void {
    if (!el) return;
    el.addEventListener('click', () => {
      void handler();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        void handler();
      }
    });
  }

  private setupEvents(): void {
    this.btnAccount?.addEventListener('click', () => {
      this.callbacks.onOpenAccount();
    });

    this.bindCardActivate(this.cardNewScene, () => this.callbacks.onNewScene());
    this.bindCardActivate(this.cardBalloonStudio, () => this.callbacks.onOpenBalloonStudio());
    this.bindCardActivate(this.inventoryFeaturesCardEl, () => this.callbacks.onOpenMyInventory());

    this.btnAcervoCardAdd?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onQuickAddInventoryItem();
    });

    this.btnViewAllProjects?.addEventListener('click', () => {
      this.callbacks.onOpenProjects();
    });

    this.btnViewAllTemplates?.addEventListener('click', () => {
      this.callbacks.onOpenTemplates();
    });

    this.btnOpenMyInventory?.addEventListener('click', () => {
      void this.callbacks.onOpenMyInventory();
    });

    this.btnOpenPro?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onOpenAccount();
    });

    this.proBannerEl?.addEventListener('click', () => {
      this.callbacks.onOpenAccount();
    });

    // Barra inferior mobile
    this.btnNavStart?.addEventListener('click', () => {
      (this.scrollAreaEl || this.homeEl)?.scrollTo({ top: 0, behavior: 'smooth' });
    });
    this.btnNavProjects?.addEventListener('click', () => {
      this.callbacks.onOpenProjects();
    });
    this.btnNavCreate?.addEventListener('click', () => {
      void this.callbacks.onNewScene();
    });
    this.btnNavBalloons?.addEventListener('click', () => {
      void this.callbacks.onOpenBalloonStudio();
    });
    this.btnNavInventory?.addEventListener('click', () => {
      void this.callbacks.onOpenMyInventory();
    });

    // Retorno pelo header do editor
    this.btnHeaderHome?.addEventListener('click', async () => {
      await this.requestReturnToHome();
    });

    this.brandHeaderClick?.addEventListener('click', async () => {
      await this.requestReturnToHome();
    });
  }

  private renderTemplatesCarousel(): void {
    if (!this.templatesGridEl) return;
    this.templatesGridEl.innerHTML = '';

    SCENARIO_TEMPLATES.forEach((tmpl) => {
      const card = document.createElement('article');
      card.className = 'home-tmpl-slide';
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', `Usar template ${tmpl.title}`);

      const sceneEl = buildTemplateMiniSceneEl(tmpl);
      const titleEl = document.createElement('span');
      titleEl.className = 'home-tmpl-name';
      titleEl.textContent = tmpl.title;

      card.append(sceneEl, titleEl);

      this.bindCardActivate(card, () => this.callbacks.onOpenTemplate(tmpl));
      this.templatesGridEl?.appendChild(card);
    });
  }

  async refresh(): Promise<void> {
    try {
      const [projects, allItems] = await Promise.all([getScenarioProjects(), getAllItems()]);
      const customItems = allItems
        .filter((item) => item.isCustom)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      this.renderRecentProjects(projects);
      this.renderInventoryPreview(customItems);
    } catch (err) {
      console.warn('[HomeScreen] Erro ao atualizar dados da Home:', err);
    }
  }

  private renderRecentProjects(projects: ProjectData[]): void {
    if (!this.recentSectionEl || !this.recentGridEl) return;

    if (projects.length === 0) {
      this.recentSectionEl.style.display = 'none';
      this.recentGridEl.innerHTML = '';
      return;
    }

    this.recentSectionEl.style.display = 'flex';
    if (this.btnViewAllProjects) {
      this.btnViewAllProjects.textContent = 'Ver todos →';
    }

    this.recentGridEl.innerHTML = '';
    projects.slice(0, 6).forEach((proj) => {
      const card = document.createElement('article');
      card.className = 'home-recent-card';
      card.setAttribute('role', 'button');
      card.tabIndex = 0;

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'home-recent-thumb-wrap';

      if (proj.thumbnailUrl) {
        const img = document.createElement('img');
        img.className = 'home-recent-thumb';
        img.src = proj.thumbnailUrl;
        img.alt = proj.title || 'Projeto salvo';
        img.loading = 'lazy';
        thumbWrap.appendChild(img);
      } else {
        thumbWrap.innerHTML = `
          <div class="home-recent-thumb-placeholder">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <rect x="3" y="3" width="18" height="18" rx="3"></rect>
              <circle cx="9" cy="9" r="2"></circle>
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
            </svg>
          </div>
        `;
      }

      const title = document.createElement('span');
      title.className = 'home-recent-title';
      title.textContent = proj.title || 'Cenário sem nome';

      const time = document.createElement('span');
      time.className = 'home-recent-date';
      time.textContent = formatRelativeDate(proj.updatedAt);

      card.append(thumbWrap, title, time);
      this.bindCardActivate(card, () => this.callbacks.onOpenProject(proj));
      this.recentGridEl?.appendChild(card);
    });
  }

  private renderInventoryPreview(customItems: PresetItem[]): void {
    if (!this.inventoryPreviewEl) return;
    this.inventoryPreviewEl.innerHTML = '';

    if (customItems.length === 0) {
      // Sem peças cadastradas: oculta a faixa vazia e destaca o CTA no próprio card compacto
      this.inventoryPreviewEl.style.display = 'none';
      if (this.acervoCardAddLabelEl) {
        this.acervoCardAddLabelEl.textContent = 'Cadastrar primeira peça';
      }
      return;
    }

    this.inventoryPreviewEl.style.display = 'block';
    if (this.acervoCardAddLabelEl) {
      this.acervoCardAddLabelEl.textContent = 'Cadastrar peça';
    }

    const rail = document.createElement('div');
    rail.className = 'home-inventory-rail';

    customItems.slice(0, 3).forEach((item) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'home-inventory-tile';

      const thumb = document.createElement('div');
      thumb.className = 'home-inventory-tile-thumb';
      const img = document.createElement('img');
      img.src = item.previewUrl || '';
      img.alt = item.name || 'Peça';
      img.loading = 'lazy';
      thumb.appendChild(img);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'home-inventory-tile-name';
      nameSpan.textContent = item.name || 'Peça';

      tile.append(thumb, nameSpan);
      tile.addEventListener('click', () => {
        void this.callbacks.onOpenMyInventory();
      });
      rail.appendChild(tile);
    });

    const addTile = document.createElement('button');
    addTile.type = 'button';
    addTile.className = 'home-inventory-tile home-inventory-tile-add';
    addTile.innerHTML = `
      <div class="home-inventory-tile-add-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </div>
      <span class="home-inventory-tile-name">Nova peça</span>
    `;
    addTile.addEventListener('click', () => {
      this.callbacks.onQuickAddInventoryItem();
    });
    rail.appendChild(addTile);

    this.inventoryPreviewEl.appendChild(rail);
  }

  async requestReturnToHome(): Promise<boolean> {
    if (this.callbacks.onBeforeExitToHome) {
      const allowed = await this.callbacks.onBeforeExitToHome();
      if (!allowed) return false;
    }
    this.show();
    this.callbacks.onReturnToHome?.();
    return true;
  }

  show(): void {
    if (!this.homeEl) return;
    document.getElementById('projects-screen')?.classList.add('hidden');
    document.getElementById('my-inventory-screen')?.classList.add('hidden');
    document.getElementById('templates-screen')?.classList.add('hidden');
    this.isVisible = true;
    this.homeEl.classList.remove('hidden');
    void this.refresh();
  }

  hide(): void {
    if (!this.homeEl) return;
    this.isVisible = false;
    this.homeEl.classList.add('hidden');
  }

  get active(): boolean {
    return this.isVisible;
  }

  // Desativa suavemente a Splash Screen de carregamento
  static dismissSplashScreen(minDurationMs = 600, startTime = Date.now()): void {
    const splashEl = document.getElementById('app-splash-screen');
    if (!splashEl) return;

    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, minDurationMs - elapsed);

    setTimeout(() => {
      splashEl.classList.add('fade-out');
      setTimeout(() => {
        splashEl.remove();
      }, 420);
    }, remaining);
  }
}
