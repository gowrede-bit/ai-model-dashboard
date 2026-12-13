#!/usr/bin/env node
/**
 * The Mobile Safari check, on a real iPhone over USB.
 *
 * ## Why a real device
 *
 * iOS Safari is the engine this project had never been exercised on, and it is the engine with
 * the longest list of quirks: its own viewport rules, its own touch handling, and a stricter
 * `upgrade-insecure-requests`. An emulated viewport cannot see any of it.
 *
 * ## How it is wired
 *
 * `ios_webkit_debug_proxy` (Homebrew) exposes the phone's WebKit inspector over HTTP/WebSocket.
 * Modern iOS exposes a **multi-target** protocol: the socket accepts `Target.*` and a page is
 * reached with `Target.sendMessageToTarget`, whose replies arrive as
 * `Target.dispatchMessageFromTarget`. This client discovers the targets, picks the one showing
 * the site, and drives it with `Runtime.evaluate`.
 *
 * ## One-time setup
 *
 *   brew install libimobiledevice ios-webkit-debug-proxy
 *
 * On the iPhone: Settings → Apps → Safari → Advanced → **Web Inspector** on. Connect by USB, tap
 * **Trust**.
 *
 *   ios_webkit_debug_proxy -c $(idevice_id -l | head -1):9322     # keep it running
 *   open the site in Safari on the phone
 *   node scripts/check-mobile-safari.mjs --url http://<mac-lan-ip>:4188
 *
 * Run:  node scripts/check-mobile-safari.mjs [--proxy http://127.0.0.1:9322] [--url <origin>]
 */
import { TAP_TARGET_AUDIT } from './lib/tap-target-audit.mjs';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 ? args[i + 1] : fallback;
};

const PROXY = arg('proxy', 'http://127.0.0.1:9322').replace(/\/+$/, '');
const BASE = arg('url', 'https://aimodeldashboard.com').replace(/\/+$/, '');
const JSON_OUT = args.includes('--json');
const HOST = new URL(BASE).host;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failures = [];
const warnings = [];
const messages = [];

const fail = (m) => failures.push(m);
const pass = (m) => { if (!JSON_OUT) console.log(`  ✓ ${m}`); };

/** The WebKit multi-target client: `Target.*` outside, page commands inside. */
class WebKitClient {
  constructor(socket) {
    this.socket = socket;
    this.outerId = 1;
    this.innerId = 1;
    this.targets = new Map();
    this.outerPending = new Map();
    this.innerPending = new Map();
    this.eventListeners = [];

    socket.addEventListener('message', (event) => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }

      if (message.id && this.outerPending.has(message.id)) {
        this.outerPending.get(message.id)(message);
        this.outerPending.delete(message.id);
        return;
      }
      if (message.method === 'Target.targetCreated' || message.method === 'Target.targetInfoChanged') {
        const info = message.params?.targetInfo;
        if (info) this.targets.set(info.targetId, info);
        return;
      }
      if (message.method === 'Target.dispatchMessageFromTarget') {
        let inner;
        try { inner = JSON.parse(message.params.message); } catch { return; }
        if (inner.id && this.innerPending.has(inner.id)) {
          this.innerPending.get(inner.id)(inner);
          this.innerPending.delete(inner.id);
        } else if (inner.method) {
          for (const listener of this.eventListeners) listener(inner);
        }
      }
    });
  }

  outer(method, params = {}, timeoutMs = 5000) {
    const id = this.outerId++;
    return new Promise((resolve) => {
      this.outerPending.set(id, resolve);
      this.socket.send(JSON.stringify({ id, method, params }));
      setTimeout(() => { if (this.outerPending.delete(id)) resolve({ timeout: true }); }, timeoutMs);
    });
  }

  inner(targetId, method, params = {}, timeoutMs = 8000) {
    const id = this.innerId++;
    return new Promise((resolve) => {
      this.innerPending.set(id, resolve);
      this.socket.send(JSON.stringify({
        id: this.outerId++,
        method: 'Target.sendMessageToTarget',
        params: { targetId, message: JSON.stringify({ id, method, params }) }
      }));
      setTimeout(() => { if (this.innerPending.delete(id)) resolve({ timeout: true, method }); }, timeoutMs);
    });
  }
}

