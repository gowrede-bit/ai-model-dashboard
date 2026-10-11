/**
 * measure-responsive.mjs — headless responsive audit.
 *
 * Loads the running dev server in Chrome and, for each viewport size, reports:
 *   - horizontal overflow (document scrollWidth vs clientWidth)
 *   - which elements stick out past the viewport's right edge
 *   - vertical overflow (how much taller the page is than the window)
 *
 * It is a measuring instrument, not a test: it prints what it sees and exits 0.
 * Run it with the dev server up.
 *
 *   export PATH="/Users/e.gowthamreddy/.workbuddy-ai/binaries/node/versions/22.22.2-3/bin:$PATH"
 *   export NODE_PATH=/Users/e.gowthamreddy/.workbuddy-ai/binaries/node/workspace/node_modules
 *   node /Users/e.gowthamreddy/workspace/gow/ai\ model\ plus\ dashboard/scripts/measure-responsive.mjs
 */
// puppeteer-core lives in the managed node workspace, outside this repo, so it is resolved by
// absolute path rather than by node_modules lookup — and via createRequire because its only
// entry point is CommonJS.
import { createRequire } from 'node:module';
const require = createRequire(
  process.env.MP_NODE_WORKSPACE ||
    '/Users/e.gowthamreddy/.workbuddy-ai/binaries/node/workspace/package.json',
);
const puppeteer = require('puppeteer-core');

const URL = process.env.MP_URL || 'http://localhost:5180/';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const VIEWPORTS = [
  ['phone-320', 320, 640],
  ['phone-360', 360, 740],
  ['phone-375', 375, 667],
  ['phone-390', 390, 844],
  ['phone-414', 414, 896],
  ['phone-428', 428, 926],
  ['phablet-480', 480, 800],
  ['small-600', 600, 900],
  ['break-640', 640, 900],
  ['tablet-768', 768, 1024],
  ['tablet-820', 820, 1180],
  ['break-960', 960, 700],
  ['tablet-land-1024', 1024, 768],
  ['ipad-1180', 1180, 820],
  ['laptop-1280', 1280, 800],
  ['laptop-1366', 1366, 768],
  ['laptop-1440', 1440, 900],
  ['mbp-1512', 1512, 982],
  ['desktop-1600', 1600, 900],
  ['desktop-1728', 1728, 1117],
  ['fhd-1920', 1920, 1080],
  ['qhd-2560', 2560, 1440],
  ['ultrawide-3440', 3440, 1440],
  ['uhd-3840', 3840, 2160],
  ['short-900x400', 900, 400],
  ['short-1280x360', 1280, 360],
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });

// The boot screen owns the viewport until startup resolves. Skip it, then wait for the app.
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 2500));
try {
  await page.waitForSelector('.mp-shell', { timeout: 20000 });
} catch {
  console.error('!! .mp-shell never appeared — the app did not mount. Aborting.');
  await browser.close();
  process.exit(1);
}

