#!/usr/bin/env node
/**
 * Keyboard navigation, in a real browser.
 *
 * ## Why this needs a browser
 *
 * Keyboard behaviour is a property of the running page, not of the source. A skip link that
 * is off-screen until focused, a focus ring that a `outline: none` rule removed, a dialog
 * that lets Tab escape into the page behind it — none of these are visible in the markup,
 * and all of them are the difference between a site a keyboard user can use and one they
 * cannot.
 *
 * So this drives real Tab and Shift+Tab presses through the Chrome DevTools Protocol and
 * checks where the focus actually lands.
 *
 * ## What is checked
 *
 * 1. **The skip link comes first** and becomes visible when focused.
 * 2. **The focus ring is visible.** A focused control must have a visible outline; a focus
 *    style that computes to `none` is the same as no focus style at all.
 * 3. **Tab order follows the DOM.** The tab sequence must not jump backwards, and it must
 *    reach the main content.
 * 4. **A dialog traps its focus** and restores it on close.
 *
 * Run:  node scripts/check-keyboard-navigation.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DEBUG_PORT = 9414;
const PROFILE = '/tmp/mp-keyboard';

const failures = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** A browser with the tools to press keys and read the focus. */
async function openBrowser() {
  await rm(PROFILE, { recursive: true, force: true });

  const chrome = spawn(
    CHROME,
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

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (result.result?.exceptionDetails) {
      throw new Error(result.result.exceptionDetails.text ?? 'the page threw');
    }
    return result.result?.result?.value;
  };

  /** Press a key, the way a person would. */
  const press = async (key, { shift = false } = {}) => {
    const base = {
      key,
      code: key === 'Tab' ? 'Tab' : key,
      windowsVirtualKeyCode: key === 'Tab' ? 9 : key === 'Enter' ? 13 : 0,
      nativeVirtualKeyCode: key === 'Tab' ? 9 : key === 'Enter' ? 13 : 0
    };
    await send('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      ...base,
      modifiers: shift ? 8 : 0
    });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base, modifiers: shift ? 8 : 0 });
    await sleep(90);
  };

  return {
    send,
    evaluate,
    press,
    close() {
      ws.close();
      chrome.kill('SIGKILL');
    }
  };
}

/** What is focused right now, described well enough to compare. */
const FOCUS_PROBE = `(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return { tag: 'BODY', label: '(none)', inMain: false };
  const rect = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const outlineWidth = parseFloat(style.outlineWidth) || 0;
  const outlineStyle = style.outlineStyle;
  // A visible focus indicator means: an outline that is drawn, or a box-shadow, or a
  // border that changed. The simplest check is whether an outline is painted at all.
  const hasOutline = outlineStyle !== 'none' && outlineWidth > 0;
  const hasShadow = style.boxShadow !== 'none' && style.boxShadow !== '';
  const main = document.querySelector('main');
  return {
    tag: el.tagName,
    label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60),
    className: typeof el.className === 'string' ? el.className.slice(0, 60) : '',
    hasOutline,
    hasShadow,
    outline: style.outline,
    top: Math.round(rect.top),
    left: Math.round(rect.left),
    visible: rect.width > 0 && rect.height > 0,
    // Whether the focused element is inside the document's main landmark. This is the
    // question "can a keyboard user reach the content", asked of the document rather than
    // of the stylesheet — the class names change with the design, the landmark does not.
    inMain: !!(main && main.contains(el))
  };
})()`;

const browser = await openBrowser();

