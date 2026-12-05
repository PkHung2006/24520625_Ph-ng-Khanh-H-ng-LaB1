import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

function previewGzipPlugin() {
  return {
    name: 'preview-gzip-compression',
    configurePreviewServer(server) {
      const distDir = path.resolve(server.config.root, server.config.build.outDir);

      server.middlewares.use((req, res, next) => {
        const acceptEncoding = req.headers['accept-encoding'] || '';
        if (!acceptEncoding.includes('gzip') || !req.url) {
          return next();
        }

        const cleanUrl = req.url.split('?')[0];
        const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
        const filePath = path.join(distDir, relPath);
        const ext = path.extname(filePath);

        if (!MIME_TYPES[ext] || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          return next();
        }

        const raw = fs.readFileSync(filePath);
        const compressed = zlib.gzipSync(raw);

        res.setHeader('Content-Type', MIME_TYPES[ext]);
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        if (cleanUrl.startsWith('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
        res.end(compressed);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), previewGzipPlugin()],
  test: {
    environment: 'jsdom',
  },
});
