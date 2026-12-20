const DEFAULT_GEMINI_MODEL = 'gemini-3.1-flash-image';
const MAX_SCENE_CONTEXT_CHARS = 2500;

const LIGHTING_PRESET_PROMPTS = {
  warm_hall:
    'Lighting mood (Evening Party — Warm Light): illuminate the EXISTING room and decoration with warm 3200K indoor lighting, soft golden specular highlights on balloons, metallic cake stands, and glowing LED neon, plus warm soft shadows on the existing floor and wall. Do NOT replace or redesign the existing background wall or room.',
  natural_day:
    'Lighting mood (Daytime Party — Natural Light): illuminate the EXISTING room and decoration with bright, airy natural daylight coming gently from an off-camera side window, crisp true colors, and soft diffused shadows across the existing wall and floor. Do NOT replace or redesign the existing background wall or room.',
  clean_studio:
    'Lighting mood (Neutral Catalog Light): illuminate the EXISTING room and decoration with balanced neutral-white diffused lighting, ultra-accurate colors across every piece, and clean soft contact shadows on the existing floor. Do NOT replace or redesign the existing background wall or room.'
};

const BASE_REALISM_RULES = [
  'The input image is a flat 2D digital mockup/collage of a party decoration setup placed inside an existing room background.',
  'Completely re-render the decoration pieces into an authentic, high-end real-world photograph taken on a 35mm full-frame camera — do NOT leave elements looking like flat vector art.',
  '',
  'STRICT BACKGROUND ROOM LOCK (CRITICAL): Preserve the EXACT existing background wall architecture (exact boiserie moldings, panels, wall color, baseboards, or venue photo) and exact floor material/plank layout from the input image. ONLY relight the existing room naturally and cast realistic shadows/reflections onto it — NEVER replace, blur away into bokeh, or invent a different room, curtains, wood walls, or ceiling fixtures behind the backdrop!',
  '',
  'Convert every flat 2D decoration element into real physical materials with true 3D volume, surface texture, and real camera optics:',
  '- Balloons: real inflated latex/metallic balloons with authentic 3D spherical volume, soft specular highlights, subtle matte/satin/chrome finishes matching their EXACT original colors, and natural contact shadows between neighboring balloons.',
  '- Tables, cylinders, cubes, and furniture: real lacquered wood / painted MDF / covered event furniture with physical thickness and soft reflections. For any skirted table, strictly keep its exact top contour (scalloped wavy cutout or straight edge) and neat vertical pleats — NEVER deform it into a loose/sagging cloth.',
  '- Backdrop panels: rigid, taut, flat matte-sublimated fabric or solid MDF event panels standing firmly to the floor (no loose hanging wrinkles or exposed stands), with real matte surface micro-texture and natural depth shadows between overlapping panels.',
  '- 3D Plush Toys vs Flat Cutout Displays: CAREFULLY distinguish them! Any 3D stuffed plush toy MUST remain a soft 3D fabric stuffed animal of the exact same species and colors (NEVER flatten a plush toy into a flat standee). Only flat 2D illustrated character cutouts should be rendered as physical printed matte-laminated MDF standees with subtle edge thickness.',
  '- LED Neon Signs: any glowing cursive/neon sign (such as "Parabéns", "Oh Baby", or LED text) MUST be rendered as a real lit warm-gold LED neon tube actively glowing and casting soft luminous light onto the backdrop panel behind it — NEVER flatten it into unlit white text.',
  '- Cake stands, trays, vases, florals, and rugs: tactile shaggy/plush or woven carpet fibers, realistic ceramic/metal cake stands keeping each stand\'s EXACT original color (never shift green/white/gold into copper/peach), and keep green foliage strictly as green leaves without inventing flowers.',
  '- Grounding & realism: realistic bounce light, subtle floor reflections, and crisp ambient occlusion + soft contact shadows beneath every single base, cylinder, display, plush toy, vase, and rug edge.',
  '',
  'STRICT INVENTORY FIDELITY RULES: Preserve the exact 9:16 vertical composition, exact background room, exact positions, relative proportions, item count, EVERY individual item\'s exact color (never swap colors between adjacent tables or cake stands), and every printed illustration/character/text. Do NOT add, remove, or swap any item.'
].join('\n');

export function sanitizeSceneContext(rawContext) {
  if (typeof rawContext !== 'string') return '';
  const cleaned = rawContext
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return cleaned.length > MAX_SCENE_CONTEXT_CHARS ? cleaned.slice(0, MAX_SCENE_CONTEXT_CHARS) : cleaned;
}

export function buildRealismPrompt({ lightingPreset = 'clean_studio', sceneContext = '' } = {}) {
  const lightingText = LIGHTING_PRESET_PROMPTS[lightingPreset] || LIGHTING_PRESET_PROMPTS.clean_studio;
  const safeContext = sanitizeSceneContext(sceneContext);

  const sections = [BASE_REALISM_RULES, '', lightingText];
  if (safeContext) {
    sections.push(
      '',
      'SCENE INVENTORY & MATERIAL LOCKS (follow strictly for each item in its listed region):',
      safeContext
    );
  }
  return sections.join('\n');
}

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

  const { imageBase64, mimeType: inputMimeType, lightingPreset, sceneContext } = body || {};
  const validated = validateImagePayload(imageBase64, inputMimeType);
  if (!validated.ok) {
    sendJson(res, 400, { error: validated.error });
    return;
  }

  const activeModel = (process.env.GEMINI_REALISM_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const finalPrompt = buildRealismPrompt({ lightingPreset, sceneContext });
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent`;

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
              { text: finalPrompt },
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
    const rawUsage = data?.usageMetadata || null;
    const usage = rawUsage
      ? {
          model: activeModel,
          promptTokens: rawUsage.promptTokenCount ?? null,
          outputTokens: rawUsage.candidatesTokenCount ?? null,
          totalTokens: rawUsage.totalTokenCount ?? null
        }
      : { model: activeModel };

    console.info('[enhance-realism] Geração concluída:', JSON.stringify(usage));

    sendJson(res, 200, {
      realisticDataUrl,
      mimeType: outMimeType,
      usage
    });
  } catch (err) {
    console.error('Erro ao conectar com a API do Gemini:', err);
    sendJson(res, 502, {
      error: 'Falha de comunicação com o serviço de IA. Verifique sua conexão e tente novamente.'
    });
  }
}
