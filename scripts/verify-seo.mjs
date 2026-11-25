#!/usr/bin/env node
/**
 * Verify the generated static site before it can be published.
 *
 *   node scripts/verify-seo.mjs
 *
 * This runs after `prerender-pages.mjs` in `npm run build`. It is deliberately a gate rather than
 * a report: a missing canonical, a retired page that looks current, a sitemap entry with a query
 * string, or a second `<h1>` from the boot frame is a launch blocker, not a warning.
 *
 * The checks are shape checks, not opinion. They can tell you that a page claims a canonical URL
 * and that the URL has one spelling; they cannot tell you the price on the page is true.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { resolveSiteOrigin } from '../shared/site.mjs';
import { register } from 'node:module';

register('./lib/ts-resolve.mjs', import.meta.url);

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, 'dist');
const SITE_ORIGIN = resolveSiteOrigin();
const PRIVATE_LAUNCH = process.env.SITE_NOINDEX === 'true';

const src = (file) => pathToFileURL(join(ROOT, 'src', file)).href;
const { MODELS_DATA } = await import(src('data/modelsData.ts'));
const { lifecycleOf } = await import(src('services/modelLifecycle.ts'));
const { modelPagePath } = await import(src('services/pageSlugs.ts'));
const { LEGAL_PAGE_SLUGS, legalPagePath } = await import(src('data/legalPages.ts'));
const {
  BEST_TOPICS,
  PROVIDER_PAGES,
  bestPagePath,
  providerPagePath
} = await import(src('data/directoryPages.ts'));

const problems = [];
const fail = (message) => problems.push(message);

const read = async (file) => {
  try {
    return await readFile(file, 'utf8');
  } catch {
    return null;
  }
};

const robots = await read(join(DIST, 'robots.txt'));
if (robots === null) {
  fail('dist/robots.txt is missing');
} else if (PRIVATE_LAUNCH) {
  if (!/^User-agent: \*\s*$/m.test(robots) || !/^Disallow: \/\s*$/m.test(robots)) {
    fail('private build robots.txt must disallow the whole site');
  }
} else {
  if (!robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)) {
    fail('public robots.txt does not name the sitemap');
  }
  // The view URLs are disallowed **by name**, not by a blanket `Disallow: /*?`.
  //
  // The blanket rule also blocked `/?intro=1` and `/?hold=1` — the landing's own control
  // parameters, which are the same document as `/`. A crawler reading that rule as "the whole
  // site is blocked" skips the root page, which is the one page that has to be in the index.
  // The response headers make the same distinction per request; this file has to agree.
  for (const parameter of ['tab=', 'model=', 'compare=', 'utm_']) {
    if (!robots.includes(`Disallow: /*?${parameter}`)) {
      fail(`public robots.txt does not disallow the ?${parameter} view URLs`);
    }
  }
  if (/^Disallow: \/\*\?\s*$/m.test(robots)) {
    fail(
      'public robots.txt disallows every query string, which would block the landing page itself'
    );
  }
  for (const prefix of [
    '/app',
    '/api/',
    '/auth-api/',
    '/assistant-api/',
    '/community-api/',
    '/error-api/',
    '/proxy/',
    '/v1/'
  ]) {
    if (!robots.includes(`Disallow: ${prefix}`)) {
      fail(`public robots.txt does not disallow ${prefix}`);
    }
  }
}

const sitemap = await read(join(DIST, 'sitemap.xml'));
if (sitemap === null) {
  fail('dist/sitemap.xml is missing');
}

const sitemapUrls = sitemap
  ? [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, '&'))
  : [];
if (sitemapUrls.length === 0) fail('sitemap has no URLs');
if (new Set(sitemapUrls).size !== sitemapUrls.length) fail('sitemap contains duplicate URLs');

const sitemapLastmods = sitemap
  ? [...sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((match) => match[1])
  : [];
for (const lastmod of sitemapLastmods) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) fail(`sitemap has malformed lastmod "${lastmod}"`);
}

const sitemapSet = new Set(sitemapUrls);
if (!sitemapSet.has(`${SITE_ORIGIN}/`)) fail('landing page (/) is missing from the sitemap');
if (sitemapSet.has(`${SITE_ORIGIN}/app`)) fail('the noindex dashboard (/app) is in the sitemap');
const pageReport = { titles: new Map(), canonical: 0, h1: 0 };

/** The file a canonical path should resolve to, or null when the path is not ours. */
function fileForPath(pathname) {
  if (pathname === '/') return join(DIST, 'index.html');
  if (pathname.includes('?') || pathname.includes('#')) return null;
  return join(DIST, pathname.replace(/^\//, ''), 'index.html');
}

function checkCommon(pathname, html, { expectNoindex = false, label = pathname } = {}) {
  if (!html) {
    fail(`${label}: generated page is missing`);
    return;
  }

  if (html.includes('id="mp-boot-static"')) {
    fail(`${label}: static boot frame survived into a prerendered document`);
  }

  const h1s = html.match(/<h1\b/g)?.length ?? 0;
  if (h1s !== 1) fail(`${label}: expected exactly one h1, found ${h1s}`);
  else pageReport.h1 += 1;

  const canonicalTags = html.match(/rel="canonical"/g)?.length ?? 0;
  if (canonicalTags !== 1) fail(`${label}: expected one canonical tag, found ${canonicalTags}`);
  const ogUrlTags = html.match(/property="og:url"/g)?.length ?? 0;
  if (ogUrlTags !== 1) fail(`${label}: expected one og:url tag, found ${ogUrlTags}`);

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
  if (!canonical) {
    fail(`${label}: missing canonical`);
  } else {
    pageReport.canonical += 1;
    if (canonical !== `${SITE_ORIGIN}${pathname}`) {
      fail(`${label}: canonical is ${canonical}, expected ${SITE_ORIGIN}${pathname}`);
    }
    if (canonical.endsWith('/') && pathname !== '/') {
      fail(`${label}: canonical has a trailing slash`);
    }
  }

  const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1] ?? null;
  if (canonical && ogUrl !== canonical) {
    fail(`${label}: og:url is ${ogUrl ?? 'missing'}, expected the canonical URL`);
  }

  if (/content="\/og-image\.png"/.test(html)) {
    fail(`${label}: social image is a relative URL`);
  }

  // The dashboard moved from `/?tab=…` to `/app?tab=…`. A stale internal link would send a reader
  // to the landing page and drop the view they asked for, so the build fails instead of shipping it.
  if (/href="\/\?(?:tab|model|compare)=/.test(html)) {
    fail(`${label}: contains a legacy root-query link; use /app`);
  }

  const jsonLdBlocks = html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
  );
  for (const block of jsonLdBlocks) {
    try {
      JSON.parse(block[1]);
    } catch {
      fail(`${label}: invalid JSON-LD`);
    }
  }

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? null;
  if (!title) {
    fail(`${label}: missing title`);
  } else {
    const seen = pageReport.titles.get(title);
    if (seen) fail(`${label}: duplicate title also used by ${seen}`);
    else pageReport.titles.set(title, label);
  }

  if (!/<meta name="description" content="[^"]+"/.test(html)) {
    fail(`${label}: missing meta description`);
  }

  const robotsTag = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '';
  const noindex = robotsTag.includes('noindex');
  if (PRIVATE_LAUNCH && !noindex) fail(`${label}: private build page is not noindex`);
  if (expectNoindex && !noindex) fail(`${label}: expected noindex`);
  if (!expectNoindex && !PRIVATE_LAUNCH && noindex) fail(`${label}: unexpectedly noindex`);
}

