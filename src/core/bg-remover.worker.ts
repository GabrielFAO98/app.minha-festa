import { preload, removeBackground } from '@imgly/background-removal';
import { extractAlphaFromRgba } from './alpha-mask-utils';

export interface BgWorkerRequest {
  type: 'preload' | 'cutout';
  id?: number;
  rgbaBuffer?: ArrayBuffer;
  width?: number;
  height?: number;
  device: 'gpu' | 'cpu';
}

export type BgWorkerResponse =
  | { type: 'preloaded'; device: 'gpu' | 'cpu' }
  | { type: 'progress'; id: number; key: string; current: number; total: number }
  | { type: 'device-fallback'; id: number; device: 'cpu' }
  | {
      type: 'result';
      id: number;
      alphaBuffer: ArrayBuffer;
      maskWidth: number;
      maskHeight: number;
      deviceUsed: 'gpu' | 'cpu';
    }
  | { type: 'error'; id: number; message: string };

function buildBaseConfig(device: 'gpu' | 'cpu') {
  return {
    model: 'isnet_quint8' as const,
    device,
    // Pula o 2º resize bilinear em JS puro (a máscara 1024x1024 é aplicada via Canvas GPU na foto original)
    rescale: false,
    // Elimina codificação PNG intermediária dentro do Worker
    output: { format: 'image/x-rgba8' as const, quality: 0.9 }
  };
}

function parseDimensionsFromMime(mime: string, fallbackW: number, fallbackH: number): { width: number; height: number } {
  const wMatch = mime.match(/width=(\d+)/i);
  const hMatch = mime.match(/height=(\d+)/i);
  return {
    width: wMatch ? Number(wMatch[1]) : fallbackW,
    height: hMatch ? Number(hMatch[1]) : fallbackH
  };
}

async function runAndExtractAlpha(
  inputBlob: Blob,
  device: 'gpu' | 'cpu',
  progressHandler: (key: string, current: number, total: number) => void,
  fallbackW: number,
  fallbackH: number
): Promise<{ alpha: Uint8Array; maskWidth: number; maskHeight: number }> {
  const outputBlob = await removeBackground(inputBlob, {
    ...buildBaseConfig(device),
    progress: progressHandler
  });

  const dims = parseDimensionsFromMime(outputBlob.type || '', fallbackW, fallbackH);
  const rgbaBytes = new Uint8Array(await outputBlob.arrayBuffer());
  const alpha = extractAlphaFromRgba(rgbaBytes);

  return {
    alpha,
    maskWidth: dims.width,
    maskHeight: dims.height
  };
}

const workerSelf = self as unknown as {
  postMessage(message: BgWorkerResponse, transfer?: Transferable[]): void;
};

self.addEventListener('message', async (event: MessageEvent<BgWorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'preload') {
    try {
      await preload(buildBaseConfig(msg.device));
      workerSelf.postMessage({ type: 'preloaded', device: msg.device });
    } catch {
      // Pré-aquecimento silencioso: falha não impede execução posterior
    }
    return;
  }

  if (msg.type === 'cutout' && msg.id !== undefined && msg.rgbaBuffer && msg.width && msg.height) {
    const id = msg.id;
    const width = msg.width;
    const height = msg.height;
    const inputBlob = new Blob([new Uint8Array(msg.rgbaBuffer)], {
      type: `image/x-rgba8;width=${width};height=${height}`
    });

    const progressHandler = (key: string, current: number, total: number) => {
      workerSelf.postMessage({
        type: 'progress',
        id,
        key,
        current,
        total
      });
    };

    try {
      const { alpha, maskWidth, maskHeight } = await runAndExtractAlpha(
        inputBlob,
        msg.device,
        progressHandler,
        width,
        height
      );
      const alphaBuffer = alpha.buffer as ArrayBuffer;
      workerSelf.postMessage(
        {
          type: 'result',
          id,
          alphaBuffer,
          maskWidth,
          maskHeight,
          deviceUsed: msg.device
        },
        [alphaBuffer]
      );
    } catch {
      if (msg.device === 'gpu') {
        try {
          workerSelf.postMessage({ type: 'device-fallback', id, device: 'cpu' });
          const { alpha, maskWidth, maskHeight } = await runAndExtractAlpha(
            inputBlob,
            'cpu',
            progressHandler,
            width,
            height
          );
          const alphaBuffer = alpha.buffer as ArrayBuffer;
          workerSelf.postMessage(
            {
              type: 'result',
              id,
              alphaBuffer,
              maskWidth,
              maskHeight,
              deviceUsed: 'cpu'
            },
            [alphaBuffer]
          );
          return;
        } catch (cpuErr: any) {
          workerSelf.postMessage({
            type: 'error',
            id,
            message: cpuErr?.message || 'Falha ao executar recorte neural no dispositivo.'
          });
          return;
        }
      }
      workerSelf.postMessage({
        type: 'error',
        id,
        message: 'Falha ao executar recorte neural no dispositivo.'
      });
    }
  }
});
