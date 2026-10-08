#!/usr/bin/env node
/**
 * Price and context history — every model a public registry publishes, recorded daily.
 *
 * Run:  node scripts/snapshot-prices.mjs [--json] [--quiet]
 *
 * WHY THIS CAN COVER EVERYTHING
 * OpenRouter publishes its full registry with no key and no auth, and every one of its ~468
 * entries carries a price and a context length. That is the difference between this and the
 * catalogue verifier: the verifier can only check the handful of curated models that match a
 * registry entry confidently, because it is trying to confirm claims the site makes. This script
 * makes no claims — it records what a source said, for every model the source lists. So its
 * coverage is the registry's, not the catalogue's.
 *
 * WHY IT RECORDS MOVEMENT, NOT STATE
 * `changes` holds only values that MOVED, so the file records history rather than accumulating a
 * daily copy of everything. `latest` holds one reading per model, so the next run has something
 * to diff against. A history that is a stack of identical daily snapshots tells you nothing and
 * grows forever.
 *
 * WHAT IT CANNOT DO — and this is the honest limit
 * It records OpenRouter's listing price. That is OpenRouter's price, not the publisher's: for a
 * model served directly by Anthropic or Groq the two are different numbers. A `source` field
 * carries the vendor on every reading for exactly that reason, and the report says so. There is
 * no keyless API for direct-provider pricing, so that half of the picture needs research, not
 * this script.
 *
 * HISTORY STARTS NOW. It cannot be backfilled: nobody recorded yesterday's prices, and inventing
 * a series would be the fabrication this project refuses. The first run is a baseline; the
 * history is whatever accumulates from here.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const LEDGER = join(ROOT, 'src', 'data', 'priceHistory.ts');
const SNAPSHOT = join(ROOT, '.workbuddy-ai', 'prices', 'latest.json');
const MARKER = 'export const PRICE_HISTORY: PriceHistory = ';
const REGISTRY = 'https://openrouter.ai/api/v1/models';
const UA = 'ModelPulse-price-history/1.0 (+local QA; keyless)';

/** Per-token price string -> USD per 1M tokens, rounded to 6dp, or null. */
function perMillion(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 1e6 * 1e6) / 1e6;
}

async function fetchRegistry() {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 30_000);
  try {
    const res = await fetch(REGISTRY, { signal: ac.signal, headers: { 'user-agent': UA } });
    if (!res.ok) throw new Error(`http ${res.status}`);
    const body = await res.json();
    return Array.isArray(body?.data) ? body.data : [];
  } finally {
    clearTimeout(timer);
  }
}

/** The existing ledger, or an empty one. Anchored on the export, never on a bare brace. */
async function readLedger() {
  let text;
  try {
    text = await readFile(LEDGER, 'utf8');
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err;
    return { latest: {}, changes: [] };
  }
  const start = text.indexOf(MARKER);
  if (start === -1) throw new Error(`${LEDGER} exists but has no export to merge into`);
  try {
    return JSON.parse(text.slice(start + MARKER.length).trim().replace(/;\s*$/, ''));
  } catch {
    // A hand-edited or truncated ledger must not be silently discarded.
    throw new Error(`${LEDGER} could not be parsed — refusing to overwrite it`);
  }
}

function writeLedger(payload) {
  const header = [
    '/**',
    ' * Price and context history — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/snapshot-prices.mjs',
    ' *',
    ' * `latest` is one reading per model, used as the diff base for the next run.',
    ' * `changes` is append-only and records only values that MOVED.',
    ' *',
    " * `source` on every reading is the registry it came from. For OpenRouter entries that is",
    " * OpenRouter's own listing price, NOT the publisher's — the two differ for any model served",
    ' * directly by its publisher.',
    ' */',
    "import type { PriceHistory } from '../types/pricing';",
    '',
    MARKER + JSON.stringify(payload, null, 2) + ';',
    ''
  ].join('\n');
  return writeFile(LEDGER, header, 'utf8');
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const today = new Date().toISOString().slice(0, 10);

  const registry = await fetchRegistry();
  if (registry.length === 0) {
    console.error('snapshot-prices: the registry returned nothing — refusing to write a blank ledger');
    process.exitCode = 1;
    return;
  }

  const prior = await readLedger();
  const priorLatest = prior.latest ?? {};
  const priorChanges = prior.changes ?? [];
  const firstRun = Object.keys(priorLatest).length === 0;

  const latest = {};
  const fresh = [];

  for (const entry of registry) {
    const id = entry.id;
    if (!id) continue;
    const reading = {
      at: today,
      input: perMillion(entry.pricing?.prompt),
      output: perMillion(entry.pricing?.completion),
      context: typeof entry.context_length === 'number' ? entry.context_length : null,
      source: 'openrouter'
    };
    latest[id] = reading;

    // A value is compared against the LAST reading. `null` means the source published nothing,
    // which is not a change to zero — so a null is only recorded when it appears or disappears,
    // never when one unmeasurable value replaces another.
    const before = priorLatest[id];
    if (!before) continue;                    // newly listed — the baseline carries it
    for (const field of ['input', 'output', 'context']) {
      const from = before[field] ?? null;
      const to = reading[field] ?? null;
      if (from === to) continue;
      if (from === null && to === null) continue;
      fresh.push({ at: today, id, field, from, to, source: 'openrouter' });
    }
  }

  const changes = [...priorChanges, ...fresh];
  const payload = {
    scope:
      'Prices and context windows published by the OpenRouter registry, read keyless. This is '
      + 'OpenRouter\'s listing price, not the publisher\'s. Direct-provider pricing has no '
      + 'keyless API and is not covered here. History begins at the first run — it cannot be '
      + 'backfilled, and is not invented.',
    generatedAt: new Date().toISOString(),
    firstRunAt: prior.firstRunAt ?? new Date().toISOString(),
    tracked: Object.keys(latest).length,
    latest,
    changes
  };

  await writeLedger(payload);
  await mkdir(join(ROOT, '.workbuddy-ai', 'prices'), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify({
    generatedAt: payload.generatedAt,
    scope: payload.scope,
    tracked: payload.tracked,
    changeCount: changes.length,
    firstRunAt: payload.firstRunAt,
    changes,
    latest
  }, null, 2), 'utf8');

  if (!args.has('--quiet')) {
    console.log(`price history — ${payload.tracked} models tracked`);
    console.log(`  baseline:    ${firstRun ? 'seeded today (history starts here)' : `since ${payload.firstRunAt.slice(0, 10)}`}`);
    console.log(`  changes:     ${changes.length} total, ${fresh.length} new today`);
    for (const c of fresh.slice(0, 10)) {
      console.log(`    ${c.id}  ${c.field}: ${c.from} -> ${c.to}`);
    }
    if (fresh.length > 10) console.log(`    ... and ${fresh.length - 10} more`);
    console.log(`  ledger:      ${LEDGER}`);
  }
  if (args.has('--json')) console.log(JSON.stringify({ tracked: payload.tracked, changes: changes.length, new: fresh.length }));
}

main().catch((err) => {
  console.error(`snapshot-prices FAILED: ${err?.stack || err}`);
  process.exitCode = 1;
});
