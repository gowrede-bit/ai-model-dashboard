#!/usr/bin/env node
/**
 * The mobile Chrome check, on a real phone over USB.
 *
 * ## Why a real phone and not an emulated viewport
 *
 * Chrome's device emulation changes the viewport and the user agent. It does not change the
 * touch handling, the real font rasterisation, the real network stack, or the browser's own
 * idea of how big a finger is. A layout that passes every emulated check can still be
 * unusable on the device — and one of the bugs this project cares about most (a tap target
 * too small to hit) is precisely the kind that emulation cannot see.
 *
 * So this drives the browser on the phone, over the DevTools Protocol, with the phone
 * connected by USB.
 *
 * ## How it is wired
 *
 * `adb reverse` makes the Mac's server reachable at `127.0.0.1:4173` on the phone, and
 * `adb forward` exposes the phone's Chrome DevTools socket on the Mac. The script then
 * speaks CDP to the phone the same way it speaks to the desktop browser.
 *
 * ## Setup
 *
 *   adb reverse tcp:4173 tcp:4173
 *   adb forward tcp:9333 localabstract:chrome_devtools_remote
 *   node scripts/check-mobile-chrome.mjs
 *
 * Run:  node scripts/check-mobile-chrome.mjs [--cdp http://127.0.0.1:9333] [--adb <serial>]
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TAP_TARGET_AUDIT } from './lib/tap-target-audit.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SHOTS = join(ROOT, '.workbuddy-ai', 'reports', 'mobile');

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 ? args[i + 1] : fallback;
};

const CDP = arg('cdp', 'http://127.0.0.1:9333');
const DEVICE = arg('adb', null);

const failures = [];
const warnings = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The CDP plumbing. Re-created when the check attaches to a different tab. */
let id = 1;
const pending = new Map();
const consoleErrors = [];
const securityMessages = [];

// ── 0. Is the phone even awake? ─────────────────────────────────────────────────────────
// A locked phone with the screen off is not a broken site, and the check must not report it
// as one.
//
// The landing's handoff timer pauses while the page is hidden — deliberately, so a reader who
// switches apps is not dragged to the dashboard when they come back. A phone whose display
// is off is exactly that case, so the timer never runs, the page never paints, and every
// measurement comes back empty.
//
// The distinction matters: "the site is broken" and "the phone is asleep" need different
// answers, and only one of them is the site's fault.
if (DEVICE) {
  const display = await new Promise((done) => {
    const child = spawn(
      'adb',
      ['-s', DEVICE, 'shell', 'dumpsys', 'display'],
      { stdio: ['ignore', 'pipe', 'ignore'] }
    );
    let out = '';
    child.stdout.on('data', (chunk) => (out += chunk));
    child.on('exit', () => done(out));
  });

  if (/Display State=OFF/.test(display)) {
    console.log('The phone\'s display is off — the page is hidden, so the site cannot be measured.');
    console.log('  Wake the phone and re-run. (A locked phone is not a broken site.)');
    process.exit(0);
  }
}

