import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    cssMinify: false,
    modulePreload: false,
    // Thám tử 3D (three.js) là entry riêng, tên cố định, để bundle chính không
    // cần import.meta: index.html ở thư mục gốc nạp bundle bằng <script defer>.
    rolldownOptions: {
      input: { index: 'index.html', detective3d: 'src/landing/detective3d.ts' },
      preserveEntrySignatures: 'exports-only',
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'detective3d' ? 'assets/detective3d.js' : 'assets/[name]-[hash].js',
      },
    },
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true, headers: { 'Cache-Control': 'no-store' } },
});
