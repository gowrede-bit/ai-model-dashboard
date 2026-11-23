#!/usr/bin/env node
/**
 * Verify SITE-02's static fallback.
 *
 * Local mode checks the five-file artifact without starting the React application or the Node
 * server. Remote mode checks the published root, a route that must be 404, the crawler policy and
 * the audit manifest over HTTP.
 *
 * Run:
 *   node scripts/check-site02-fallback.mjs
 *   node scripts/check-site02-fallback.mjs --remote --url https://example.pages.dev
 */
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SITE02_ARTIFACT_FILES,
  SITE02_CANONICAL_URL,
  SITE02_NO_RECORDED_CHECK,
  SITE02_NOT_PUBLISHED,
  SITE02_UNVERIFIED,
  findForbiddenClaims,
  isIsoDate
} from './lib/site02Fallback.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);

function argument(name, fallback = null) {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
}

function fail(message) {
  throw new Error(message);
}

function requireMatch(condition, message) {
  if (!condition) fail(message);
}

function checkHtmlDocument(name, html, { root = false } = {}) {
  requireMatch(!/<script\b/i.test(html), `${name} contains a script element`);
  requireMatch(!/\son[a-z]+\s*=/i.test(html), `${name} contains an inline event handler`);
  requireMatch(!/javascript:/i.test(html), `${name} contains a JavaScript URL`);
  requireMatch(!/<(?:iframe|object|embed)\b/i.test(html), `${name} contains an embedded document`);
  requireMatch(!/<link\b(?![^>]*rel=["']canonical["'])[^>]*>/i.test(html), `${name} loads an external stylesheet`);
  requireMatch(!/<img\b/i.test(html), `${name} loads an external image`);

  const canonicals = [...html.matchAll(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/gi)]
    .map((match) => match[1]);
  requireMatch(canonicals.length === 1, `${name} must have exactly one canonical link`);
  requireMatch(canonicals[0] === SITE02_CANONICAL_URL, `${name} has the wrong canonical URL`);
  requireMatch(/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html), `${name} is not noindex`);

  const forbidden = findForbiddenClaims(html);
  requireMatch(forbidden.length === 0, `${name} contains forbidden claims: ${forbidden.join(', ')}`);
  requireMatch(html.includes('<style>'), `${name} does not contain its own styles`);

  if (root) {
    requireMatch(html.includes('Static read-only fallback'), `${name} is missing the fallback marker`);
    requireMatch(html.includes('Only the root route is public'), `${name} does not state the route policy`);
    requireMatch(html.includes('Unavailable in this fallback'), `${name} does not name unavailable live features`);
  }
}

function checkManifest(manifest, { requireBuildTime = true } = {}) {
  requireMatch(manifest.kind === 'modelpulse.site-02.audit-manifest', 'manifest is not the audit manifest');
  requireMatch(String(manifest.purpose).includes('audit-only'), 'manifest is not marked audit-only');
  requireMatch(manifest.canonicalUrl === SITE02_CANONICAL_URL, 'manifest has the wrong canonical URL');
  requireMatch(String(manifest.sourceRevision ?? '').trim().length > 0, 'manifest source revision is missing');
  requireMatch(typeof manifest.sourceDirty === 'boolean', 'manifest source dirty state is missing');
  if (process.env.GITHUB_ACTIONS) {
    requireMatch(manifest.sourceDirty === false, 'GitHub Actions published a dirty source tree');
    requireMatch(manifest.sourceRevision === process.env.GITHUB_SHA, 'manifest revision does not equal GITHUB_SHA');
  }
  requireMatch(/^[0-9a-f]{64}$/.test(String(manifest.sourceFingerprint ?? '')), 'manifest source fingerprint is invalid');
  requireMatch(JSON.stringify(manifest.routes?.public) === JSON.stringify(['/']), 'manifest public route is wrong');
  requireMatch(JSON.stringify(manifest.routes?.notFound) === JSON.stringify(['/*']), 'manifest not-found route is wrong');

  for (const key of ['name', 'short_name', 'icons', 'start_url', 'display']) {
    requireMatch(!(key in manifest), `manifest must not look like an installable web-app manifest (${key})`);
  }

  if (requireBuildTime) {
    requireMatch(Number.isFinite(Date.parse(manifest.artifactBuiltAt)), 'manifest artifact build time is invalid');
    requireMatch(!('artifactBuiltAt' in manifest.sources), 'artifact build time must not be a source date');
  }

  requireMatch(Array.isArray(manifest.rows) && manifest.rows.length > 0, 'manifest has no catalogue rows');
  const pricedRows = manifest.rows.filter(
    (row) => row.price.input !== null || row.price.output !== null
  ).length;
  const verifiedRows = manifest.rows.filter((row) => row.catalogue.lastVerified).length;
  const expectedCounts = {
    catalogueRows: manifest.rows.length,
    pricedRows,
    unpricedRows: manifest.rows.length - pricedRows,
    verifiedRows,
    unverifiedRows: manifest.rows.length - verifiedRows
  };
  for (const [key, expected] of Object.entries(expectedCounts)) {
    requireMatch(manifest.counts?.[key] === expected, `manifest count ${key} is not row-derived`);
  }
  requireMatch(!('priceMovements' in manifest), 'manifest must not publish a movement/history series');
  requireMatch(
    JSON.stringify(Object.keys(manifest.sources?.catalogue?.check ?? {}).sort()) === JSON.stringify(['checkedAt']),
    'manifest catalogue-check evidence must contain only its date'
  );
  requireMatch(
    JSON.stringify(Object.keys(manifest.sources?.catalogue?.intake ?? {}).sort()) === JSON.stringify(['generatedAt']),
    'manifest catalogue-intake evidence must contain only its date'
  );
  for (const source of manifest.sources?.providerPrices ?? []) {
    requireMatch(
      JSON.stringify(Object.keys(source).sort()) === JSON.stringify(['id', 'readAt', 'url']),
      `manifest provider source ${source.id} contains an unsourced aggregate`
    );
    requireMatch(String(source.url || '').startsWith('https://'), `manifest provider source ${source.id} needs an HTTPS URL`);
    requireMatch(isIsoDate(source.readAt), `manifest provider source ${source.id} needs a read date`);
  }
  for (const source of manifest.sources?.referencePrices ?? []) {
    requireMatch(
      JSON.stringify(Object.keys(source).sort()) === JSON.stringify(['id', 'readAt', 'url']),
      `manifest reference source ${source.id} contains an unsourced aggregate`
    );
    requireMatch(String(source.url || '').startsWith('https://'), `manifest reference source ${source.id} needs an HTTPS URL`);
    requireMatch(isIsoDate(source.readAt), `manifest reference source ${source.id} needs a read date`);
  }
  requireMatch(
    JSON.stringify(Object.keys(manifest.sources?.registry ?? {}).sort()) === JSON.stringify(['firstRunAt', 'latestReadAt']),
    'manifest registry evidence must contain only its dates'
  );
  requireMatch(
    JSON.stringify(Object.keys(manifest.sources?.priceIndex ?? {}).sort()) === JSON.stringify(['generatedAt', 'ledger']),
    'manifest price-index evidence must contain only its dates, not unsourced aggregate levels'
  );
  requireMatch(
    JSON.stringify(Object.keys(manifest.sources?.priceIndex?.ledger ?? {}).sort()) === JSON.stringify(['asOf']),
    'manifest ledger evidence must contain only its boundary date'
  );
  requireMatch(
    JSON.stringify(manifest.unavailable) === JSON.stringify([
      'live-status', 'latency-throughput', 'status-history', 'ledger-history',
      'accounts', 'assistant', 'data-apis', 'healthz'
    ]),
    'manifest unavailable-feature list is wrong'
  );
  for (const row of manifest.rows) {
    const priced = row.price.input !== null || row.price.output !== null;
    if (priced) {
      requireMatch(row.price.source, `priced manifest row ${row.id} has no source`);
      requireMatch(row.price.source.url.startsWith('https://'), `priced manifest row ${row.id} has no HTTPS source URL`);
      requireMatch(isIsoDate(row.price.source.readAt), `priced manifest row ${row.id} has no source read date`);
    } else {
      requireMatch(row.price.inputLabel === SITE02_NOT_PUBLISHED, `unpriced manifest row ${row.id} has the wrong input label`);
      requireMatch(row.price.outputLabel === SITE02_NOT_PUBLISHED, `unpriced manifest row ${row.id} has the wrong output label`);
      requireMatch(row.price.inputLabel !== '$0', `unpriced manifest row ${row.id} became zero`);
      requireMatch(row.price.outputLabel !== '$0', `unpriced manifest row ${row.id} became zero`);
    }

    if (!row.catalogue.lastVerified) {
      requireMatch(row.catalogue.verification === SITE02_UNVERIFIED, `unverified manifest row ${row.id} lost its label`);
      requireMatch(row.catalogue.verificationDetail === SITE02_NO_RECORDED_CHECK, `unverified manifest row ${row.id} lost its check detail`);
    }
  }
}

async function checkLocal(directory) {
  const entries = (await readdir(directory)).sort();
  const expected = [...SITE02_ARTIFACT_FILES].sort();
  requireMatch(JSON.stringify(entries) === JSON.stringify(expected), `artifact file set is wrong: ${entries.join(', ')}`);

  const [index, notFound, robots, headers, manifestText] = await Promise.all([
    readFile(join(directory, 'index.html'), 'utf8'),
    readFile(join(directory, '404.html'), 'utf8'),
    readFile(join(directory, 'robots.txt'), 'utf8'),
    readFile(join(directory, '_headers'), 'utf8'),
    readFile(join(directory, 'manifest.json'), 'utf8')
  ]);

  let manifest;
  try {
    manifest = JSON.parse(manifestText);
  } catch (error) {
    fail(`manifest.json is not valid JSON: ${error.message}`);
  }

  checkHtmlDocument('index.html', index, { root: true });
  checkHtmlDocument('404.html', notFound);
  checkManifest(manifest);
  requireMatch(!index.includes(manifest.artifactBuiltAt), 'the artifact build time appears as page evidence');

  const evidenceDates = new Set();
  for (const row of manifest.rows) {
    if (row.catalogue.lastVerified) evidenceDates.add(row.catalogue.lastVerified);
    if (row.catalogue.intakeSeenAt) evidenceDates.add(row.catalogue.intakeSeenAt);
    if (row.price.source?.readAt) evidenceDates.add(row.price.source.readAt);
  }
  for (const date of evidenceDates) {
    requireMatch(index.includes(date), `index.html does not show the source date ${date}`);
  }

  requireMatch(robots === 'User-agent: *\nDisallow: /\n', 'robots.txt has the wrong crawler policy');
  for (const required of [
    'X-Robots-Tag: noindex',
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: no-referrer',
    'Permissions-Policy:',
    'Strict-Transport-Security:',
    'Content-Security-Policy:',
    "script-src 'none'",
    "connect-src 'none'",
    "frame-ancestors 'none'"
  ]) {
    requireMatch(headers.includes(required), `_headers is missing ${required}`);
  }

  const manifestForbidden = findForbiddenClaims(manifestText);
  requireMatch(manifestForbidden.length === 0, `manifest contains forbidden claims: ${manifestForbidden.join(', ')}`);

  console.log(
    `[site-02] local artifact OK — ${manifest.rows.length} rows, ` +
      `${manifest.counts.pricedRows} priced, ${manifest.counts.unpricedRows} not published, ` +
      `${manifest.counts.unverifiedRows} without a recorded row check`
  );
}

async function get(url) {
  const response = await fetch(url, {
    redirect: 'manual',
    headers: { 'user-agent': 'modelpulse-site-02-verifier' }
  });
  const body = await response.text();
  return { response, body };
}

async function checkRemote(baseUrl, notFoundPaths = ['/app']) {
  const base = baseUrl.replace(/\/+$/, '');
  if (!notFoundPath.startsWith('/')) throw new Error('not-found path must start with /');
  const root = await get(`${base}/`);
  requireMatch(root.response.status === 200, `remote root answered ${root.response.status}`);
  checkHtmlDocument('remote index.html', root.body, { root: true });

  const robotsHeader = root.response.headers.get('x-robots-tag') ?? '';
  requireMatch(/noindex/i.test(robotsHeader), 'remote root has no noindex response header');
  const csp = root.response.headers.get('content-security-policy') ?? '';
  requireMatch(csp.includes("script-src 'none'"), 'remote root has no script-free CSP');
  requireMatch(root.response.headers.get('x-content-type-options') === 'nosniff', 'remote root has no nosniff header');

  const routes = Array.isArray(notFoundPaths) ? notFoundPaths : [notFoundPaths];
  for (const route of routes) {
    if (!route.startsWith('/')) throw new Error('not-found path must start with /');
    const notFound = await get(`${base}${route}`);
    requireMatch(notFound.response.status === 404, `remote dynamic route ${route} answered ${notFound.response.status}, expected 404`);
    requireMatch(notFound.body.includes('404'), `remote dynamic route ${route} does not use the 404 document`);
  }

  const robots = await get(`${base}/robots.txt`);
  requireMatch(robots.response.status === 200, `remote robots.txt answered ${robots.response.status}`);
  requireMatch(robots.body === 'User-agent: *\nDisallow: /\n', 'remote robots.txt has the wrong crawler policy');

  const manifestResponse = await get(`${base}/manifest.json`);
  requireMatch(manifestResponse.response.status === 200, `remote manifest answered ${manifestResponse.response.status}`);
  let manifest;
  try {
    manifest = JSON.parse(manifestResponse.body);
  } catch (error) {
    fail(`remote manifest is not valid JSON: ${error.message}`);
  }
  checkManifest(manifest, { requireBuildTime: true });
  const localManifest = await readFile(join(ROOT, 'dist-site02', 'manifest.json'), 'utf8');
  requireMatch(manifestResponse.body === localManifest, 'remote manifest bytes differ from the verified local artifact');

  console.log(
    `[site-02] remote artifact OK — ${base}/ returned 200; ` +
      `${routes.length} dynamic route(s) returned 404; robots policy and audit manifest verified`
  );
}

async function main() {
  try {
    if (args.includes('--remote')) {
      const config = JSON.parse(await readFile(join(ROOT, 'ops', 'site-02-fallback.json'), 'utf8'));
      const url = argument('--url', config.remoteCheck.url);
      const notFoundPaths = argument('--not-found-path', config.remoteCheck.notFoundPaths);
      await checkRemote(url, notFoundPaths);
    } else {
      await checkLocal(argument('--dir', join(ROOT, 'dist-site02')));
    }
  } catch (error) {
    console.error(`[site-02] verification failed: ${error.message}`);
    process.exitCode = 1;
  }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
if (invokedPath === fileURLToPath(import.meta.url)) await main();

export { checkLocal, checkRemote };
