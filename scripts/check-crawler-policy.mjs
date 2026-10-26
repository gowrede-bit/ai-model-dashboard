#!/usr/bin/env node
/**
 * The crawler policy, in a real browser.
 *
 * ## Why this needs a browser
 *
 * The policy has two halves, and only one of them is server-side. The response headers are
 * set by the server and can be checked with `curl`. The **redirect** happens in JavaScript —
 * the landing's countdown sends the reader to `/app` — so the only way to prove that a
 * crawler is not sent there is to run the page with a crawler's user agent and watch where
 * it ends up.
 *
 * That is what this does: it loads the landing twice, once as a crawler and once as a
 * reader, and checks that only the reader is handed off.
 *
 * ## What a failure here means
 *
 * A crawler that follows the handoff lands on `/app`, which is `noindex`. It indexes
 * nothing, and the site looks empty to a search engine — with the landing, the one page
 * that has to be in the index, never getting there.
 *
 * Run:  node scripts/check-crawler-policy.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DEBUG_PORT = 9413;
const PROFILE = '/tmp/mp-crawler-policy';
const WAIT_MS = 16_000;

const failures = [];

/**
 * A Chrome instance with a debugging port, and the tools to drive it.
 *
 * Each run gets its own profile directory, because the landing's first-visit memory lives
 * in `localStorage`: a second run in the same profile would skip the landing entirely and
 * prove nothing.
 */
async function openBrowser() {
  await rm(PROFILE, { recursive: true, force: true });

  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${DEBUG_PORT}`,
      '--no-first-run',
      '--no-default-browser-check',
      `--user-agent=`,
      `--user-data-dir=${PROFILE}`,
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let wsUrl;
  for (let i = 0; i < 60; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        wsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {
      // The browser is still starting.
    }
    await sleep(250);
  }

  if (!wsUrl) {
    chrome.kill('SIGKILL');
    throw new Error('Chrome did not open a debugging port');
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));

  let id = 1;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  });

  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = id++;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });

  await send('Page.enable');
  await send('Runtime.enable');

  return {
    send,
    async evaluate(expression) {
      const result = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      return result.result?.result?.value;
    },
    close() {
      ws.close();
      chrome.kill('SIGKILL');
    }
  };
}

/**
 * Load the landing and report where the browser ends up.
 *
 * The user agent is set through the protocol rather than a command-line flag, because
 * Chrome's `--user-agent` switch overrides the string that `navigator.userAgent` reports in
 * a way that does not survive the `Network.setUserAgentOverride` path the app reads.
 */
async function observeLanding(userAgent) {
  const browser = await openBrowser();
  try {
    await browser.send('Network.enable');
    await browser.send('Network.setUserAgentOverride', { userAgent });
    await browser.send('Page.navigate', { url: `${BASE}/?intro=1` });

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    await sleep(4000);

    const atLoad = JSON.parse(
      await browser.evaluate(`JSON.stringify({
        path: location.pathname + location.search,
        hasLanding: !!document.querySelector('.mp-landing'),
        hasCountdown: document.body.innerText.includes('dashboard opens in')
      })`)
    );

    await sleep(WAIT_MS - 4000);

    const afterWait = JSON.parse(
      await browser.evaluate(`JSON.stringify({
        path: location.pathname + location.search,
        hasLanding: !!document.querySelector('.mp-landing')
      })`)
    );

    return { atLoad, afterWait };
  } finally {
    browser.close();
    await rm(PROFILE, { recursive: true, force: true });
  }
}

// ── 1. A crawler stays on the landing ───────────────────────────────────────────────────
console.log('crawler — Googlebot');
const crawler = await observeLanding(
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
);

if (!crawler.atLoad.hasLanding) {
  failures.push('the crawler did not get the landing');
} else {
  console.log('  ✓ the crawler got the landing');
}

if (crawler.atLoad.hasCountdown) {
  failures.push('the crawler was shown a countdown it was never going to be handed off by');
} else {
  console.log('  ✓ the crawler was not shown a countdown');
}

if (!crawler.afterWait.hasLanding) {
  failures.push(`the crawler was redirected to ${crawler.afterWait.path}`);
} else {
  console.log(`  ✓ the crawler was not redirected (still on ${crawler.afterWait.path})`);
}

// ── 2. A reader is handed off ──────────────────────────────────────────────────────────
console.log('reader — Chrome');
const reader = await observeLanding(
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
);

if (!reader.atLoad.hasCountdown) {
  failures.push('the reader was not shown the countdown');
} else {
  console.log('  ✓ the reader saw the countdown');
}

if (reader.afterWait.path !== '/app') {
  failures.push(`the reader ended up at ${reader.afterWait.path}, expected /app`);
} else {
  console.log('  ✓ the reader was handed off to /app');
}

if (failures.length > 0) {
  console.error('\ncrawler policy failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe crawler reads the landing and stays there; the reader is handed off.');
}