// ── 0b. The wiring ──────────────────────────────────────────────────────────────────────
// `adb reverse` makes the Mac's server reachable at 127.0.0.1:4173 on the phone, and
// `adb forward` exposes the phone's Chrome DevTools socket on the Mac.
//
// Both are done here rather than left to the caller, because a forward that has been
// dropped — by a Chrome restart, by the phone going to sleep, by anything — looks exactly
// like a browser that is not there, and the run would fail for a reason that has nothing
// to do with the site.
if (DEVICE) {
  const adb = (args) =>
    new Promise((done) => {
      const child = spawn('adb', ['-s', DEVICE, ...args], { stdio: 'ignore' });
      child.on('exit', done);
    });

  await adb(['reverse', 'tcp:4173', 'tcp:4173']);
  await adb(['forward', 'tcp:9333', 'localabstract:chrome_devtools_remote']);

  // Chrome has to be running for the DevTools socket to exist. Launching it with the URL
  // also brings it to the front, which matters: the landing's handoff timer pauses while
  // the page is hidden, so a check that leaves another app in the foreground would report
  // a handoff that never fires.
  await new Promise((done) => {
    const child = spawn(
      'adb',
      [
        '-s',
        DEVICE,
        'shell',
        'am',
        'start',
        '-a',
        'android.intent.action.VIEW',
        '-d',
        'http://127.0.0.1:4173/?intro=1&hold=1'
      ],
      { stdio: 'ignore' }
    );
    child.on('exit', done);
  });
  await sleep(4000);

  // Every earlier run of this check left a tab behind, and an Android intent opens a **new**
  // tab each time — so the phone ends up with a dozen of them. A background tab's renderer
  // is throttled by Chrome, and a throttled renderer does not answer `Runtime.evaluate`
  // promptly, so the check would time out on a page that is working perfectly.
  //
  // So: one tab is kept, and the rest are blanked. The blanked ones stay open — closing
  // them needs the browser-level DevTools endpoint — but a blank tab has nothing to
  // throttle.
  const existing = await (await fetch(`${CDP}/json/list`)).json();
  const siteTabs = existing.filter(
    (t) => t.type === 'page' && (t.url || '').includes('127.0.0.1:4173')
  );
  const keep = siteTabs[siteTabs.length - 1];
  for (const tab of siteTabs) {
    if (tab.id === keep?.id) continue;
    await blankTab(tab.webSocketDebuggerUrl);
  }
}

/** Send a tab to `about:blank`, so its renderer has nothing left to throttle. */
async function blankTab(webSocketDebuggerUrl) {
  const socket = new WebSocket(webSocketDebuggerUrl);
  await new Promise((r) => socket.addEventListener('open', r, { once: true }));
  socket.send(JSON.stringify({ id: 1, method: 'Page.navigate', params: { url: 'about:blank' } }));
  await new Promise((r) => setTimeout(r, 400));
  socket.close();
}

// ── 1. The phone's browser, over CDP ────────────────────────────────────────────────────
// The connection is re-established rather than made once.
//
// An Android intent opens a **new tab**, so the page that was being inspected is often not
// the page that is now showing the site. The check re-resolves the target by URL every time
// it navigates, and reconnects when the target has changed.
let ws = null;
let pageId = null;

/**
 * Make sure the DevTools forward is alive.
 *
 * The forward is a connection to the phone's Chrome, and Chrome restarts: an update, a
 * crash, or the browser reclaiming memory. When it goes, the forward goes with it, and the
 * next request fails with `ECONNREFUSED` — which looks exactly like "the phone is not
 * there". So it is re-established on demand rather than once at the start.
 */
/**
 * Make sure the phone can reach the Mac's server.
 *
 * `adb reverse` maps the phone's own `127.0.0.1:4173` onto the Mac's, so the site is
 * reachable over USB without the phone and the Mac having to share a network. It is a
 * connection to the adb daemon, and the daemon drops it: a device reconnecting, a USB
 * re-enumeration, an adb restart. When it goes, the phone gets Chrome's "site can't be
 * reached" page, which looks like a broken site and is not.
 *
 * So it is re-established before every navigation rather than once at the start.
 */
async function ensureReverse() {
  if (!DEVICE) return;
  const child = spawn('adb', ['-s', DEVICE, 'reverse', 'tcp:4173', 'tcp:4173'], {
    stdio: 'ignore'
  });
  await new Promise((done) => child.on('exit', done));
}

async function ensureForward() {
  if (!DEVICE) return;
  try {
    await fetch(`${CDP}/json/list`);
    return;
  } catch {
    // The forward is gone; put it back.
  }
  await new Promise((done) => {
    const child = spawn(
      'adb',
      ['-s', DEVICE, 'forward', 'tcp:9333', 'localabstract:chrome_devtools_remote'],
      { stdio: 'ignore' }
    );
    child.on('exit', done);
  });
  await sleep(1500);
}

