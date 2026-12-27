import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // scripts/build-pages.mjs reads which files each page is made of out of the manifest
  build: { manifest: true },
})
