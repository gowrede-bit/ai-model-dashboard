#!/usr/bin/env node
/**
 * The Firefox check.
 *
 * ## Why it needs its own server
 *
 * The check starts the server itself, with the request log on, on a port nothing has used.
 *
 * That is not tidiness. The signal that matters is **what the server was asked for**: a
 * browser that never fetches the assets cannot render the app, whatever the page looks
 * like. And the assets are served `immutable` for a year, so a browser with a warm cache
 * never asks for them again — which means "the browser did not request the asset" would
 * mean "the browser already had it" rather than "the browser could not load it".
 *
 * A fresh port is a fresh origin and therefore a fresh cache key, so the run measures what
 * the code does rather than what the browser remembers.
 *
 * ## What it checks
 *
 * 1. The landing renders, and the static boot frame gives way to it.
 * 2. Nothing scrolls sideways.
 * 3. Every tap target is at least 24px.
 * 4. The live proof answers.
 * 5. The assets were actually fetched — which is where a Content-Security-Policy problem
 *    shows up, and it shows up here the way it showed up in Safari.
 * 6. The landing hands off to the dashboard, and the dashboard renders models.
 *
 * Run:  node scripts/check-firefox.mjs
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TAP_TARGET_AUDIT } from './lib/tap-target-audit.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SHOTS = join(ROOT, '.workbuddy-ai', 'reports', 'cross-browser');
const GECKO_PORT = 4444;

const failures = [];
const warnings = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 0. Firefox and geckodriver ──────────────────────────────────────────────────────────
const firefox = spawn('/Applications/Firefox.app/Contents/MacOS/firefox', ['--version'], {
  stdio: ['ignore', 'pipe', 'ignore']
});
let firefoxVersion = '';
firefox.stdout.on('data', (chunk) => (firefoxVersion += chunk));
await new Promise((done) => firefox.on('exit', done));

if (!firefoxVersion.trim()) {
  console.log('Firefox is not installed here — the Firefox check did not run.');
  console.log('  (Install it with `brew install --cask firefox` and re-run.)');
  process.exit(0);
}
console.log(firefoxVersion.trim());

const gecko = spawn('geckodriver', ['--port', String(GECKO_PORT)], {
  stdio: ['ignore', 'pipe', 'pipe']
});
let geckoLog = '';
gecko.stdout.on('data', (chunk) => (geckoLog += chunk));
gecko.stderr.on('data', (chunk) => (geckoLog += chunk));
process.on('exit', () => gecko.kill('SIGKILL'));

// Wait for geckodriver to answer.
let driverReady = false;
for (let i = 0; i < 40; i += 1) {
  try {
    const res = await fetch(`http://127.0.0.1:${GECKO_PORT}/status`);
    if (res.ok) {
      driverReady = true;
      break;
    }
  } catch {
    // Not up yet.
  }
  await sleep(250);
}
if (!driverReady) {
  console.error('geckodriver did not start. Is it installed? (`brew install geckodriver`)');
  console.error(geckoLog);
  process.exit(1);
}

// ── 1. A server of our own, on a port nothing has used ─────────────────────────────────
const PORT = await new Promise((done) => {
  const probe = createServer();
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => done(port));
  });
});

const server = spawn('node', ['server/index.mjs'], {
  cwd: ROOT,
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(PORT), REQUEST_LOG: '1' },
  stdio: ['ignore', 'pipe', 'pipe']
});
let log = '';
server.stdout.on('data', (chunk) => (log += chunk));
server.stderr.on('data', (chunk) => (log += chunk));
process.on('exit', () => server.kill('SIGKILL'));
await sleep(2500);

// ── 2. The WebDriver session ───────────────────────────────────────────────────────────
const driver = async (method, path, body) => {
  const res = await fetch(`http://127.0.0.1:${GECKO_PORT}${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(
    `${method} ${path} → ${res.status}: ${json.value?.message ?? text}\n\ngeckodriver said:\n${geckoLog}`
  );
  }
  return json.value;
};

// The profile is made here rather than left to geckodriver.
//
// geckodriver creates a temporary profile directory and passes it to Firefox, and on this
// machine Firefox could not find it — it printed "Could not find profile folder" and exited.
// So the directory is created first, and handed over, and Firefox has something to find.
//
// The binary is named too, because geckodriver otherwise picks whichever Firefox is first
// on the path, and "whichever is first" is not a decision anyone made on purpose.
const profile = await mkdtemp(join(tmpdir(), 'modelpulse-firefox-'));

/**
 * Start Firefox.
 *
 * ## Why headed, and why this binary
 *
 * Two macOS facts, both discovered the hard way.
 *
 * **Headless Firefox does not start here.** It prints "Could not find profile folder" and
 * exits — with `-headless`, with `MOZ_HEADLESS=1`, with a profile in the system temp
 * directory, with a profile in the home directory, and with a hand-written `profiles.ini`.
 *
 * **The reason is App Management.** macOS protects one application from another's data
 * directory, and it matches on the *name*: creating a directory called `Firefox` inside
 * `~/Library/Application Support` is refused with "Operation not permitted", while
 * `FirefoxTest`, `Firefox.app` and `Chrome` are all allowed. Firefox launched from a
 * terminal inherits the terminal as its responsible process, so it cannot create its own
 * directory either — it shows a "Profile Missing" window instead.
 *
 * Launched through LaunchServices (`open -a Firefox`) the responsible process is Firefox
 * itself, and it creates its profile perfectly. That is what the one-time setup below
 * does, and after it the profile exists and geckodriver can drive Firefox normally.
 *
 * The binary is the copy in the user's own `Applications` folder because the installed one
 * carries a quarantine flag, and Firefox's own sandbox helper cannot operate on a
 * quarantined bundle.
 */
