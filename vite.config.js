import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Two pages: the landing (index.html) and the app (app/index.html). base './' so GitHub Pages works under /reelampago/.
export default defineConfig({
  base: './',
  worker: { format: 'es' },
  build: {
    target: 'es2022', outDir: 'dist', assetsInlineLimit: 0,
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), app: resolve(import.meta.dirname, 'app/index.html') } },
  },
});
