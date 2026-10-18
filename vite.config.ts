import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { handleApiRequest } from './server/api.mjs'
import { createCloudServices, type CloudServices } from './server/cloud/index.mjs'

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

/**
 * Serve the account API from the dev server too.
 *
 * `npm start` is the real deployment, but signing in while iterating on the UI is the whole
 * reason this feature is testable at all — and the dev server is where the UI gets built. The
 * services are created lazily on the first `/auth-api` request, so `npm run dev` still starts
 * instantly and never opens the database for a session that only reads the catalogue.
 *
 * Both entry points share `server/data/modelpulse.db`, deliberately: an account created under
 * `npm run dev` is the same account `npm start` signs in.
 */
function accountService(): Plugin {
  let pending: Promise<CloudServices> | null = null

  return {
    name: 'modelpulse-accounts',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/auth-api/') && !req.url?.startsWith('/assistant-api/')) return next()

        pending ??= createCloudServices({ rootDir: process.cwd(), env: process.env });
        // The assistant shares the accounts' database and lazy boot, so both prefixes route
        // through the same one-time creation — and each keeps its own guards. Accounts answer
        // first, `/auth-api/*` and `/assistant-api/*` never overlap.
        void pending
          .then(async (cloud) => (await cloud.handleAuthRequest(req, res)) || (await cloud.handleAssistantRequest(req, res)))
          .then(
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
    plugins: [react(), localMeasurementService(), accountService()]
  }
})
