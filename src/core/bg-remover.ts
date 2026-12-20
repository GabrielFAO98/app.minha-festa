import {
  encodeTransparentCanvas,
  type ProcessedImageResult
} from './image-optimizer';
import {
  cleanAlphaMask,
  computeOpaqueBounds,
  extractAlphaFromRgba
} from './alpha-mask-utils';
import type { BgWorkerRequest, BgWorkerResponse } from './bg-remover.worker';

export type BgRemovalProgressHandler = (percent: number, stageLabel: string) => void;

export interface CutoutTimings {
  prepare: number;
  inference: number;
  postprocess: number;
  total: number;
}

export interface LocalCutoutResult extends ProcessedImageResult {
  /** Recorte completo alinhado 1:1 com a foto original (usado pelo editor Apagar/Restaurar). */
  untrimmedDataUrl: string;
  timingsMs: CutoutTimings;
  crossOriginIsolated: boolean;
  deviceUsed: 'gpu' | 'cpu';
}

const AI_CACHE_NAME = 'decoraly-ai-model-v1';
const INFERENCE_INPUT_DIM = 1024;
const aiCutoutCache = new Map<string, LocalCutoutResult>();

let resolvedPreferredDevice: 'gpu' | 'cpu' | null = null;
let isEngineWarmInSession = false;
let inFlightWarmup: Promise<void> | null = null;
let aiWorkerInstance: Worker | null = null;
let aiWorkerDisabled = false;
let nextJobId = 1;

export function registerAiCacheServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').catch((err) => {
    console.warn('[Decoraly] Falha ao registrar cache offline da IA:', err);
  });
}

async function requestPersistentAiStorage(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Opcional dependendo das permissões do navegador
  }
}

export async function hasCachedAiModel(): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await caches.open(AI_CACHE_NAME);
    const keys = await cache.keys();
    const hasManifest = keys.some((req) => req.url.includes('resources.json'));
    const modelChunks = keys.filter((req) => req.url.includes('background-removal-data')).length;
    return hasManifest && modelChunks >= 3;
  } catch {
    return false;
  }
}

async function resolvePreferredDevice(): Promise<'gpu' | 'cpu'> {
  if (resolvedPreferredDevice) return resolvedPreferredDevice;
  try {
    const gpuApi = (navigator as any).gpu;
    if (gpuApi && typeof gpuApi.requestAdapter === 'function') {
      const adapter = await gpuApi.requestAdapter();
      if (adapter) {
        resolvedPreferredDevice = 'gpu';
        return 'gpu';
      }
    }
  } catch {
    // Sem suporte WebGPU válido neste aparelho
  }
  resolvedPreferredDevice = 'cpu';
  return 'cpu';
}

function canUseAiWorker(): boolean {
  return (
    !aiWorkerDisabled &&
    typeof window !== 'undefined' &&
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined'
  );
}

function getAiWorker(): Worker | null {
  if (!canUseAiWorker()) return null;
  if (aiWorkerInstance) return aiWorkerInstance;
  try {
    aiWorkerInstance = new Worker(new URL('./bg-remover.worker.ts', import.meta.url), {
      type: 'module'
    });
    aiWorkerInstance.addEventListener('error', () => {
      aiWorkerDisabled = true;
      aiWorkerInstance?.terminate();
      aiWorkerInstance = null;
    });
    return aiWorkerInstance;
  } catch {
    aiWorkerDisabled = true;
    return null;
  }
}

/**
 * Pré-aquece o motor ONNX em segundo plano apenas quando os arquivos do modelo
 * já estão salvos em CacheStorage no aparelho (custo zero de rede).
 */
export async function preloadBackgroundRemover(): Promise<void> {
  if (isEngineWarmInSession) return;
  if (inFlightWarmup) return inFlightWarmup;

  inFlightWarmup = (async () => {
    try {
      const isCached = await hasCachedAiModel();
      if (!isCached) return;

      const device = await resolvePreferredDevice();
      const worker = getAiWorker();

      if (worker) {
        await new Promise<void>((resolve) => {
          const onMsg = (ev: MessageEvent<BgWorkerResponse>) => {
            if (ev.data.type === 'preloaded') {
              worker.removeEventListener('message', onMsg);
              isEngineWarmInSession = true;
              resolve();
            }
          };
          worker.addEventListener('message', onMsg);
          worker.postMessage({ type: 'preload', device } satisfies BgWorkerRequest);
          setTimeout(() => {
            worker.removeEventListener('message', onMsg);
            resolve();
          }, 8000);
        });
        return;
      }

      const { preload } = await import('@imgly/background-removal');
      await preload({
        model: 'isnet_quint8',
        device,
        rescale: false,
        output: { format: 'image/x-rgba8', quality: 0.9 }
      });
      isEngineWarmInSession = true;
    } catch {
      // Pré-aquecimento silencioso: nunca bloqueia a UX caso falhe
    } finally {
      inFlightWarmup = null;
    }
  })();

  return inFlightWarmup;
}

