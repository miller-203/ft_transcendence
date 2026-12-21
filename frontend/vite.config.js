import process from 'node:process'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const target = process.env.API_PROXY_TARGET

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    manifest: 'vite-manifest.json',
  },
  server: {
    proxy: target ? { '/api': target, '/uploads': target } : undefined,
  },
})
