import { StrictMode, Suspense } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// The base layer only: the reset, the document defaults, the focus ring, the accessibility
// helpers and the shared button. The dashboard's own 200 kB of stylesheet is imported by
// `App.tsx`, so the landing page and the content pages do not pay for a catalogue grid they
// never draw.
import './styles/base.css'
import { LandingPage } from './components/LandingPage'
import {
  ApiPlanRoute,
  AuditRoute,
  BestRoute,
  PriceIndexRoute,
  DashboardRoute,
  StatusRoute,
  FreeTiersRoute,
  SubscriptionsRoute,
  RateLimitsRoute,
  LegalRoute,
  NotFoundRoute,
  ProviderRoute,
  RadarRoute,
  KnownModelsRoute
} from './lazyRoutes'
import { isForcedIntro, shouldSkipLanding } from './services/landingVisit'
import { installErrorReporter } from './services/errorReporter'
import { track } from './services/analytics'
import { APP_PATH, isLandingPath } from './services/siteRoutes'
import { bootstrapAuth } from './services/authStore'

/**
 * The dashboard and the content pages are loaded when their route is reached.
 *
 * ## Why the landing does not get the dashboard
 *
 * The landing page is the first thing a stranger sees, and it used to download the entire
 * dashboard to show it: a 553 kB bundle, of which the landing used almost none. Lighthouse
 * measured it as 281 kB of unused JavaScript and a 6.3s Largest Contentful Paint, because the
 * browser was parsing and executing a dashboard it would not show for another twelve seconds.
 *
 * ## Why the content pages wait too
 *
 * Their content is **prerendered into the HTML**, so a crawler and a reader without JavaScript
 * get the whole page. The React version replaces that content when it arrives — and a
 * prerendered page that is already readable does not need the page's JavaScript to become
 * readable. It only needs it to become interactive.
 *
 * So the content pages load their component in the background while the static text is already
 * on screen, rather than blanking it to show a spinner first.
 *
 * A reader who opens `/app` sees the boot frame immediately: the static markup in
 * `index.html` paints before any JavaScript runs, and the dashboard replaces it a moment later.
 */
if (import.meta.env.DEV) {
  // Dynamic on purpose: the validator imports the whole catalogue, and a static import here would
  // keep it in the production entry chunk even though this branch is stripped. Development still
  // validates the seed data before the first render.
  void import('./data/validateSeedData').then(({ validateSeedData }) => validateSeedData())
}

// Report what broke, to this site and nowhere else. Installed before the page renders so an
// error during the first paint is caught rather than lost.
installErrorReporter()

/**
 * One bundle, several documents.
 *
 * `/` is the landing, `/app` is the dashboard, and the generated provider, best-list, legal,
 * model and comparison paths are read-only content pages. The split happens before React mounts
 * so the landing never starts the dashboard's telemetry sweep, a content page does not mount a
 * catalogue it is not using, and an unknown path gets the 404 document instead of a silent
 * catalogue.
 */
const pathname = window.location.pathname
const rootParams = new URLSearchParams(window.location.search)
// `?intro=1` is the deliberate way back to the landing after the first visit. It must win over
// both the legacy-query redirect and the returning-visitor shortcut.
const forceIntro = isForcedIntro(window.location.search)
const legacyRootView =
  !forceIntro && isLandingPath(pathname) && ['tab', 'model', 'compare'].some((key) => rootParams.has(key))
const returningVisitor = !legacyRootView && shouldSkipLanding(pathname, window.location.search)

