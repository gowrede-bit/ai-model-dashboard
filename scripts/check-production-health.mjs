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
 * Run:
 *   node scripts/check-production-health.mjs --skip-if-unresolved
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
} catch (error) {
  fail(`${error.name}: ${error.message}`);
}

if (process.exitCode) {
  console.error(`\nThe production site at ${BASE} is not healthy.`);
} else {
  console.log(`\nThe production site at ${BASE} is healthy.`);
}
