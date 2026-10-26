#!/usr/bin/env node
/**
 * The Safari check.
 *
 * ## Why this exists
 *
 * Safari rendered nothing, and Chrome could not explain why.
 *
 * The symptom was a page stuck on its boot frame — the static markup in `index.html`, with
 * the app's JavaScript never having mounted. There was no error in the console, nothing in
 * the error log, and no hint in the network panel beyond a single request: the document.
 * The assets were never fetched at all.
 *
 * The cause was `upgrade-insecure-requests` in the Content-Security-Policy. The directive
 * upgrades every `http://` subresource to `https://`. **Chrome exempts loopback addresses
 * from the upgrade; Safari does not.** So Safari rewrote
 * `http://127.0.0.1:4173/assets/index.js` to `https://127.0.0.1:4173/assets/index.js`, the
 * fetch failed against the HTTP-only server, and the page sat there. Chrome exempted
 * loopback, which is how it survived a build that Safari could not run at all.
 *
 * A check that only ran Chrome would never have found it.
 *
 * ## What this checks
 *
 * The signal is **what the server was asked for**, not what the browser drew:
 *
 * 1. The document was fetched.
 * 2. The JavaScript was fetched.
 * 3. The stylesheet was fetched.
 * 4. The web fonts were fetched.
 *
 * A browser that cannot fetch the assets cannot render the app, whatever the page looks
 * like. And the server's request log is the one place the evidence is unambiguous — no
 * WebDriver permission, no remote-automation setting, no Apple Events bridge.
 *
 * ## What it needs
 *
 * Safari and a desktop session. Without them the check reports that it could not run and
 * exits cleanly, rather than failing a build on a machine that has no GUI.
 *
 * Run:  node scripts/check-cross-browser.mjs
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SHOTS = join(ROOT, '.workbuddy-ai', 'reports', 'cross-browser');

const failures = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 0. Can this machine run the check at all? ───────────────────────────────────────────
const safariCheck = spawn('osascript', ['-e', 'tell application "Safari" to version'], {
  stdio: ['ignore', 'pipe', 'pipe']
});
let safariVersion = '';
safariCheck.stdout.on('data', (chunk) => (safariVersion += chunk));
const safariExited = new Promise((done) => safariCheck.on('exit', done));
await safariExited;

if (!/^\d+\.\d+/.test(safariVersion.trim())) {
  console.log('Safari is not available here — the cross-browser check did not run.');
  console.log('  (It needs Safari and a desktop session; everything else still applies.)');
  process.exit(0);
}
console.log(`Safari ${safariVersion.trim()}`);

// ── 1. A port nothing has used, and a server of our own ────────────────────────────────
// The port is **new every run**, and that is not a detail.
//
// The hashed assets are served `immutable` for a year, which is right for a reader and
// wrong for this check: a browser with a warm cache never asks for them again, so "the
// browser did not request the asset" would mean "the browser already had it" rather than
// "the browser could not load it". A second run of this check against the same port
// reported a failure for a page that was rendering perfectly in front of it.
//
// A different port is a different origin, and a different origin is a different cache key.
// Nothing the browser has ever seen applies, so the run measures what the code does rather
// than what the browser remembers. The document also carries a nonce, for the same reason.
const PORT = await freePort();

/** A port nothing is listening on. */
function freePort() {
  return new Promise((done) => {
    const probe = createServer();
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });
}

const server = spawn(
  'node',
  ['server/index.mjs'],
  {
    cwd: ROOT,
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(PORT),
      REQUEST_LOG: '1'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  }
);

let log = '';
server.stdout.on('data', (chunk) => (log += chunk));
server.stderr.on('data', (chunk) => (log += chunk));
process.on('exit', () => server.kill('SIGKILL'));

await sleep(2500);