async function startFirefox(extraArgs) {
  return driver('POST', '/session', {
    capabilities: {
      alwaysMatch: {
        browserName: 'firefox',
        'moz:firefoxOptions': {
          // The copy in the user's own Applications folder, not the one in /Applications.
          //
          // The installed app carries a quarantine flag, and Firefox's own sandbox helper
          // cannot operate on a quarantined bundle — geckodriver's Firefox died with
          // "sandbox_extension_issue_file_to_process failed … Operation not permitted".
          // The copy has the flag removed and the sandbox works.
          binary: join(homedir(), 'Applications', 'Firefox.app', 'Contents', 'MacOS', 'firefox'),
          args: [...extraArgs, '-profile', profile],
          prefs: {
            // The console to the terminal, so a script error is visible rather than silent.
            'devtools.console.stdout.content': true
          }
        }
      }
    }
  });
}

let session;
try {
  session = await startFirefox(['-headless']);
  console.log('  (headless)');
} catch {
  session = await startFirefox([]);
  console.log('  (headed — headless Firefox will not start on this machine)');
}
const sessionId = session.sessionId;
process.on('exit', () => {
  fetch(`http://127.0.0.1:${GECKO_PORT}/session/${sessionId}`, { method: 'DELETE' }).catch(
    () => {}
  );
});

const goTo = (url) => driver('POST', `/session/${sessionId}/url`, { url });
const run = (script, args = []) =>
  driver('POST', `/session/${sessionId}/execute/sync`, { script, args });

// ── 3. The landing ──────────────────────────────────────────────────────────────────────
const LANDING = `http://127.0.0.1:${PORT}/?intro=1&hold=1`;
await goTo(LANDING);
await sleep(9000);

const page = JSON.parse(
  await run(`return JSON.stringify({
    hasLanding: !!document.querySelector('.mp-landing'),
    bootFrame: !!document.getElementById('mp-boot-static'),
    title: document.title,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    width: window.innerWidth
  });`)
);

console.log(`  ${page.width}px wide`);

if (!page.hasLanding) failures.push('the landing did not render in Firefox');
else console.log('  ✓ the landing rendered');

if (page.bootFrame) failures.push('the static boot frame is still on screen in Firefox');
else console.log('  ✓ the boot frame was replaced');

if (page.scrollWidth > page.clientWidth + 1) {
  failures.push(
    `the page scrolls sideways in Firefox — ${page.scrollWidth}px of content in ${page.clientWidth}px`
  );
} else {
  console.log('  ✓ no sideways scrolling');
}

// ── 4. Tap targets ─────────────────────────────────────────────────────────────────────
const landingAudit = JSON.parse(await run(`return ${TAP_TARGET_AUDIT.trim()}`));
if (landingAudit.failing.length > 0) {
  failures.push(
    `${landingAudit.failing.length} landing tap target(s) are too small, or too close to ` +
      `another target: ` +
      landingAudit.failing
        .slice(0, 5)
        .map((t) => `"${t.label}" ${t.w}×${t.h}`)
        .join(', ')
  );
} else {
  console.log(
    `  ✓ every landing tap target is usable (${landingAudit.total} of them, ${landingAudit.under} under 24px but with room)`
  );
}

// ── 4b. The dashboard's tap targets ──────────────────────────────────────────────────────
// The landing is not the only page with controls on it, and the dashboard has more of them.
await goTo(`http://127.0.0.1:${PORT}/app`);
await sleep(6000);
const dashAudit = JSON.parse(await run(`return ${TAP_TARGET_AUDIT.trim()}`));
if (dashAudit.failing.length > 0) {
  failures.push(
    `${dashAudit.failing.length} dashboard tap target(s) are too small, or too close to ` +
      `another target: ` +
      dashAudit.failing
        .slice(0, 5)
        .map((t) => `"${t.label}" ${t.w}×${t.h}`)
        .join(', ')
  );
} else {
  console.log(
    `  ✓ every dashboard tap target is usable (${dashAudit.total} of them, ${dashAudit.under} under 24px but with room)`
  );
}
await goTo(LANDING);
await sleep(4000);

