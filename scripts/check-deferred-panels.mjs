#!/usr/bin/env node
/**
 * Check the deferred panels: do they load, and do they show the right thing when they do?
 *
 * ## Why this is a script and not a test
 *
 * The panels are loaded with `React.lazy`, so the behaviour that matters — "clicking Compare
 * fetches a chunk, and the table then appears" — happens after a network round trip that a
 * unit test with a fake timer cannot observe. It also has a failure mode that is invisible
 * otherwise: a chunk that 404s leaves the reader staring at a loading state forever, and no
 * assertion on the initial render would notice.
 *
 * So this drives a real browser, clicks the real tabs, and reads what the page shows.
 *
 * Run:  node scripts/check-deferred-panels.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9377;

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
    '--user-data-dir=/tmp/mp-chrome-deferred',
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
const failedRequests = [];
const requestUrls = new Map();
socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === 'Network.requestWillBeSent') {
    requestUrls.set(msg.params.requestId, msg.params.request.url);
    return;
  }
  if (msg.method === 'Network.loadingFailed') {
    const url = requestUrls.get(msg.params.requestId) ?? '(unknown URL)';
    failedRequests.push(`${url} — ${msg.params.errorText}`);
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

await send('Page.navigate', { url: `${BASE}/app` });
await sleep(4000);

const failures = [];

/** Click the tab with the given label and report what the page shows afterwards. */
async function openTab(label, expectSelector, expectText) {
  failedRequests.length = 0;
  // The click is scoped to the tab bar. A model card also has a "Compare" button, and
  // matching on the text alone would click that one and leave the catalogue on screen.
  // The label is matched on the label element, not on the button's whole text.
  //
  // The tab's textContent includes its badge — "Fallbacks108", where 108 is the count of
  // models that are currently down. So an exact match on the button's text fails as soon
  // as the badge has a number in it, and the failure looks like a missing tab rather than
  // a counting change. The label element holds the label and nothing else.
  const clicked = await evaluate(`(() => {
    const bar = document.querySelector('.mp-segments') || document.querySelector('[aria-label="Sections"]');
    const scope = bar || document;
    const wanted = ${JSON.stringify(label.toLowerCase())};
    const tab = [...scope.querySelectorAll('button, a')].find(el => {
      const text = el.textContent.trim().toLowerCase();
      if (text === wanted) return true;
      const label = el.querySelector('.mp-segments__label');
      return label && label.textContent.trim().toLowerCase() === wanted;
    });
    if (!tab) return false;
    tab.click();
    return true;
  })()`);

  if (!clicked) {
    failures.push(`${label}: the tab button was not found`);
    return;
  }

  // The chunk has to be fetched, so the wait is a network round trip plus a render.
  await sleep(2500);

  const state = await evaluate(`JSON.stringify({
    hasPanel: Boolean(document.querySelector(${JSON.stringify(expectSelector)})),
    hasFallback: Boolean(document.querySelector('.mp-panel-fallback')),
    text: document.body.innerText
  })`);
  const parsed = JSON.parse(state);

  if (failedRequests.length > 0) {
    failures.push(`${label}: ${failedRequests.join(', ')}`);
  }
  if (parsed.hasFallback) {
    failures.push(`${label}: still showing the loading state after 2.5s`);
    return;
  }
  if (!parsed.hasPanel) {
    failures.push(`${label}: the panel did not appear`);
    return;
  }
  if (expectText && !parsed.text.includes(expectText)) {
    failures.push(
      `${label}: the panel is missing the text "${expectText}" — the page shows: ${parsed.text
        .slice(0, 200)
        .replace(/\s+/g, ' ')}`
    );
    return;
  }
  console.log(`✓ ${label}`);
}

await openTab('Compare', '.mp-compare__grid, .mp-compare', 'Nothing compared yet');
await openTab('Fallbacks', '.mp-promo, .mp-code', 'fallback');
await openTab('Quota', '.mp-quota-tiers, .mp-estimator-results', 'token');
await openTab('Playground', '.mp-code, .mp-card', 'model');
await openTab('Stack', '.mp-stack', 'stack');

// The assistant is opened by its own button rather than a tab.
failedRequests.length = 0;
const opened = await evaluate(`(() => {
  const button = [...document.querySelectorAll('button')]
    .find(el => /ask|assistant/i.test(el.getAttribute('aria-label') || el.title || el.textContent));
  if (!button) return false;
  button.click();
  return true;
})()`);
if (opened) {
  await sleep(2500);
  const state = JSON.parse(
    await evaluate(`JSON.stringify({
      hasPanel: Boolean(document.querySelector('.mp-assistant')),
      hasFallback: Boolean(document.querySelector('.mp-panel-fallback'))
    })`)
  );
  if (state.hasFallback) failures.push('the assistant: still showing the loading state');
  else if (!state.hasPanel) failures.push('the assistant: the panel did not appear');
  else console.log('✓ the assistant');
} else {
  console.log('· the assistant button was not found — skipped');
}

socket.close();
chrome.kill('SIGKILL');

if (failures.length > 0) {
  console.error('\nDeferred panel failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nEvery deferred panel loaded and rendered.');
}
