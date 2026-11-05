#!/usr/bin/env node
/**
 * Full pre-publish verification of the built site.
 *
 * Checks every HTML file the build wrote, not a sample: titles, descriptions, canonicals,
 * indexability, unresolved placeholders, and every internal link. Then the sitemap, robots.txt
 * and llms.txt against the files that actually exist.
 *
 * Temporary — this is a verification pass, not part of the build.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const ORIGIN = process.argv[2] ?? 'https://aimodeldashboard.com';

const fail = [];
const warn = [];
const note = [];

const rel = (p) => relative(DIST, p);

/** Every .html file under dist. */
async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** The path a file is served at: `dist/a/b/index.html` → `/a/b`, `dist/404.html` → `/404.html`. */
function servedPath(file) {
  const r = rel(file).replace(/\\/g, '/');
  if (r === 'index.html') return '/';
  if (r.endsWith('/index.html')) return '/' + r.slice(0, -'/index.html'.length);
  return '/' + r;
}

const attr = (html, re) => (html.match(re) ?? [])[1] ?? null;

const files = await htmlFiles(DIST);
note.push(`HTML files: ${files.length}`);

const canonicals = new Map();
const titles = new Map();
const descriptions = new Map();
const indexable = new Set();
const allHrefs = new Map();

const PLACEHOLDERS = [
  'PLACEHOLDER',
  'example.com',
  '[object Object]',
  'undefined</',
  '>undefined<',
  'TODO',
  'FIXME',
  'lorem ipsum'
];

// A local origin in a canonical, og:url or JSON-LD url is a real bug — it would tell a crawler
// the page lives on the developer's machine. In prose (the privacy page explains the local
// service) and in Ollama's documented default port it is correct, so it is checked per-attribute.
const LOCAL_ORIGIN = /(?:canonical"[^>]*href|property="og:url"\s+content|"url")\s*[=:]\s*"?(https?:\/\/(?:localhost|127\.0\.0\.1)[^"]*)/;

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const path = servedPath(file);
  const name = rel(file);

  const title = attr(html, /<title>([\s\S]*?)<\/title>/);
  const desc = attr(html, /<meta\s+name="description"\s+content="([^"]*)"/);
  const canonical = attr(html, /<link\s+rel="canonical"\s+href="([^"]*)"/);
  const robots = attr(html, /<meta\s+name="robots"\s+content="([^"]*)"/);

  if (!title || title.trim() === '') fail.push(`${name}: no <title>`);
  if (title && title.length > 70) warn.push(`${name}: title is ${title.length} chars (>70)`);
  if (!desc || desc.trim() === '') fail.push(`${name}: no meta description`);
  if (desc && (desc.length < 50 || desc.length > 185))
    warn.push(`${name}: description is ${desc.length} chars (want 50–185)`);

  // The 404 and 500 documents are served at arbitrary paths, so they carry no canonical.
  const needsCanonical = !['/404.html', '/500.html'].includes(path);
  if (needsCanonical) {
    if (!canonical) fail.push(`${name}: no canonical`);
    else {
      if (canonical.endsWith('/') && path !== '/') fail.push(`${name}: canonical has a trailing slash — ${canonical}`);
      const expected = ORIGIN + path;
      if (canonical !== expected) fail.push(`${name}: canonical is ${canonical}, expected ${expected}`);
      if (canonicals.has(canonical)) fail.push(`${name}: canonical collides with ${canonicals.get(canonical)}`);
      canonicals.set(canonical, name);
    }
  }

  // A page that declares itself an unverified catalogue entry is noindexed on purpose: the
  // site does not want an unchecked price to rank as though it were measured. Anything else
  // carrying noindex on a public build is a bug.
  const selfDeclaredUnverified = html.includes('Unverified catalogue entry');
  if (robots && /noindex/.test(robots) && !['/404.html', '/500.html'].includes(path)) {
    if (!selfDeclaredUnverified) fail.push(`${name}: carries noindex on a public build`);
    else note.unverified = (note.unverified ?? 0) + 1;
  } else if (needsCanonical) {
    indexable.add(canonical);
  }

  if (titles.has(title)) warn.push(`${name}: duplicate title with ${titles.get(title)}`);
  else titles.set(title, name);
  if (desc && descriptions.has(desc)) warn.push(`${name}: duplicate description with ${descriptions.get(desc)}`);
  else if (desc) descriptions.set(desc, name);

  for (const token of PLACEHOLDERS) {
    if (html.includes(token)) fail.push(`${name}: contains "${token}"`);
  }

  const localOrigin = html.match(LOCAL_ORIGIN);
  if (localOrigin) fail.push(`${name}: a local origin leaks into metadata — ${localOrigin[1]}`);

  // Internal links only.
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  allHrefs.set(name, hrefs);
}

