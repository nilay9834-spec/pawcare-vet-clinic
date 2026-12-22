import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import path from 'node:path';
import { readFileSync } from 'node:fs';

// Lets the browser start downloading the hero photo while the scripts are still loading.
const preloadHero = () => ({
  name: 'preload-hero',
  transformIndexHtml() {
    try {
      const snap = JSON.parse(readFileSync(path.resolve(__dirname, 'src/lib/snapshot.json'), 'utf8'));
      const href = snap?.settings?.heroImage;
      return href ? [{ tag: 'link', attrs: { rel: 'preload', as: 'image', href, fetchpriority: 'high' }, injectTo: 'head' as const }] : [];
    } catch { return []; }
  },
});

export default defineConfig({
  plugins: [tanstackRouter({ target: 'react', autoCodeSplitting: true }), react(), preloadHero()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: {
    port: 5173,
    // In development, /api calls go to the local backend.
    proxy: { '/api': 'http://localhost:4000' },
  },
});
