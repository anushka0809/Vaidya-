import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@css': resolve(__dirname, 'src/css'),
      '@js': resolve(__dirname, 'src/js'),
      '@components': resolve(__dirname, 'src/components'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        welcome: resolve(__dirname, 'welcome/index.html'),
        heatmap: resolve(__dirname, 'heatmap/index.html'),
        nurse: resolve(__dirname, 'nurse/index.html'),
        livefeed: resolve(__dirname, 'livefeed/index.html'),
        vapi: resolve(__dirname, 'vapi/index.html'),
      },
    },
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 3000,
    open: '/',
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
