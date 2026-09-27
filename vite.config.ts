import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { handleApiRequest } from './server/api.mjs'

/**
 * Serve the local measurement API from the dev server.
 *
 * Same handlers the standalone server uses, so `npm run dev` and `npm run serve` cannot drift
 * apart. Registered before Vite's own middlewares; anything that is not `/api/*` falls straight
 * through to Vite.
 */
function localMeasurementService(): Plugin {
  return {
    name: 'modelpulse-local-measurement',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void handleApiRequest(req, res).then(
          (handled) => {
            if (!handled) next()
          },
          (err) => next(err)
        )
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load *every* variable from .env, not just the VITE_-prefixed ones. Provider keys live here so
  // the measurement service can use them server-side; they are never referenced as
  // `import.meta.env.*`, so nothing below leaks into the browser bundle.
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value
  }

  return {
    plugins: [react(), localMeasurementService()]
  }
})