// ── 2. Point Safari at the page ─────────────────────────────────────────────────────────
// The URL carries a fresh nonce on every run.
//
// Safari keeps the **document** — and therefore the Content-Security-Policy that came with
// it — in its cache, and it will reuse that cached copy rather than ask the server again.
// So a check that always loaded the same URL would report whatever the *last* run's policy
// did, not what the current build does. That is not a hypothetical: it is exactly what
// happened the first time this check was run twice in a row, and the second run reported a
// failure that the code no longer had.
//
// A cache must not decide the result, so the URL is new every time.
const nonce = Date.now().toString(36);
const url = `http://127.0.0.1:${PORT}/?intro=1&hold=1&run=${nonce}`;

const openTab = spawn(
  'osascript',
  ['-e', `tell application "Safari"
    set d to make new document with properties {URL:"${url}"}
    set current tab of front window to d
  end tell`],
  { stdio: 'ignore' }
);
await new Promise((done) => openTab.on('exit', done));

await sleep(9000);

// ── 3. What did the server serve? ───────────────────────────────────────────────────────
const requested = [...log.matchAll(/\[req\] GET (\S+)/g)].map((m) => m[1]);

if (requested.length === 0) {
  failures.push('Safari fetched nothing — the page never reached the server');
}

const wanted = [
  { label: 'the document', test: (p) => p === '/' || p.startsWith('/?') },
  { label: 'the JavaScript', test: (p) => p.startsWith('/assets/') && p.endsWith('.js') },
  { label: 'the stylesheet', test: (p) => p.startsWith('/assets/') && p.endsWith('.css') },
  { label: 'the web fonts', test: (p) => p.startsWith('/fonts/') && p.endsWith('.woff2') }
];

for (const { label, test } of wanted) {
  if (requested.some(test)) {
    console.log(`✓ Safari fetched ${label}`);
  } else {
    failures.push(
      `Safari did not fetch ${label} — the page cannot render without it` +
        (label === 'the JavaScript'
          ? ' (this is what `upgrade-insecure-requests` looked like: Safari upgraded the loopback URL to https:// and the fetch failed)'
          : '')
    );
  }
}

// ── 4. A picture, because a number is not a page ────────────────────────────────────────
await mkdir(SHOTS, { recursive: true });

// The tab has to be the visible one, or the capture shows a different page.
spawn(
  'osascript',
  ['-e', `tell application "Safari"
    repeat with wi from 1 to count of windows
      repeat with ti from 1 to count of tabs of window wi
        if (URL of tab ti of window wi) contains "${PORT}" then
          set current tab of window wi to tab ti of window wi
          set index of window wi to 1
          return "ok"
        end if
      end repeat
    end repeat
    return "not found"
  end tell`],
  { stdio: 'ignore' }
);

await sleep(2500);
spawn('osascript', ['-e', 'tell application "Safari" to activate'], { stdio: 'ignore' });
await sleep(2500);

const bounds = await new Promise((done) => {
  const child = spawn(
    'osascript',
    ['-e', `tell application "Safari"
      set b to bounds of front window
      return (item 1 of b as string) & "," & (item 2 of b as string) & "," & (item 3 of b as string) & "," & (item 4 of b as string)
    end tell`],
    { stdio: ['ignore', 'pipe', 'ignore'] }
  );
  let out = '';
  child.stdout.on('data', (chunk) => (out += chunk));
  child.on('exit', () => done(out.trim()));
});

if (/^\d+,\d+,\d+,\d+$/.test(bounds)) {
  await new Promise((done) => {
    const child = spawn('screencapture', ['-x', '-o', `-R${bounds}`, join(SHOTS, 'safari-landing.png')], {
      stdio: 'ignore'
    });
    child.on('exit', done);
  });
  console.log(`✓ a screenshot of the Safari window is in ${SHOTS}`);
} else {
  console.log('  (no screenshot — the window bounds were not readable)');
}

server.kill('SIGKILL');

if (failures.length > 0) {
  console.error('\ncross-browser failures:');
  for (const failure of failures) console.error(`  - ${failure}`);

  // What the server was actually asked for. Without this the failure is a mystery: the
  // browser shows a page, the page shows nothing, and nothing says why.
  console.error('\nthe server saw:');
  for (const path of requested) console.error(`  ${path}`);
  if (requested.length === 0) console.error('  (nothing)');

  process.exitCode = 1;
} else {
  console.log('\nSafari fetched everything the page needs.');
}
