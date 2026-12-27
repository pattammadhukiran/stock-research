import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import path from 'node:path'

// SINGLE=1 npm run build -> one self-contained index.html (used for the preview page)
export default defineConfig({
  // Relative asset paths, so the same build works at a domain root or under /stock-research/ (GitHub Pages).
  base: './',
  plugins: [react(), ...(process.env.SINGLE ? [viteSingleFile()] : [])],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  build: { outDir: process.env.SINGLE ? 'dist-single' : 'dist' },
})