function makeCacheKey(src: string): string {
  const head = src.slice(0, 64);
  const tail = src.slice(-64);
  return `${src.length}:${head}:${tail}`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem para recorte.'));
    img.src = src;
  });
}

/**
 * Prepara buffer RGBA 1024x1024 via Canvas acelerado por hardware (sem codificar PNG),
 * retornando também a imagem original carregada para compor o recorte em alta nitidez.
 */
async function prepareRawRgbaInput(sourceDataUrl: string): Promise<{
  sourceImg: HTMLImageElement;
  rgbaBuffer: ArrayBuffer;
  width: number;
  height: number;
}> {
  const sourceImg = await loadImageElement(sourceDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = INFERENCE_INPUT_DIM;
  canvas.height = INFERENCE_INPUT_DIM;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Contexto 2D indisponível no navegador.');
  }
  ctx.drawImage(sourceImg, 0, 0, INFERENCE_INPUT_DIM, INFERENCE_INPUT_DIM);
  const imageData = ctx.getImageData(0, 0, INFERENCE_INPUT_DIM, INFERENCE_INPUT_DIM);

  return {
    sourceImg,
    rgbaBuffer: imageData.data.buffer,
    width: INFERENCE_INPUT_DIM,
    height: INFERENCE_INPUT_DIM
  };
}

/**
 * Aplica a máscara alpha limpa diretamente sobre a foto original em alta resolução
 * usando Canvas GPU (`destination-in`), gera tanto a versão alinhada 1:1 (para retoque)
 * quanto a versão recortada nas bordas exatas (`autoTrim`) em WebP Alpha.
 */
