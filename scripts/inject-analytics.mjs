#!/usr/bin/env node
/**
 * Cloudflare Web Analytics, injected at build time — and only once there is a public address
 * to measure.
 *
 * ## Why this is a build step and not a script in the source
 *
 * The site's position is that **no third-party request** goes out from a reader's browser unless
 * the reader is on the published site and analytics was deliberately enabled. Injecting the
 * beacon from source would send page-view data from the Tailscale address, from the dev server
 * and from the Mac's build — none of which is a fact about a reader.
 *
 * So the beacon is added only when **both** of these are true:
 *
 * - `CLOUDFLARE_ANALYTICS_TOKEN` is set (the token Cloudflare issues for the domain);
 * - `SITE_ORIGIN` is the production domain — not the placeholder, not localhost, not the
 *   Tailscale address.
 *
 * If either is missing, the document is left exactly as it was, and no third-party request
 * happens at all.
 *
 * ## What Cloudflare Web Analytics is
 *
 * Free, **cookieless**, no personal data and no fingerprinting: it reports aggregate page views
 * and referrers, not individuals. That is the whole reason it was chosen over a session-recording
 * or user-tracking product — it fits the site's own rule that nothing about a reader is
 * identifiable, and it costs nothing.
 *
 * The CSP is updated separately (`server/securityHeaders.mjs`), because an analytics script from
 * `static.cloudflareinsights.com` is refused by `script-src` unless that host is allowed — and
 * allowing it only when a token exists is the same discipline as injecting it only then.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPlaceholderOrigin, resolveSiteOrigin } from '../shared/site.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist', 'index.html');

const token = String(process.env.CLOUDFLARE_ANALYTICS_TOKEN ?? '').trim();
const origin = resolveSiteOrigin();
const production = /^https:\/\/(?!localhost|127\.0\.0\.1)/.test(origin) && !isPlaceholderOrigin(origin);

if (!token) {
  console.log('[analytics] no CLOUDFLARE_ANALYTICS_TOKEN — the document is unchanged (no third-party request)');
} else if (!production) {
  console.log(`[analytics] the origin is ${origin}, which is not the production domain — the document is unchanged`);
} else {
  const html = await readFile(DIST, 'utf8');
  if (html.includes('static.cloudflareinsights.com/beacon.min.js')) {
    console.log('[analytics] the beacon is already present');
  } else {
    const beacon = `    <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${token}"}'></script>\n`;
    const next = html.replace('</head>', `${beacon}  </head>`);
    if (next === html) throw new Error('could not find </head> in dist/index.html');
    await writeFile(DIST, next, 'utf8');
    console.log(`[analytics] the Cloudflare beacon was injected for ${origin} (cookieless, aggregate only)`);
  }
}
