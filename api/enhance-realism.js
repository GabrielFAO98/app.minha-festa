const GEMINI_MODEL = 'gemini-3.1-flash-image';

const MASTER_REALISM_PROMPT = [
  'The input image is a flat 2D digital mockup/collage of a party decoration setup.',
  'Completely re-render this 2D mockup as an authentic, high-end real-world photograph taken on a 35mm full-frame camera inside a real event hall — do NOT just add a subtle drop shadow or leave elements looking like flat vector art or pasted clipart.',
  '',
  'Convert every flat 2D element into real physical materials with true 3D volume, surface texture, and real camera lighting:',
  '- Balloons: real inflated latex/metallic balloons with authentic 3D spherical volume, soft specular highlights, subtle matte/satin/chrome finishes matching their original colors, and natural contact shadows between neighboring balloons.',
  '- Tables, cylinders, cubes, and furniture: real lacquered wood / painted MDF / covered event furniture with physical thickness, realistic bevels, soft reflections, and natural fabric folds on any skirted table.',
  '- Backdrop panels: rigid, taut, flat matte-sublimated fabric or solid MDF event panels standing firmly to the floor (no loose hanging wrinkles or exposed stands), with real matte surface micro-texture and natural depth shadows between overlapping panels.',
  '- Character/animal displays and props: real physical printed matte-laminated MDF cutout standees (NOT flat digital stickers), with subtle physical edge thickness and real grounding shadows on the floor or tabletop.',
  '- Rugs, vases, florals, cake stands, and lettering: tactile shaggy/plush or woven carpet fibers, realistic ceramic/metal cake stands with specular light, natural foliage/pampas grass texture, and any panel lettering rendered as real 3D acrylic or softly glowing warm LED neon casting gentle light on the panel.',
  '- Lighting and atmosphere: cohesive natural daylight from a side window blended with warm indoor venue ceiling lights, genuine global illumination bounce light, realistic wood floor reflections, and crisp ambient occlusion + soft contact shadows beneath every single base, cylinder, display, vase, and rug edge.',
  '',
  'STRICT FIDELITY RULES: Preserve the exact 9:16 vertical composition, exact positions, relative proportions, colors, item count, and every printed illustration/character/text from the mockup. Do NOT add new items, do NOT remove existing items, and do NOT swap furniture shapes or backdrop themes.'
].join('\n');

const MAX_BODY_BYTES = 6 * 1024 * 1024;
const MAX_DECODED_IMAGE_BYTES = 4.5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DEFAULT_RATE_LIMIT_MAX = 6;
const DEFAULT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_RATE_LIMIT_KEYS = 2000;

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

function getHeader(req, name) {
  const value = req?.headers?.[name] ?? req?.headers?.[name.toLowerCase()];
  if (Array.isArray(value)) return String(value[0] || '').trim();
  return typeof value === 'string' ? value.trim() : '';
}

function parseOrigin(rawUrl) {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

function isLocalHostname(hostname) {
  const h = (hostname || '').toLowerCase();
  return (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '[::1]' ||
    h === '::1' ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(h) ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)
  );
}

/**
 * Valida se a requisição veio do próprio domínio (ou de ALLOWED_ORIGINS / localhost em dev).
 * Compatível com navegador padrão e PWA standalone no iOS (que envia Origin no fetch POST).
 */