function composeAndTrimCutout(
  sourceImg: HTMLImageElement,
  rawAlpha: Uint8Array,
  maskWidth: number,
  maskHeight: number,
  maxTrimDim = 1024
): {
  dataUrl: string;
  untrimmedDataUrl: string;
  width: number;
  height: number;
  aspectRatio: number;
} {
  const cleanedAlpha = cleanAlphaMask(rawAlpha, maskWidth, maskHeight);

  // 1. Monta canvas da máscara (1024x1024) apenas com canal Alpha
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = maskWidth;
  maskCanvas.height = maskHeight;
  const maskCtx = maskCanvas.getContext('2d');
  if (!maskCtx) {
    throw new Error('Contexto 2D indisponível para compor máscara.');
  }
  const maskImgData = maskCtx.createImageData(maskWidth, maskHeight);
  const maskRgba = maskImgData.data;
  for (let i = 0; i < cleanedAlpha.length; i++) {
    const a = cleanedAlpha[i];
    if (a > 0) {
      const idx = i * 4;
      maskRgba[idx] = 255;
      maskRgba[idx + 1] = 255;
      maskRgba[idx + 2] = 255;
      maskRgba[idx + 3] = a;
    }
  }
  maskCtx.putImageData(maskImgData, 0, 0);

  // 2. Aplica máscara na foto original (preserva nitidez original, sem re-encodar PNG)
  const natW = sourceImg.naturalWidth || sourceImg.width;
  const natH = sourceImg.naturalHeight || sourceImg.height;
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = Math.max(1, natW);
  fullCanvas.height = Math.max(1, natH);
  const fullCtx = fullCanvas.getContext('2d', { willReadFrequently: true });
  if (!fullCtx) {
    throw new Error('Contexto 2D indisponível para recorte.');
  }
  fullCtx.drawImage(sourceImg, 0, 0, fullCanvas.width, fullCanvas.height);
  fullCtx.globalCompositeOperation = 'destination-in';
  fullCtx.drawImage(maskCanvas, 0, 0, fullCanvas.width, fullCanvas.height);
  fullCtx.globalCompositeOperation = 'source-over';

  const untrimmedDataUrl = encodeTransparentCanvas(fullCanvas, 0.9);

  // 3. Calcula limites exatos diretamente na máscara (mais rápido do que varrer fullCanvas se natW > maskW)
  const maskBounds = computeOpaqueBounds(cleanedAlpha, maskWidth, maskHeight, false, 15, 2);
  if (maskBounds.empty) {
    return {
      dataUrl: untrimmedDataUrl,
      untrimmedDataUrl,
      width: fullCanvas.width,
      height: fullCanvas.height,
      aspectRatio: fullCanvas.width / Math.max(1, fullCanvas.height)
    };
  }

  const sx = fullCanvas.width / maskWidth;
  const sy = fullCanvas.height / maskHeight;
  const cropX = Math.max(0, Math.floor(maskBounds.cropX * sx));
  const cropY = Math.max(0, Math.floor(maskBounds.cropY * sy));
  const cropW = Math.max(1, Math.min(fullCanvas.width - cropX, Math.ceil(maskBounds.cropW * sx)));
  const cropH = Math.max(1, Math.min(fullCanvas.height - cropY, Math.ceil(maskBounds.cropH * sy)));

  const scale = Math.min(1, maxTrimDim / Math.max(cropW, cropH));
  const outW = Math.max(1, Math.round(cropW * scale));
  const outH = Math.max(1, Math.round(cropH * scale));

  const trimmedCanvas = document.createElement('canvas');
  trimmedCanvas.width = outW;
  trimmedCanvas.height = outH;
  const trimmedCtx = trimmedCanvas.getContext('2d');
  if (!trimmedCtx) {
    throw new Error('Contexto 2D indisponível para acabamento.');
  }
  trimmedCtx.drawImage(fullCanvas, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

  return {
    dataUrl: encodeTransparentCanvas(trimmedCanvas, 0.9),
    untrimmedDataUrl,
    width: outW,
    height: outH,
    aspectRatio: outW / Math.max(1, outH)
  };
}

/**
 * Rastreador monotônico de progresso real: agrega múltiplos arquivos do download/cache
 * sem retroceder a barra e aplica avanço suave dentro do estágio ativo de compilação/inferência.
 */
function createProgressTracker(
  isWarmAtStart: boolean,
  isCachedLocally: boolean,
  onProgress?: BgRemovalProgressHandler
) {
  let bestPct = 0;
  let currentLabel = 'Preparando sua foto...';
  let softCeiling = isWarmAtStart ? 20 : 48;
  let easingTimer: ReturnType<typeof setInterval> | null = null;
  const fetchStats = new Map<string, { current: number; total: number }>();

  const emit = (pct: number, label: string) => {
    const clamped = Math.max(bestPct, Math.min(100, Math.round(pct)));
    bestPct = clamped;
    currentLabel = label;
    onProgress?.(clamped, label);
  };

  const startStageEase = (targetMax: number, stepRate: number, label: string) => {
    softCeiling = Math.max(softCeiling, targetMax);
    currentLabel = label;
    if (easingTimer) return;
    easingTimer = setInterval(() => {
      if (bestPct < softCeiling - 0.5) {
        const step = Math.max(0.4, (softCeiling - bestPct) * stepRate);
        emit(Math.min(softCeiling, bestPct + step), currentLabel);
      }
    }, 180);
  };

  const stop = () => {
    if (easingTimer) {
      clearInterval(easingTimer);
      easingTimer = null;
    }
  };

  const handleLibraryProgress = (key: string, current: number, total: number) => {
    if (total <= 0) return;

    if (key.includes('fetch')) {
      const prev = fetchStats.get(key);
      fetchStats.set(key, {
        current: Math.max(prev?.current || 0, Math.min(current, total)),
        total: Math.max(prev?.total || 0, total)
      });

      let sumCurrent = 0;
      let sumTotal = 0;
      fetchStats.forEach((entry) => {
        sumCurrent += entry.current;
        sumTotal += entry.total;
      });
      const ratio = sumTotal > 0 ? Math.max(0, Math.min(1, sumCurrent / sumTotal)) : 0;
      const pct = 10 + ratio * 38;

      if (ratio >= 0.99) {
        emit(48, 'Inicializando motor de recorte...');
        startStageEase(60, 0.12, 'Inicializando motor de recorte...');
      } else if (isCachedLocally) {
        emit(pct, `Carregando motor em cache: ${Math.round(ratio * 100)}%`);
      } else {
        emit(pct, `Baixando ferramenta (só na 1ª vez): ${Math.round(ratio * 100)}%`);
      }
      return;
    }

    if (key.startsWith('compute:decode')) {
      const basePct = isWarmAtStart ? 18 : 62;
      emit(basePct, 'Analisando a foto...');
      startStageEase(isWarmAtStart ? 24 : 65, 0.18, 'Analisando a foto...');
      return;
    }

    if (key.startsWith('compute:inference')) {
      const basePct = isWarmAtStart ? 25 : 66;
      emit(basePct, 'Recortando a peça...');
      startStageEase(88, 0.14, 'Recortando a peça...');
      return;
    }

    if (key.startsWith('compute:mask')) {
      stop();
      emit(90, 'Refinando contornos...');
      return;
    }

    if (key.startsWith('compute:encode')) {
      stop();
      const ratio = Math.max(0, Math.min(1, current / total));
      emit(91 + ratio * 4, 'Dando o acabamento nas bordas...');
    }
  };

  return {
    emit,
    startStageEase,
    stop,
    handleLibraryProgress
  };
}

function runInWorker(
  worker: Worker,
  rgbaBuffer: ArrayBuffer,
  width: number,
  height: number,
  device: 'gpu' | 'cpu',
  onLibProgress: (key: string, current: number, total: number) => void,
  onFallbackCpu: () => void
): Promise<{ alpha: Uint8Array; maskWidth: number; maskHeight: number; deviceUsed: 'gpu' | 'cpu' }> {
  const jobId = nextJobId++;
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', onMsg);
      worker.removeEventListener('error', onErr);
    };

    const onMsg = (ev: MessageEvent<BgWorkerResponse>) => {
      const data = ev.data;
      if (data.type === 'progress' && data.id === jobId) {
        onLibProgress(data.key, data.current, data.total);
      } else if (data.type === 'device-fallback' && data.id === jobId) {
        resolvedPreferredDevice = 'cpu';
        onFallbackCpu();
      } else if (data.type === 'result' && data.id === jobId) {
        cleanup();
        resolve({
          alpha: new Uint8Array(data.alphaBuffer),
          maskWidth: data.maskWidth,
          maskHeight: data.maskHeight,
          deviceUsed: data.deviceUsed
        });
      } else if (data.type === 'error' && data.id === jobId) {
        cleanup();
        reject(new Error(data.message));
      }
    };

    const onErr = (err: ErrorEvent) => {
      cleanup();
      aiWorkerDisabled = true;
      reject(new Error(err.message || 'Worker error'));
    };

    worker.addEventListener('message', onMsg);
    worker.addEventListener('error', onErr);
    worker.postMessage(
      {
        type: 'cutout',
        id: jobId,
        rgbaBuffer,
        width,
        height,
        device
      } satisfies BgWorkerRequest,
      [rgbaBuffer]
    );
  });
}