// The root document is the landing page. It keeps the static boot frame and is not a prerendered
// article, so it gets a narrower check than the model/compare/legal documents: canonical, og:url
// and the private-launch robots tag.
const rootHtml = await read(join(DIST, 'index.html'));
if (!rootHtml) {
  fail('dist/index.html is missing');
} else {
  const rootMarkup = rootHtml.replace(/<!--[\s\S]*?-->/g, '');
  const rootCanonical = rootMarkup.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
  if (rootCanonical !== `${SITE_ORIGIN}/`) {
    fail(`root canonical is ${rootCanonical ?? 'missing'}, expected ${SITE_ORIGIN}/`);
  }
  const rootOgUrl = rootMarkup.match(/<meta property="og:url" content="([^"]+)"/)?.[1] ?? null;
  if (rootOgUrl !== `${SITE_ORIGIN}/`) {
    fail(`root og:url is ${rootOgUrl ?? 'missing'}, expected ${SITE_ORIGIN}/`);
  }
  if (PRIVATE_LAUNCH && !/name="robots" content="noindex/.test(rootMarkup)) {
    fail('root page is not noindex in a private build');
  }
  if (/content="\/og-image\.png"/.test(rootMarkup)) {
    fail('root social image is a relative URL');
  }
  if (/href="\/\?(?:tab|model|compare)=/.test(rootMarkup)) {
    fail('root page contains a legacy root-query link; use /app');
  }
}

