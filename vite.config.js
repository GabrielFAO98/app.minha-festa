import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import enhanceRealismHandler from './api/enhance-realism.js';

function decoralyLocalApiPlugin() {
  const attachMiddleware = (server) => {
    server.middlewares.use('/api/enhance-realism', async (req, res) => {
      await enhanceRealismHandler(req, res);
    });
  };

  return {
    name: 'decoraly-local-api',
    configureServer: attachMiddleware,
    configurePreviewServer: attachMiddleware
  };
}

/**
 * Injeta no dist/sw.js apenas a lista leve do App Shell (HTML, CSS, JS principais e ícones),
 * excluindo binários ONNX/WASM (~24 MB) e fotos do catálogo (~24 MB) para que continuem sob demanda.
 */
function decoralyPwaShellPlugin() {
  let outDir = 'dist';

  return {
    name: 'decoraly-pwa-shell',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    writeBundle(_options, bundle) {
      const swPath = path.resolve(process.cwd(), outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const shellAssets = new Set([
        '/',
        '/index.html',
        '/manifest.json',
        '/favicon.svg',
        '/logo-decoraly.png',
        '/pwa-icon-512.png'
      ]);

      for (const fileName of Object.keys(bundle)) {
        const normalized = fileName.replace(/\\/g, '/');
        if (!normalized.startsWith('assets/')) continue;
        // Exclui ONNX Runtime / WASM / Worker de IA do precache inicial
        if (/^assets\/ort/i.test(normalized)) continue;
        if (/\.wasm$/i.test(normalized)) continue;
        if (/bg-remover\.worker/i.test(normalized)) continue;
        if (/\.map$/i.test(normalized)) continue;
        shellAssets.add(`/${normalized}`);
      }

      const sortedAssets = Array.from(shellAssets).sort();
      const versionHash = crypto
        .createHash('sha256')
        .update(sortedAssets.join('|'))
        .digest('hex')
        .slice(0, 10);

      let swSource = fs.readFileSync(swPath, 'utf8');
      swSource = swSource
        .replace('__DECORALY_SHELL_VERSION__', versionHash)
        .replace('/*__DECORALY_SHELL_ASSETS__*/[]', JSON.stringify(sortedAssets));

      fs.writeFileSync(swPath, swSource, 'utf8');
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  const crossOriginHeaders = {
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Resource-Policy': 'same-origin'
  };

  return {
    server: {
      port: 3000,
      open: false,
      host: true,
      headers: crossOriginHeaders
    },
    preview: {
      headers: crossOriginHeaders
    },
    plugins: [decoralyLocalApiPlugin(), decoralyPwaShellPlugin()],
    worker: {
      format: 'es'
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/konva')) return 'vendor-konva';
            if (id.includes('node_modules/dexie')) return 'vendor-dexie';
            return undefined;
          }
        }
      }
    }
  };
});