/**
 * Executa remoção de fundo por IA 100% local no navegador (custo R$ 0,00) usando
 * pipeline zero-PNG (`image/x-rgba8` + `rescale: false`) em Web Worker com multi-thread WASM/WebGPU.
 */
export async function removeBackgroundLocalAI(
  sourceDataUrl: string,
  onProgress?: BgRemovalProgressHandler
): Promise<LocalCutoutResult> {
  const cacheKey = makeCacheKey(sourceDataUrl);
  const cached = aiCutoutCache.get(cacheKey);
  if (cached) {
    onProgress?.(100, 'Pronto! Fundo removido.');
    return cached;
  }

  const totalStart = performance.now();
  onProgress?.(5, 'Preparando sua foto...');
  const prepared = await prepareRawRgbaInput(sourceDataUrl);
  const prepareMs = Math.round(performance.now() - totalStart);

  if (inFlightWarmup) {
    onProgress?.(10, 'Ativando ferramenta de recorte...');
    await inFlightWarmup;
  }

  const isCachedLocally = isEngineWarmInSession || (await hasCachedAiModel());
  const isWarmAtStart = isEngineWarmInSession;
  const preferredDevice = await resolvePreferredDevice();

  const tracker = createProgressTracker(isWarmAtStart, isCachedLocally, onProgress);
  tracker.emit(
    isWarmAtStart ? 14 : 10,
    isWarmAtStart
      ? 'Analisando a foto...'
      : isCachedLocally
      ? 'Carregando motor em cache...'
      : 'Preparando recorte automático...'
  );

  if (isWarmAtStart) {
    tracker.startStageEase(88, 0.12, 'Recortando a peça...');
  } else if (isCachedLocally) {
    tracker.startStageEase(60, 0.1, 'Ativando motor de recorte...');
  }

  const inferenceStart = performance.now();
  let alpha: Uint8Array;
  let maskWidth = prepared.width;
  let maskHeight = prepared.height;
  let deviceUsed: 'gpu' | 'cpu' = preferredDevice;

  try {
    const worker = getAiWorker();
    if (worker) {
      // Cópia de fallback apenas caso o Worker falhe após transferir o buffer
      const fallbackCopy = new Uint8Array(prepared.rgbaBuffer).slice().buffer;
      try {
        const res = await runInWorker(
          worker,
          prepared.rgbaBuffer,
          prepared.width,
          prepared.height,
          preferredDevice,
          tracker.handleLibraryProgress,
          () => tracker.startStageEase(88, 0.14, 'Recortando a peça...')
        );
        alpha = res.alpha;
        maskWidth = res.maskWidth;
        maskHeight = res.maskHeight;
        deviceUsed = res.deviceUsed;
        resolvedPreferredDevice = res.deviceUsed;
      } catch {
        aiWorkerDisabled = true;
        const mainRes = await runOnMainThread(fallbackCopy, prepared.width, prepared.height, preferredDevice, tracker);
        alpha = mainRes.alpha;
        maskWidth = mainRes.maskWidth;
        maskHeight = mainRes.maskHeight;
        deviceUsed = mainRes.deviceUsed;
      }
    } else {
      const mainRes = await runOnMainThread(prepared.rgbaBuffer, prepared.width, prepared.height, preferredDevice, tracker);
      alpha = mainRes.alpha;
      maskWidth = mainRes.maskWidth;
      maskHeight = mainRes.maskHeight;
      deviceUsed = mainRes.deviceUsed;
    }
  } finally {
    tracker.stop();
  }
  const inferenceMs = Math.round(performance.now() - inferenceStart);

  isEngineWarmInSession = true;
  if (!isCachedLocally) {
    void requestPersistentAiStorage();
  }

  tracker.emit(96, 'Dando o acabamento nas bordas...');
  const postStart = performance.now();
  const composed = composeAndTrimCutout(prepared.sourceImg, alpha, maskWidth, maskHeight, 1024);
  const postprocessMs = Math.round(performance.now() - postStart);
  const totalMs = Math.round(performance.now() - totalStart);
  const isolated = typeof self !== 'undefined' && Boolean((self as any).crossOriginIsolated);

  const result: LocalCutoutResult = {
    ...composed,
    timingsMs: {
      prepare: prepareMs,
      inference: inferenceMs,
      postprocess: postprocessMs,
      total: totalMs
    },
    crossOriginIsolated: isolated,
    deviceUsed
  };

  console.info(
    `[Decoraly AI] Recorte concluído em ${totalMs}ms (preparo: ${prepareMs}ms, inferência: ${inferenceMs}ms, pós: ${postprocessMs}ms | device: ${deviceUsed} | multi-thread: ${isolated})`
  );

  aiCutoutCache.set(cacheKey, result);
  tracker.emit(100, 'Pronto! Fundo removido com sucesso.');
  return result;
}