export function validateRequestOrigin(req, env = process.env) {
  const rawOrigin = getHeader(req, 'origin');
  const rawReferer = getHeader(req, 'referer');
  const requestOrigin = parseOrigin(rawOrigin) || parseOrigin(rawReferer);

  if (!requestOrigin) {
    return { allowed: false, origin: null, reason: 'Origem da requisição ausente.' };
  }

  const allowedSet = new Set();

  // 1. Allowlist explícita via variável de ambiente (ex.: https://decoraly.app,https://app.minha-festa.vercel.app)
  const configured = String(env?.ALLOWED_ORIGINS || '').trim();
  if (configured) {
    configured
      .split(',')
      .map((item) => parseOrigin(item.trim()))
      .filter(Boolean)
      .forEach((origin) => allowedSet.add(origin));
  }

  // 2. Mesma origem do próprio servidor (Vercel prod/preview ou Vite local)
  const forwardedHost = getHeader(req, 'x-forwarded-host').split(',')[0].trim();
  const host = forwardedHost || getHeader(req, 'host');
  if (host) {
    const proto = getHeader(req, 'x-forwarded-proto').split(',')[0].trim();
    if (proto === 'http' || proto === 'https') {
      const sameOrigin = parseOrigin(`${proto}://${host}`);
      if (sameOrigin) allowedSet.add(sameOrigin);
    } else {
      const httpsOrigin = parseOrigin(`https://${host}`);
      const httpOrigin = parseOrigin(`http://${host}`);
      if (httpsOrigin) allowedSet.add(httpsOrigin);
      if (httpOrigin) allowedSet.add(httpOrigin);
    }
  }

  if (allowedSet.has(requestOrigin)) {
    return { allowed: true, origin: requestOrigin };
  }

  // 3. Em ambiente local de desenvolvimento, permite portas locais (Vite dev/preview)
  try {
    const hostName = host ? new URL(`http://${host}`).hostname : '';
    const reqUrl = new URL(requestOrigin);
    if (isLocalHostname(hostName) && isLocalHostname(reqUrl.hostname)) {
      return { allowed: true, origin: requestOrigin };
    }
  } catch {
    // Host malformado
  }

  return { allowed: false, origin: requestOrigin, reason: 'Origem não autorizada para este endpoint.' };
}

export function getClientIp(req) {
  const forwarded = getHeader(req, 'x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0].trim();
    if (first) return first;
  }
  const realIp = getHeader(req, 'x-real-ip');
  if (realIp) return realIp;
  return String(req?.socket?.remoteAddress || 'unknown');
}

/**
 * Rate limiter deslizante em memória por IP (proteção imediata por instância serverless;
 * interface isolada para futura troca por Upstash Redis / Vercel KV).
 */
export function createRateLimiter({
  maxRequests = DEFAULT_RATE_LIMIT_MAX,
  windowMs = DEFAULT_RATE_LIMIT_WINDOW_MS
} = {}) {
  const buckets = new Map();

  function prune(now) {
    if (buckets.size <= MAX_RATE_LIMIT_KEYS) return;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) buckets.delete(key);
      else buckets.set(key, fresh);
    }
  }

  return {
    check(key, now = Date.now()) {
      prune(now);
      const existing = (buckets.get(key) || []).filter((t) => now - t < windowMs);
      if (existing.length >= maxRequests) {
        const oldest = existing[0];
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        buckets.set(key, existing);
        return { allowed: false, remaining: 0, retryAfterSec };
      }
      existing.push(now);
      buckets.set(key, existing);
      return { allowed: true, remaining: maxRequests - existing.length, retryAfterSec: 0 };
    },
    reset() {
      buckets.clear();
    }
  };
}

let activeRateLimiter = null;

function getRateLimiter() {
  if (!activeRateLimiter) {
    const maxRequests = Math.max(1, Number(process.env.AI_REALISM_RATE_LIMIT_MAX) || DEFAULT_RATE_LIMIT_MAX);
    const windowMs = Math.max(1000, Number(process.env.AI_REALISM_RATE_LIMIT_WINDOW_MS) || DEFAULT_RATE_LIMIT_WINDOW_MS);
    activeRateLimiter = createRateLimiter({ maxRequests, windowMs });
  }
  return activeRateLimiter;
}

export function resetRateLimiterForTests() {
  activeRateLimiter?.reset();
  activeRateLimiter = null;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }

  return await new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Imagem muito grande para envio.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('JSON inválido na requisição.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function normalizeImageInput(imageBase64, fallbackMimeType) {
  const raw = String(imageBase64 || '').trim();
  const dataUrlMatch = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataUrlMatch) {
    return { mimeType: dataUrlMatch[1].toLowerCase(), data: dataUrlMatch[2].replace(/\s+/g, '') };
  }
  return {
    mimeType: String(fallbackMimeType || 'image/jpeg').toLowerCase(),
    data: raw.replace(/\s+/g, '')
  };
}