// Model pages: one per curated row, with unverified rows noindexed and kept out of the sitemap.
for (const model of MODELS_DATA) {
  const path = modelPagePath(model.id);
  const html = await read(join(DIST, path, 'index.html'));
  const unverified = lifecycleOf(model) === 'unverified';
  checkCommon(path, html, { expectNoindex: unverified, label: `model ${model.id}` });

  if (html) {
    if (unverified && !html.includes('Unverified catalogue entry')) {
      fail(`model ${model.id}: unverified page does not say it is unverified`);
    }
    if (lifecycleOf(model) === 'retired' && !html.includes('Retired')) {
      fail(`model ${model.id}: retired page does not say it is retired`);
    }
    if ((lifecycleOf(model) === 'retired' || lifecycleOf(model) === 'deprecated') && model.successorLabel) {
      if (!html.includes(model.successorLabel)) {
        fail(`model ${model.id}: retired page does not name its successor`);
      }
    }
  }

  if (unverified && sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`model ${model.id}: unverified page is in the sitemap`);
  }
  if (!unverified && !sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`model ${model.id}: indexable page is missing from the sitemap`);
  }
}

// Comparison pages: every generated page must have a canonical URL and a unique title. The
// prerenderer only generates these for recommendable models; this catches a directory left over
// from an older build or a page written at the wrong path.
const compareDir = join(DIST, 'compare');
let compareSlugs = [];
try {
  compareSlugs = (await readdir(compareDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
} catch {
  fail('dist/compare directory is missing');
}
for (const slug of compareSlugs) {
  const path = `/compare/${slug}`;
  const html = await read(join(compareDir, slug, 'index.html'));
  checkCommon(path, html, { label: `compare ${slug}` });
  if (html && !sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`compare ${slug}: page is not in the sitemap`);
  }
}

// Provider profiles: one per provider with a curated model. Every one must be in the sitemap,
// carry a unique title and link to at least one model page it describes.
for (const page of PROVIDER_PAGES) {
  const path = providerPagePath(page.provider.id);
  const html = await read(join(DIST, path, 'index.html'));
  checkCommon(path, html, { label: `provider ${page.slug}` });
  if (html && !sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`provider ${page.slug}: page is not in the sitemap`);
  }
  if (html && page.currentModels.length > 0 && !html.includes(modelPagePath(page.currentModels[0].id))) {
    fail(`provider ${page.slug}: current model links are missing`);
  }
}

// Ranked lists: the same contract. An empty list is still a real page with a stated absence, but
// it must not silently omit every model because a filter changed.
for (const topic of BEST_TOPICS) {
  const path = bestPagePath(topic.slug);
  const html = await read(join(DIST, path, 'index.html'));
  checkCommon(path, html, { label: `best ${topic.slug}` });
  if (!sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`best ${topic.slug}: page is missing from the sitemap`);
  }
  if (html && !html.includes('How this list is ranked')) {
    fail(`best ${topic.slug}: ranking formula is missing`);
  }
}

