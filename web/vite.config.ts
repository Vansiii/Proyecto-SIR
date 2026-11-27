/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './', // rutas relativas: funciona offline y en subcarpetas
  test: { include: ['src/**/*.test.ts'] },
})
