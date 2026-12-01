import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: { main: 'index.html', demo: 'demo.html' },
    },
  },
  // demo.js mengimpor script Python teman (?raw) dari folder di luar src.
  server: { fs: { allow: ['.'] } },
});
