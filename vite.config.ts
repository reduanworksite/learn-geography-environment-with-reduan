import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// GitHub Pages-ready: relative base so the built site works under any sub-path.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
