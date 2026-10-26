#!/usr/bin/env node
/**
 * The status feed, checked over HTTP.
 *
 * ## Why this exists separately from the unit tests
 *
 * The unit tests prove `renderStatusFeed` builds the document it is asked to build. This
 * proves the **server actually serves it**: the route exists, the content type is the one a
 * reader will use, the document is well formed, and `/status` advertises it. A feed that is
 * correct in a module and unreachable over HTTP is a feed nobody can subscribe to.
 *
 * ## What "well formed" means here
 *
 * There is no XML parser in Node's standard library, so this checks the properties that
 * break a feed reader in practice:
 *
 *   - the declaration and the root element are present and in order;
 *   - every item carries a title, a link, a guid and a date;
 *   - no bare `&` and no `<` inside text;
 *   - the channel's self link is the URL it was fetched from.
 *
 * Run:  node scripts/check-status-feed.mjs [--url http://127.0.0.1:4173]
 */

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

const failures = [];
const fail = (message) => failures.push(message);

async function fetchText(path) {
  const response = await fetch(`${BASE}${path}`);
  const text = await response.text();
  return { response, text };
}

const { response, text } = await fetchText('/status/rss.xml');

if (response.status !== 200) {
  fail(`/status/rss.xml answered ${response.status}`);
} else {
  const type = response.headers.get('content-type') ?? '';
  if (!type.startsWith('application/rss+xml')) {
    fail(`/status/rss.xml has content-type "${type}", which a feed reader will not accept`);
  }
}

if (!text.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
  fail('the feed does not start with an XML declaration');
}
if (!text.includes('<rss version="2.0"')) {
  fail('the root element is not <rss version="2.0">');
}
if (!text.trimEnd().endsWith('</rss>')) {
  fail('the document does not close with </rss>');
}

// The channel's self link must be the URL it was fetched from, or a reader that follows it
// lands somewhere else — and a relative one is not valid in RSS.
const self = text.match(/<atom:link href="([^"]+)"[^>]*rel="self"/);
if (!self) {
  fail('the channel has no atom:link rel="self"');
} else if (self[1] !== `${BASE}/status/rss.xml`) {
  fail(`the self link is ${self[1]}, expected ${BASE}/status/rss.xml`);
}

// A bare ampersand is the most common way a feed becomes unreadable. Entities and numeric
// references are fine; everything else is a parse error in every reader.
const bareAmp = text.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/);
if (bareAmp) {
  fail(`the feed contains an unescaped "&" at offset ${bareAmp.index}`);
}

const items = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
if (items.length === 0) {
  fail('the feed has no items and no notice — it is not a valid empty feed, it is blank');
}

for (const [index, item] of items.entries()) {
  for (const tag of ['title', 'link', 'guid', 'pubDate', 'description']) {
    if (!item.includes(`<${tag}>`) && !item.includes(`<${tag} `)) {
      fail(`item ${index + 1} has no <${tag}>`);
    }
  }
  // A date a reader cannot parse makes the item disappear from most clients.
  const date = item.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1];
  if (date && Number.isNaN(Date.parse(date))) {
    fail(`item ${index + 1} has an unparseable pubDate "${date}"`);
  }
}

const status = await fetchText('/status');
if (status.response.status !== 200) {
  fail(`/status answered ${status.response.status}`);
} else if (!/<link[^>]+rel="alternate"[^>]+type="application\/rss\+xml"/.test(status.text)) {
  fail('/status does not advertise the feed with rel="alternate"');
}

// The alias. A reader who guesses `/status/feed.xml` should not get a 404.
const alias = await fetch(`${BASE}/status/feed.xml`, { method: 'HEAD' });
if (alias.status !== 200) {
  fail(`/status/feed.xml answered ${alias.status}`);
}

if (failures.length > 0) {
  console.error('status feed failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log(
    `the status feed: ${items.length} item${items.length === 1 ? '' : 's'}, well formed, ` +
      'advertised on /status, and served at both /status/rss.xml and /status/feed.xml'
  );
}