async function proxyTargets() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(`${PROXY}/json`, { signal: AbortSignal.timeout(5000) });
      if (response.ok) return response.json();
    } catch { /* not up yet */ }
    await sleep(500);
  }
  return null;
}

const listed = await proxyTargets();
if (!listed) {
  console.error(`\nNo iOS device on the inspector proxy at ${PROXY}.\n`);
  console.error('  brew install libimobiledevice ios-webkit-debug-proxy');
  console.error('  iPhone → Settings → Apps → Safari → Advanced → Web Inspector: on');
  console.error('  ios_webkit_debug_proxy -c $(idevice_id -l | head -1):9322');
  console.error('  open the site in Safari on the phone, then re-run this check.\n');
  process.exit(2);
}

// Connect to the tab showing the site under test. ios_webkit_debug_proxy exposes one inspector
// socket per Safari tab, and each socket only discovers its own page target.
const entry =
  listed.find((t) => typeof t.url === 'string' && t.url.includes(HOST)) ?? listed[0];
const socketUrl =
  entry?.webSocketDebuggerUrl ?? `${PROXY.replace(/^http/, 'ws')}/devtools/page/1`;
const socket = new WebSocket(socketUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', () => reject(new Error('the inspector WebSocket refused the connection')), { once: true });
});

const client = new WebKitClient(socket);
client.eventListeners.push((message) => {
  if (message.method === 'Console.messageAdded') {
    const text = message.params?.message?.text ?? '';
    if (/Content Security Policy|Mixed Content|blocked|Refused/i.test(text)) messages.push(text);
  }
});

await client.outer('Target.setDiscoverTargets', { discover: true });
await sleep(800);

