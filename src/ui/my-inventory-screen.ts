import { deleteCustomItem, getAllItems } from '../core/db';
import type { ConfirmModal } from './confirm-modal';
import type { PresetItem } from '../types';

export interface MyInventoryScreenCallbacks {
  onBack: () => void;
  onAddItem: () => void;
  onEditItem: (item: PresetItem) => void;
  onUseItemInNewScene: (item: PresetItem) => Promise<void> | void;
  onInventoryChanged?: () => void;
}

const CATEGORY_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'todos', label: 'Todas' },
  { id: 'paineis', label: 'Painéis' },
  { id: 'cilindros', label: 'Cilindros' },
  { id: 'mesas', label: 'Mesas' },
  { id: 'baloes', label: 'Balões' },
  { id: 'tapetes', label: 'Tapetes' },
  { id: 'displays', label: 'Displays' },
  { id: 'acessorios', label: 'Acessórios' }
];

const CATEGORY_LABELS: Record<string, string> = {
  paineis: 'Painel',
  cilindros: 'Cilindro',
  mesas: 'Mesa / Móvel',
  baloes: 'Balões',
  tapetes: 'Tapete',
  displays: 'Display',
  acessorios: 'Acessório'
};

function formatCurrencyBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export class MyInventoryScreen {
  private confirmModal: ConfirmModal;
  private callbacks: MyInventoryScreenCallbacks;

  screenEl: HTMLElement | null;
  gridEl: HTMLElement | null;
  countEl: HTMLElement | null;
  searchInputEl: HTMLInputElement | null;
  categoriesBarEl: HTMLElement | null;
  btnBack: HTMLElement | null;
  btnAddNew: HTMLElement | null;

  private activeCategory = 'todos';
  private searchQuery = '';
  private cachedCustomItems: PresetItem[] = [];

  constructor(confirmModal: ConfirmModal, callbacks: MyInventoryScreenCallbacks) {
    this.confirmModal = confirmModal;
    this.callbacks = callbacks;

    this.screenEl = document.getElementById('my-inventory-screen');
    this.gridEl = document.getElementById('my-inventory-grid');
    this.countEl = document.getElementById('my-inventory-count');
    this.searchInputEl = document.getElementById('my-inventory-search') as HTMLInputElement | null;
    this.categoriesBarEl = document.getElementById('my-inventory-categories');
    this.btnBack = document.getElementById('btn-my-inventory-back');
    this.btnAddNew = document.getElementById('btn-my-inventory-add');

    this.setupEvents();
  }

  private setupEvents(): void {
    this.btnBack?.addEventListener('click', () => {
      this.close();
    });

    this.btnAddNew?.addEventListener('click', () => {
      this.callbacks.onAddItem();
    });

    this.searchInputEl?.addEventListener('input', () => {
      this.searchQuery = (this.searchInputEl?.value || '').trim().toLowerCase();
      this.renderFilteredGrid();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.isOpen()) return;
      const anyModalOpen = Boolean(document.querySelector('.modal-backdrop.open'));
      if (anyModalOpen || this.confirmModal.isOpen) return;
      this.close();
    });
  }

  isOpen(): boolean {
    return Boolean(this.screenEl && !this.screenEl.classList.contains('hidden'));
  }

  async open(): Promise<void> {
    this.activeCategory = 'todos';
    this.searchQuery = '';
    if (this.searchInputEl) {
      this.searchInputEl.value = '';
    }
    await this.refresh();
    this.screenEl?.classList.remove('hidden');
  }

  hide(): void {
    this.screenEl?.classList.add('hidden');
  }

  close(): void {
    this.hide();
    this.callbacks.onBack();
  }

  async refresh(): Promise<void> {
    const allItems = await getAllItems();
    this.cachedCustomItems = allItems
      .filter((item) => item.isCustom)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    if (this.countEl) {
      const total = this.cachedCustomItems.length;
      this.countEl.textContent =
        total === 0
          ? 'Nenhuma peça cadastrada ainda'
          : `${total} ${total === 1 ? 'peça no seu acervo' : 'peças no seu acervo'}`;
    }

    this.renderCategoryPills();
    this.renderFilteredGrid();
  }

  private renderCategoryPills(): void {
    if (!this.categoriesBarEl) return;
    this.categoriesBarEl.innerHTML = '';

    const counts = new Map<string, number>();
    for (const item of this.cachedCustomItems) {
      const cat = item.category || 'acessorios';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }

    CATEGORY_OPTIONS.forEach((cat) => {
      const count = cat.id === 'todos' ? this.cachedCustomItems.length : counts.get(cat.id) || 0;
      if (cat.id !== 'todos' && count === 0 && this.activeCategory !== cat.id) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `inventory-cat-pill${this.activeCategory === cat.id ? ' active' : ''}`;
      btn.innerHTML = `<span>${cat.label}</span><span class="inventory-cat-count">${count}</span>`;
      btn.addEventListener('click', () => {
        this.activeCategory = cat.id;
        this.renderCategoryPills();
        this.renderFilteredGrid();
      });
      this.categoriesBarEl?.appendChild(btn);
    });
  }

  private renderFilteredGrid(): void {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';

    if (this.cachedCustomItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'projects-empty-state my-inventory-empty';
      empty.innerHTML = `
        <div class="projects-empty-icon my-inventory-empty-icon">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path>
            <path d="m3.3 7 8.7 5 8.7-5"></path>
            <path d="M12 22V12"></path>
          </svg>
        </div>
        <h2 class="projects-empty-title">Seu acervo próprio começa aqui</h2>
        <p class="projects-empty-desc">
          Fotografe suas mesas, cilindros, vasos ou displays. O Decoraly remove o fundo automaticamente com IA para você usar suas peças reais em qualquer projeto.
        </p>
      `;

      const ctaBtn = document.createElement('button');
      ctaBtn.type = 'button';
      ctaBtn.className = 'btn-primary my-inventory-empty-cta';
      ctaBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span>Cadastrar minha primeira peça</span>
      `;
      ctaBtn.addEventListener('click', () => this.callbacks.onAddItem());
      empty.appendChild(ctaBtn);
      this.gridEl.appendChild(empty);
      return;
    }

    const filtered = this.cachedCustomItems.filter((item) => {
      const catMatch = this.activeCategory === 'todos' || item.category === this.activeCategory;
      const queryMatch =
        !this.searchQuery ||
        (item.name || '').toLowerCase().includes(this.searchQuery) ||
        (CATEGORY_LABELS[item.category] || '').toLowerCase().includes(this.searchQuery);
      return catMatch && queryMatch;
    });

    if (filtered.length === 0) {
      const noMatch = document.createElement('div');
      noMatch.className = 'projects-empty-state';
      noMatch.innerHTML = `
        <h2 class="projects-empty-title">Nenhuma peça encontrada</h2>
        <p class="projects-empty-desc">Tente outro termo na busca ou selecione outra categoria acima.</p>
      `;
      this.gridEl.appendChild(noMatch);
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'inventory-item-card';

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'inventory-item-thumb-wrap';

      const img = document.createElement('img');
      img.className = 'inventory-item-thumb';
      img.src = item.previewUrl || '';
      img.alt = item.name || 'Peça do acervo';
      img.loading = 'lazy';
      thumbWrap.appendChild(img);

      const catBadge = document.createElement('span');
      catBadge.className = 'inventory-item-cat-badge';
      catBadge.textContent = CATEGORY_LABELS[item.category] || 'Peça';
      thumbWrap.appendChild(catBadge);

      const info = document.createElement('div');
      info.className = 'inventory-item-info';

      const title = document.createElement('h3');
      title.className = 'inventory-item-title';
      title.textContent = item.name || 'Peça sem nome';

      const meta = document.createElement('div');
      meta.className = 'inventory-item-meta';
      const dims =
        item.widthCm && item.heightCm ? `${Math.round(item.widthCm)} × ${Math.round(item.heightCm)} cm` : 'Medida padrão';
      const pricePart = item.rentalPrice && item.rentalPrice > 0 ? ` · ${formatCurrencyBRL(item.rentalPrice)}` : '';
      meta.textContent = `${dims}${pricePart}`;

      const actions = document.createElement('div');
      actions.className = 'inventory-item-actions';

      const btnUse = document.createElement('button');
      btnUse.type = 'button';
      btnUse.className = 'btn-primary inventory-btn-use';
      btnUse.title = 'Abrir novo cenário já com esta peça';
      btnUse.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span>Usar</span>
      `;
      btnUse.addEventListener('click', (e) => {
        e.stopPropagation();
        void this.callbacks.onUseItemInNewScene(item);
      });

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.className = 'inventory-btn-icon';
      btnEdit.title = 'Editar peça';
      btnEdit.setAttribute('aria-label', `Editar ${item.name}`);
      btnEdit.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
        </svg>
      `;
      btnEdit.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onEditItem(item);
      });

      const btnDelete = document.createElement('button');
      btnDelete.type = 'button';
      btnDelete.className = 'inventory-btn-icon inventory-btn-delete';
      btnDelete.title = 'Excluir peça';
      btnDelete.setAttribute('aria-label', `Excluir ${item.name}`);
      btnDelete.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      `;
      btnDelete.addEventListener('click', async (e) => {
        e.stopPropagation();
        const confirmed = await this.confirmModal.ask({
          title: 'Excluir peça do acervo?',
          message: `A peça "${item.name}" será removida do seu acervo neste aparelho. Cenários já salvos não perdem a foto.`,
          confirmLabel: 'Excluir Peça',
          cancelLabel: 'Cancelar',
          danger: true
        });
        if (!confirmed) return;

        await deleteCustomItem(item.id);
        await this.refresh();
        this.callbacks.onInventoryChanged?.();
      });

      actions.append(btnUse, btnEdit, btnDelete);
      info.append(title, meta, actions);
      card.append(thumbWrap, info);

      card.addEventListener('click', () => {
        this.callbacks.onEditItem(item);
      });

      this.gridEl?.appendChild(card);
    });
  }
}
