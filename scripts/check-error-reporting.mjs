#!/usr/bin/env node
/**
 * Does an error in the page actually reach the error log?
 *
 * The mechanism is only worth having if it works end to end: the browser has to catch the
 * error, scrub it, post it, and the server has to write it. Each of those can fail
 * silently, and a reporter that silently does nothing is worse than none — it looks like
 * coverage.
 *
 * This triggers a real error in a real page and then reads the log back.
 *
 * Run:  node scripts/check-error-reporting.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const LOG_FILE = join(ROOT, 'server', 'data', 'errors.log');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9388;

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
    '--user-data-dir=/tmp/mp-chrome-errors',
    'about:blank'
  ],
  { stdio: 'ignore' }
);

process.on('exit', () => chrome.kill('SIGKILL'));

// Start from an empty log so the assertion is about this run and not an earlier one.
await rm(LOG_FILE, { force: true });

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
await send('Page.navigate', { url: `${BASE}/app` });
await sleep(4000);

// Throw a real error in the page, with a key-shaped secret in the message. The secret must
// not appear in the log: that is the whole point of the scrub.
await send('Runtime.evaluate', {
  expression: `setTimeout(() => { throw new Error('boom sk-abcdefghijklmnopqrstuvwxyz'); }, 0);`
});
await sleep(2500);

socket.close();
chrome.kill('SIGKILL');

let raw = '';
try {
  raw = await readFile(LOG_FILE, 'utf8');
} catch {
  console.error('✗ no error log was written');
  process.exitCode = 1;
}

if (!raw.trim()) {
  console.error('✗ the error log is empty — the report never arrived');
  process.exitCode = 1;
} else {
  const records = raw
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));

  const boom = records.find((record) => record.message.includes('boom'));
  if (!boom) {
    console.error('✗ the thrown error is not in the log');
    process.exitCode = 1;
  } else {
    console.log(`✓ the error was reported: ${boom.id}`);
    console.log(`  kind: ${boom.kind}`);
    console.log(`  url: ${boom.url}`);
    console.log(`  message: ${boom.message}`);

    if (raw.includes('abcdefghijklmnopqrstuvwxyz')) {
      console.error('✗ the secret reached the log file');
      process.exitCode = 1;
    } else {
      console.log('✓ the key-shaped secret was masked before it was written');
    }

    // The query string must not be there either.
    if (boom.url.includes('?')) {
      console.error('✗ the query string reached the log');
      process.exitCode = 1;
    } else {
      console.log('✓ the query string was dropped');
    }
  }
}