const rows = [];
for (const [name, width, height] of VIEWPORTS) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 450));

  const m = await page.evaluate(() => {
    const de = document.documentElement;
    const vw = de.clientWidth;
    const out = [];
    const seen = new Set();
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const overhang = Math.round(r.right - vw);
      if (overhang > 1) {
        // Report the outermost offender only: a child sticking out because its parent does
        // is one bug, not two.
        let anc = el.parentElement;
        let nested = false;
        while (anc && anc !== document.body) {
          const ar = anc.getBoundingClientRect();
          if (Math.round(ar.right - vw) > 1) { nested = true; break; }
          anc = anc.parentElement;
        }
        if (nested) continue;
        const key = `${el.className}|${Math.round(r.right)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          sel: (el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '')).slice(0, 68),
          right: Math.round(r.right),
          over: overhang,
        });
      }
    }
    // How many card columns the grid actually resolved to — the thing the container-query
    // ladder is supposed to be driving.
    const grid = document.querySelector('.mp-catalog-grid');
    let cols = null;
    if (grid) {
      cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    }
    return {
      scrollW: de.scrollWidth,
      clientW: vw,
      scrollH: de.scrollHeight,
      clientH: de.clientHeight,
      cols,
      offenders: out.slice(0, 6),
    };
  });

  rows.push({
    name,
    w: width,
    h: height,
    scrollW: m.scrollW,
    clientW: m.clientW,
    overflowX: m.scrollW - m.clientW,
    cols: m.cols,
    offenders: m.offenders,
  });
}

const pad = (v, n) => String(v).padStart(n);
console.log('  viewport                size      scrollW  clientW  overflowX  cols  offenders');
console.log('--------------------------------------------------------------------------------');
for (const r of rows) {
  const flag = r.overflowX > 1 ? 'X' : ' ';
  console.log(
    `${flag} ${r.name.padEnd(20)} ${pad(r.w, 5)}x${String(r.h).padEnd(5)} ` +
    `${pad(r.scrollW, 8)} ${pad(r.clientW, 8)} ${pad(r.overflowX, 10)} ${pad(r.cols ?? '-', 5)} ` +
    (r.offenders.length ? r.offenders.map((o) => `${o.sel}+${o.over}`).join(', ') : ''),
  );
}

const bad = rows.filter((r) => r.overflowX > 1);
console.log('\n' + (bad.length ? `${bad.length} viewport(s) overflow horizontally.` : 'No horizontal overflow at any tested size.'));

/* ─── Phase 0: the static boot frame ────────────────────────────────────────
   It is the first thing anyone sees and it is *static markup* — no React, no stylesheet
   from the bundle — so nothing in phase 1 or 2 ever touches it. Measured with JS disabled,
   which is the only way to keep React from replacing it before it can be inspected. */
const bootPage = await browser.newPage();
await bootPage.setJavaScriptEnabled(false);
await bootPage.setViewport({ width: 1440, height: 900 });
await bootPage.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
console.log('\n── Static boot frame ───────────────────────────────────────────────────');
for (const [name, width, height] of VIEWPORTS) {
  await bootPage.setViewport({ width, height, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 150));
  const m = await bootPage.evaluate(() => {
    const de = document.documentElement;
    const frame = document.querySelector('#mp-boot-static .frame');
    const h1 = document.querySelector('#mp-boot-static h1');
    return {
      over: de.scrollWidth - de.clientWidth,
      frameW: frame ? Math.round(frame.getBoundingClientRect().width) : null,
      h1: h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : null,
    };
  });
  console.log(
    `${m.over > 1 ? 'X' : ' '} ${name.padEnd(20)} ${String(width).padStart(5)}x${String(height).padEnd(5)}  ` +
    `overflow=${String(m.over).padStart(4)}  frame=${String(m.frameW).padStart(5)}px  h1=${m.h1}px`,
  );
}
await bootPage.close();

/* ─── Phase 2: the rest of the surface ──────────────────────────────────────
   Phase 1 only ever measured the catalogue tab with the drawer closed. Every other
   section, and the drawer itself, is a different layout with different minimums — a pass
   over the catalogue says nothing about them. */
const SUBSET = [
  ['phone-320', 320, 640],
  ['phone-390', 390, 844],
  ['tablet-768', 768, 1024],
  ['laptop-1280', 1280, 800],
  ['fhd-1920', 1920, 1080],
  ['uhd-3840', 3840, 2160],
];

const overflowNow = () =>
  page.evaluate(() => {
    const de = document.documentElement;
    return { over: de.scrollWidth - de.clientWidth };
  });

console.log('\n── Sections & drawer ───────────────────────────────────────────────────');
for (const [name, width, height] of SUBSET) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 400));

  const tabCount = await page.evaluate(
    () => document.querySelectorAll('.mp-segments__item').length,
  );
  const results = [];

  for (let i = 0; i < tabCount; i++) {
    await page.evaluate((idx) => {
      const el = document.querySelectorAll('.mp-segments__item')[idx];
      if (el) el.click();
    }, i);
    await new Promise((r) => setTimeout(r, 600));
    const label = await page.evaluate((idx) => {
      const el = document.querySelectorAll('.mp-segments__item')[idx];
      return (el?.textContent || el?.getAttribute('aria-label') || `tab-${idx}`)
        .trim()
        .slice(0, 14);
    }, i);
    const { over } = await overflowNow();
    results.push(`${label}:${over > 1 ? `+${over}` : 'ok'}`);
  }

  // Back to the catalogue, then open the detail drawer.
  await page.evaluate(() => document.querySelectorAll('.mp-segments__item')[0]?.click());
  await new Promise((r) => setTimeout(r, 600));
  let drawer = 'n/a';
  const opened = await page.evaluate(() => {
    const card = document.querySelector('.mp-model-card');
    if (!card) return false;
    card.click();
    return true;
  });
  if (opened) {
    await new Promise((r) => setTimeout(r, 900));
    const hasDrawer = await page.evaluate(() => !!document.querySelector('.mp-drawer'));
    if (hasDrawer) {
      const { over } = await overflowNow();
      const cols = await page.evaluate(() => {
        const g = document.querySelector('.mp-catalog-grid');
        return g ? getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length : null;
      });
      drawer = `${over > 1 ? `+${over}` : 'ok'} (${cols} col)`;
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 400));
    } else {
      drawer = 'did not open';
    }
  }

  console.log(`${name.padEnd(12)} ${String(width).padStart(5)}x${String(height).padEnd(5)}  ${results.join('  ')}  drawer: ${drawer}`);
}

await browser.close();
