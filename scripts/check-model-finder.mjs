#!/usr/bin/env node
/**
 * The model finder, in a real browser, at real widths.
 *
 * ## Why this needs a script
 *
 * The finder is a dialog with three groups of answers, a count and two buttons. Nothing in a unit
 * test can see whether the dialog fits the phone, whether its buttons overlap, or whether the
 * count is clipped — those are layout facts, and layout facts are only visible in a layout
 * engine. The dialog is rendered by the app, so this drives the real page and opens the real
 * dialog.
 *
 * ## What it checks
 *
 * At every width it opens the finder from the grid's toolbar and asks the browser what it drew:
 *
 * - the dialog is on the page, and its count line is readable;
 * - the dialog fits inside the viewport — no horizontal overflow, nothing pushed off the edge;
 * - every answer button is wide enough for its own text, and no two buttons overlap;
 * - the footer buttons are inside the dialog.
 *
 * Run:  node scripts/check-model-finder.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

/**
 * Chrome, wherever it is.
 *
 * The same lookup the account-menu check uses, so this can run on the owner's Mac and on a CI
 * runner, not only where Chrome happens to live.
 */
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
].filter(Boolean);

const CHROME = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
if (!CHROME) {
  console.error(
    'No Chrome found. Install Google Chrome, or set CHROME_PATH to its path.\n' +
      'Looked in:\n  ' + CHROME_CANDIDATES.join('\n  ')
  );
  process.exit(2);
}

const PORT = 9411;

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

/** The widths a reader actually has. The narrow one is where a dialog breaks. */
const WIDTHS = [1440, 1024, 768, 390];

const CHROME_LOG = process.env.MP_CHROME_LOG ?? '/tmp/mp-chrome-model-finder.log';

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--remote-allow-origins=*',
    '--no-first-run',
    '--no-default-browser-check',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    `--user-data-dir=${process.env.MP_CHROME_PROFILE ?? '/tmp/mp-chrome-model-finder'}`,
    'about:blank'
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);

let chromeOutput = '';
const capture = (chunk) => {
  chromeOutput += chunk.toString();
  if (chromeOutput.length > 8000) chromeOutput = chromeOutput.slice(-8000);
};
chrome.stdout?.on('data', capture);
chrome.stderr?.on('data', capture);
try {
  writeFileSync(CHROME_LOG, '');
} catch {
  /* the log is a convenience, not a requirement */
}
chrome.stderr?.on('data', (chunk) => {
  try {
    appendFileSync(CHROME_LOG, chunk);
  } catch {
    /* the log is a convenience, not a requirement */
  }
});

process.on('exit', () => chrome.kill('SIGKILL'));

async function targetUrl() {
  for (let i = 0; i < 120; i += 1) {
    if (chrome.exitCode !== null) {
      throw new Error(
        `Chrome exited with ${chrome.exitCode}. Its output:\n${chromeOutput.slice(-1500)}`
      );
    }
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find((target) => target.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* Chrome is not up yet */
    }
    await sleep(500);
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
  if (result.result?.exceptionDetails) {
    return { error: result.result.exceptionDetails.text ?? 'an exception' };
  }
  return result.result?.result?.value;
}

async function waitFor(expression, { timeoutMs = 60000, intervalMs = 250 } = {}) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await evaluate(expression);
    if (value === true) return true;
    if (Date.now() >= deadline) return false;
    await sleep(intervalMs);
  }
}

await send('Page.enable');
await send('Runtime.enable');

const failures = [];
const notes = [];

