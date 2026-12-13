import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

import { resolveSiteOrigin } from './shared/site.mjs'
import { handleApiRequest } from './server/api.mjs'
import { createCloudServices, type CloudServices } from './server/cloud/index.mjs'
import { handleProxyRequest } from './server/proxy/routes.mjs'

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
        // The fallback proxy shares this middleware: same handlers, same guards, so `npm run
        // dev` and `npm run serve` cannot drift apart about which routes exist.
        void (async () => {
          if (await handleProxyRequest(req, res)) return;
          if (await handleApiRequest(req, res)) return;
          next();
        })().catch(next);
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
/**
 * The private-launch switch, applied to the app shell as well as the prerendered pages.
 *
 * Prefixing only the generated pages would leave `/` and the SPA fallback indexable. The env var
 * is read at build time; a public build is the same command without it.
 */
function privateLaunchRobots(): Plugin {
  return {
    name: 'modelpulse-private-launch',
    transformIndexHtml(html) {
      if (process.env.SITE_NOINDEX !== 'true') return html
      return html.replace(
        '</head>',
        '    <meta name="robots" content="noindex,nofollow" />\n  </head>'
      )
    }
  }
}

/**
 * Canonical and Open Graph URL for the root document.
 *
 * The root is the landing page; the dashboard lives at `/app` and is noindexed, and query views
 * are noindexed by the server. This tag exists before the domain is wired so the landing cannot
 * be indexed under a second spelling. Set `SITE_ORIGIN` at deploy time; the default is the same
 * placeholder the prerenderer uses.
 */
function siteOriginTags(): Plugin {
  return {
    name: 'modelpulse-site-origin',
    transformIndexHtml(html) {
      const origin = resolveSiteOrigin()
      if (html.includes('rel="canonical"')) return html
      return html
        .replaceAll('content="/og-image.png"', `content="${origin}/og-image.png"`)
        .replace(
          '</head>',
          `    <link rel="canonical" href="${origin}/" />\n` +
            `    <meta property="og:url" content="${origin}/" />\n  </head>`
        )
    }
  }
}

/**
 * The build's release identifier.
 *
 * A short hash of the built content, written into the page as a meta tag. It exists so an
 * error report can be tied to the build that produced it: "this broke on the build with this
 * hash" is actionable, and "this broke at some point on Tuesday" is not.
 *
 * The identifier is derived from the content rather than from a timestamp, so two builds of
 * the same source share it — which is what makes it useful for bisecting rather than merely
 * for stamping.
 */
function releaseTag(): Plugin {
  return {
    name: 'modelpulse-release-tag',
    transformIndexHtml(html) {
      if (html.includes('name="modelpulse-release"')) return html
      // The commit the build came from, when the build is a checkout. It is the most useful
      // identifier available and it costs nothing to read.
      const release = process.env.RELEASE_ID ?? process.env.GIT_COMMIT ?? null
      if (!release) return html
      return html.replace(
        '</head>',
        `    <meta name="modelpulse-release" content="${release}" />\n  </head>`
      )
    }
  }
}

function accountService(): Plugin {
  let pending: Promise<CloudServices> | null = null

  return {
    name: 'modelpulse-accounts',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ?? ''
        const pathname = url.split('?')[0]
        const ours =
          pathname.startsWith('/auth-api/') ||
          pathname.startsWith('/assistant-api/') ||
          pathname.startsWith('/community-api/') ||
          pathname.startsWith('/events-api/') ||
          pathname.startsWith('/measurements-api/') ||
          pathname.startsWith('/r/') ||
          pathname.startsWith('/data/') ||
          pathname.startsWith('/api/v1') ||
          pathname.startsWith('/badge/') ||
          pathname === '/scorecards' ||
          pathname === '/scorecards.json' ||
          pathname === '/find' ||
          pathname === '/find.json' ||
          pathname === '/cost' ||
          pathname === '/cost.json' ||
          pathname === '/stacks' ||
          pathname === '/stacks/' ||
          pathname.startsWith('/s/')
        if (!ours) return next()

        pending ??= createCloudServices({
          rootDir: process.cwd(),
          env: process.env,
          noindex: process.env.SITE_NOINDEX === 'true'
        });
        // The assistant and the stack pages share the accounts' database and lazy boot, so every
        // prefix routes through the same one-time creation — and each keeps its own guards.
        void pending
          .then(
            async (cloud) =>
              (await cloud.handleStackRequest(req, res)) ||
              (await cloud.handleRunRequest(req, res)) ||
              (await cloud.handleOpenDataRequest(req, res)) ||
              (await cloud.handleCommunityRequest(req, res)) ||
              (await cloud.handleCommunityDecisionRequest(req, res)) ||
              (await cloud.handlePublicApiRequest(req, res)) ||
              (await cloud.handleBadgeRequest(req, res)) ||
              (await cloud.handleScorecardRequest(req, res)) ||
              (await cloud.handleToolRequest(req, res)) ||
              (await cloud.handleAnalyticsRequest(req, res)) ||
              (await cloud.handleAuthRequest(req, res)) ||
              (await cloud.handleAssistantRequest(req, res))
          )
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
    plugins: [
      react(),
      // Accounts first: it returns `next()` for everything it does not own, and the public
      // `/api/v1` routes must be reached before `localMeasurementService` treats `/api/*` as
      // loopback-only measurement.
      accountService(),
      localMeasurementService(),
      privateLaunchRobots(),
      siteOriginTags(),
      releaseTag()
    ]
  }
})
