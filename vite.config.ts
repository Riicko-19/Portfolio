import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// Static site. `base` is overridable so the same build works at a domain root
// (Vercel/Netlify) or under a GitHub Pages sub-path: VITE_BASE=/repo-name/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      // Two entries. `404.html` at the root of the output is the convention
      // Netlify, Vercel and GitHub Pages all serve for an unmatched path, so
      // one file covers every host without a redirect rule.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
      },
    },
  },
})
