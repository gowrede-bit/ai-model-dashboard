#!/usr/bin/env node
/**
 * The external watchdog's check, run from OUTSIDE the box.
 *
 * `/api/health` is loopback-only, so a monitor on GitHub's runners cannot use it. This
 * checks the public `/healthz` route instead: the server is answering, the generated
 * price and status indexes are recent, and the two pages a reader lands on still render.
 *
 * Before launch the domain does not resolve. That is not a failure — it is the expected
 * state — so `--skip-if-unresolved` turns NXDOMAIN into a clean skip. Once DNS exists,
 * every failure is a failure.
 *
 * **`--origin` names the address to check.** The domain is the address the site will be
 * published on, but until it is registered the route that actually serves the site is the
 * Tailscale Funnel address — and on 2026-12-05 the box went offline and the watchdog did
 * not notice, because it was skipping itself while the domain did not resolve. The watchdog
 * now checks the Funnel route every time and the domain once the domain exists.
 *
 * Run:
 *   node scripts/check-production-health.mjs --skip-if-unresolved
 *   node scripts/check-production-health.mjs --origin https://sapthagiri.tail8fb3df.ts.net
 *   SITE_ORIGIN=http://127.0.0.1:4173 node scripts/check-production-health.mjs
 */

import { lookup } from 'node:dns/promises';

const args = process.argv.slice(2);
const skipIfUnresolved = args.includes('--skip-if-unresolved');
const originArg = args.indexOf('--origin');
const BASE = (
  originArg !== -1 ? args[originArg + 1] : process.env.SITE_ORIGIN || 'https://aimodeldashboard.com'
).replace(/\/+$/, '');
const host = new URL(BASE).hostname;

async function get(path, timeoutMs = 20_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${BASE}${path}`, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'modelpulse-external-watchdog' }
    });
    const body = await response.text();
    return { response, body };
  } catch (error) {
    // A timeout or a refused connection is a FAILURE, not a reason to stop quietly. The
    // outer catch reports it — but the outer catch must not be the only thing that
    // notices, because "the box is gone" is exactly what this watchdog exists to see.
    return {
      response: { status: 0 },
      body: `${error?.name ?? 'Error'}: ${error?.message ?? error}`
    };
  } finally {
    clearTimeout(timer);
  }
}

function fail(message) {
  console.error(`FAIL  ${message}`);
  process.exitCode = 1;
}

try {
  try {
    await lookup(host);
  } catch (error) {
    if (skipIfUnresolved && (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN')) {
      console.log(`SKIP  ${host} does not resolve yet — launch has not happened.`);
      process.exit(0);
    }
    throw error;
  }

  const health = await get('/healthz');
  let payload = null;
  try {
    payload = JSON.parse(health.body);
  } catch {
    // Reported below with the raw body, which is the useful part when a proxy or an
    // error page answered instead of the application.
  }
  if (health.response.status !== 200 || !payload?.ok) {
    fail(
      `/healthz answered ${health.response.status}` +
        (payload?.problems?.length ? `: ${payload.problems.join('; ')}` : `: ${health.body.slice(0, 300)}`)
    );
  } else {
    console.log(
      `OK    /healthz — status ${payload.statusGeneratedAt}, price ${payload.priceGeneratedAt}`
    );
  }

  for (const path of ['/', '/status']) {
    const page = await get(path);
    if (page.response.status !== 200) {
      fail(`${path} answered ${page.response.status}`);
    } else {
      console.log(`OK    ${path} — ${page.response.status}`);
    }
  }

  // The widget's own API, because it is the one surface the static fallback does not
  // serve — so a site whose pages are up but whose voting API is not is still broken.
  const decision = await get('/community-api/decision');
  if (decision.response.status !== 200) {
    fail(`/community-api/decision answered ${decision.response.status}`);
  } else {
    console.log(`OK    /community-api/decision — ${decision.response.status}`);
  }
} catch (error) {
  fail(`${error.name}: ${error.message}`);
}

if (process.exitCode) {
  console.error(`\nThe production site at ${BASE} is not healthy.`);
  // The exit code is the whole point of this script: the workflow reads it, and a check
  // that prints FAIL and exits 0 is a green run with a failure in it. `process.exitCode`
  // is set by `fail()`, so this only restates it — but it restates it as an exit, which
  // is what a workflow reads.
  process.exit(1);
} else {
  console.log(`\nThe production site at ${BASE} is healthy.`);
}
