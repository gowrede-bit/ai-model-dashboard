import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * The server-render build for the landing.
 *
 * Kept separate from `vite.config.ts` so it has no dev-server middleware, no `index.html`
 * transforms and no copy of `public/` — this build only needs the component tree and its imports.
 * `scripts/prerender-pages.mjs` imports the emitted `dist-ssr/entry-server.js` and injects the
 * result into `dist/index.html`.
 */
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
    rollupOptions: {
      output: { entryFileNames: 'entry-server.js' }
    }
  }
})