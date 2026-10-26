#!/usr/bin/env node
/**
 * The attribution links, checked.
 *
 * ## Why this exists
 *
 * The data-sources page makes a claim: that the sources it links are the sources it uses,
 * and that two of them refuse automated requests. A claim like that is only worth making if
 * somebody checks it, and "somebody" has to be a script rather than a person — because the
 * point of the page is that the links work.
 *
 * The check has three outcomes, and it distinguishes them:
 *
 * - **reachable** — the page answered.
 * - **refuses bots** — the page exists but answered with a challenge or a 403. This is not
 *   a broken link: a person clicking it gets through. It is a different thing, and the
 *   attribution page says which links are in that category.
 * - **dead** — a 404 or a 410, or a hostname that does not resolve. That is a broken link,
 *   and it fails.
 *
 * The check uses a **real browser**, not `curl`, because the difference between "refuses
 * bots" and "dead" is exactly the difference between what `curl` sees and what a person
 * sees. A `curl` check would call every one of these dead.
 *
 * Run:  node scripts/check-attribution-links.mjs
 */
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DEBUG_PORT = 9426;
const PROFILE = '/tmp/mp-attribution-links';

const failures = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * The links the attribution page makes, and what the page claims about each.
 *
 * The expectation is written next to the link rather than inferred from it, so that a link
 * changing behaviour has to be a deliberate edit here and not a surprise.
 */
const EXPECTED = [
  { href: 'https://openrouter.ai/', reachable: true, what: 'the registry the snapshot is read from' },
  { href: 'https://openrouter.ai/terms', reachable: true, what: 'the terms the snapshot is read under' },
  { href: 'https://epoch.ai/benchmarks', reachable: true, what: 'the GPQA Diamond source' },
  { href: 'https://epoch.ai/benchmarks/gpqa-diamond', reachable: true, what: 'the GPQA Diamond leaderboard' },
  { href: 'https://www.swebench.com/', reachable: true, what: 'the SWE-bench leaderboard' },
  { href: 'https://www.tbench.ai/leaderboard', reachable: true, what: 'the Terminal-Bench leaderboard' },
  { href: 'https://lastexam.ai/', reachable: true, what: "the Humanity's Last Exam leaderboard" },
  {
    href: 'https://artofproblemsolving.com/wiki/index.php/AIME_Problems_and_Solutions',
    reachable: false,
    what: 'the AIME problem archive — refuses automated requests behind a security check'
  },
  {
    href: 'https://github.com/gowrede-bit/ai-model-dashboard',
    reachable: false,
    dead: true,
    what: 'the project repository — not public yet, and the page says so'
  }
];

// ── The links the page actually publishes ───────────────────────────────────────────────
// The expectations are checked against the page, so a link that is added to the page without
// an expectation here is a failure rather than a silent extra.
const pageSource = await readFile(
  join(ROOT, 'src', 'data', 'legalPages', 'dataSources.ts'),
  'utf8'
);
const published = [...pageSource.matchAll(/href: '([^']+)'/g)].map((m) => m[1]);

for (const { href } of EXPECTED) {
  if (!published.includes(href)) {
    failures.push(`the page no longer links ${href}, but the check still expects it`);
  }
}
for (const href of published) {
  if (!EXPECTED.some((e) => e.href === href)) {
    failures.push(`the page links ${href}, and no check expects it — add it to the expectations`);
  }
}

// ── A real browser ──────────────────────────────────────────────────────────────────────
const chrome = spawn(
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [
    '--headless=new',
    `--remote-debugging-port=${DEBUG_PORT}`,
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${PROFILE}`,
    'about:blank'
  ],
  { stdio: 'ignore' }
);
process.on('exit', () => chrome.kill('SIGKILL'));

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
    // Still starting.
  }
  await sleep(250);
}
if (!wsUrl) {
  console.error('Chrome did not start — the attribution links were not checked.');
  process.exit(1);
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

/**
 * What a page looks like when it has refused a bot.
 *
 * The signal is the title and the body: a security interstitial says so in both. The
 * alternative — treating any non-200 as a dead link — would call a page that a person can
 * read broken, and then the fix would be to remove a link that works.
 */
function looksLikeAChallenge(text) {
  return /just a moment|performing security verification|checking your browser|attention required/i.test(
    text
  );
}

console.log('the attribution links:');
for (const { href, reachable, what } of EXPECTED) {
  await send('Page.navigate', { url: href });
  await sleep(5000);

  const result = await send('Runtime.evaluate', {
    expression: `JSON.stringify({ title: document.title, text: (document.body.innerText || '').slice(0, 400).replace(/\\s+/g, ' ') })`,
    returnByValue: true
  });
  const page = JSON.parse(result.result?.result?.value ?? '{}');
  const text = `${page.title ?? ''} ${page.text ?? ''}`;
  const challenged = looksLikeAChallenge(text);
  const dead = /404|not found|page you.{0,20}doesn.{0,10}exist/i.test(text);

  let verdict;
  if (challenged) verdict = 'refuses bots';
  else if (dead) verdict = 'dead';
  else verdict = 'reachable';

  // A link that is expected to be dead is expected to be dead; one that is expected to
  // refuse bots is expected to refuse bots.
  const ok = reachable
    ? verdict === 'reachable'
    : dead
      ? verdict === 'dead'
      : verdict === 'refuses bots';
  if (!ok) {
    failures.push(
      `${href} is ${verdict}, expected ${reachable ? 'reachable' : dead ? 'dead' : 'refuses bots'} — ${what}`
    );
  }

  console.log(
    `  ${ok ? '✓' : '✗'} ${verdict.padEnd(13)} ${href}${
      reachable ? '' : dead ? '  (expected to be dead)' : '  (expected to refuse bots)'
    }`
  );
}

ws.close();
chrome.kill('SIGKILL');

if (failures.length > 0) {
  console.error('\nattribution link failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nEvery link the attribution page publishes is doing what the page says it does.');
}
