import { describe, it, expect, beforeEach } from 'vitest';
import handler, {
  validateRequestOrigin,
  validateImagePayload,
  createRateLimiter,
  resetRateLimiterForTests,
  buildRealismPrompt
} from '../api/enhance-realism.js';

function createMockRes() {
  const headers: Record<string, string> = {};
  let body = '';
  return {
    statusCode: 200,
    headers,
    setHeader(key: string, value: string) {
      headers[key.toLowerCase()] = value;
    },
    end(chunk = '') {
      body += chunk;
    },
    getJson() {
      return body ? JSON.parse(body) : null;
    }
  };
}

describe('api/enhance-realism security & validation', () => {
  beforeEach(() => {
    resetRateLimiterForTests();
  });

  it('permite mesma origem e ALLOWED_ORIGINS, mas bloqueia origens externas ou ausentes', () => {
    expect(
      validateRequestOrigin(
        { headers: { origin: 'https://decoraly.vercel.app', host: 'decoraly.vercel.app', 'x-forwarded-proto': 'https' } },
        {}
      ).allowed
    ).toBe(true);

    expect(
      validateRequestOrigin(
        { headers: { origin: 'https://app.decoraly.com.br', host: 'other.vercel.app' } },
        { ALLOWED_ORIGINS: 'https://app.decoraly.com.br' }
      ).allowed
    ).toBe(true);

    expect(
      validateRequestOrigin(
        { headers: { origin: 'https://evil.example.com', host: 'decoraly.vercel.app', 'x-forwarded-proto': 'https' } },
        {}
      ).allowed
    ).toBe(false);

    expect(validateRequestOrigin({ headers: { host: 'decoraly.vercel.app' } }, {}).allowed).toBe(false);
  });

  it('valida MIME permitido e integridade do payload base64', () => {
    const validBase64 = 'data:image/jpeg;base64,' + 'A'.repeat(64);
    expect(validateImagePayload(validBase64).ok).toBe(true);

    expect(validateImagePayload('data:image/svg+xml;base64,' + 'A'.repeat(64)).ok).toBe(false);
    expect(validateImagePayload('data:image/png;base64,!!!invalido!!!').ok).toBe(false);
    expect(validateImagePayload('').ok).toBe(false);
  });

  it('aplica rate limit por janela deslizante com Retry-After', () => {
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60_000 });
    expect(limiter.check('1.2.3.4', 1000).allowed).toBe(true);
    expect(limiter.check('1.2.3.4', 2000).allowed).toBe(true);

    const blocked = limiter.check('1.2.3.4', 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);

    // Após expirar a janela, volta a permitir
    expect(limiter.check('1.2.3.4', 62_000).allowed).toBe(true);
  });

  it('rejeita POST sem cabeçalho X-Decoraly-Client ou com origem inválida', async () => {
    const res1 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { origin: 'https://attacker.site', host: 'decoraly.vercel.app', 'x-decoraly-client': 'web' }
      },
      res1
    );
    expect(res1.statusCode).toBe(403);

    const res2 = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { origin: 'https://decoraly.vercel.app', host: 'decoraly.vercel.app', 'x-forwarded-proto': 'https' }
      },
      res2
    );
    expect(res2.statusCode).toBe(403);
    expect(res2.getJson()?.error).toContain('cabeçalho');
  });

  it('monta prompt fotorrealista incorporando preset de iluminação e inventário semântico', () => {
    const prompt = buildRealismPrompt({
      lightingPreset: 'natural_day',
      sceneContext: '- 3D STUFFED PLUSH TOY at lower-center: "Pelúcia Elefantinho"'
    });

    expect(prompt).toContain('Natural Light');
    expect(prompt).toContain('STRICT BACKGROUND ROOM LOCK');
    expect(prompt).toContain('SCENE INVENTORY & MATERIAL LOCKS');
    expect(prompt).toContain('Pelúcia Elefantinho');
    expect(prompt).toContain('NEVER flatten a plush toy');
  });
});