try {
  // ── 1. The landing: the skip link comes first and becomes visible ────────────────────
  console.log('landing — /?intro=1');
  await browser.send('Page.navigate', { url: `${BASE}/?intro=1` });
  await sleep(3000);

  // Put the focus at the very start of the document, the way a fresh page load does.
  await browser.evaluate('document.body.focus(); window.scrollTo(0, 0);');

  await browser.press('Tab');
  const second = await browser.evaluate(FOCUS_PROBE);

  if (!/skip/i.test(second.label)) {
    failures.push(
      `the first Tab press landed on "${second.label}", not the skip link — a keyboard user has to tab through the header to reach the content`
    );
  } else {
    console.log('  ✓ the first Tab press reaches the skip link');
  }

  // The skip link is positioned off-screen until it is focused. If it is still off-screen
  // once focused, it is a link nobody can see.
  if (second.visible && second.left < 0) {
    failures.push('the focused skip link is still off-screen');
  } else {
    console.log('  ✓ the focused skip link is on-screen');
  }

  // ── 2. The focus ring is actually drawn ──────────────────────────────────────────────
  const ring = await browser.evaluate(FOCUS_PROBE);
  if (!ring.hasOutline && !ring.hasShadow) {
    failures.push(
      `the focused element ("${ring.label}") has no visible focus indicator — outline: ${ring.outline}`
    );
  } else {
    console.log('  ✓ the focused element has a visible focus indicator');
  }

  // ── 3. Tab order follows the document, and reaches the main content ──────────────────
  const visited = [];
  for (let i = 0; i < 14; i += 1) {
    const focused = await browser.evaluate(FOCUS_PROBE);
    visited.push(focused);
    await browser.press('Tab');
  }

  const reachedContent = visited.some((entry) => entry.inMain);

  if (!reachedContent) {
    failures.push('tabbing through the landing never reached the main content');
  } else {
    console.log('  ✓ tabbing reaches the main content');
  }

  // The sequence must not go backwards. A tab order that jumps up the page is a bug that a
  // screenshot cannot show.
  const positions = visited.map((entry) => entry.top).filter((top) => top >= 0);
  let wentBackwards = false;
  for (let i = 1; i < positions.length; i += 1) {
    // A jump *up* by more than a screen is a reordering; small jumps are normal, because
    // the header and the footer both sit at the top and bottom of the document.
    if (positions[i] < positions[i - 1] - 400) wentBackwards = true;
  }
  if (wentBackwards) {
    failures.push('the tab order jumps backwards through the document');
  } else {
    console.log('  ✓ the tab order follows the document');
  }

  // ── 4. Shift+Tab goes back ───────────────────────────────────────────────────────────
  const before = await browser.evaluate(FOCUS_PROBE);
  await browser.press('Tab', { shift: true });
  const after = await browser.evaluate(FOCUS_PROBE);
  if (before.label === after.label && before.left === after.left) {
    failures.push('Shift+Tab did not move the focus');
  } else {
    console.log('  ✓ Shift+Tab moves the focus back');
  }

  // ── 5. A dialog traps its focus and gives it back ────────────────────────────────────
  console.log('dashboard — /app');
  await browser.send('Page.navigate', { url: `${BASE}/app` });
  await sleep(5000);

  const opened = await browser.evaluate(`(() => {
    const card = document.querySelector('.mp-model-card__title, .mp-grid__row');
    if (!card) return false;
    card.click();
    return true;
  })()`);

  if (!opened) {
    failures.push('no model card could be opened in the dashboard');
  } else {
    await sleep(1200);
    const inDialog = await browser.evaluate(
      `!!document.querySelector('[role="dialog"], .modal-backdrop, .mp-modal')`
    );
    if (!inDialog) {
      failures.push('clicking a model card did not open a dialog');
    } else {
      console.log('  ✓ the detail dialog opened');

      // Focus must be inside the dialog.
      const focusInside = await browser.evaluate(`(() => {
        const dialog = document.querySelector('[role="dialog"], .modal-backdrop, .mp-modal');
        return !!(dialog && dialog.contains(document.activeElement));
      })()`);
      if (!focusInside) {
        failures.push('the dialog opened but the focus stayed behind it');
      } else {
        console.log('  ✓ the focus moved into the dialog');
      }

      // Tab many times: the focus must not escape.
      await browser.evaluate(
        `document.querySelector('[role="dialog"], .modal-backdrop, .mp-modal').focus()`
      );
      let escaped = false;
      for (let i = 0; i < 24; i += 1) {
        await browser.press('Tab');
        const stillInside = await browser.evaluate(`(() => {
          const dialog = document.querySelector('[role="dialog"], .modal-backdrop, .mp-modal');
          return !!(dialog && dialog.contains(document.activeElement));
        })()`);
        if (!stillInside) {
          escaped = true;
          break;
        }
      }
      if (escaped) {
        failures.push('the focus escaped the dialog while tabbing');
      } else {
        console.log('  ✓ the focus stays inside the dialog');
      }

      // Closing must give the focus back to where it came from.
      //
      // This is the part of the trap people notice. A drawer that closes and dumps the focus
      // on `<body>` sends a keyboard user back to the top of a 400-row catalogue, with no
      // indication of where they were — which is worse than the drawer not having closed at
      // all, because they cannot see what happened either.
          await browser.evaluate(`(() => {
        const close = document.querySelector('button[aria-label="Close details"]')
          || document.querySelector('[role="dialog"] button[aria-label*="Close"]');
        if (close) close.click();
        else throw new Error('the drawer has no close button');
      })()`);
      await sleep(800);
      const closed = await browser.evaluate(`!!document.querySelector('[role="dialog"], .modal-backdrop, .mp-modal')`);
      if (closed) {
        failures.push('the dialog did not close');
      } else {
        console.log('  ✓ the dialog closed');
      }

      const afterClose = await browser.evaluate(
        `(() => {
          const el = document.activeElement;
          return {
            label: (el && (el.getAttribute('aria-label') || el.textContent || '')).trim().slice(0, 50),
            onBody: !el || el === document.body
          };
        })()`
      );

      if (afterClose.onBody) {
        failures.push(
          'the focus was dropped on the body when the drawer closed — a keyboard user is sent back to the top of the catalogue'
        );
      } else {
        console.log(`  ✓ the focus was restored to "${afterClose.label}"`);
      }
    }
  }
} finally {
  browser.close();
  await rm(PROFILE, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('\nkeyboard navigation failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nThe page is navigable by keyboard.');
}
