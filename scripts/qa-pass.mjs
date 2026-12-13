#!/usr/bin/env node
/**
 * The manual QA pass, automated.
 *
 * ## What this replaces
 *
 * A checklist that a person walks through by hand. Every item on it was a thing that could
 * break without anyone noticing: a route that stopped returning its real status, a page that
 * lost its `<h1>`, a link that pointed nowhere, a build that stopped prerendering.
 *
 * The checks here are the ones that can be judged from the outside — over HTTP, in a browser,
 * against the built site — so they are the ones worth running on every build.
 *
 * ## What it does NOT replace
 *
 * The parts that need a human: does the page *read* well, does the copy still match the
 * product, is the free-tier page's wording true today. A script can check that a claim is
 * present; it cannot check that the claim is right. That is what the publisher fact-check is
 * for.
 *
 * Run:  node scripts/qa-pass.mjs [--url http://127.0.0.1:4173]
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

const failures = [];
const notes = [];

function fail(what, detail) {
  failures.push(`${what}${detail ? ` — ${detail}` : ''}`);
}

function pass(what) {
  notes.push(what);
}

/** Every generated page path, from the sitemap. */
async function sitemapPaths() {
  const xml = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

/** 1. Every route answers with its real status. */
async function checkStatuses() {
  const paths = [
    '/',
    '/app',
    // The billing page is an app route, so it needs the SPA shell from the server — and it was
    // missing from the server's list of those paths, which made it a 404 on the deployed build
    // while working under the dev server's fallback. This line is the check that catches it.
    '/billing',
    '/deprecations',
    '/free-tiers',
    '/known-models',
    '/status',
    '/privacy',
    '/terms',
    '/methodology',
    '/data-sources',
    '/security',
    '/contact',
    '/disclaimer',
    '/cookies',
    '/providers/anthropic',
    '/providers/groq',
    '/best/cheap-models',
    '/best/free-models',
    '/models/claude-opus-5-5',
    '/compare/claude-haiku-5-5-vs-gpt-6-luna'
  ];

  for (const path of paths) {
    const res = await fetch(`${BASE}${path}`, { redirect: 'manual' });
    if (res.status !== 200) fail(`${path} answered ${res.status}, expected 200`);
  }

  // The 404 has to be a real 404. A page that says "not found" and answers 200 is a lie
  // that a crawler believes.
  const missing = await fetch(`${BASE}/this-page-does-not-exist`, { redirect: 'manual' });
  if (missing.status !== 404) {
    fail(`/this-page-does-not-exist answered ${missing.status}, expected 404`);
  }

  // A directory URL has to redirect to its canonical spelling, not serve both.
  const slashed = await fetch(`${BASE}/models/claude-opus-5-5/`, { redirect: 'manual' });
  if (slashed.status !== 301) {
    fail(`/models/claude-opus-5-5/ answered ${slashed.status}, expected a 301 to the canonical path`);
  }

  pass(`${paths.length + 2} routes answered with their real status`);
}

/** 2. Every generated page has the metadata a crawler needs. */
async function checkMetadata() {
  const paths = (await sitemapPaths()).map((url) => new URL(url).pathname);
  let checked = 0;

  for (const path of paths) {
    const res = await fetch(`${BASE}${path}`);
    const html = await res.text();

    const h1s = (html.match(/<h1\b/g) ?? []).length;
    if (h1s !== 1) fail(`${path} has ${h1s} h1 elements, expected exactly one`);

    if (!/<title>[^<]+<\/title>/.test(html)) fail(`${path} has no title`);

    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
    if (!canonical) {
      fail(`${path} has no canonical URL`);
    } else if (!canonical[1].endsWith(path)) {
      fail(`${path} has a canonical that points somewhere else`, canonical[1]);
    }

    if (!/<meta name="description" content="[^"]{40,}"/.test(html)) {
      fail(`${path} has no usable meta description`);
    }

    checked += 1;
  }

  pass(`${checked} generated pages carry one h1, a title, a canonical and a description`);
}

