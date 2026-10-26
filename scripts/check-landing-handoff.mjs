#!/usr/bin/env node
/**
 * Does the landing's timed handoff actually work in a browser?
 *
 * ## Why this is a script and not a test
 *
 * The claim under test is about a **reader's experience**: the countdown runs, and the page
 * hands itself to the dashboard without a press. A unit test with fake timers can say the
 * timer fires; only a browser can say the reader ends up in the dashboard, and that the
 * countdown was visible while it ran.
 *
 * It also covers the two ways this breaks in practice. A `?intro=1` that does not force the
 * landing is a share link that silently skips the introduction. A handoff that never fires
 * leaves the reader on a marketing page when they came to use the product.
 *
 * Run:  node scripts/check-landing-handoff.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9399;

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--user-data-dir=/tmp/mp-chrome-landing',
    'about:blank'
  ],
  { stdio: 'ignore' }
);

process.on('exit', () => chrome.kill('SIGKILL'));

async function targetUrl() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error('Chrome did not expose a debugging target');
}

const socket = new WebSocket(await targetUrl());
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true
  });
  return result.result?.result?.value;
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });

const failures = [];
const notes = [];

/** Navigate and report where the browser ended up. */
async function visit(url) {
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(300);
  await send('Page.navigate', { url });
  return url;
}

// ── 1. A first visit counts down and hands off on its own ──────────────────────────────
await visit(`${BASE}/?intro=1`);

await sleep(2500);
const early = JSON.parse(
  await evaluate(`JSON.stringify({
    path: location.pathname + location.search,
    body: document.body.innerText.slice(0, 400)
  })`)
);

if (!early.path.startsWith('/?')) {
  failures.push(`the landing was not shown at first — the URL was ${early.path}`);
}

// The countdown has to be visible while it runs, or the reader has no idea the page is
// going to move.
if (!/\d+\s*s/.test(early.body)) {
  failures.push('the countdown was not visible on the landing');
} else {
  notes.push(`the countdown was visible while the landing was up (${early.body.match(/\d+\s*s/)?.[0]})`);
}

await sleep(13000);
const after = JSON.parse(
  await evaluate(`JSON.stringify({ path: location.pathname + location.search })`)
);

if (after.path !== '/app') {
  failures.push(`the landing did not hand off by itself — the browser was at ${after.path}`);
} else {
  notes.push('the landing handed off to /app with no press');
}

// ── 2. A returning visitor skips the landing ───────────────────────────────────────────
// The storage key is what the guard reads, and it is set by the landing itself.
await evaluate(`localStorage.setItem('modelpulse_landing_visited', '1')`);
await visit(`${BASE}/`);
await sleep(2500);
const returning = JSON.parse(
  await evaluate(`JSON.stringify({ path: location.pathname + location.search })`)
);

if (returning.path !== '/app') {
  failures.push(`a returning visitor was not sent to the dashboard — the browser was at ${returning.path}`);
} else {
  notes.push('a returning visitor went straight to /app');
}

// ── 3. `?hold=1` keeps the landing up, for audits and Lighthouse ───────────────────────
await visit(`${BASE}/?intro=1&hold=1`);
await sleep(14000);
const held = JSON.parse(
  await evaluate(`JSON.stringify({ path: location.pathname + location.search })`)
);

if (!held.path.startsWith('/?')) {
  failures.push(`?hold=1 did not hold the landing — the browser was at ${held.path}`);
} else {
  notes.push('?hold=1 kept the landing up');
}

socket.close();
chrome.kill('SIGKILL');

for (const note of notes) console.log(`✓ ${note}`);
if (failures.length > 0) {
  console.error('\nLanding handoff failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe landing handoff works in a real browser.');
}