export function validateImagePayload(imageBase64, fallbackMimeType) {
  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return { ok: false, error: 'Imagem do cenário não informada.' };
  }

  const normalized = normalizeImageInput(imageBase64, fallbackMimeType);
  if (!ALLOWED_MIME_TYPES.has(normalized.mimeType)) {
    return { ok: false, error: 'Formato de imagem não suportado. Envie JPEG, PNG ou WebP.' };
  }

  if (!normalized.data || normalized.data.length < 32) {
    return { ok: false, error: 'Conteúdo base64 da imagem está vazio ou inválido.' };
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(normalized.data)) {
    return { ok: false, error: 'Conteúdo base64 da imagem está corrompido.' };
  }

  const padding = normalized.data.endsWith('==') ? 2 : normalized.data.endsWith('=') ? 1 : 0;
  const decodedBytes = Math.floor((normalized.data.length * 3) / 4) - padding;
  if (decodedBytes <= 0 || decodedBytes > MAX_DECODED_IMAGE_BYTES) {
    return { ok: false, error: 'Imagem excede o limite máximo permitido (4,5 MB).' };
  }

  return { ok: true, mimeType: normalized.mimeType, data: normalized.data, decodedBytes };
}

/**
 * Serverless Function (Vercel + Vite dev middleware) que envia a prévia do cenário
 * para o Gemini mantendo a GEMINI_API_KEY protegida exclusivamente no backend.
 */
export default async function handler(req, res) {
  const originCheck = validateRequestOrigin(req);

  if (req.method === 'OPTIONS') {
    if (!originCheck.allowed) {
      res.statusCode = 403;
      res.end();
      return;
    }
    res.statusCode = 204;
    if (originCheck.origin) {
      res.setHeader('Access-Control-Allow-Origin', originCheck.origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Decoraly-Client');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método não permitido. Use POST.' });
    return;
  }

  if (!originCheck.allowed) {
    sendJson(res, 403, { error: 'Requisição bloqueada: origem não autorizada.' });
    return;
  }

  if (getHeader(req, 'x-decoraly-client') !== 'web') {
    sendJson(res, 403, { error: 'Requisição inválida: cabeçalho do aplicativo ausente.' });
    return;
  }

  const clientIp = getClientIp(req);
  const rate = getRateLimiter().check(clientIp);
  if (!rate.allowed) {
    sendJson(
      res,
      429,
      {
        error: `Muitas gerações em sequência. Aguarde cerca de ${Math.max(1, Math.ceil(rate.retryAfterSec / 60))} min e tente novamente.`
      },
      { 'Retry-After': String(rate.retryAfterSec) }
    );
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    sendJson(res, 500, {
      error: 'Chave GEMINI_API_KEY não configurada no servidor.'
    });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { error: err?.message || 'Corpo da requisição inválido.' });
    return;
  }

  const { imageBase64, mimeType: inputMimeType } = body || {};
  const validated = validateImagePayload(imageBase64, inputMimeType);
  if (!validated.ok) {
    sendJson(res, 400, { error: validated.error });
    return;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

  try {
    const geminiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: MASTER_REALISM_PROMPT },
              {
                inlineData: {
                  mimeType: validated.mimeType,
                  data: validated.data
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: '9:16',
            imageSize: '1K'
          }
        }
      })
    });

    const data = await geminiResponse.json().catch(() => ({}));

    if (!geminiResponse.ok) {
      const apiMsg = data?.error?.message || `Erro HTTP ${geminiResponse.status}`;
      const statusOut = geminiResponse.status === 429 ? 429 : 502;
      let userError = `Não foi possível processar o realismo com a IA (${apiMsg}).`;

      if (statusOut === 429) {
        const needsBilling = /limit:\s*0|billing|free_tier/i.test(apiMsg);
        userError = needsBilling
          ? 'Geração de imagem bloqueada no plano gratuito do Google (cota 0). Ative o faturamento (Pay-as-you-go) no Google AI Studio.'
          : 'Limite temporário de requisições na API atingido. Aguarde alguns segundos e tente novamente.';
      }

      sendJson(res, statusOut, { error: userError });
      return;
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p) => p?.inlineData?.data || p?.inline_data?.data);
    const inline = imagePart?.inlineData || imagePart?.inline_data;

    if (!inline?.data) {
      const blockReason = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason;
      sendJson(res, 502, {
        error: blockReason
          ? `A IA não retornou imagem para este cenário (${blockReason}).`
          : 'A IA não retornou uma imagem válida.'
      });
      return;
    }

    const outMimeType = inline.mimeType || inline.mime_type || 'image/png';
    const realisticDataUrl = `data:${outMimeType};base64,${inline.data}`;

    sendJson(res, 200, {
      realisticDataUrl,
      mimeType: outMimeType
    });
  } catch (err) {
    console.error('Erro ao conectar com a API do Gemini:', err);
    sendJson(res, 502, {
      error: 'Falha de comunicação com o serviço de IA. Verifique sua conexão e tente novamente.'
    });
  }
}