/** 3. Every internal link in the site resolves. */
async function checkLinks() {
  const paths = (await sitemapPaths()).map((url) => new URL(url).pathname);
  const targets = new Set(paths);

  // The pages that are deliberately not in the sitemap.
  targets.add('/app');
  targets.add('/404.html');

  const seen = new Map();
  const sample = paths.slice(0, 40);

  for (const path of sample) {
    const res = await fetch(`${BASE}${path}`);
    const html = await res.text();
    const hrefs = [...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);

    for (const href of hrefs) {
      if (seen.has(href)) continue;
      seen.set(href, path);
    }
  }

  let broken = 0;
  // Pages the standalone server renders dynamically — the public stack directory, the finder,
  // the cost planner and the scorecards. They are not files in `dist/`, so they are fetched for a
  // real status rather than required to exist as a prerendered target.
  const serverRendered = (href) =>
    ['/stacks', '/find', '/cost', '/scorecards'].includes(href) ||
    href.startsWith('/s/') ||
    href.startsWith('/r/') ||
    href.startsWith('/data/');
  for (const href of seen.keys()) {
    // Only the paths this build actually generates, plus the server-rendered routes. A link to a
    // path the build does not write is a broken link, and a link to a path it does write is fine.
    if (href === '/' || href === '/app' || href.startsWith('/models/') || href.startsWith('/providers/') || href.startsWith('/best/') || serverRendered(href)) {
      const res = await fetch(`${BASE}${href}`, { redirect: 'manual' });
      if (res.status >= 400) {
        fail(`${href} (linked from ${seen.get(href)}) answered ${res.status}`);
        broken += 1;
      }
      continue;
    }

    // Static assets are fetched, not merely excused.
    //
    // The self-hosted fonts are linked from the document head as preloads, so they arrive
    // here the same way a page link does. Exempting them would have meant a missing font
    // file passed the check — and a missing font is exactly the kind of breakage that
    // shows up as "the text looks wrong" rather than as an error.
    if (href.startsWith('/assets/') || href.startsWith('/fonts/')) {
      const res = await fetch(`${BASE}${href}`, { redirect: 'manual' });
      if (res.status >= 400) {
        fail(`${href} (linked from ${seen.get(href)}) answered ${res.status}`);
        broken += 1;
      }
      continue;
    }

    if (!targets.has(href) && !href.startsWith('/api')) {
      fail(`${href} (linked from ${seen.get(href)}) is not a page this build writes`);
      broken += 1;
    }
  }

  pass(`${seen.size} distinct internal links checked, ${broken} broken`);
}

/** 4. The build wrote what it says it wrote. */
async function checkBuild() {
  const dirs = await readdir(DIST, { withFileTypes: true });
  const modelDirs = dirs.filter((d) => d.isDirectory() && d.name === 'models');
  if (modelDirs.length !== 1) fail('dist/models is missing');

  const models = await readdir(join(DIST, 'models'));
  if (models.length < 40) fail(`dist/models has ${models.length} pages, expected the full catalogue`);

  for (const required of ['index.html', '404.html', '500.html', 'sitemap.xml', 'robots.txt', 'csp.json']) {
    try {
      await stat(join(DIST, required));
    } catch {
      fail(`dist/${required} is missing`);
    }
  }

  // The 500 document must exist and say what it is.
  const errorPage = await readFile(join(DIST, '500.html'), 'utf8');
  if (!/500/.test(errorPage)) fail('dist/500.html does not mention a 500');
  if (!/noindex/.test(errorPage)) fail('dist/500.html is not noindex');

  // The 404 document must not be in the sitemap.
  const sitemap = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
  if (sitemap.includes('/404')) fail('the 404 document is in the sitemap');

  pass(`dist has ${models.length} model pages, a 404, a 500, a sitemap and robots.txt`);
}

