#!/usr/bin/env node
/**
 * Screenshot the public pages, for a look with human eyes.
 *
 * ## Why a script and not a habit
 *
 * The automated QA pass checks that a page has the right status, the right metadata and no
 * broken links. It cannot check that the page **reads** well — that the table is legible, that
 * the alternatives block is not a wall, that the radar's ordering makes sense at a glance.
 * Those are judgements, and they need eyes.
 *
 * So this takes the screenshots, and a person looks at them.
 *
 * Run:  node scripts/screenshot-pages.mjs [--url http://127.0.0.1:4173] [--out .workbuddy-ai/reports/screens]
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const outIndex = args.indexOf('--out');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';
const OUT = outIndex !== -1 ? args[outIndex + 1] : join(ROOT, '.workbuddy-ai', 'reports', 'screens');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9401;

const PAGES = [
  { path: '/', name: 'landing', width: 1440, height: 1100 },
  { path: '/deprecations', name: 'deprecations', width: 1440, height: 1400 },
  { path: '/free-tiers', name: 'free-tiers', width: 1440, height: 1400 },
  { path: '/price-index', name: 'price-index', width: 1440, height: 1500 },
  { path: '/audit', name: 'audit', width: 1440, height: 1500 },
  { path: '/providers/anthropic', name: 'provider', width: 1440, height: 1400 },
  { path: '/app', name: 'dashboard', width: 1440, height: 1100 },
  { path: '/deprecations', name: 'deprecations-mobile', width: 390, height: 1000 },
  { path: '/free-tiers', name: 'free-tiers-mobile', width: 390, height: 1000 },
  { path: '/price-index', name: 'price-index-mobile', width: 390, height: 1200 },
  { path: '/audit', name: 'audit-mobile', width: 390, height: 1200 },
  { path: '/', name: 'landing-mobile', width: 390, height: 1000 }
];

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--user-data-dir=/tmp/mp-chrome-shots',
    'about:blank'
  ],
  { stdio: 'ignore' }
);

process.on('exit', () => chrome.kill('SIGKILL'));

await mkdir(OUT, { recursive: true });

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

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: 1440,
  height: 1100,
  deviceScaleFactor: 2,
  mobile: false
});

for (const page of PAGES) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: page.width,
    height: page.height,
    deviceScaleFactor: 2,
    mobile: page.width < 600
  });
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(250);
  await send('Page.navigate', { url: `${BASE}${page.path}` });
  // Long enough for the live probe on the landing and the app to settle.
  await sleep(page.path === '/app' || page.path === '/' ? 5000 : 1200);

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!shot.result?.data) {
    console.error(`✗ ${page.name}: no screenshot`);
    continue;
  }
  const { writeFile } = await import('node:fs/promises');
  const file = join(OUT, `${page.name}.png`);
  await writeFile(file, Buffer.from(shot.result.data, 'base64'));
  console.log(`✓ ${file}`);
}

socket.close();
chrome.kill('SIGKILL');
