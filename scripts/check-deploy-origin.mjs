#!/usr/bin/env node
/**
 * The deploy gate: is this build pointing at a host we control?
 *
 * ## Why this exists
 *
 * Every canonical tag, every sitemap entry, every `llms.txt` link and every Open Graph URL
 * names the origin the build was given. If that origin is wrong, the site is *published*
 * correctly and *addressed* wrongly — and the symptom does not appear on the page. The
 * site loads, the links work, the pages render. What has gone wrong is invisible to every
 * check the site runs, because the checks compare the documents against the same wrong
 * origin.
 *
 * That is how a launch goes live telling a search engine that 193 pages live at a host
 * nobody on the project controls. The build would have passed every test.
 *
 * ## What it checks
 *
 *   - the origin the documents were built with is a real, https, public host;
 *   - every URL in the sitemap is on that same host;
 *   - the landing page's canonical is on that host;
 *   - every link in `llms.txt` is on that host;
 *   - `robots.txt` names that host's sitemap.
 *
 * Run:  node scripts/check-deploy-origin.mjs [--dist dist]
 */
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { deploymentBlocker, isLocalOrigin, isPlaceholderOrigin } from '../shared/site.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const distIndex = args.indexOf('--dist');
const DIST = resolve(ROOT, distIndex !== -1 ? args[distIndex + 1] : 'dist');

const failures = [];
const fail = (message) => failures.push(message);

/** The host of a URL, or null when it is not one. */
function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

/** The origin of a URL, or null. */
function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

if (!existsSync(DIST)) {
  console.error(`No build at ${DIST}. Run npm run build first.`);
  process.exit(1);
}

const sitemap = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
const landing = await readFile(join(DIST, 'index.html'), 'utf8');
const llms = await readFile(join(DIST, 'llms.txt'), 'utf8');
const robots = await readFile(join(DIST, 'robots.txt'), 'utf8');

const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (locations.length === 0) {
  fail('the sitemap has no URLs');
}

const first = locations[0] ? originOf(locations[0]) : null;
if (!first) {
  fail('the sitemap does not start with an absolute URL');
} else {
  const blocker = deploymentBlocker(first);
  if (blocker) fail(`the build points at ${first}: ${blocker}`);
  if (isPlaceholderOrigin(first)) fail(`the build points at the placeholder (${first})`);
  if (isLocalOrigin(first)) fail(`the build points at the local server (${first})`);

  // Every URL has to be on the same host. One page on another host is a canonical pointing
  // at somebody else's site, and it is the kind of mistake that survives a skim.
  const hosts = new Set(locations.map((url) => hostOf(url)).filter(Boolean));
  if (hosts.size > 1) {
    fail(`the sitemap mixes hosts: ${[...hosts].join(', ')}`);
  }
}

// The landing page's canonical, and the Open Graph URL, name the same host.
const canonical = landing.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!canonical) {
  fail('the landing page has no canonical');
} else if (first && originOf(canonical) !== first) {
  fail(`the landing page's canonical is ${canonical}, but the sitemap says ${first}`);
}

const ogUrl = landing.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
if (ogUrl && first && originOf(ogUrl) !== first) {
  fail(`the landing page's og:url is ${ogUrl}, but the sitemap says ${first}`);
}

// llms.txt is read by agents, and an agent will follow whatever host it names.
const llmsLinks = [...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((match) => match[1]);
const llmsHosts = new Set(llmsLinks.map((url) => hostOf(url)).filter(Boolean));
if (llmsHosts.size === 0) {
  fail('llms.txt has no absolute links');
} else if (first && llmsHosts.size > 1) {
  fail(`llms.txt mixes hosts: ${[...llmsHosts].join(', ')}`);
} else if (first && !llmsHosts.has(hostOf(first))) {
  fail(`llms.txt points at ${[...llmsHosts].join(', ')}, but the sitemap says ${hostOf(first)}`);
}

/**
 * Whether this build is the private (noindex) one.
 *
 * The build stamps `noindex,nofollow` into the shell when `SITE_NOINDEX=true`, and every
 * prerendered page inherits it from there — so the landing page is the honest place to ask.
 * It matters here because the two kinds of build have *opposite* contracts with `robots.txt`:
 * a public build must point crawlers at its sitemap, and a private build must tell them to go
 * away. Checking the public rule against a private build is what made this gate refuse a
 * perfectly correct beta build.
 */
const privateBuild = landing.includes('name="robots" content="noindex');

const robotsSitemap = robots.match(/Sitemap:\s*(\S+)/)?.[1];
if (privateBuild) {
  // Nothing here is meant to be indexed, so the file has to say exactly that. A private build
  // whose robots.txt still advertises the sitemap is a beta the world can read.
  if (!/^\s*Disallow:\s*\/\s*$/m.test(robots)) {
    fail('this is a private (noindex) build but robots.txt does not say `Disallow: /`');
  }
} else if (!robotsSitemap) {
  fail('robots.txt does not name a sitemap');
} else if (first && originOf(robotsSitemap) !== first) {
  fail(`robots.txt names ${robotsSitemap}, but the sitemap says ${first}`);
}

if (failures.length > 0) {
  console.error('the build cannot be deployed:');
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error(
    '\nBuild with the real origin:\n  SITE_ORIGIN=https://your-domain npm run build'
  );
  process.exit(1);
}

console.log(
  `the build addresses ${first} — ${locations.length} sitemap URLs, ${llmsLinks.length} llms.txt links, ` +
    `one host throughout, and it is a host we can serve` +
    (privateBuild ? ' — private build: every page noindex, robots.txt disallows all' : '')
);
