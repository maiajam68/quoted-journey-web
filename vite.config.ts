import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    // Plain, stable file names, so the service worker knows what to keep for offline use.
    rollupOptions: { output: { entryFileNames: 'assets/app.js', assetFileNames: 'assets/app[extname]' } },
  },
});
