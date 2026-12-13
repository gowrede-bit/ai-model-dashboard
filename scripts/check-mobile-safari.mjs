#!/usr/bin/env node
/**
 * The Mobile Safari check, on a real iPhone over USB.
 *
 * ## Why a real device
 *
 * iOS Safari is the one engine this project has never been exercised on, and it is the engine with
 * the longest list of quirks: its own viewport rules, its own touch handling, and a stricter
 * `upgrade-insecure-requests` (it does not exempt loopback the way Chrome does — `check-cross-browser`
 * found that on desktop Safari first). An emulated viewport cannot see any of it.
 *
 * ## How it is wired
 *
 * `ios_webkit_debug_proxy` (Homebrew) exposes the iPhone's Safari tabs over an HTTP/WebSocket
 * endpoint that speaks the WebKit Inspector Protocol — the same request/response shape as the
 * DevTools Protocol, so the tap-target audit is reused unchanged.
 *
 * ## One-time setup
 *
 *   brew install libimobiledevice ios-webkit-debug-proxy
 *
 * On the iPhone: Settings → Safari → Advanced → **Web Inspector** on. Connect by USB and tap
 * **Trust**.
 *
 * Then, in one terminal:
 *
 *   ios_webkit_debug_proxy -c $(idevice_id -l | head -1):9322        # keep it running
 *
 * Open the site in Safari on the phone (use the HTTPS origin — plain HTTP will fail on this
 * engine), and in another terminal:
 *
 *   node scripts/check-mobile-safari.mjs --url https://aimodeldashboard.com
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failures = [];
const warnings = [];
const consoleErrors = [];

function fail(message) {
  failures.push(message);
}
function pass(message) {
  if (!JSON_OUT) console.log(`  ✓ ${message}`);
}
function note(message) {
  warnings.push(message);
  if (!JSON_OUT) console.log(`  ! ${message}`);
}

/** The WebKit Inspector session. */
function createSession(socket) {
  let nextId = 1;
  const pending = new Map();
  const listeners = [];

  socket.addEventListener('message', (event) => {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch {
      return;
    }
    if (message.id && pending.has(message.id)) {
      const { resolve } = pending.get(message.id);
      pending.delete(message.id);
      resolve(message);
      return;
    }
    if (message.method) {
      for (const listener of listeners) listener(message);
      if (message.method === 'Console.messageAdded') {
        const text = message.params?.message?.text ?? '';
        if (/Content Security Policy|Mixed Content|blocked|Refused/i.test(text)) {
          consoleErrors.push(text);
        }
      }
    }
  });

  return {
    send(method, params = {}, { timeoutMs = 25_000 } = {}) {
      const id = nextId++;
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          resolve({ error: { message: `${method} timed out` } });
        }, timeoutMs);
        pending.set(id, {
          resolve: (value) => {
            clearTimeout(timer);
            resolve(value);
          }
        });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    on(listener) {
      listeners.push(listener);
    },
    consoleErrors
  };
}

async function listTargets() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(`${PROXY}/json`, { signal: AbortSignal.timeout(5000) });
      if (response.ok) return response.json();
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  return null;
}

function websocketUrl(target) {
  if (target.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
  if (target.webkitDebuggerUrl) return target.webkitDebuggerUrl;
  // ios_webkit_debug_proxy exposes the per-tab inspector at /devtools/page/<id>.
  return `${PROXY.replace(/^http/, 'ws')}/devtools/page/${target.id}`;
}

async function evaluate(session, expression) {
  const response = await session.send('Runtime.evaluate', {
    expression,
    returnByValue: true
  });
  const value = response?.result?.result?.value;
  if (typeof value !== 'string') {
    throw new Error(response?.error?.message ?? 'the page did not return a value');
  }
  return value;
}

const targets = await listTargets();
if (!targets) {
  console.error(`\nNo iOS device on the inspector proxy at ${PROXY}.\n`);
  console.error('One-time setup:');
  console.error('  brew install libimobiledevice ios-webkit-debug-proxy');
  console.error('  iPhone → Settings → Safari → Advanced → Web Inspector: on');
  console.error('  Connect by USB, tap Trust, then:');
  console.error('  ios_webkit_debug_proxy -c $(idevice_id -l | head -1):9322');
  console.error('  Open the site in Safari on the phone, then re-run this check.\n');
  process.exit(2);
}

// Prefer the tab showing the site under test, else the first tab.
const host = new URL(BASE).host;
const target =
  targets.find((t) => typeof t.url === 'string' && t.url.includes(host)) ??
  targets.find((t) => t.type === 'page' || t.url) ??
  targets[0];

if (!target) {
  console.error(`The proxy at ${PROXY} listed no Safari tabs. Open the site in Safari first.`);
  process.exit(2);
}

if (!JSON_OUT) {
  console.log(`\nMobile Safari — ${BASE} (tab: ${target.title ?? target.url ?? target.id})\n`);
}

const socket = new WebSocket(websocketUrl(target));
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', () => reject(new Error('the inspector WebSocket refused the connection')), { once: true });
});