// The deprecation radar and the free-tier index. Both are top-level documents with the same
// contract as the ranked lists, plus one extra rule: a page that claims to be an index must
// actually index something. An empty table with a heading is a thin page, and thin pages are
// worse than no page — they take a query and give nothing back.
for (const [path, label, minimumRows] of [
  ['/deprecations', 'deprecation radar', 5],
  ['/free-tiers', 'free-tier index', 10],
  ['/audit', 'publisher audit', 5],
  ['/price-index', 'price index', 10],
  ['/status', 'provider status', 10]
]) {
  const html = await read(join(DIST, path, 'index.html'));
  checkCommon(path, html, { label });
  if (!sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`${label}: page is missing from the sitemap`);
  }
  if (html) {
    // `<tr` rather than `<tr>`: the status page's rows carry a class, and a row that
    // carries a class is still a row.
    const rows = (html.match(/<tr\b/g) ?? []).length;
    if (rows < minimumRows) {
      fail(`${label}: expected at least ${minimumRows} table rows, found ${rows}`);
    }
    // Both pages state what they do not claim. A page that publishes a table without its
    // limits is the failure this project exists to avoid.
    if (!html.includes('does not claim')) {
      fail(`${label}: the “what this does not claim” section is missing`);
    }
  }
}

// The 404 document is served with a 404 status by the standalone server and left out of the
// sitemap. It has no canonical because there is no URL that should index it.
const notFoundHtml = await read(join(DIST, '404.html'));
if (!notFoundHtml) {
  fail('dist/404.html is missing');
} else {
  if ((notFoundHtml.match(/<h1\b/g)?.length ?? 0) !== 1) {
    fail('404 page: expected exactly one h1');
  }
  if (!/name="robots" content="[^"]*noindex/.test(notFoundHtml)) {
    fail('404 page: missing noindex');
  }
  if (/rel="canonical"/.test(notFoundHtml)) {
    fail('404 page: must not carry a canonical URL');
  }
  if (sitemapSet.has(`${SITE_ORIGIN}/404.html`) || sitemapSet.has(`${SITE_ORIGIN}/404`)) {
    fail('404 page must not be in the sitemap');
  }
}

// Legal pages: same contract, with the last revision date as lastmod.
for (const slug of LEGAL_PAGE_SLUGS) {
  const path = legalPagePath(slug);
  const html = await read(join(DIST, path, 'index.html'));
  checkCommon(path, html, { label: `legal ${slug}` });
  if (!sitemapSet.has(`${SITE_ORIGIN}${path}`)) {
    fail(`legal ${slug}: page is missing from the sitemap`);
  }
}

// Every sitemap URL must resolve to a real file and must not be a query or a trailing slash.
for (const url of sitemapUrls) {
  if (!url.startsWith(`${SITE_ORIGIN}/`)) {
    fail(`sitemap URL is outside the configured origin: ${url}`);
    continue;
  }
  const path = url.slice(SITE_ORIGIN.length);
  if (path.includes('?') || path.includes('#')) {
    fail(`sitemap contains a query/fragment URL: ${url}`);
  }
  if (path !== '/' && path.endsWith('/')) {
    fail(`sitemap contains a trailing-slash URL: ${url}`);
  }
  const file = fileForPath(path);
  if (!file) {
    fail(`sitemap URL has an unsupported shape: ${url}`);
    continue;
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) fail(`sitemap URL has no file: ${url}`);
  } catch {
    fail(`sitemap URL has no file: ${url}`);
  }
}

if (problems.length > 0) {
  console.error(`[seo] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exitCode = 1;
} else {
  console.log(
    `[seo] verified ${MODELS_DATA.length} model pages, ${compareSlugs.length} comparison pages, ` +
      `${PROVIDER_PAGES.length} provider pages, ${BEST_TOPICS.length} best lists, ` +
      `5 directory pages, ${LEGAL_PAGE_SLUGS.length} legal pages, 1 404 page, ` +
      `${sitemapUrls.length} sitemap URLs` +
      `${PRIVATE_LAUNCH ? ' (private noindex build)' : ''}`
  );
}
