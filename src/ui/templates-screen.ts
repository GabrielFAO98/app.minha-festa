import {
  SCENARIO_TEMPLATES,
  TEMPLATE_PARTY_CATEGORIES,
  type ScenarioTemplate,
  type TemplatePartyCategory
} from '../core/scenario-templates';

export interface TemplatesScreenCallbacks {
  onBack: () => void;
  onSelectTemplate: (template: ScenarioTemplate) => Promise<void> | void;
  onNewBlankScene: () => Promise<void> | void;
}

export function buildTemplateMiniSceneEl(tmpl: ScenarioTemplate): HTMLDivElement {
  const scene = document.createElement('div');
  scene.className = 'tmpl-mini-scene';
  scene.style.backgroundImage = `url('${tmpl.bgImageUrl}')`;

  tmpl.miniLayers.forEach((layer) => {
    if (layer.kind === 'round-panel' || layer.kind === 'prop') {
      const img = document.createElement('img');
      img.className = layer.kind === 'round-panel' ? 'ms-panel-round' : 'ms-prop';
      img.src = layer.src || '';
      img.alt = '';
      img.loading = 'lazy';
      img.setAttribute('style', layer.style);
      scene.appendChild(img);
    } else {
      const div = document.createElement('div');
      div.className =
        layer.kind === 'rug' ? 'ms-rug' : layer.kind === 'arch' ? 'ms-arch' : 'ms-cyl';
      div.setAttribute('style', layer.style);
      scene.appendChild(div);
    }
  });

  return scene;
}

export class TemplatesScreen {
  private callbacks: TemplatesScreenCallbacks;

  screenEl: HTMLElement | null;
  gridEl: HTMLElement | null;
  categoriesEl: HTMLElement | null;
  countEl: HTMLElement | null;
  btnBack: HTMLElement | null;
  btnNewBlank: HTMLElement | null;

  private activeCategory: 'todos' | TemplatePartyCategory = 'todos';

  constructor(callbacks: TemplatesScreenCallbacks) {
    this.callbacks = callbacks;
    this.screenEl = document.getElementById('templates-screen');
    this.gridEl = document.getElementById('templates-screen-grid');
    this.categoriesEl = document.getElementById('templates-screen-categories');
    this.countEl = document.getElementById('templates-screen-count');
    this.btnBack = document.getElementById('btn-templates-back');
    this.btnNewBlank = document.getElementById('btn-templates-new-scene');

    this.setupEvents();
  }

  private setupEvents(): void {
    this.btnBack?.addEventListener('click', () => {
      this.close();
    });

    this.btnNewBlank?.addEventListener('click', () => {
      this.hide();
      void this.callbacks.onNewBlankScene();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.isOpen()) return;
      if (document.querySelector('.modal-backdrop.open')) return;
      this.close();
    });
  }

  isOpen(): boolean {
    return Boolean(this.screenEl && !this.screenEl.classList.contains('hidden'));
  }

  open(): void {
    this.activeCategory = 'todos';
    this.render();
    this.screenEl?.classList.remove('hidden');
  }

  hide(): void {
    this.screenEl?.classList.add('hidden');
  }

  close(): void {
    this.hide();
    this.callbacks.onBack();
  }

  private render(): void {
    if (this.countEl) {
      const total = SCENARIO_TEMPLATES.length;
      this.countEl.textContent = `${total} ${total === 1 ? 'modelo pronto' : 'modelos prontos'}`;
    }

    this.renderCategories();
    this.renderGrid();
  }

  private renderCategories(): void {
    if (!this.categoriesEl) return;
    this.categoriesEl.innerHTML = '';

    TEMPLATE_PARTY_CATEGORIES.forEach((cat) => {
      const count =
        cat.id === 'todos'
          ? SCENARIO_TEMPLATES.length
          : SCENARIO_TEMPLATES.filter((t) => t.partyCategory === cat.id).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `inventory-cat-pill${this.activeCategory === cat.id ? ' active' : ''}`;
      btn.innerHTML =
        count > 0
          ? `<span>${cat.label}</span><span class="inventory-cat-count">${count}</span>`
          : `<span>${cat.label}</span>`;

      btn.addEventListener('click', () => {
        this.activeCategory = cat.id;
        this.renderCategories();
        this.renderGrid();
      });

      this.categoriesEl?.appendChild(btn);
    });
  }

  private renderGrid(): void {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';

    const filtered =
      this.activeCategory === 'todos'
        ? SCENARIO_TEMPLATES
        : SCENARIO_TEMPLATES.filter((t) => t.partyCategory === this.activeCategory);

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'projects-empty-state';
      empty.innerHTML = `
        <h2 class="projects-empty-title">Novos templates em breve</h2>
        <p class="projects-empty-desc">
          Estamos preparando modelos exclusivos para esta categoria. Enquanto isso, você pode criar um cenário do zero em segundos.
        </p>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary my-inventory-empty-cta';
      btn.textContent = '+ Criar Cenário do Zero';
      btn.addEventListener('click', () => {
        this.hide();
        void this.callbacks.onNewBlankScene();
      });
      empty.appendChild(btn);
      this.gridEl.appendChild(empty);
      return;
    }

    filtered.forEach((tmpl) => {
      const card = document.createElement('article');
      card.className = 'templates-page-card';
      card.setAttribute('role', 'button');
      card.tabIndex = 0;

      const scene = buildTemplateMiniSceneEl(tmpl);
      const meta = document.createElement('div');
      meta.className = 'templates-page-meta';

      const title = document.createElement('h3');
      title.className = 'templates-page-title';
      title.textContent = tmpl.title;

      const cat = document.createElement('span');
      cat.className = 'templates-page-cat';
      cat.textContent = tmpl.partyCategoryLabel;

      meta.append(title, cat);
      card.append(scene, meta);

      const handleSelect = () => {
        this.hide();
        void this.callbacks.onSelectTemplate(tmpl);
      };

      card.addEventListener('click', handleSelect);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      });

      this.gridEl?.appendChild(card);
    });
  }
}