const session = createSession(socket);
await session.send('Runtime.enable');
await session.send('Console.enable');

// ── Who is the page? ────────────────────────────────────────────────────────────────────
const identity = JSON.parse(
  await evaluate(
    session,
    `JSON.stringify({
      ua: navigator.userAgent,
      ios: /iPhone|iPad|iPod/.test(navigator.userAgent),
      mobileSafari: /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent),
      url: location.href,
      viewport: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      dpr: window.devicePixelRatio,
      viewportMeta: (document.querySelector('meta[name="viewport"]') || {}).content ?? null,
      hasHero: Boolean(document.querySelector('#landing-title')),
      bootFrame: (() => {
        const frame = document.getElementById('mp-boot-static');
        if (!frame) return 'removed';
        return getComputedStyle(frame).display === 'none' ? 'hidden' : 'visible';
      })()
    })`
  )
);

if (identity.ios && identity.mobileSafari) {
  pass(`iOS Safari (${identity.viewport}px viewport, dpr ${identity.dpr})`);
} else {
  fail(`not iOS Safari — user agent: ${identity.ua}`);
}

if (identity.viewportMeta === 'width=device-width, initial-scale=1.0') {
  pass('viewport meta is phone-correct');
} else {
  fail(`viewport meta is "${identity.viewportMeta}"`);
}

if (identity.hasHero) {
  pass('the landing hero is present');
} else {
  note('no hero on this tab — is the landing open?');
}

if (identity.bootFrame === 'visible') fail('the boot frame is still covering the landing');
else pass(`the boot frame is ${identity.bootFrame}`);

if (identity.scrollWidth > identity.viewport + 1) {
  fail(`horizontal overflow: the page is ${identity.scrollWidth}px wide in a ${identity.viewport}px viewport`);
} else {
  pass('no horizontal overflow');
}

// ── Tap targets, with the real finger rule ──────────────────────────────────────────────
const audit = JSON.parse(await evaluate(session, TAP_TARGET_AUDIT));
if (audit.failing.length > 0) {
  fail(
    `${audit.failing.length} tap target(s) are under 24px and crowded: ` +
      audit.failing.slice(0, 6).map((t) => `${t.label} (${t.w}×${t.h})`).join(', ')
  );
} else {
  pass(`every tap target is usable (${audit.total} of them, ${audit.under} under 24px but with room)`);
}

// ── Engine-level errors ─────────────────────────────────────────────────────────────────
if (consoleErrors.length > 0) {
  fail(`the engine blocked or refused a resource: ${consoleErrors.slice(0, 3).join(' | ')}`);
} else {
  pass('no security or mixed-content messages in the console');
}

socket.close();

if (JSON_OUT) {
  console.log(JSON.stringify({ base: BASE, identity, audit, failures, warnings, consoleErrors }, null, 2));
} else {
  console.log('');
  if (failures.length > 0) {
    console.error('mobile Safari failures:');
    for (const f of failures) console.error(`  - ${f}`);
  } else {
    console.log('The landing is usable in iOS Safari.');
  }
  if (warnings.length > 0) {
    console.log('notes:');
    for (const w of warnings) console.log(`  - ${w}`);
  }
}

process.exit(failures.length === 0 ? 0 : 1);