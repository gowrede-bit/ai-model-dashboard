#!/usr/bin/env node
/**
 * The filter rail's section headings, in a real browser.
 *
 * ## Why this needs a script
 *
 * The defect was a picture: `STATUS` sat against `95% OPERATIONAL (OBSERVED)` with no gap,
 * and a wrapped `LIFECYCLE` meta straddled its label. Both boxes were inside the heading,
 * so nothing overflowed a parent and no unit test could see it. The rail is 248px wide, and
 * its 207px content column cannot hold a label plus a long meta on one line.
 *
 * So this measures the label's box against the meta's box at the widths where the rail is
 * visible, and in the phone filter sheet. It fails when the two overlap, when they share a
 * line with less than a readable gap, when the meta leaves the heading, or when the heading
 * (or the meta) scrolls horizontally.
 *
 * Run:  node scripts/check-rail-heading.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

/** Chrome, wherever it is — the same list the account-menu check uses. */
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

const PORT = 9408;
const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

/**
 * The rail is visible at 961px and wider (the breakpoint hides it at 960). The widths below
 * that exercise the phone sheet, which reuses the same heading markup at full-screen width.
 */
const WIDTHS = [1440, 1200, 1024, 961, 390];

/** A gap below this reads as one word: `STATUSOPERATIONAL` is 0.38px in Chrome. */
const MIN_GAP = 4;

const CHROME_LOG = process.env.MP_CHROME_LOG ?? '/tmp/mp-chrome-rail-heading.log';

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
    `--user-data-dir=${process.env.MP_CHROME_PROFILE ?? '/tmp/mp-chrome-rail-heading'}`,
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
      const page = targets.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  throw new Error(
    `Chrome did not expose a debugging target within 60 seconds. Its output:\n${chromeOutput.slice(-1500)}`
  );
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

