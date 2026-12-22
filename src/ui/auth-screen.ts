const DEMO_AUTH_STORAGE_KEY = 'decoraly_demo_auth_v1';

export interface AuthScreenCallbacks {
  onAuthenticated: (info?: { email?: string; provider: 'google' | 'email' | 'quick' }) => void;
  onOpenTerms?: () => void;
  onOpenPrivacy?: () => void;
}

export class AuthScreen {
  private callbacks: AuthScreenCallbacks;

  screenEl: HTMLElement | null;
  formEl: HTMLFormElement | null;
  emailInputEl: HTMLInputElement | null;
  passwordInputEl: HTMLInputElement | null;
  btnGoogle: HTMLElement | null;
  btnQuickEnter: HTMLElement | null;
  btnTerms: HTMLElement | null;
  btnPrivacy: HTMLElement | null;

  constructor(callbacks: AuthScreenCallbacks) {
    this.callbacks = callbacks;

    this.screenEl = document.getElementById('auth-screen');
    this.formEl = document.getElementById('auth-login-form') as HTMLFormElement | null;
    this.emailInputEl = document.getElementById('auth-email-input') as HTMLInputElement | null;
    this.passwordInputEl = document.getElementById('auth-password-input') as HTMLInputElement | null;
    this.btnGoogle = document.getElementById('btn-auth-google');
    this.btnQuickEnter = document.getElementById('btn-auth-quick-enter');
    this.btnTerms = document.getElementById('btn-auth-terms');
    this.btnPrivacy = document.getElementById('btn-auth-privacy');

    this.setupEvents();
  }

  private setupEvents(): void {
    this.btnGoogle?.addEventListener('click', () => {
      this.completeDemoSignIn('google');
    });

    this.btnQuickEnter?.addEventListener('click', () => {
      this.completeDemoSignIn('quick');
    });

    this.formEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = (this.emailInputEl?.value || '').trim();
      this.completeDemoSignIn('email', email || undefined);
    });

    this.btnTerms?.addEventListener('click', () => {
      this.callbacks.onOpenTerms?.();
    });

    this.btnPrivacy?.addEventListener('click', () => {
      this.callbacks.onOpenPrivacy?.();
    });
  }

  private completeDemoSignIn(provider: 'google' | 'email' | 'quick', email?: string): void {
    try {
      localStorage.setItem(
        DEMO_AUTH_STORAGE_KEY,
        JSON.stringify({
          authenticated: true,
          provider,
          email: email || null,
          signedInAt: Date.now()
        })
      );
    } catch {}

    this.hide();
    this.callbacks.onAuthenticated({ email, provider });
  }

  isAuthenticated(): boolean {
    try {
      const raw = localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed?.authenticated);
    } catch {
      return false;
    }
  }

  signOut(): void {
    try {
      localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
    } catch {}
    if (this.passwordInputEl) this.passwordInputEl.value = '';
    this.show();
  }

  show(): void {
    this.screenEl?.classList.remove('hidden');
  }

  hide(): void {
    this.screenEl?.classList.add('hidden');
  }
}
