import { defineConfig } from 'vite';

// KnightJoy landing — pure static site (vanilla JS + Canvas, no runtime dependencies).
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2020',
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