// Ask each target where it is; the page showing the site under test is the one to drive.
async function hrefOf(id) {
  // WebKit answers `Runtime.evaluate` only after `Runtime.enable` on that target; without it the
  // reply is an empty result, which is indistinguishable from "not a page we can read".
  await client.inner(id, 'Runtime.enable', {}, 2000);
  const probe = await client.inner(
    id,
    'Runtime.evaluate',
    { expression: 'JSON.stringify({ href: location.href, ready: document.readyState })', returnByValue: true },
    3000
  );
  const value = probe?.result?.result?.value;
  if (typeof value !== 'string') return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/**
 * Re-resolve the target after a navigation.
 *
 * WebKit recreates the page target on some navigations, so the socket keeps the same browser
 * connection but the target id changes. Re-discovering after each `goto` is what keeps the check
 * from talking to a target that no longer exists.
 */
async function resolveTarget() {
  await client.outer('Target.setDiscoverTargets', { discover: true });
  await sleep(1500);
  const ids = [...client.targets.values()].map((info) => info.targetId);
  let fallback = null;
  let fallbackState = null;
  for (const id of ids) {
    const state = await hrefOf(id);
    if (!state) continue;
    if (!fallback) {
      fallback = id;
      fallbackState = state;
    }
    if (typeof state.href === 'string' && state.href.includes(HOST)) {
      targetId = id;
      return state;
    }
  }
  if (fallback) {
    targetId = fallback;
    return fallbackState;
  }
  return null;
}

let targetId = null;
const first = await resolveTarget();
if (!first) {
  console.error(`The proxy found no Safari page showing ${HOST}. Open the site in Safari first.`);
  process.exit(2);
}

if (!JSON_OUT) console.log(`\nMobile Safari — ${BASE}\n`);

await client.inner(targetId, 'Runtime.enable', {});
await client.inner(targetId, 'Console.enable', {});

async function evaluate(expression) {
  const response = await client.inner(targetId, 'Runtime.evaluate', { expression, returnByValue: true }, 5000);
  const value = response?.result?.result?.value;
  if (typeof value !== 'string') {
    throw new Error(response?.error?.message ?? response?.result?.error?.message ?? 'the page did not return a value');
  }
  return value;
}

async function goto(url, matches) {
  // Fire the navigation and do not wait for a reply: the page unloads, so the reply is lost.
  await client.inner(targetId, 'Runtime.evaluate', { expression: `location.href = ${JSON.stringify(url)}` }, 2000);
  for (let attempt = 0; attempt < 25; attempt += 1) {
    await sleep(600);
    const state = await resolveTarget();
    if (state && typeof state.href === 'string' && matches(state) && state.ready === 'complete') {
      return true;
    }
  }
  return false;
}

async function auditPage(label) {
  const identity = JSON.parse(await evaluate(`JSON.stringify({
    ua: navigator.userAgent,
    ios: /iPhone|iPad|iPod/.test(navigator.userAgent),
    safari: /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent),
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    dpr: window.devicePixelRatio,
    viewportMeta: (document.querySelector('meta[name="viewport"]') || {}).content ?? null,
    hasHero: Boolean(document.querySelector('#landing-title')),
    bootFrame: (() => { const f = document.getElementById('mp-boot-static'); if (!f) return 'removed'; return getComputedStyle(f).display === 'none' ? 'hidden' : 'visible'; })()
  })`));

  if (!(identity.ios && identity.safari)) fail(`${label}: not iOS Safari — ${identity.ua}`);
  if (identity.viewportMeta !== 'width=device-width, initial-scale=1.0') fail(`${label}: viewport meta is "${identity.viewportMeta}"`);
  if (identity.scrollWidth > identity.viewport + 1) {
    const widest = JSON.parse(await evaluate(`JSON.stringify(
      [...document.querySelectorAll('body *')]
        .map((el) => { const r = el.getBoundingClientRect(); return { t: el.tagName.toLowerCase(), c: (el.className || '').toString().slice(0, 48), w: Math.round(r.width), right: Math.round(r.right) }; })
        .filter((x) => x.right > window.innerWidth + 1)
        .sort((a, b) => b.right - a.right)
        .slice(0, 5)
    )`));
    fail(`${label}: horizontal overflow — ${identity.scrollWidth}px in a ${identity.viewport}px viewport; widest: ${widest.map((o) => `${o.t}.${o.c} ${o.w}px/right ${o.right}`).join(' | ')}`);
  } else {
    pass(`${label}: no horizontal overflow (${identity.viewport}px viewport, dpr ${identity.dpr})`);
  }

  const audit = JSON.parse(await evaluate(TAP_TARGET_AUDIT));
  if (audit.failing.length > 0) {
    fail(`${label}: ${audit.failing.length} tap target(s) under 24px and crowded — ${audit.failing.slice(0, 5).map((t) => `${t.label} (${t.w}×${t.h})`).join(', ')}`);
  } else {
    pass(`${label}: every tap target is usable (${audit.total} of them, ${audit.under} under 24px but with room)`);
  }
  return { identity, audit };
}

// ── The landing, which is the launch-critical page ──────────────────────────────────────
// `?intro=1` forces the landing for a returning visitor; `?hold=1` stops the 12-second handoff
// from navigating away mid-audit.
await goto(`${BASE}/?intro=1&hold=1`, (state) => state.href.includes('intro=1'));
const landing = await auditPage('landing');
if (landing.identity.hasHero) pass('landing: the server-rendered hero is present');
else fail('landing: the hero is missing');
if (landing.identity.bootFrame === 'visible') fail('landing: the boot frame is still covering the page');
else pass(`landing: the boot frame is ${landing.identity.bootFrame}`);

// ── The dashboard, where the thumb actually lands ───────────────────────────────────────
await goto(`${BASE}/app`, (state) => state.href.includes('/app'));
const dashboard = await auditPage('dashboard');

if (messages.length > 0) fail(`the engine blocked a resource: ${messages.slice(0, 3).join(' | ')}`);
else pass('no security or mixed-content messages');

socket.close();

if (JSON_OUT) {
  console.log(JSON.stringify({ base: BASE, landing, dashboard, failures, warnings, messages }, null, 2));
} else {
  console.log('');
  if (failures.length > 0) {
    console.error('mobile Safari failures:');
    for (const f of failures) console.error(`  - ${f}`);
  } else {
    console.log('The landing and dashboard are usable in iOS Safari.');
  }
  for (const w of warnings) console.log(`  note: ${w}`);
}

process.exit(failures.length === 0 ? 0 : 1);