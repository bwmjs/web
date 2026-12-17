import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'node:crypto': fileURLToPath(new URL('./src/sha256.js', import.meta.url)),
      sharp: fileURLToPath(new URL('./src/canvas-image.js', import.meta.url)),
    },
  },
  optimizeDeps: { exclude: ['bwm'] },
});