async function connect({ force = false } = {}) {
  await ensureForward();
  const list = await (await fetch(`${CDP}/json/list`)).json();
  const pages = list.filter((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (pages.length === 0) throw new Error('no debuggable page on the phone');

  // The **newest** tab showing the site. The list is in creation order, and an intent opens
  // a new tab each time, so the last one is the one that was just opened — and the one
  // Chrome has in the foreground.
  const siteTabs = pages.filter((t) => (t.url || '').includes('127.0.0.1:4173'));
  const target = siteTabs[siteTabs.length - 1] ?? pages[0];

  if (ws && target.id === pageId && !force) return;

  ws?.close();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  pageId = target.id;

  id = 1;
  pending.clear();
  consoleErrors.length = 0;
  securityMessages.length = 0;

  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);

    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(
        message.params.args
          .map((a) => a.value ?? a.description ?? a.unserializableValue ?? '')
          .join(' ')
          .slice(0, 300)
      );
    }
    if (message.method === 'Log.entryAdded') {
      const entry = message.params.entry;
      if (entry.source === 'security') securityMessages.push(`${entry.level}: ${entry.text}`);
      if (entry.level === 'error') consoleErrors.push(`[log] ${entry.text.slice(0, 300)}`);
    }

    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  });
}

/**
 * Attach, and turn on the domains the check reads.
 *
 * The domains have to be re-enabled after every navigation. A navigation can swap the
 * renderer process — on a phone with limited memory it does — and the old session goes with
 * it, so a `Runtime.evaluate` sent afterwards is answered by nobody. Re-attaching is the
 * fix, and it is cheap.
 */