if (legacyRootView) {
  /*
   * The app used to live at `/?tab=…&model=…`. Those links exist in bookmarks, old prerendered
   * pages and copied addresses, so they must not land on marketing copy with the view dropped.
   * Only the three view keys redirect: a campaign URL such as `/?utm_source=…` is a landing
   * address and must stay on the landing.
   * `replace` rather than `assign` keeps the obsolete URL out of the back stack.
   *
   * The server sends the same redirect before the bundle loads; this is the development-server
   * path and a fallback for static hosts that cannot express it.
   */
  window.location.replace(`/app${window.location.search}${window.location.hash}`)
} else if (returningVisitor) {
  /*
   * The landing is an introduction, not a destination. A browser that has already seen it goes
   * straight to the dashboard, carrying any campaign query so attribution is not lost.
   *
   * `index.html` runs the same check before this bundle so the returning visitor does not see
   * the landing's boot frame and then the app's. This path remains the development-server and
   * no-inline-script fallback.
   */
  window.location.replace(`${APP_PATH}${window.location.search}${window.location.hash}`)
} else if (isLandingPath(pathname)) {
  /*
   * The landing needs neither the router nor the catalogue. `resolveSiteRoute` imports the whole
   * directory data — including the 231 kB model catalogue — to validate model and comparison
   * paths. Rendering the landing before that import keeps it off the first bundle; the landing
   * tracks its own page view, so there is nothing else here to do.
   *
   * The production HTML already contains the server-rendered landing (see entry-server.tsx and
   * prerender-pages.mjs), so hydrate it when it is there. `createRoot` clears the container and
   * would throw that first paint away; `hydrateRoot` keeps it and attaches the handlers.
   */
  const rootElement = document.getElementById('root')!
  const landing = (
    <StrictMode>
      <LandingPage />
    </StrictMode>
  )
  if (rootElement.childElementCount > 0) {
    hydrateRoot(rootElement, landing)
  } else {
    createRoot(rootElement).render(landing)
  }
} else {
  void (async () => {
    const { resolveSiteRoute } = await import('./services/routeResolution')
    const route = resolveSiteRoute(pathname)

    if (route.kind === 'app') {
      // Start resolving the stored session before React mounts, so the header does not have to
      // show a "checking" placeholder for a full round trip after the first paint. Content pages
      // and the landing have no account control and do not need the request.
      bootstrapAuth()
    }

    /**
     * `/app` is a tool, not a page to rank.
     *
     * The root's canonical and social tags belong to the landing. A crawler that reaches `/app`
     * directly should not index a second copy of the product, so the dashboard carries its own
     * title and a noindex hint. Prerendered model and comparison pages keep the metadata the
     * build wrote for them; this only touches the exact dashboard path.
     */
    if (pathname.replace(/\/+$/, '') === '/app') {
      document.title = 'Live dashboard — ModelPulse AI'
      if (!document.querySelector('meta[name="robots"]')) {
        const robots = document.createElement('meta')
        robots.name = 'robots'
        robots.content = 'noindex,follow'
        document.head.appendChild(robots)
      }
    }

    let page
    switch (route.kind) {
      case 'landing':
        page = <LandingPage />
        break
      case 'legal':
        page = <LegalRoute slug={route.slug} />
        break
      case 'provider':
        page = <ProviderRoute page={route.page} />
        break
      case 'best':
        page = <BestRoute topic={route.topic} />
        break
      case 'directory':
        page =
          route.slug === 'deprecations' ? (
            <RadarRoute />
          ) : route.slug === 'free-tiers' ? (
            <FreeTiersRoute />
          ) : route.slug === 'subscriptions' ? (
            <SubscriptionsRoute />
          ) : route.slug === 'rate-limits' ? (
            <RateLimitsRoute />
          ) : route.slug === 'api' ? (
            <ApiPlanRoute />
          ) : route.slug === 'audit' ? (
            <AuditRoute />
          ) : route.slug === 'known-models' ? (
            <KnownModelsRoute />
          ) : (
            <PriceIndexRoute />
          )
        break
      case 'status':
        page = <StatusRoute />
        break
      case 'notFound':
        page = <NotFoundRoute pathname={pathname} />
        break
      case 'app':
        page = <DashboardRoute />
        break
    }

    // One page view per resolved surface. Redirects return before this point, so the destination
    // records its own view rather than the address that was left behind. The landing records its
    // own view in `LandingPage`, so skip it here rather than counting it twice.
    if (route.kind !== 'landing') {
      track('page_view', {
        surface: route.kind === 'directory' ? `directory:${route.slug}` : route.kind
      })
    }

    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        {/* The dashboard's own boot frame stays up until the dashboard takes its place.
            The static frame in `index.html` is painted before any JavaScript runs, so the
            reader sees the brand and the startup log immediately. Without this boundary React
            would clear the root the moment it mounted, and the frame would vanish into a
            blank gap for as long as the dashboard chunk took to arrive. */}
        <Suspense fallback={null}>{page}</Suspense>
      </StrictMode>,
    )
  })()
}
