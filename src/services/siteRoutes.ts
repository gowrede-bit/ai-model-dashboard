/**
 * The two top-level surfaces: the marketing landing page and the live dashboard.
 *
 * They are separate paths because they are separate jobs. `/` has to explain the product to a
 * stranger in one screen; `/app` is a dense measurement surface that assumes the reader already
 * knows why they came. Serving both from `/` made the first screen a boot log and an empty
 * catalogue, which is the one thing a first-time visitor cannot use.
 *
 * Model, comparison and legal pages keep their own paths and are handled by their own readers.
 * `isLandingPath` deliberately matches only the root: an unknown or stale path should fall
 * through to the app, which already knows how to ignore what it does not recognise.
 */
export const LANDING_PATH = '/';
export const APP_PATH = '/app';

/**
 * Whether a pathname is the landing page.
 *
 * `''` is the value `currentPathname()` returns during server rendering, and it means the root
 * in that context — the same reason the app's existing deep-link reader treats it as a default.
 */
export function isLandingPath(pathname: string): boolean {
  return pathname === '' || pathname === LANDING_PATH;
}

/** The dashboard path with an optional tab, e.g. `/app?tab=compare`. */
export function appPath(tab?: string): string {
  return tab ? `${APP_PATH}?tab=${encodeURIComponent(tab)}` : APP_PATH;
}
