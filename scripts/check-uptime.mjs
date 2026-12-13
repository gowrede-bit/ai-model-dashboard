#!/usr/bin/env node
/**
 * External uptime check for a published site.
 *
 *   SITE_ORIGIN=https://aimodeldashboard.com node scripts/check-uptime.mjs
 *   node scripts/check-uptime.mjs --url http://127.0.0.1:4173 --json
 *
 * `/healthz` is the route a monitor outside the machine can reach. It already answers 503 when the
 * data it is serving is stale, so this script does not re-implement the freshness rules: it asks,
 * and it fails when the answer is not ok. A cron that runs it is the external heartbeat the 90-day
 * plan asks for.
 */
import { resolveSiteOrigin } from '../shared/site.mjs';

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const JSON_OUT = args.includes('--json');
const base = (urlIndex !== -1 ? args[urlIndex + 1] : resolveSiteOrigin()).replace(/\/+$/, '');
const timeoutMs = Number(process.env.UPTIME_TIMEOUT_MS ?? '10000') || 10_000;

async function check(path) {
  const started = Date.now();
  try {
    const response = await fetch(`${base}${path}`, {
      headers: { accept: 'application/json', 'user-agent': 'ModelPulse-uptime/1.0' },
      signal: AbortSignal.timeout(timeoutMs)
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    return { path, ok: response.ok, status: response.status, ms: Date.now() - started, body };
  } catch (err) {
    return {
      path,
      ok: false,
      status: 0,
      ms: Date.now() - started,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}

const health = await check('/healthz');
const poke = await check('/api/v1/models?limit=1');
const results = [health, poke];
const ok = results.every((result) => result.ok);

if (JSON_OUT) {
  console.log(JSON.stringify({ ok, base, checkedAt: new Date().toISOString(), results }, null, 2));
} else {
  for (const result of results) {
    const state = result.ok ? 'ok' : 'FAIL';
    console.log(`${state.padEnd(5)} ${result.path} ${result.status} ${result.ms}ms${result.error ? ` — ${result.error}` : ''}`);
  }
  if (!health.ok && health.body?.problems) {
    for (const problem of health.body.problems) console.log(`      ${problem}`);
  }
  console.log(ok ? 'The site answered its health and public API checks.' : 'The site did not answer cleanly.');
}

process.exitCode = ok ? 0 : 1;