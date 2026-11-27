import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Copia offline: un solo index.html que abre con doble clic (file://), sin servidor ni red.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: { outDir: 'dist-offline', chunkSizeWarningLimit: 1500 },
})
