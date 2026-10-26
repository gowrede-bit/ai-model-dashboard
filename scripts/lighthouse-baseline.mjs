#!/usr/bin/env node
/**
 * The Lighthouse baseline.
 *
 * ## Why this is a script and not a one-off measurement
 *
 * Lighthouse's numbers move with the code, and a number nobody re-measures stops being true.
 * The point of this script is that the **next** change can be compared against a recorded
 * baseline instead of against a memory of what the score used to be.
 *
 * ## How to read the result
 *
 * Two profiles are run, and they answer different questions:
 *
 * - **Mobile** is Lighthouse's default: a simulated slow-4G connection and a 4× CPU slowdown.
 *   It is the pessimistic number, and it is the one that matters for a reader on a phone.
 * - **Desktop** is closer to what a reader on a laptop actually gets.
 *
 * The gap between them is the site's own weight — the part of the page that a fast connection
 * hides. A large gap means the page is heavy, not that the server is slow.
 *
 * ## The raw number matters more than the score
 *
 * The score is a weighted average of a dozen audits, and it moves for reasons that have
 * nothing to do with whether the site feels fast. The metrics are the measurements: FCP, LCP,
 * TBT and CLS. Those are what the score is derived from, and they are what regress.
 *
 * Run:  node scripts/lighthouse-baseline.mjs [--url http://127.0.0.1:4173] [--update]
 */
import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
/**
 * Where the baseline is kept.
 *
 * At the repository root, and **committed**. A baseline nobody can see is a baseline nobody
 * compares against: the point is that the next change is judged against a recorded number
 * rather than a memory, and that only works if the number is in the repository, where a
 * regression shows up in the diff alongside the change that caused it.
 */
const BASELINE = join(ROOT, 'LIGHTHOUSE-BASELINE.json');

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const BASE = urlIndex !== -1 ? args[urlIndex + 1] : 'http://127.0.0.1:4173';
const UPDATE = args.includes('--update');

/** The pages worth measuring. The landing is the first thing a stranger sees. */
const PAGES = [
  { path: '/?intro=1&hold=1', name: 'landing' },
  { path: '/deprecations', name: 'deprecations' },
  { path: '/free-tiers', name: 'free-tiers' },
  { path: '/providers/anthropic', name: 'provider' }
];

const METRICS = [
  'first-contentful-paint',
  'largest-contentful-paint',
  'total-blocking-time',
  'cumulative-layout-shift',
  'speed-index'
];

/**
 * Run Lighthouse once and return the scores and metrics.
 *
 * `--throttling-method=provided` is not used: the point of the mobile profile is the
 * simulation. The desktop preset is the unthrottled one.
 */
function runLighthouse(url, { desktop }) {
  return new Promise((resolvePromise, rejectPromise) => {
    const out = `/tmp/lh-${desktop ? 'desktop' : 'mobile'}-${Math.random().toString(36).slice(2)}.json`;
    const child = spawn(
      'npx',
      [
        'lighthouse',
        url,
        '--quiet',
        '--output=json',
        `--output-path=${out}`,
        '--chrome-flags=--headless=new --no-sandbox',
        '--only-categories=performance,accessibility,best-practices,seo',
        ...(desktop ? ['--preset=desktop'] : [])
      ],
      { stdio: 'ignore' }
    );

    child.on('error', rejectPromise);
    child.on('exit', async (code) => {
      if (code !== 0) {
        rejectPromise(new Error(`lighthouse exited with ${code}`));
        return;
      }
      try {
        const report = JSON.parse(await readFile(out, 'utf8'));
        const scores = {};
        for (const [key, value] of Object.entries(report.categories)) {
          scores[key] = Math.round(value.score * 100);
        }
        const metrics = {};
        for (const id of METRICS) {
          const audit = report.audits[id];
          if (audit?.numericValue !== undefined) metrics[id] = Math.round(audit.numericValue);
        }
        resolvePromise({ scores, metrics });
      } catch (err) {
        rejectPromise(err);
      }
    });
  });
}

const results = {};

for (const page of PAGES) {
  const url = `${BASE}${page.path}`;
  console.log(`\n${page.name} — ${url}`);
  for (const desktop of [false, true]) {
    const { scores, metrics } = await runLighthouse(url, { desktop });
    const profile = desktop ? 'desktop' : 'mobile';
    results[page.name] ??= {};
    results[page.name][profile] = { scores, metrics };
    const line = Object.entries(scores)
      .map(([key, value]) => `${key.slice(0, 4)} ${value}`)
      .join('  ');
    console.log(`  ${profile.padEnd(8)} ${line}`);
    console.log(
      `           FCP ${metrics['first-contentful-paint']}ms  LCP ${metrics['largest-contentful-paint']}ms  TBT ${metrics['total-blocking-time']}ms  CLS ${metrics['cumulative-layout-shift']}`
    );
  }
}

const stamp = new Date().toISOString();
const report = { generatedAt: stamp, base: BASE, results };

if (UPDATE) {
  await writeFile(BASELINE, JSON.stringify(report, null, 2), 'utf8');
  console.log(`\nbaseline written to ${BASELINE}`);
} else {
  // Compare against the recorded baseline, and say what moved. A number that has changed and
  // is not explained is the thing this script exists to catch.
  try {
    const previous = JSON.parse(await readFile(BASELINE, 'utf8'));
    console.log('\nchanges since the recorded baseline:');
    let changed = 0;
    for (const [name, profiles] of Object.entries(results)) {
      for (const [profile, data] of Object.entries(profiles)) {
        const before = previous.results?.[name]?.[profile];
        if (!before) continue;
        for (const [key, value] of Object.entries(data.scores)) {
          const prior = before.scores[key];
          if (prior === undefined || prior === value) continue;
          const delta = value - prior;
          console.log(
            `  ${name}/${profile} ${key}: ${prior} → ${value} (${delta > 0 ? '+' : ''}${delta})`
          );
          changed += 1;
        }
      }
    }
    if (changed === 0) console.log('  nothing moved');
  } catch {
    console.log(
      '\nno recorded baseline yet — run with --update after you are happy with the numbers'
    );
  }
}
