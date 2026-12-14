#!/usr/bin/env node
/**
 * Check a published origin the way launch day needs it checked.
 *
 * Run after the domain resolves and TLS is live:
 *
 *   node scripts/check-live-origin.mjs --url https://aimodeldashboard.com
 *   node scripts/check-live-origin.mjs --url https://aimodeldashboard.com --private
 *
 * Add `--private` while the build is still `SITE_NOINDEX=true`. Add `--allow-http` only to test a
 * local server; a public origin must be HTTPS.
 *
 * This tests the deployed response, not the source. The checks are pure functions in
 * `lib/originChecks.mjs` so their failure modes are unit-tested without a domain.
 */
import {
  allPassed,
  checkApp,
  checkHealth,
  checkLanding,
  checkNotFound,
  checkRobots,
  checkSitemap
} from './lib/originChecks.mjs';

const args = process.argv.slice(2);
const value = (flag) => {
  const index = args.indexOf(flag);
  return index !== -1 ? args[index + 1] : undefined;
};

const rawUrl = value('--url') ?? process.env.SITE_ORIGIN;
const privateLaunch = args.includes('--private') || process.env.SITE_NOINDEX === 'true';
const allowHttp = args.includes('--allow-http');

if (!rawUrl) {
  console.error('Usage: node scripts/check-live-origin.mjs --url https://your-domain [--private] [--allow-http]');
  process.exit(2);
}

let origin;
try {
  origin = new URL(rawUrl);
} catch {
  console.error(`Not a URL: ${rawUrl}`);
  process.exit(2);
}

// The origin the document is supposed to name. Usually the same as the one fetched, but the box
// is reachable at a Tailscale address while serving the production canonical — which is correct,
// and is why the two are separate.
const EXPECT = value('--expect-origin') ?? origin.href;

if (origin.protocol !== 'https:' && !allowHttp) {
  console.error(`Refusing to check a non-HTTPS origin: ${origin.href} (use --allow-http only for local tests)`);
  process.exit(2);
}

const timeout = AbortSignal.timeout(15_000);

async function get(path) {
  const url = new URL(path, origin);
  try {
    const response = await fetch(url, { redirect: 'follow', signal: timeout, headers: { 'user-agent': 'modelpulse-launch-check' } });
    return { url: response.url, response, body: await response.text() };
  } catch (error) {
    return { url: url.href, error };
  }
}

const checks = [];

const landing = await get('/');
if (landing.error) {
  checks.push({ id: 'landing', ok: false, detail: `${landing.url}: ${landing.error.message}` });
} else {
  checks.push({ id: 'landing', ok: landing.response.ok, detail: `${landing.response.status} ${landing.response.url}` });
  checks.push(...checkLanding({
    origin: origin.href,
    expectOrigin: EXPECT,
    url: landing.response.url,
    headers: landing.response.headers,
    html: landing.body,
    allowHttp,
    privateLaunch
  }));
}

const app = await get('/app');
if (app.error) {
  checks.push({ id: 'app', ok: false, detail: app.error.message });
} else {
  checks.push({ id: 'app-status', ok: app.response.ok, detail: `${app.response.status}` });
  checks.push(...checkApp(app.response.headers));
}

const robots = await get('/robots.txt');
if (robots.error) {
  checks.push({ id: 'robots', ok: false, detail: robots.error.message });
} else {
  checks.push({ id: 'robots-status', ok: robots.response.ok, detail: `${robots.response.status}` });
  checks.push(...checkRobots(robots.body, { privateLaunch }));
}

const sitemap = await get('/sitemap.xml');
if (sitemap.error) {
  checks.push({ id: 'sitemap', ok: false, detail: sitemap.error.message });
} else {
  checks.push({ id: 'sitemap-status', ok: sitemap.response.ok, detail: `${sitemap.response.status}` });
  checks.push(...checkSitemap(sitemap.body, EXPECT));
}

const health = await get('/healthz');
if (health.error) {
  checks.push({ id: 'healthz', ok: false, detail: health.error.message });
} else {
  checks.push(...checkHealth(health.response.status, health.body));
}

const missing = await get(`/__not-a-page-${Date.now()}`);
if (missing.error) {
  checks.push({ id: '404', ok: false, detail: missing.error.message });
} else {
  checks.push(...checkNotFound(missing.response.status));
}

console.log(
  `\nModelPulse live-origin check — ${origin.href}${privateLaunch ? ' (private build)' : ''}` +
    `${EXPECT !== origin.href ? `\nexpecting the document to name ${EXPECT}` : ''}\n`
);
for (const entry of checks) {
  const mark = entry.ok ? '✓' : entry.advisory ? '!' : '✗';
  console.log(`${mark} ${entry.id.padEnd(22)} ${entry.detail}`);
}

const failed = checks.filter((entry) => !entry.ok && !entry.advisory);
console.log(`\n${failed.length === 0 ? 'all checks passed' : `${failed.length} check(s) failed`}`);
process.exit(allPassed(checks) ? 0 : 1);