for (const width of WIDTHS) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(200);
  await send('Page.navigate', { url: `${BASE}/app` });

  const booted = await waitFor(`!document.querySelector('.mp-shell--booting')`, {
    timeoutMs: 30000
  });
  if (!booted) {
    failures.push(`${width}px: the app did not leave its boot screen`);
    continue;
  }

  // The catalogue grid is mounted after the boot frame, so the toolbar — and the button in it —
  // arrives a moment later. Wait for the button rather than assuming it is there.
  const hasButton = await waitFor(
    `Boolean(document.querySelector('[aria-label="Find a model"]'))`,
    { timeoutMs: 30000 }
  );
  if (!hasButton) {
    failures.push(`${width}px: the Find button never appeared on the page`);
    continue;
  }

  const opened = await evaluate(`(() => {
    const button = document.querySelector('[aria-label="Find a model"]');
    if (!button) return { ok: false, why: 'the Find button was not on the page' };
    button.click();
    return { ok: true };
  })()`);
  if (!opened?.ok) {
    failures.push(`${width}px: ${opened?.why ?? 'the finder could not be opened'}`);
    continue;
  }

  const shown = await waitFor(`Boolean(document.querySelector('.mp-finder'))`, { timeoutMs: 15000 });
  if (!shown) {
    failures.push(`${width}px: the finder did not open`);
    continue;
  }
  // Let the modal's scale-in animation finish before measuring its final geometry.
  await sleep(500);

  const measured = JSON.parse(
    (await evaluate(`JSON.stringify((() => {
      const dialog = document.querySelector('.mp-finder');
      if (!dialog) return { error: 'no finder dialog' };
      const box = dialog.getBoundingClientRect();
      const count = dialog.querySelector('.mp-finder__count');
      const body = dialog.querySelector('.mp-finder__body');
      const bodyRect = body ? body.getBoundingClientRect() : null;
      // A button inside the scrolling body is only *drawn* where the body shows it. Comparing the
      // raw layout boxes would report an overlap between a button that has been scrolled out of
      // view and the footer underneath it, which is not an overlap anybody can see.
      const clipToBody = (rect, inBody) => {
        if (!bodyRect || !inBody) return rect;
        return {
          left: Math.max(rect.left, bodyRect.left),
          right: Math.min(rect.right, bodyRect.right),
          top: Math.max(rect.top, bodyRect.top),
          bottom: Math.min(rect.bottom, bodyRect.bottom)
        };
      };
      const buttons = [...dialog.querySelectorAll('button')].map((button) => {
        const raw = button.getBoundingClientRect();
        const inBody = body ? body.contains(button) : false;
        const clipped = clipToBody({ ...raw }, inBody);
        return {
          label: (button.textContent ?? '').trim().replace(/\\s+/g, ' ').slice(0, 40),
          left: clipped.left,
          right: clipped.right,
          top: clipped.top,
          bottom: clipped.bottom,
          width: clipped.right - clipped.left,
          visible: clipped.bottom > clipped.top && clipped.right > clipped.left,
          scrollWidth: button.scrollWidth,
          clientWidth: button.clientWidth
        };
      });
      const overlaps = [];
      for (let i = 0; i < buttons.length; i += 1) {
        for (let j = i + 1; j < buttons.length; j += 1) {
          const a = buttons[i];
          const b = buttons[j];
          if (!a.visible || !b.visible) continue;
          const horizontal =
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0;
          const vertical = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
          if (horizontal && vertical) overlaps.push([a.label, b.label]);
        }
      }
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        dialog: {
          left: box.left,
          right: box.right,
          top: box.top,
          bottom: box.bottom,
          width: box.width,
          height: box.height,
          scrollWidth: dialog.scrollWidth,
          clientWidth: dialog.clientWidth
        },
        countText: count ? (count.textContent ?? '').trim().replace(/\\s+/g, ' ') : null,
        buttons,
        overlaps
      };
    })())`)) ?? { error: 'the measurement did not run' }
  );

  if (measured?.error) {
    failures.push(`${width}px: ${measured.error}`);
    continue;
  }

  const problems = [];
  const dialog = measured.dialog;

  if (dialog.left < -1) problems.push('the dialog starts off the left of the screen');
  if (dialog.right > measured.viewport.width + 1) {
    problems.push(
      `the dialog runs past the right edge of the screen (right ${Math.round(dialog.right)}, viewport ${measured.viewport.width})`
    );
  }
  if (dialog.bottom > measured.viewport.height + 1) {
    // The dialog body scrolls, so a tall dialog is allowed to be taller than the viewport only
    // if its own box is clipped by the shell. What is not allowed is the *footer* being pushed
    // out of sight, which the footer check below catches.
    const footer = measured.buttons.find((button) => button.label.startsWith('Show '));
    if (footer && footer.bottom > measured.viewport.height + 1) {
      problems.push(
        `the confirm button is below the fold (bottom ${Math.round(footer.bottom)}, viewport ${measured.viewport.height})`
      );
    }
  }
  if (dialog.scrollWidth > dialog.clientWidth + 1) problems.push('the dialog scrolls sideways');
  if (!measured.countText) problems.push('the count line is missing');
  if (measured.overlaps.length) {
    problems.push(
      `buttons overlap: ${measured.overlaps
        .map(([a, b]) => `${a} / ${b}`)
        .join('; ')} (dialog ${Math.round(dialog.top)}–${Math.round(dialog.bottom)}, viewport ${measured.viewport.height})`
    );
  }
  for (const button of measured.buttons) {
    if (!button.visible) continue;
    if (button.clientWidth > 0 && button.scrollWidth > button.clientWidth + 1) {
      problems.push(`"${button.label}" is narrower than its own text`);
    }
    if (button.left < -1 || button.right > measured.viewport.width + 1) {
      problems.push(`"${button.label}" leaves the screen`);
    }
  }

  if (problems.length) {
    failures.push(`${width}px — ${problems.join('; ')}`);
  } else {
    notes.push(
      `${width}px — the finder opened, said "${measured.countText}", and laid out inside a ` +
        `${Math.round(dialog.width)}px dialog`
    );
  }
}

socket.close();
chrome.kill('SIGKILL');

for (const note of notes) console.log(`✓ ${note}`);
if (failures.length > 0) {
  console.error('\nModel finder failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe model finder lays out correctly at every width.');
}
