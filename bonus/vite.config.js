import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the build working on Vercel, Netlify and GitHub Pages sub-paths
export default defineConfig({
  plugins: [react()],
  base: './',
})
