#!/usr/bin/env node
/**
 * The account menu, in a real browser, at real widths.
 *
 * ## Why this needs a script
 *
 * The complaint was a picture: the menu's buttons sat on top of each other and the text ran
 * outside the panel. Nothing in a unit test can see that — it is a layout fact, and layout
 * facts are only visible in a layout engine.
 *
 * So this renders the real menu with the real stylesheet and asks the browser what it
 * actually drew: does any button's box overlap its neighbour's, does any text leave the
 * panel, and does any button end up narrower than the word inside it.
 *
 * The menu is rendered by the app, so this drives the real page and opens the real menu.
 * The account is a signed-in state, which needs a session — so the page is served with a
 * stubbed `/auth-api/session` answer.
 *
 * Run:  node scripts/check-account-menu.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

/**
 * Chrome, wherever it is.
 *
 * The other browser checks in this repository hard-code the macOS path, so they only run on
 * the owner's Mac. This one looks in the places Chrome lives on each platform, so it can also
 * run in CI — where the layout is worth checking, because CI is the one place a change to the
 * stylesheet is proved against something other than the machine that wrote it.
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

const PORT = 9407;

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

/** The widths a reader actually has. The narrow one is where a menu breaks. */
const WIDTHS = [1440, 1024, 768, 390];

/** Where Chrome's own output goes, so a failure can say WHY Chrome did not come up. */
const CHROME_LOG = process.env.MP_CHROME_LOG ?? '/tmp/mp-chrome-account-menu.log';

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    // Chrome refuses a DevTools WebSocket whose Origin it does not recognise, and the
    // refusal looks exactly like "Chrome did not start".
    '--remote-allow-origins=*',
    '--no-first-run',
    '--no-default-browser-check',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    `--user-data-dir=${process.env.MP_CHROME_PROFILE ?? '/tmp/mp-chrome-account-menu'}`,
    'about:blank'
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);

// Chrome's stderr is kept, and printed if it never comes up. "Chrome did not expose a
// debugging target" on its own tells the reader nothing.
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
  // Sixty seconds, not ten. On a cold CI runner Chrome can take longer than that to
  // start, and a check that fails because the browser was slow is worse than no check:
  // it teaches the reader to ignore it.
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
 * Wait until an expression is true, rather than for a fixed number of milliseconds.
 *
 * The page is served over the public route in the live check, and the app is a large bundle:
 * how long it takes to render the header varies with the network. A fixed 4.5-second wait made
 * the check fail at whichever width happened to be measured while the bundle was still in
 * flight — a different set of widths each run — which reads as a layout bug when it is only a
 * slow page. Polling turns "the control is not there yet" into a wait, and keeps "the control
 * is not there after thirty seconds" as a failure.
 */
/**
 * Wait for a condition in the page.
 *
 * 60 seconds, not 30: the app holds its boot screen until the catalogue has synced, and the live
 * route is a machine on someone else's network — measured between 0.5s and 42s for a single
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

// ── the account is a signed-in state, so the session answer is stubbed ──────────────────
// The app reads the token from `localStorage` (`modelpulse_auth_token`) and then asks
// `/auth-api/session` who that token belongs to. So the stub answers THAT route, and the
// token is put in storage before the app boots.
await send('Fetch.enable', { patterns: [{ urlPattern: '*/auth-api/session*' }] });
socket.addEventListener('message', async (event) => {
  const msg = JSON.parse(event.data);
  if (msg.method !== 'Fetch.requestPaused') return;
  const { requestId } = msg.params;
  const answer = {
    ok: true,
    // The server's own shape: `toUser` in `server/cloud/store.mjs` maps the row's snake_case
    // columns onto camelCase. A stub in the wrong shape makes the panel say "Member since
    // unknown", which is a bug in the harness rather than in the menu — so the shape is the
    // server's, not a guess.
    user: {
      id: 'usr_layout_check',
      email: 'layout-check@example.com',
      displayName: 'Layout Check',
      createdAt: '2026-11-28T10:00:00.000Z',
      lastLoginAt: '2026-12-03T09:00:00.000Z',
      hasPassword: true
    }
  };
  await send('Fetch.fulfillRequest', {
    requestId,
    responseCode: 200,
    responseHeaders: [{ name: 'content-type', value: 'application/json' }],
    body: Buffer.from(JSON.stringify(answer)).toString('base64')
  });
});

