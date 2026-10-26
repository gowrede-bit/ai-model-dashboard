#!/usr/bin/env node
/**
 * Check the security headers in a real browser.
 *
 * A CSP that is wrong does not fail loudly — it fails by blocking a provider probe and
 * leaving that provider's row reading "no measurement", which looks exactly like a healthy
 * provider that simply has not answered yet. So the policy is exercised in Chrome, with the
 * console watched for violations, against the real pages.
 *
 * Run:  node scripts/check-security-headers.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9344;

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
    '--user-data-dir=/tmp/mp-chrome-security',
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
const violations = [];
const consoleErrors = [];

socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === 'Log.entryAdded') {
    const entry = msg.params.entry;
    if (entry.source === 'security' || /Content Security Policy/i.test(entry.text)) {
      violations.push(entry.text);
    }
    if (entry.level === 'error') consoleErrors.push(entry.text);
  }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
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
await send('Log.enable');
await send('Network.enable');
// The HTTP cache must be off. A cached response carries the headers it was stored with, so
// a re-run after a policy change would otherwise test the *old* policy and report violations
// that the current server no longer produces.
await send('Network.setCacheDisabled', { cacheDisabled: true });

const PAGES = ['/', '/app', '/deprecations', '/free-tiers', '/providers/anthropic', '/nope'];

for (const path of PAGES) {
  violations.length = 0;
  consoleErrors.length = 0;

  await send('Page.navigate', { url: 'about:blank' });
  await sleep(200);
  await send('Page.navigate', { url: `${BASE}${path}` });
  await sleep(1800);

  const probe = await send('Runtime.evaluate', {
    expression: `JSON.stringify({
      url: location.pathname,
      title: document.title,
      hasContent: document.body.innerText.length > 200,
      appMounted: Boolean(document.querySelector('#root')?.firstElementChild)
    })`,
    returnByValue: true
  });

  const state = JSON.parse(probe.result?.result?.value ?? '{}');

  // A CSP violation is the failure this script exists to catch. Other console errors are
  // reported but do not fail the run: the app's live probe deliberately makes a CORS request
  // that a provider may refuse, and it falls back to a no-cors probe — that refusal is the
  // app working, not a policy failure.
  const ok = violations.length === 0;
  console.log(
    `${ok ? '✓' : '✗'} ${path.padEnd(22)} ${state.title?.slice(0, 52) ?? ''}`
  );
  for (const v of violations) console.log(`    CSP: ${v}`);
  for (const e of consoleErrors) {
    if (/Content Security Policy/i.test(e)) continue;
    console.log(`    note: ${e}`);
  }
  if (violations.length > 0) process.exitCode = 1;
}

// The header itself, as the server sends it.
const response = await fetch(`${BASE}/`);
console.log('\nSecurity headers on /:');
for (const [name, value] of response.headers) {
  if (/content-security-policy|content-type-options|referrer-policy|permissions-policy|frame-options|cross-origin|strict-transport/i.test(name)) {
    console.log(`  ${name}: ${value.slice(0, 110)}${value.length > 110 ? '…' : ''}`);
  }
}

socket.close();
chrome.kill('SIGKILL');