async function runOnMainThread(
  rgbaBuffer: ArrayBuffer,
  width: number,
  height: number,
  preferredDevice: 'gpu' | 'cpu',
  tracker: ReturnType<typeof createProgressTracker>
): Promise<{ alpha: Uint8Array; maskWidth: number; maskHeight: number; deviceUsed: 'gpu' | 'cpu' }> {
  const { removeBackground } = await import('@imgly/background-removal');
  const inputBlob = new Blob([new Uint8Array(rgbaBuffer)], {
    type: `image/x-rgba8;width=${width};height=${height}`
  });

  const runOnce = async (device: 'gpu' | 'cpu') => {
    const outBlob = await removeBackground(inputBlob, {
      model: 'isnet_quint8',
      device,
      rescale: false,
      output: { format: 'image/x-rgba8', quality: 0.9 },
      progress: tracker.handleLibraryProgress
    });
    const wMatch = (outBlob.type || '').match(/width=(\d+)/i);
    const hMatch = (outBlob.type || '').match(/height=(\d+)/i);
    const outRgba = new Uint8Array(await outBlob.arrayBuffer());
    return {
      alpha: extractAlphaFromRgba(outRgba),
      maskWidth: wMatch ? Number(wMatch[1]) : width,
      maskHeight: hMatch ? Number(hMatch[1]) : height,
      deviceUsed: device
    };
  };

  try {
    return await runOnce(preferredDevice);
  } catch {
    if (preferredDevice === 'gpu') {
      resolvedPreferredDevice = 'cpu';
      return await runOnce('cpu');
    }
    throw new Error('Falha ao executar recorte neural no dispositivo.');
  }
}
