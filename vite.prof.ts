import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Production build with the app's dev-only profiling hooks (window.__stage/__gl/__scene) left in,
// so a puppeteer harness can read the renderer. Not used by the app itself.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  define: { 'import.meta.env.DEV': 'true' },
  build: { outDir: 'dist/__prof', emptyOutDir: true, minify: true },
})