/**
 * Wait for a condition in the page.
 *
 * 60 seconds, not 30: the app now holds its boot screen until the catalogue has synced, and the
 * live route is a machine on someone else's network — measured between 0.5s and 42s for a single
 * `/app` while the box was busy with its own probe sweep. A check that gives up at 30s then
 * reports a layout defect that is not there.
 */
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
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });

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

  // The app renders the rail after its bundle has loaded; on the live route that is a
  // network wait. Poll for the headings instead of assuming a fixed delay.
  const ready = await waitFor(
    `document.querySelectorAll('.mp-rail__heading-meta').length >= 2`
  );
  if (!ready) {
    failures.push(`${width}px: the rail headings did not render`);
    continue;
  }

  // The shell is mounted under the boot screen with `opacity: 0` and a transform; the
  // transform is also a containing block for the phone sheet's fixed position. Measure the
  // layout the reader ends up with, not the one underneath the splash.
  const booted = await waitFor(`!document.querySelector('.mp-shell--booting')`, {
    timeoutMs: 15000
  });
  if (!booted) {
    failures.push(`${width}px: the app did not leave its boot screen`);
    continue;
  }

  // Below 960px the rail is display:none until the toolbar's Filters button opens the sheet.
  if (width <= 960) {
    const opened = await evaluate(`(() => {
      const button = document.querySelector('[aria-label="Open catalogue filters"]');
      if (!button) return { ok: false, why: 'the Filters button was not on the page' };
      button.click();
      return { ok: true };
    })()`);
    if (!opened?.ok) {
      failures.push(`${width}px: ${opened?.why ?? 'the phone filter sheet could not be opened'}`);
      continue;
    }
    const sheet = await waitFor(
      `Boolean(document.querySelector('.mp-shell__rail.mp-rail--mobile-open'))`
    );
    if (!sheet) {
      failures.push(`${width}px: the phone filter sheet did not open`);
      continue;
    }
  }

  // Let the sheet's slide-in animation finish before measuring its final geometry.
  await sleep(width <= 960 ? 400 : 600);

  const measured = JSON.parse(
    (await evaluate(`JSON.stringify((() => {
      const rail = document.querySelector('.mp-shell__rail');
      if (!rail) return { error: 'no filter rail' };
      const railBox = rail.getBoundingClientRect();
      const headings = [...rail.querySelectorAll('.mp-rail__heading')].map((heading) => {
        const label = heading.querySelector(':scope > span:first-child');
        const meta = heading.querySelector('.mp-rail__heading-meta');
        if (!label || !meta) return null;
        const headingBox = heading.getBoundingClientRect();
        const labelBox = label.getBoundingClientRect();
        const metaBox = meta.getBoundingClientRect();
        const verticalOverlap =
          Math.min(labelBox.bottom, metaBox.bottom) - Math.max(labelBox.top, metaBox.top);
        return {
          label: (label.textContent ?? '').trim(),
          meta: (meta.textContent ?? '').trim().replace(/\\s+/g, ' '),
          heading: {
            left: headingBox.left,
            right: headingBox.right,
            width: headingBox.width,
            scrollWidth: heading.scrollWidth,
            clientWidth: heading.clientWidth
          },
          labelBox: {
            left: labelBox.left,
            right: labelBox.right,
            top: labelBox.top,
            bottom: labelBox.bottom
          },
          metaBox: {
            left: metaBox.left,
            right: metaBox.right,
            top: metaBox.top,
            bottom: metaBox.bottom,
            scrollWidth: meta.scrollWidth,
            clientWidth: meta.clientWidth
          },
          // Negative means the meta starts before the label ends.
          gap: metaBox.left - labelBox.right,
          // Two boxes overlap only when they share horizontal AND vertical space.
          overlap:
            Math.min(labelBox.right, metaBox.right) - Math.max(labelBox.left, metaBox.left) > 0 &&
            verticalOverlap > 0,
          sameLine: verticalOverlap > 0,
          outside:
            metaBox.left < headingBox.left - 1 || metaBox.right > headingBox.right + 1,
          headingOverflows: heading.scrollWidth > heading.clientWidth + 1,
          metaOverflows: meta.scrollWidth > meta.clientWidth + 1
        };
      }).filter(Boolean);
      return {
        rail: {
          left: railBox.left,
          right: railBox.right,
          width: railBox.width,
          display: getComputedStyle(rail).display
        },
        headings
      };
    })())`)) ?? { error: 'the measurement did not run' }
  );

  if (measured?.error) {
    failures.push(`${width}px: ${measured.error}`);
    continue;
  }
  if (measured.headings.length < 2) {
    failures.push(`${width}px: only ${measured.headings.length} heading(s) with a meta were measured`);
    continue;
  }

  const problems = [];
  for (const heading of measured.headings) {
    const name = `${heading.label} / ${heading.meta}`;
    if (heading.overlap) {
      problems.push(`${name}: the label and meta overlap`);
    } else if (heading.sameLine && heading.gap < MIN_GAP) {
      problems.push(`${name}: only ${Math.round(heading.gap * 10) / 10}px between label and meta`);
    }
    if (heading.outside) {
      problems.push(`${name}: the meta leaves the heading box`);
    }
    if (heading.headingOverflows) {
      problems.push(`${name}: the heading scrolls horizontally`);
    }
    if (heading.metaOverflows) {
      problems.push(`${name}: the meta scrolls horizontally`);
    }
  }

  if (problems.length) {
    failures.push(`${width}px — ${problems.join('; ')}`);
  } else {
    notes.push(
      `${width}px — ${measured.headings.length} rail headings, ` +
        'labels and metas separated' +
        (width <= 960 ? ' in the phone sheet' : ` in a ${Math.round(measured.rail.width)}px rail`)
    );
  }
}

socket.close();
chrome.kill('SIGKILL');

for (const note of notes) console.log(`✓ ${note}`);
if (failures.length > 0) {
  console.error('\nFilter rail heading failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe filter rail headings lay out correctly at every width.');
}