// ── every internal link must resolve to a file the build wrote ─────────────────

// Served by the Node server, not by a file in dist: the dashboard, billing and the live status
// page all answer from code. A link to one is not a broken link.
const SERVER_ROUTES = ['/app', '/billing', '/status', '/status/rss.xml', '/status/feed.xml'];

const isServerRoute = (p) => SERVER_ROUTES.some((r) => p === r || p.startsWith(r + '/') || p.startsWith(r + '?'));

const exists = async (p) => {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
};

let linkCount = 0;
const brokenLinks = [];
for (const [name, hrefs] of allHrefs) {
  for (const href of hrefs) {
    if (!href.startsWith('/')) continue;
    if (href.startsWith('//')) continue;
    if (isServerRoute(href.split('#')[0].split('?')[0])) continue;
    linkCount++;
    const clean = href.split('#')[0].split('?')[0];
    if (clean === '') continue;
    const candidates = [
      join(DIST, clean),
      join(DIST, clean, 'index.html'),
      join(DIST, clean.replace(/\/$/, '') + '.html')
    ];
    let ok = false;
    for (const c of candidates) if (await exists(c)) { ok = true; break; }
    if (!ok) brokenLinks.push(`${name} → ${href}`);
  }
}
note.push(`internal links checked: ${linkCount}`);
if (brokenLinks.length) {
  for (const b of brokenLinks.slice(0, 40)) fail.push(`broken link: ${b}`);
  if (brokenLinks.length > 40) fail.push(`…and ${brokenLinks.length - 40} more broken links`);
}

// ── sitemap ────────────────────────────────────────────────────────────────────

const sitemap = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
note.push(`sitemap URLs: ${locs.length}`);

if (locs.some((l) => l.endsWith('/') && l !== ORIGIN + '/'))
  fail.push('sitemap: a URL has a trailing slash');

for (const loc of locs) {
  if (!loc.startsWith(ORIGIN)) fail.push(`sitemap: ${loc} is not on ${ORIGIN}`);
  const p = loc.slice(ORIGIN.length) || '/';
  const candidates = p === '/' ? [join(DIST, 'index.html')] : [join(DIST, p), join(DIST, p, 'index.html')];
  let ok = false;
  for (const c of candidates) if (await exists(c)) { ok = true; break; }
  if (!ok) fail.push(`sitemap lists ${p} but no file exists for it`);
}

for (const c of indexable) {
  if (!locs.includes(c)) fail.push(`page ${c} is indexable but missing from the sitemap`);
}

// ── robots.txt ────────────────────────────────────────────────────────────────

const robots = await readFile(join(DIST, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${ORIGIN}`)) fail.push(`robots.txt does not name ${ORIGIN}'s sitemap`);
if (/Disallow:\s*\/\s*$/m.test(robots)) fail.push('robots.txt disallows everything on a public build');

// ── llms.txt ──────────────────────────────────────────────────────────────────

const llms = await readFile(join(DIST, 'llms.txt'), 'utf8');
const llmsLinks = [...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((m) => m[1]);
let llmsBroken = 0;
for (const link of llmsLinks) {
  const p = link.startsWith(ORIGIN) ? link.slice(ORIGIN.length) || '/' : null;
  if (p === null) { fail.push(`llms.txt links off-origin: ${link}`); continue; }
  if (isServerRoute(p)) continue;
  if (isServerRoute(p)) continue;
  const candidates = p === '/' ? [join(DIST, 'index.html')] : [join(DIST, p), join(DIST, p, 'index.html'), join(DIST, p)];
  let ok = false;
  for (const c of candidates) if (await exists(c)) { ok = true; break; }
  if (!ok) { llmsBroken++; fail.push(`llms.txt links ${p}, which does not exist`); }
}
note.push(`llms.txt links: ${llmsLinks.length} (${llmsBroken} broken)`);

// ── report ────────────────────────────────────────────────────────────────────

console.log('— notes —');
for (const n of note) console.log('  ' + n);

console.log(`\n— warnings (${warn.length}) —`);
for (const w of warn.slice(0, 25)) console.log('  ' + w);
if (warn.length > 25) console.log(`  …and ${warn.length - 25} more`);

console.log(`\n— failures (${fail.length}) —`);
for (const f of fail.slice(0, 40)) console.log('  ✗ ' + f);
if (fail.length > 40) console.log(`  …and ${fail.length - 40} more`);

console.log(`\n${fail.length === 0 ? 'PASS' : 'FAIL'} — ${fail.length} failure(s), ${warn.length} warning(s)`);
process.exit(fail.length === 0 ? 0 : 1);
