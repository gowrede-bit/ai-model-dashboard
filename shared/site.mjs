/**
 * Where the site lives.
 *
 * ## Why the placeholder is `.invalid`
 *
 * The origin used to default to `https://modelpulse.ai` — a real, registered domain that
 * belongs to somebody else. A build that shipped without `SITE_ORIGIN` set would therefore
 * put that stranger's host into every canonical tag, every sitemap entry, every `llms.txt`
 * link and every Open Graph URL, and then tell a search engine that 193 pages of ModelPulse
 * live at a site the project does not control.
 *
 * `.invalid` is reserved by RFC 2606. It can never be registered, never resolved, and never
 * bought by anyone — including us. A build that forgets to set its origin now produces
 * documents that are *obviously* wrong rather than documents that are confidently wrong,
 * and `scripts/check-deploy-origin.mjs` refuses to let one go live.
 *
 * ## Why one resolver
 *
 * Five files needed this value and each had its own copy of the default. Five copies is
 * five chances to disagree about where the site lives, and a disagreement here is invisible
 * until a crawler acts on it. They all read this module now.
 *
 * It lives in `shared/` for the same reason the ping-target table does: the build scripts
 * run it under bare `node`, and `vite.config.ts` imports it while configuring the bundler.
 */

/** The origin used when nothing else is known. Reserved; never resolvable. */
export const PLACEHOLDER_ORIGIN = 'https://modelpulse.invalid';

/** The origin the local server answers on. */
export const LOCAL_ORIGIN = 'http://127.0.0.1:4173';

/**
 * The origin this build is for.
 *
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string} The origin, without a trailing slash.
 */
export function resolveSiteOrigin(env = process.env) {
  const raw = (env.SITE_ORIGIN ?? '').trim();
  return (raw || PLACEHOLDER_ORIGIN).replace(/\/+$/, '');
}

/** Is this the placeholder — a build that never learned where it lives? */
export function isPlaceholderOrigin(origin) {
  return origin.replace(/\/+$/, '') === PLACEHOLDER_ORIGIN;
}

/** Is this the local server — a build that was never deployed? */
export function isLocalOrigin(origin) {
  const host = origin.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  return host === '127.0.0.1' || host === 'localhost' || host === '[::1]';
}

/**
 * The reason a build may not go live, or null when it may.
 *
 * @param {string} origin
 * @returns {string|null}
 */
export function deploymentBlocker(origin) {
  if (isPlaceholderOrigin(origin)) {
    return (
      'the origin is still the placeholder — set SITE_ORIGIN to the real host before building'
    );
  }
  if (isLocalOrigin(origin)) {
    return 'the origin is the local server — set SITE_ORIGIN to the real host before building';
  }
  if (!origin.startsWith('https://')) {
    return `the origin is not https (${origin}) — the site's own HSTS and upgrade-insecure-requests rules would be pointless`;
  }
  return null;
}
