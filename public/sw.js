const AI_CACHE_NAME = 'decoraly-ai-model-v1';
const MEDIA_CACHE_NAME = 'decoraly-catalog-media-v1';
const APP_SHELL_VERSION = '__DECORALY_SHELL_VERSION__';
const APP_SHELL_ASSETS = /*__DECORALY_SHELL_ASSETS__*/[];
const IS_PROD_BUILD = Array.isArray(APP_SHELL_ASSETS) && APP_SHELL_ASSETS.length > 0;
const APP_SHELL_CACHE_NAME = `decoraly-app-shell-${IS_PROD_BUILD ? APP_SHELL_VERSION : 'dev'}`;

function isImmutableAiAsset(urlString) {
  try {
    const url = new URL(urlString);
    // Modelo e metadados do @imgly/background-removal na CDN oficial
    if (
      url.hostname.endsWith('staticimgly.com') &&
      url.pathname.includes('@imgly/background-removal-data')
    ) {
      return true;
    }
    // Binários WASM / ORT versionados pelo Vite com hash de conteúdo
    if (
      url.origin === self.location.origin &&
      /\/assets\/ort[^/]*\.(wasm|mjs|js)$/i.test(url.pathname)
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function isCatalogMediaAsset(url) {
  if (url.origin !== self.location.origin) return false;
  return (
    url.pathname.startsWith('/items/') ||
    url.pathname.startsWith('/covers/') ||
    url.pathname.startsWith('/cenarios/')
  );
}

function isHashedAppAsset(url) {
  if (url.origin !== self.location.origin) return false;
  if (!url.pathname.startsWith('/assets/')) return false;
  // Binários ONNX/WASM ficam no cache isolado de IA
  if (/\/assets\/ort[^/]*\.(wasm|mjs|js)$/i.test(url.pathname)) return false;
  return true;
}

function isStaticRootAsset(url) {
  if (url.origin !== self.location.origin) return false;
  return (
    url.pathname === '/manifest.json' ||
    url.pathname === '/favicon.svg' ||
    url.pathname === '/logo-decoraly.png' ||
    url.pathname === '/pwa-icon-512.png'
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      if (IS_PROD_BUILD && Array.isArray(APP_SHELL_ASSETS) && APP_SHELL_ASSETS.length > 0) {
        const cache = await caches.open(APP_SHELL_CACHE_NAME);
        await Promise.all(
          APP_SHELL_ASSETS.map(async (assetUrl) => {
            try {
              const res = await fetch(assetUrl, { cache: 'no-cache' });
              if (res && res.ok) {
                await cache.put(assetUrl, res);
              }
            } catch {
              // Não bloqueia instalação caso algum recurso secundário falhe momentaneamente
            }
          })
        );
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => {
              // Nunca apaga decoraly-ai-model-v1 nem decoraly-catalog-media-v1 entre deploys do app
              if (key.startsWith('decoraly-ai-model-') && key !== AI_CACHE_NAME) return true;
              if (key.startsWith('decoraly-app-shell-') && key !== APP_SHELL_CACHE_NAME) return true;
              return false;
            })
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function cacheFirst(cacheName, req) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  if (cached && cached.ok) {
    return cached;
  }

  const networkResponse = await fetch(req);
  if (
    networkResponse &&
    networkResponse.ok &&
    (networkResponse.type === 'basic' || networkResponse.type === 'cors')
  ) {
    cache.put(req, networkResponse.clone()).catch(() => {});
  }
  return networkResponse;
}

async function networkFirstNavigation(req) {
  const cache = await caches.open(APP_SHELL_CACHE_NAME);
  try {
    const networkResponse = await fetch(req);
    if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
      cache.put('/index.html', networkResponse.clone()).catch(() => {});
    }
    return networkResponse;
  } catch {
    const cachedIndex = (await cache.match('/index.html')) || (await cache.match('/'));
    if (cachedIndex) return cachedIndex;
    return new Response('Você está offline. Reconecte-se para carregar o Decoraly pela primeira vez.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // 1. Endpoints de API nunca passam por cache
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    return;
  }

  // 2. Modelos e binários WASM de remoção de fundo (cache persistente isolado e sob demanda)
  if (isImmutableAiAsset(req.url)) {
    event.respondWith(cacheFirst(AI_CACHE_NAME, req));
    return;
  }

  // Em ambiente Vite Dev, não intercepta HMR nem módulos /src/
  if (!IS_PROD_BUILD) {
    return;
  }

  // 3. Navegação HTML (Network-First com fallback offline instantâneo para index.html)
  if (req.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(req));
    return;
  }

  // 4. Assets versionados do App Shell (/assets/* com hash e ícones estáticos)
  if (isHashedAppAsset(url) || isStaticRootAsset(url)) {
    event.respondWith(cacheFirst(APP_SHELL_CACHE_NAME, req));
    return;
  }

  // 5. Imagens do acervo padrão (/items, /covers, /cenarios) — cache sob demanda sem baixar 24MB no 1º acesso
  if (isCatalogMediaAsset(url)) {
    event.respondWith(cacheFirst(MEDIA_CACHE_NAME, req));
  }
});
