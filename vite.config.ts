/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the build works from a sub-path such as GitHub Pages (/pdf-sign-studio/).
export default defineConfig({
   base: './',
   plugins: [react()],
   build: {
      rollupOptions: {
         output: {
            // pdf.js is large and changes rarely: give it its own cacheable chunk.
            manualChunks: (id) => (id.includes('pdfjs-dist') ? 'pdfjs' : undefined),
         },
      },
   },
   test: {
      environment: 'node',
   },
});