async function attach() {
  await connect({ force: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
}

const send = (method, params = {}) =>
  new Promise((r) => {
    const i = id++;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

/**
 * Open a URL in the phone's Chrome, and bring Chrome to the front.
 *
 * Navigating over CDP alone is not enough on a phone. The browser has to be **visible**,
 * because the landing's handoff timer pauses when the page is hidden — deliberately, so a
 * reader who switches away is not dragged to the dashboard when they come back. With
 * another app in the foreground the page stays hidden, the timer never runs, and the
 * handoff check fails for a reason that has nothing to do with the code.
 */
/**
 * Evaluate an expression in the page.
 *
 * The timeout matters. `Runtime.evaluate` is answered by the renderer, and a renderer that
 * is busy — the dashboard parsing a thousand rows, say — does not answer at all. Without a
 * deadline the request simply never comes back, and the script waits forever on a promise
 * that will never settle.
 */
const evaluate = async (expression, { timeoutMs = 25_000, attempts = 2 } = {}) => {
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const result = await Promise.race([
        send('Runtime.evaluate', {
          expression,
          returnByValue: true,
          awaitPromise: true
        }),
        new Promise((_, giveUp) =>
          setTimeout(() => giveUp(new Error('the page did not answer in time')), timeoutMs)
        )
      ]);
      if (result.result?.exceptionDetails) {
        throw new Error(result.result.exceptionDetails.text ?? 'the page threw');
      }
      return result.result?.result?.value;
    } catch (err) {
      lastError = err;
      // The phone may have dropped from USB to Wi-Fi, or the renderer may have swapped.
      // Both are transient, and both are fixed by asking again.
      await attach();
      await sleep(1500);
    }
  }
  throw lastError ?? new Error('the page did not answer');
};

/** The URL the phone is showing, read from the browser rather than from the page. */
async function currentUrl() {
  await ensureForward();
  const list = await (await fetch(`${CDP}/json/list`)).json();
  const pages = list.filter((t) => t.type === 'page' && (t.url || '').includes('127.0.0.1:4173'));
  const page = pages[pages.length - 1] ?? list.find((t) => t.type === 'page');
  return page?.url ?? '(unknown)';
}

async function openOnThePhone(url) {
  if (!DEVICE) {
    await send('Page.navigate', { url });
    return;
  }
  await ensureReverse();

  // The first load is an intent, because it has to bring Chrome to the front. After that
  // the navigation happens over CDP, in the **same tab** — an intent would open another one,
  // and the phone would fill up with tabs that each need a renderer Chrome has to throttle.
  await send('Page.navigate', { url });
  await sleep(3000);
  // The navigation may have replaced the renderer; re-attach and re-enable.
  await attach();
  await send('Page.bringToFront');
  await sleep(800);
}

// ── 2. Load the landing ─────────────────────────────────────────────────────────────────
// The wiring above has already opened it in Chrome; connect to that tab and reload it, so
// the run starts from a known state rather than from whatever the previous run left behind.
await attach();

// Bring the tab to the front, and make it so.
//
// This is not a detail. The landing's handoff timer **pauses while the page is hidden** —
// deliberately, so a reader who switches to another app is not dragged to the dashboard when
// they come back. A tab that is in the background is hidden, so its timer never runs, and
// the check would report a handoff that never happens for a reason that has nothing to do
// with the code.
//
// `Page.bringToFront` is the browser's own answer to "show this tab", and it makes
// `document.visibilityState` become `visible` — which is what the page is actually asking
// about.
await send('Page.bringToFront');
await sleep(1200);

const LANDING = 'http://127.0.0.1:4173/?intro=1&hold=1';
await openOnThePhone(LANDING);
await sleep(9000);

console.log('phone — Chrome on the device');

// ── 3. The device itself ────────────────────────────────────────────────────────────────
const device = await evaluate(`JSON.stringify({
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: window.devicePixelRatio,
  ua: navigator.userAgent,
  touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0
})`);
const info = JSON.parse(device);
console.log(
  `  ${info.width}×${info.height} CSS px @ ${info.dpr}x, touch: ${info.touch ? 'yes' : 'no'}`
);

// ── 4. The page rendered ────────────────────────────────────────────────────────────────
const rendered = JSON.parse(
  await evaluate(`JSON.stringify({
    hasLanding: !!document.querySelector('.mp-landing'),
    bootFrame: !!document.getElementById('mp-boot-static'),
    title: document.title,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth
  })`)
);

if (!rendered.hasLanding) failures.push('the landing did not render on the phone');
else console.log('  ✓ the landing rendered');

if (rendered.bootFrame) {
  failures.push('the static boot frame is still on screen — the app did not take over');
} else {
  console.log('  ✓ the boot frame was replaced');
}

// ── 5. No sideways scrolling ────────────────────────────────────────────────────────────
// A page that scrolls sideways on a phone is the most common layout failure there is, and
// it is the one an emulated viewport is least likely to reproduce.
if (rendered.scrollWidth > rendered.clientWidth + 1) {
  failures.push(
    `the page scrolls sideways — ${rendered.scrollWidth}px of content in ${rendered.clientWidth}px`
  );
} else {
  console.log('  ✓ no sideways scrolling');
}

// ── 6. Tap targets ──────────────────────────────────────────────────────────────────────
// 24px is the WCAG 2.2 minimum; 44px is what Apple and Google both recommend. A control
// that is technically legal and practically missable is still a control people cannot use.
// The WCAG rule, not a blanket one. A target under 24px passes if the 24px circle around
// it touches nothing else — which is what lets a dense card footer carry small metadata
// links without every one of them being a failure.
const landingAudit = JSON.parse(await evaluate(TAP_TARGET_AUDIT));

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

// ── 7. The live proof ───────────────────────────────────────────────────────────────────
const proof = await evaluate(`(() => {
  const text = document.body.innerText;
  const match = text.match(/(\\d+)\\/(\\d+) answered/);
  return match ? match[0] : null;
})()`);
if (proof) console.log(`  ✓ the live proof answered: ${proof}`);
else warnings.push('the live proof has not reported a result yet');

// ── 8. Console and security ─────────────────────────────────────────────────────────────
if (consoleErrors.length > 0) {
  const unique = [...new Set(consoleErrors)];
  console.log(`  (${unique.length} console error(s), recorded below)`);
  for (const error of unique.slice(0, 6)) console.log(`    ${error}`);
} else {
  console.log('  ✓ no console errors');
}

if (securityMessages.length > 0) {
  failures.push(
    `the browser reported ${securityMessages.length} security message(s): ` +
      securityMessages.slice(0, 3).join(' | ')
  );
} else {
  console.log('  ✓ no CSP or security messages');
}

// ── 9. A picture ────────────────────────────────────────────────────────────────────────
await mkdir(SHOTS, { recursive: true });
if (DEVICE) {
  const shot = await new Promise((done) => {
    const child = spawn('adb', ['-s', DEVICE, 'exec-out', 'screencap', '-p'], {
      stdio: ['ignore', 'pipe', 'ignore']
    });
    const chunks = [];
    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.on('exit', () => done(Buffer.concat(chunks)));
  });
  if (shot.length > 1000) {
    await writeFile(join(SHOTS, 'chrome-landing.png'), shot);
    console.log(`  ✓ a screenshot is in ${SHOTS}`);
  }
}

// ── 10. The handoff ─────────────────────────────────────────────────────────────────────
// The landing's twelve seconds have to be enough on a phone too, and the handoff has to
// work when the reader is holding the device in their hand.
await openOnThePhone('http://127.0.0.1:4173/?intro=1');
await sleep(17000);

// The URL is read from the DevTools **target list**, not from the page.
//
// `Runtime.evaluate` has to be answered by the renderer, and the renderer that just landed
// on the dashboard is busy: it is parsing the catalogue and starting the sweep. Asking it
// a question at that moment is a question that does not get answered for a while — and a
// check that times out for that reason reports a failure that is really just impatience.
// The target list is answered by the browser, not the page, and it always answers.
const where = await currentUrl();
const wherePath = where.startsWith('http') ? new URL(where).pathname : where;
if (wherePath !== '/app') {
  failures.push(`the handoff did not happen on the phone — still on ${where}`);
} else {
  console.log('  ✓ the landing handed off to /app on the phone');
}

// ── 11. The dashboard on the phone ───────────────────────────────────────────────────────
// The dashboard is polled rather than measured once.
//
// The first paint on a phone is a real amount of work: the renderer parses the bundle,
// reads the catalogue, and starts the sweep. Asking it a single question with a deadline
// measures the deadline, not the site. Polling asks the same question repeatedly until the
// page answers, and the time it took is the finding.
await sleep(4000);
let dash = null;
const startedAt = Date.now();
for (let attempt = 0; attempt < 12 && dash === null; attempt += 1) {
  try {
    const answer = await evaluate(
      `JSON.stringify({
        cards: document.querySelectorAll('.mp-model-card').length,
        rows: document.querySelectorAll('.mp-grid__row').length,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      })`,
      { timeoutMs: 10_000 }
    );
    if (answer) dash = JSON.parse(answer);
  } catch {
    // The renderer is busy. Ask again.
  }
  if (dash === null) await sleep(5000);
}
const dashSeconds = Math.round((Date.now() - startedAt) / 1000);

if (dash === null) {
  failures.push('the dashboard never became interactive on the phone');
} else {
  console.log(`  ✓ the dashboard became interactive in ${dashSeconds}s`);
}
if (dash.cards === 0 && dash.rows === 0) {
  failures.push('the dashboard rendered no models on the phone');
} else {
  console.log(`  ✓ the dashboard rendered on the phone (${dash.cards} cards, ${dash.rows} rows)`);
}
if (dash.scrollWidth > dash.clientWidth + 1) {
  failures.push(
    `the dashboard scrolls sideways on the phone — ${dash.scrollWidth}px of content in ${dash.clientWidth}px`
  );
} else {
  console.log('  ✓ the dashboard does not scroll sideways');
}

// The dashboard's own tap targets, on the device where they have to be hit with a thumb.
const dashAudit = JSON.parse(await evaluate(TAP_TARGET_AUDIT));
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

if (DEVICE) {
  const shot = await new Promise((done) => {
    const child = spawn('adb', ['-s', DEVICE, 'exec-out', 'screencap', '-p'], {
      stdio: ['ignore', 'pipe', 'ignore']
    });
    const chunks = [];
    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.on('exit', () => done(Buffer.concat(chunks)));
  });
  if (shot.length > 1000) {
    await writeFile(join(SHOTS, 'chrome-dashboard.png'), shot);
    console.log(`  ✓ a dashboard screenshot is in ${SHOTS}`);
  }
}

ws.close();

if (warnings.length > 0) {
  console.log('\nwarnings:');
  for (const warning of warnings) console.log(`  - ${warning}`);
}

if (failures.length > 0) {
  console.error('\nmobile Chrome failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe site works on the phone.');
}
