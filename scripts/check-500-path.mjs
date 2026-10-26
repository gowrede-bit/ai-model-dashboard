#!/usr/bin/env node
/**
 * The 500 path, against the real server.
 *
 * ## Why this needs a script
 *
 * The error path is the one nobody exercises. The document is generated, the server has to
 * return it with a 500 status, and an API caller has to get JSON rather than a page. A
 * regression in any of those is invisible until the day something breaks — which is the worst
 * possible time to find out that the error page is a blank screen.
 *
 * ## How the failure is injected
 *
 * The server has a loopback-only `/__fail` route that throws inside the request handler,
 * which is what an unhandled error looks like from the outside. The catch block above it is the
 * code under test: the same catch that would run on a genuine fault.
 *
 * The route is **off unless it is asked for**, and it is guarded by `hostIsLocal` — a public
 * deployment cannot be told to start failing on demand.
 *
 * Run:  node scripts/check-500-path.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

const failures = [];

// ── 1. A browser gets the 500 document ──────────────────────────────────────────────────
const browser = await fetch(`${BASE}/__fail`, {
  headers: { accept: 'text/html,application/xhtml+xml' }
});
const html = await browser.text();

if (browser.status !== 500) {
  failures.push(`the browser request answered ${browser.status}, expected 500`);
} else {
  console.log('✓ the browser request answered 500');
}

if (!/text\/html/.test(browser.headers.get('content-type') ?? '')) {
  failures.push(
    `the browser request returned "${browser.headers.get('content-type')}", expected HTML`
  );
} else {
  console.log('✓ the browser request got HTML');
}

// The document has to say what happened. A 500 with a blank body is technically correct and
// practically useless.
if (!/500/.test(html)) {
  failures.push('the 500 document does not mention a 500');
} else {
  console.log('✓ the document names the failure');
}

if (!/something broke/i.test(html)) {
  failures.push('the 500 document does not say the site failed');
} else {
  console.log('✓ the document says the failure is the site’s, not the reader’s');
}

if (!/href="\/app"/.test(html)) {
  failures.push('the 500 document offers no way back to the dashboard');
} else {
  console.log('✓ the document offers a way forward');
}

if (!/noindex/.test(html)) {
  failures.push('the 500 document is not noindex — an error page in a search index is a liability');
} else {
  console.log('✓ the document is noindex');
}

// ── 2. An API caller gets JSON ──────────────────────────────────────────────────────────
const api = await fetch(`${BASE}/__fail`, {
  headers: { accept: 'application/json' }
});
const body = await api.text();

if (api.status !== 500) {
  failures.push(`the API request answered ${api.status}, expected 500`);
} else {
  console.log('✓ the API request answered 500');
}

if (!/application\/json/.test(api.headers.get('content-type') ?? '')) {
  failures.push(
    `the API request returned "${api.headers.get('content-type')}", expected JSON`
  );
} else {
  console.log('✓ the API request got JSON');
}

try {
  const parsed = JSON.parse(body);
  if (parsed.ok !== false) failures.push('the JSON error body does not say ok:false');
  else console.log('✓ the JSON body is a well-formed error');
} catch {
  failures.push('the JSON error body did not parse');
}

// ── 3. The security headers are on the error response too ─────────────────────────────
// A header applied only on the happy path is a header that is missing exactly when
// something has already gone wrong.
const csp = browser.headers.get('content-security-policy');
if (!csp || !/default-src 'self'/.test(csp)) {
  failures.push('the 500 response is missing the security headers');
} else {
  console.log('✓ the error response carries the security headers');
}

// ── 4. The route is loopback-only ──────────────────────────────────────────────────────
// `fetch` silently drops a `Host` override — it is a forbidden header name — so the request
// would still arrive addressed to 127.0.0.1 and the guard would let it through. The header
// has to be forged at the socket, which is what `curl` does.
const forged = await new Promise((resolvePromise) => {
  const child = spawn(
    'curl',
    ['-s', '-o', '/dev/null', '-w', '%{http_code}', '-H', 'Host: example.invalid', `${BASE}/__fail`],
    { stdio: ['ignore', 'pipe', 'ignore'] }
  );
  let out = '';
  child.stdout.on('data', (chunk) => (out += chunk));
  child.on('exit', () => resolvePromise(out.trim()));
});

if (forged === '500') {
  failures.push('the fault-injection route answered 500 for a non-local host');
} else {
  console.log(`✓ the fault-injection route refuses a non-local host (${forged})`);
}

// ── 5. The fault is scoped to its own route ────────────────────────────────────────────
// This check exists because of a bug it caught: the fault-injection route threw on *every*
// request, so the whole site answered 500 — and the checks above still passed, because they
// only asked about `/__fail`. A fault injector that breaks the site is worse than no fault
// injector at all.
//
// So: a normal page must still answer normally after the fault has been triggered.
const after = await fetch(`${BASE}/privacy`, { headers: { accept: 'text/html' } });
if (after.status !== 200) {
  failures.push(`a normal page answered ${after.status} after the fault — the injector is too broad`);
} else {
  console.log('✓ a normal page still answers 200 after an injected fault');
}

const landing = await fetch(`${BASE}/`, { headers: { accept: 'text/html' } });
if (landing.status !== 200) {
  failures.push(`the landing answered ${landing.status} after the fault — the injector is too broad`);
} else {
  console.log('✓ the landing still answers 200 after an injected fault');
}

if (failures.length > 0) {
  console.error('\n500 path failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe 500 path answers correctly for both a browser and an API caller.');
}
