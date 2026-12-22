const ACCOUNT_PROFILE_STORAGE_KEY = 'decoraly_account_profile_v1';

export type AccountPlanTier = 'basic' | 'pro';

export interface AccountProfile {
  displayName: string;
  photoDataUrl: string | null;
  plan: AccountPlanTier;
}

export interface AccountModalCallbacks {
  onOpenProjects: () => void;
  onOpenMyInventory: () => void;
}

const USER_SILHOUETTE_SVG = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
`;

const USER_SILHOUETTE_LARGE_SVG = `
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
`;

function loadStoredProfile(): AccountProfile {
  try {
    const raw = localStorage.getItem(ACCOUNT_PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        displayName: typeof parsed?.displayName === 'string' ? parsed.displayName.trim() : '',
        photoDataUrl: typeof parsed?.photoDataUrl === 'string' && parsed.photoDataUrl.startsWith('data:image/')
          ? parsed.photoDataUrl
          : null,
        plan: parsed?.plan === 'pro' ? 'pro' : 'basic'
      };
    }
  } catch {}
  return { displayName: '', photoDataUrl: null, plan: 'basic' };
}

function saveStoredProfile(profile: AccountProfile): void {
  try {
    localStorage.setItem(ACCOUNT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {}
}

async function compressAvatarFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
    reader.readAsDataURL(file);
  });

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 160;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      const minSide = Math.min(img.naturalWidth || size, img.naturalHeight || size);
      const sx = ((img.naturalWidth || size) - minSide) / 2;
      const sy = ((img.naturalHeight || size) - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export class AccountModal {
  private callbacks: AccountModalCallbacks;
  private profile: AccountProfile;

  modalEl: HTMLElement | null;
  btnClose: HTMLElement | null;
  homeAvatarEl: HTMLElement | null;
  homeNameEl: HTMLElement | null;
  homePlanEl: HTMLElement | null;
  modalAvatarEl: HTMLElement | null;
  headingEl: HTMLElement | null;
  subEl: HTMLElement | null;
  formEl: HTMLFormElement | null;
  nameInputEl: HTMLInputElement | null;
  photoInputEl: HTMLInputElement | null;
  btnChangePhoto: HTMLElement | null;
  btnRemovePhoto: HTMLElement | null;
  feedbackEl: HTMLElement | null;
  btnGoProjects: HTMLElement | null;
  btnGoInventory: HTMLElement | null;

  constructor(callbacks: AccountModalCallbacks) {
    this.callbacks = callbacks;
    this.profile = loadStoredProfile();

    this.modalEl = document.getElementById('account-modal');
    this.btnClose = document.getElementById('btn-close-account-modal');
    this.homeAvatarEl = document.getElementById('home-account-avatar');
    this.homeNameEl = document.getElementById('home-account-name');
    this.homePlanEl = document.getElementById('home-account-plan');
    this.modalAvatarEl = document.getElementById('account-modal-avatar');
    this.headingEl = document.getElementById('account-profile-heading');
    this.subEl = document.getElementById('account-profile-sub');
    this.formEl = document.getElementById('account-profile-form') as HTMLFormElement | null;
    this.nameInputEl = document.getElementById('account-display-name') as HTMLInputElement | null;
    this.photoInputEl = document.getElementById('account-photo-input') as HTMLInputElement | null;
    this.btnChangePhoto = document.getElementById('btn-account-change-photo');
    this.btnRemovePhoto = document.getElementById('btn-account-remove-photo');
    this.feedbackEl = document.getElementById('account-save-feedback');
    this.btnGoProjects = document.getElementById('btn-account-go-projects');
    this.btnGoInventory = document.getElementById('btn-account-go-inventory');

    this.setupEvents();
    this.syncUi();
  }

  private setupEvents(): void {
    this.btnClose?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });

    this.btnChangePhoto?.addEventListener('click', () => {
      this.photoInputEl?.click();
    });

    this.photoInputEl?.addEventListener('change', async () => {
      const file = this.photoInputEl?.files?.[0];
      if (this.photoInputEl) this.photoInputEl.value = '';
      if (!file) return;
      try {
        const compressed = await compressAvatarFile(file);
        this.profile.photoDataUrl = compressed;
        saveStoredProfile(this.profile);
        this.syncUi();
        this.showFeedback('Foto atualizada.');
      } catch {
        this.showFeedback('Não foi possível carregar essa foto.');
      }
    });

    this.btnRemovePhoto?.addEventListener('click', () => {
      this.profile.photoDataUrl = null;
      saveStoredProfile(this.profile);
      this.syncUi();
      this.showFeedback('Foto removida.');
    });

    this.formEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.profile.displayName = (this.nameInputEl?.value || '').trim();
      saveStoredProfile(this.profile);
      this.syncUi();
      this.showFeedback('Perfil salvo com sucesso.');
    });

    this.btnGoProjects?.addEventListener('click', () => {
      this.close();
      this.callbacks.onOpenProjects();
    });

    this.btnGoInventory?.addEventListener('click', () => {
      this.close();
      this.callbacks.onOpenMyInventory();
    });
  }

  private showFeedback(message: string): void {
    if (!this.feedbackEl) return;
    this.feedbackEl.textContent = message;
    this.feedbackEl.style.display = 'block';
    window.setTimeout(() => {
      if (this.feedbackEl) this.feedbackEl.style.display = 'none';
    }, 2400);
  }

  private renderAvatarInto(container: HTMLElement | null, large: boolean): void {
    if (!container) return;
    if (this.profile.photoDataUrl) {
      container.innerHTML = '';
      const img = document.createElement('img');
      img.className = 'account-avatar-img';
      img.src = this.profile.photoDataUrl;
      img.alt = this.profile.displayName || 'Foto da conta';
      container.appendChild(img);
    } else {
      // Sem foto: sempre exibe o ícone de bonequinho (nunca iniciais)
      container.innerHTML = large ? USER_SILHOUETTE_LARGE_SVG : USER_SILHOUETTE_SVG;
    }
  }

  syncUi(): void {
    this.renderAvatarInto(this.homeAvatarEl, false);
    this.renderAvatarInto(this.modalAvatarEl, true);

    if (this.homeNameEl) {
      this.homeNameEl.textContent = this.profile.displayName || 'Minha conta';
    }

    if (this.homePlanEl) {
      const isPro = this.profile.plan === 'pro';
      this.homePlanEl.className = isPro ? 'home-account-plan is-pro' : 'home-account-plan is-basic';
      this.homePlanEl.textContent = isPro ? '✦ Pro' : 'Basic';
    }

    if (this.headingEl) {
      this.headingEl.textContent = this.profile.displayName || 'Minha Conta';
    }
    if (this.subEl) {
      this.subEl.textContent = this.profile.displayName
        ? 'Perfil salvo neste aparelho'
        : 'Adicione seu nome ou o da sua empresa';
    }
    if (this.nameInputEl) {
      this.nameInputEl.value = this.profile.displayName;
    }
    if (this.btnRemovePhoto) {
      this.btnRemovePhoto.style.display = this.profile.photoDataUrl ? 'inline-flex' : 'none';
    }
  }

  open(): void {
    this.profile = loadStoredProfile();
    this.syncUi();
    if (this.feedbackEl) this.feedbackEl.style.display = 'none';
    this.modalEl?.classList.add('open');
  }

  close(): void {
    this.modalEl?.classList.remove('open');
  }
}