// ── 5. The live proof ───────────────────────────────────────────────────────────────────
const proof = await run(
  `const match = document.body.innerText.match(/(\\d+)\\/(\\d+) answered/); return match ? match[0] : null;`
);
if (proof) console.log(`  ✓ the live proof answered: ${proof}`);
else warnings.push('the live proof has not reported a result yet');

// ── 6. The assets were fetched ──────────────────────────────────────────────────────────
// This is where a Content-Security-Policy problem appears: the browser asks for the
// document, the policy blocks the subresources, and the page never becomes the app.
const requested = [...log.matchAll(/\[req\] GET (\S+)/g)].map((m) => m[1]);
const wanted = [
  { label: 'the document', test: (p) => p === '/' || p.startsWith('/?') },
  { label: 'the JavaScript', test: (p) => p.startsWith('/assets/') && p.endsWith('.js') },
  { label: 'the stylesheet', test: (p) => p.startsWith('/assets/') && p.endsWith('.css') },
  { label: 'the web fonts', test: (p) => p.startsWith('/fonts/') && p.endsWith('.woff2') }
];
for (const { label, test } of wanted) {
  if (requested.some(test)) console.log(`  ✓ Firefox fetched ${label}`);
  else failures.push(`Firefox did not fetch ${label} — the page cannot render without it`);
}

// ── 7. The handoff ──────────────────────────────────────────────────────────────────────
await goTo(`http://127.0.0.1:${PORT}/?intro=1`);
await sleep(17000);
const where = await run('return location.pathname;');
if (where !== '/app') {
  failures.push(`the handoff did not happen in Firefox — still on ${where}`);
} else {
  console.log('  ✓ the landing handed off to /app');
}

// ── 8. The dashboard ────────────────────────────────────────────────────────────────────
await sleep(5000);
const dash = JSON.parse(
  await run(`return JSON.stringify({
    cards: document.querySelectorAll('.mp-model-card').length,
    rows: document.querySelectorAll('.mp-grid__row').length,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth
  });`)
);
if (dash.cards === 0 && dash.rows === 0) {
  failures.push('the dashboard rendered no models in Firefox');
} else {
  console.log(`  ✓ the dashboard rendered (${dash.cards} cards, ${dash.rows} rows)`);
}
if (dash.scrollWidth > dash.clientWidth + 1) {
  failures.push(
    `the dashboard scrolls sideways in Firefox — ${dash.scrollWidth}px of content in ${dash.clientWidth}px`
  );
} else {
  console.log('  ✓ the dashboard does not scroll sideways');
}

// ── 9. Firefox's own console ───────────────────────────────────────────────────────────
//
// The console pref sends the browser's messages to Firefox's stdout, which geckodriver
// inherits. They are captured rather than printed, so the check's own output stays
// readable, and the site's errors can still be found in them.
const siteErrors = [
  ...new Set(
    geckoLog
      .split('\n')
      .filter((line) => /JavaScript error:|Unhandled/i.test(line))
      .filter((line) => /127\.0\.0\.1/.test(line) || /Uncaught/.test(line))
  )
];
if (siteErrors.length > 0) {
  failures.push(
    `${siteErrors.length} JavaScript error(s) in Firefox: ` + siteErrors.slice(0, 3).join(' | ')
  );
} else {
  console.log('  ✓ no JavaScript errors');
}

// ── 10. A picture ───────────────────────────────────────────────────────────────────────
await mkdir(SHOTS, { recursive: true });
const shot = await driver('GET', `/session/${sessionId}/screenshot`);
await writeFile(join(SHOTS, 'firefox-dashboard.png'), Buffer.from(shot, 'base64'));
console.log(`  ✓ a screenshot is in ${SHOTS}`);

await goTo(LANDING);
await sleep(6000);
const shot2 = await driver('GET', `/session/${sessionId}/screenshot`);
await writeFile(join(SHOTS, 'firefox-landing.png'), Buffer.from(shot2, 'base64'));
console.log(`  ✓ a landing screenshot is in ${SHOTS}`);

await driver('DELETE', `/session/${sessionId}`).catch(() => {});
gecko.kill('SIGKILL');
server.kill('SIGKILL');

if (warnings.length > 0) {
  console.log('\nwarnings:');
  for (const warning of warnings) console.log(`  - ${warning}`);
}

if (failures.length > 0) {
  console.error('\nFirefox failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe site works in Firefox.');
}
