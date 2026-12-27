import { defineConfig } from 'vite';

// The service worker is built on its own: one self-contained file at the root of the site.
export default defineConfig({
  publicDir: false,
  build: {
    emptyOutDir: false,
    lib: { entry: 'src/sw.ts', formats: ['iife'], name: 'sw', fileName: () => 'sw.js' },
  },
});
