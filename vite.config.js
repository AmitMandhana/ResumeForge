import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['mammoth', 'pdfjs-dist'],
    exclude: [],
  },
  resolve: {
    alias: {
      // Force mammoth to use browser build
      mammoth: 'mammoth/mammoth.browser.min.js',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          pdfjs: ['pdfjs-dist'],
          ai: ['@google/generative-ai'],
        },
      },
    },
  },
});