for (const width of WIDTHS) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(200);
  // The token has to be in storage BEFORE the app boots, because the session is fetched
  // on mount.
  await send('Page.navigate', { url: `${BASE}/app` });
  await sleep(600);
  // The token is per-origin, and on a slow connection the navigation may not have committed
  // in 600ms. Writing it while `about:blank` is still the document would put it on the wrong
  // origin, and the next navigation would read as signed out.
  await waitFor(`location.origin === ${JSON.stringify(new URL(BASE).origin)}`, {
    timeoutMs: 15000
  });
  await evaluate(`localStorage.setItem('modelpulse_auth_token', 'layout-check-token')`);
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(200);
  await send('Page.navigate', { url: `${BASE}/app` });

  // The app renders the header after its bundle has loaded. On the live route that is a
  // network wait, so poll for the control instead of assuming 4.5 seconds is always enough.
  await waitFor(
    `Boolean(document.querySelector('.mp-account__trigger') || document.querySelector('[aria-label*="Sign in"]'))`
  );

  // Open the menu the way a reader does: click the trigger.
  const opened = await evaluate(`(() => {
    const trigger = document.querySelector('.mp-account__trigger');
    if (!trigger) {
      const signIn = document.querySelector('[aria-label*="Sign in"]');
      return {
        ok: false,
        why: signIn
          ? 'the account control was still signed out — the session stub did not take'
          : 'there was no account control on the page at all'
      };
    }
    trigger.click();
    return { ok: true };
  })()`);
  if (!opened?.ok) {
    failures.push(`${width}px: ${opened?.why ?? 'the account trigger could not be clicked'}`);
    continue;
  }
  await waitFor(`Boolean(document.querySelector('.mp-account__menu'))`, { timeoutMs: 10000 });

  const measured = JSON.parse(
    (await evaluate(`JSON.stringify((() => {
      const panel = document.querySelector('.mp-account__menu');
      if (!panel) return { error: 'the menu did not open' };
      const panelBox = panel.getBoundingClientRect();
      const panelStyle = getComputedStyle(panel);

      const buttons = [...panel.querySelectorAll('.mp-account__actions .mp-btn')];
      const boxes = buttons.map((button) => {
        const box = button.getBoundingClientRect();
        return {
          label: (button.textContent ?? '').trim().replace(/\\s+/g, ' '),
          left: Math.round(box.left),
          right: Math.round(box.right),
          top: Math.round(box.top),
          bottom: Math.round(box.bottom),
          width: Math.round(box.width),
          // The text the button contains, measured on its own. A button narrower than its
          // own label is a button whose label spills out of it.
          textWidth: Math.round(
            [...button.childNodes]
              .filter((node) => node.nodeType === 3)
              .map((node) => node.textContent ?? '')
              .join('')
              .trim()
              .length * 0
          ),
          scrollWidth: button.scrollWidth,
          clientWidth: button.clientWidth
        };
      });

      // Two boxes overlap when they share horizontal AND vertical space.
      const overlaps = [];
      for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
          const a = boxes[i];
          const b = boxes[j];
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 0 && y > 0) overlaps.push(a.label + ' × ' + b.label);
        }
      }

      // Does any button's text stick out of the panel?
      const outside = boxes.filter(
        (box) => box.left < panelBox.left - 1 || box.right > panelBox.right + 1
      );

      return {
        panel: {
          left: Math.round(panelBox.left),
          right: Math.round(panelBox.right),
          width: Math.round(panelBox.width),
          // The panel's own scroll width against its client width: a panel whose content is
          // wider than the panel is a panel that cannot hold its own buttons.
          scrollWidth: panel.scrollWidth,
          clientWidth: panel.clientWidth,
          overflowX: panelStyle.overflowX,
          position: panelStyle.position,
          zIndex: panelStyle.zIndex,
          backgroundColor: panelStyle.backgroundColor,
          backdropFilter: panelStyle.backdropFilter,
          // The alpha of the fill. A popover that lets the page's biggest figures read
          // through it looks like a rendering fault — and the blur cannot save it, because
          // an ancestor with its own backdrop-filter creates a backdrop root and the
          // descendant's filter then samples only what is inside that root.
          alpha: (() => {
            const match = panelStyle.backgroundColor.match(/rgba?\\(([^)]+)\\)/);
            if (!match) return null;
            const parts = match[1].split(',').map((part) => parseFloat(part));
            return parts.length >= 4 ? parts[3] : (parts.length >= 3 ? 1 : null);
          })(),
          // Does any ancestor carry a backdrop-filter? That is what traps the panel's own.
          ancestorBackdropRoot: (() => {
            let node = panel.parentElement;
            while (node && node !== document.documentElement) {
              const style = getComputedStyle(node);
              if (style.backdropFilter && style.backdropFilter !== 'none') {
                return node.className || node.tagName;
              }
              node = node.parentElement;
            }
            return null;
          })()
        },
        buttons: boxes,
        overlaps,
        outside: outside.map((box) => box.label),
        // A button whose content is wider than the box: the label spills out of it.
        overflowing: boxes
          .filter((box) => box.scrollWidth > box.clientWidth + 1)
          .map((box) => box.label + ' (' + box.scrollWidth + ' > ' + box.clientWidth + ')')
      };
    })())`)) ?? { error: 'the measurement did not run' }
  );

  if (measured?.error) {
    failures.push(`${width}px: ${measured.error}`);
    continue;
  }

  const problems = [];
  if (measured.overlaps.length) problems.push(`buttons overlap: ${measured.overlaps.join(', ')}`);
  if (measured.outside.length) problems.push(`buttons reach outside the panel: ${measured.outside.join(', ')}`);
  if (measured.overflowing.length) problems.push(`labels overflow their button: ${measured.overflowing.join(', ')}`);
  if (measured.panel.scrollWidth > measured.panel.clientWidth + 1) {
    problems.push(
      `the panel's content is wider than the panel (${measured.panel.scrollWidth} > ${measured.panel.clientWidth})`
    );
  }
  // A translucent popover over the dashboard's biggest figures reads as a rendering fault:
  // the numbers behind it show through sharp, because an ancestor's `backdrop-filter`
  // creates a backdrop root and the panel's own blur cannot sample past it.
  if (measured.panel.alpha !== null && measured.panel.alpha < 0.99) {
    problems.push(
      `the panel is translucent (alpha ${measured.panel.alpha}) and the page reads through it` +
      (measured.panel.ancestorBackdropRoot
        ? `; the blur is trapped by the ancestor's backdrop-filter on ${measured.panel.ancestorBackdropRoot}`
        : '')
    );
  }

  if (problems.length) {
    failures.push(`${width}px — ${problems.join('; ')}`);
  } else {
    notes.push(
      `${width}px — the panel is ${measured.panel.width}px and its ${measured.buttons.length} buttons ` +
      'sit in it without overlapping'
    );
  }
}

socket.close();
chrome.kill('SIGKILL');

for (const note of notes) console.log(`✓ ${note}`);
if (failures.length > 0) {
  console.error('\nAccount menu failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe account menu lays out correctly at every width.');
}