/** 5. The security headers are on every response, including the error paths. */
async function checkHeaders() {
  for (const path of ['/', '/app', '/deprecations']) {
    const res = await fetch(`${BASE}${path}`);
    for (const header of [
      'content-security-policy',
      'x-content-type-options',
      'referrer-policy',
      'permissions-policy',
      'x-frame-options'
    ]) {
      if (!res.headers.get(header)) fail(`${path} is missing the ${header} header`);
    }
  }

  const missing = await fetch(`${BASE}/nope`, { redirect: 'manual' });
  if (!missing.headers.get('content-security-policy')) {
    fail('the 404 response is missing the security headers');
  }

  pass('the security headers are on the pages and on the 404');
}

/** 6. The claims the pages make are still true of the build. */
async function checkClaims() {
  const radar = await readFile(join(DIST, 'deprecations', 'index.html'), 'utf8');
  const free = await readFile(join(DIST, 'free-tiers', 'index.html'), 'utf8');
  const audit = await readFile(join(DIST, 'audit', 'index.html'), 'utf8');
  const price = await readFile(join(DIST, 'price-index', 'index.html'), 'utf8');
  const known = await readFile(join(DIST, 'known-models', 'index.html'), 'utf8');

  // Every page that publishes a table has to state what it does not claim. A page that
  // publishes a table without its limits is the failure this project exists to avoid.
  for (const [name, html] of [
    ['the deprecation radar', radar],
    ['the free-tier index', free],
    ['the publisher audit', audit],
    ['the price index', price],
    ['the known-models index', known]
  ]) {
    if (!html.includes('does not claim')) fail(`${name} is missing its "what this does not claim" section`);
  }

  // The price index must say why there is no line through history. A reader who finds a
  // chart-less "index" will assume a chart was omitted by accident, and the reason it was
  // not is the most interesting thing the page has to say.
  if (!price.includes('Why there is no line')) {
    fail('the price index does not explain why it draws no line through history');
  }

  // The audit must carry its findings and its added rows. A page that says twenty rows
  // changed and then lists two is a page that has drifted.
  const findings = (audit.match(/class="pr-finding"/g) ?? []).length;
  if (findings < 10) fail(`the publisher audit has ${findings} findings, expected the full set`);
  const added = (audit.match(/<tr>/g) ?? []).length;
  if (added < 5) fail(`the publisher audit lists ${added} rows, expected every added row`);

  // The radar's rows have to name a successor or say that none is published. A blank cell
  // would read as "there is no replacement", which is not the same as "we do not know".
  const rows = (radar.match(/<tr>/g) ?? []).length;
  if (rows < 8) fail(`the deprecation radar has ${rows} rows, expected the full set`);

  const freeRows = (free.match(/<tr>/g) ?? []).length;
  if (freeRows < 12) fail(`the free-tier index has ${freeRows} rows, expected every provider`);

  // The known-models index must carry its rails and say what it does not cover. An index that
  // lists a rail without its reason is an assertion; one that lists rows without saying they
  // cannot be measured is a promise the site cannot keep.
  //
  // The prose is read with the tags stripped and the whitespace collapsed: a sentence that
  // wraps across lines in the document is still one sentence, and a check that missed it
  // because of a newline would be a check that lies.
  const knownRows = (known.match(/<tr>/g) ?? []).length;
  if (knownRows < 20) fail(`the known-models index has ${knownRows} rows, expected every rail`);
  const knownText = known.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (!knownText.includes('measured from this site')) {
    fail('the known-models index does not say that these models cannot be measured from here');
  }
  if (!knownText.includes('not a measurement')) {
    fail('the known-models index does not say that its rows are not measurements');
  }
  if (!knownText.includes('The catalogues carry rows for other hosts')) {
    fail('the known-models index does not say what it does not cover');
  }

  pass(
    'the radar, the free-tier index, the audit, the price index and the known-models index state their limits and carry their rows'
  );
}

const checks = [checkStatuses, checkMetadata, checkLinks, checkBuild, checkHeaders, checkClaims];

for (const check of checks) {
  try {
    await check();
  } catch (err) {
    fail(check.name, err?.message ?? String(err));
  }
}

for (const note of notes) console.log(`✓ ${note}`);

if (failures.length > 0) {
  console.error('\nQA failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nQA pass: nothing to report.');
}
