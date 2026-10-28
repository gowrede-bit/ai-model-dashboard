#!/usr/bin/env node
/**
 * Provider price snapshot — the published prices of DeepInfra, Novita and the Hugging Face
 * router, recorded the way the registry snapshot records OpenRouter's.
 *
 * Run:  node scripts/snapshot-provider-prices.mjs [--quiet]
 *
 * ## Why a second storer
 *
 * The registry snapshot covers one rail: OpenRouter's listing price. Three more providers
 * publish machine-readable prices on their own public `/models` endpoints — keyless, the same
 * endpoints the app already discovers models from — and until now those price fields were read
 * by nobody. This script reads them, so a discovered card can show the provider's own published
 * price instead of "Not published".
 *
 * ## The rules it runs under (the same ones as snapshot-registry.mjs)
 *
 * - **Movement only.** `prices` holds one current reading per key, used as the diff base.
 *   `changes` is append-only and records only values that MOVED. A history of identical daily
 *   copies tells nobody anything.
 * - **First run is a baseline.** A history cannot be backfilled: a price nobody recorded
 *   yesterday is not a price this file may invent today.
 * - **A failed read never erases history.** If a source is unreachable, its prior readings
 *   stand, the source is marked `ok: false` with the reason, and the run continues. A network
 *   blip must not read as "every price was withdrawn".
 * - **Missing is null, never zero.** Zero is a price (a free listing); null is the absence of
 *   one. A figure that appears or disappears is recorded as a change; one null replacing
 *   another is not.
 * - **Units are verified, not assumed.** See `scripts/lib/providerPriceSources.mjs` for the
 *   evidence behind each source's unit.
 *
 * Run:  npm run snapshot:provider-prices
 */
import { register } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

register('./lib/ts-resolve.mjs', import.meta.url);

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const LEDGER = join(ROOT, 'src', 'data', 'providerPriceSnapshot.ts');
const MIRROR = join(ROOT, '.workbuddy-ai', 'registry', 'provider-prices.json');
const MARKER = 'export const PROVIDER_PRICE_SNAPSHOT: ProviderPriceSnapshot = ';

const {
  PRICE_SOURCES,
  fetchSource,
  parseSource,
  diffReadings
} = await import('./lib/providerPriceSources.mjs');

/** The existing ledger, or an empty one. Anchored on the export, never on a bare brace. */
async function readLedger() {
  let text;
  try {
    text = await readFile(LEDGER, 'utf8');
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err;
    return { prices: {}, changes: [], sources: {}, firstRunAt: null };
  }
  const start = text.indexOf(MARKER);
  if (start === -1) throw new Error(`${LEDGER} exists but has no export to merge into`);
  try {
    const parsed = JSON.parse(text.slice(start + MARKER.length).trim().replace(/;\s*$/, ''));
    return {
      prices: parsed.prices ?? {},
      changes: parsed.changes ?? [],
      sources: parsed.sources ?? {},
      firstRunAt: parsed.firstRunAt ?? null
    };
  } catch {
    // A truncated or hand-edited ledger must not be silently discarded and rebuilt.
    throw new Error(`${LEDGER} could not be parsed — refusing to overwrite it`);
  }
}


/**
 * The payload as it is committed: keys sorted, and each source's `readAt` cut to the day.
 *
 * Two things made every run a commit even when no price moved. The providers' /models
 * endpoints return their catalogue in a different order on each call, so an unsorted object
 * rewrote the whole file; and `readAt` carried a full timestamp that changed on every read.
 * The order of a JSON object is not information, and the day is the precision the app shows —
 * so the committed file is stable within a day. The mirror keeps the exact order and time.
 */
function stable(payload) {
  const sources = Object.fromEntries(
    Object.entries(payload.sources ?? {}).map(([id, state]) => [
      id,
      { ...state, readAt: String(state.readAt ?? '').slice(0, 10) }
    ])
  );
  const prices = Object.fromEntries(
    Object.entries(payload.prices ?? {}).sort(([a], [b]) => a.localeCompare(b))
  );
  return { ...payload, sources, prices };
}

function writeLedger(payload) {
  const header = [
    '/**',
    ' * Provider price snapshot — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/snapshot-provider-prices.mjs',
    ' *',
    ' * The published prices of DeepInfra, Novita and the Hugging Face router, read keyless from',
    ' * their own /models endpoints. `prices` is one current reading per key, the diff base for',
    ' * the next run; `changes` is append-only and records only values that MOVED.',
    ' *',
    ' * Every figure carries the source it came from and the day it was read. Units per source are',
    ' * verified in scripts/lib/providerPriceSources.mjs — nothing here is converted on a hunch.',
    ' * A null price means the source published none; it never means zero.',
    ' *',
    ' * Imported by the app: src/services/providerPrices.ts reads it to price discovered model',
    ' * cards, so it does enter the bundle — unlike the 392 KB registry snapshot, which does not.',
    ' */',
    "import type { ProviderPriceSnapshot } from '../types/providerPrices';",
    '',
    MARKER + JSON.stringify(stable(payload), null, 2) + ';',
    ''
  ].join('\n');
  return writeFile(LEDGER, header, 'utf8');
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const quiet = args.has('--quiet');
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const prior = await readLedger();
  const priorPrices = prior.prices ?? {};
  const firstRun = Object.keys(priorPrices).length === 0;

  const prices = {};
  const fresh = [];
  const sources = {};

  for (const [sourceId, meta] of Object.entries(PRICE_SOURCES)) {
    let readings = [];
    let ok = true;
    let error;
    try {
      readings = parseSource(sourceId, await fetchSource(sourceId));
    } catch (err) {
      // A failed read leaves the prior readings for this source standing — the entries are
      // copied through below from `priorPrices`, never deleted. The source is marked so the
      // reader can tell a fresh price from a stale one.
      ok = false;
      error = err?.message ?? String(err);
    }

    const priorState = prior.sources?.[sourceId];
    sources[sourceId] = {
      url: meta.url,
      authority: meta.authority,
      label: meta.label,
      note: meta.note,
      readAt: ok ? now : (priorState?.readAt ?? prior.firstRunAt ?? now),
      ok,
      ...(ok ? {} : { error }),
      listings: ok ? readings.length : (priorState?.listings ?? 0)
    };

    if (!ok) continue;
    const diffed = diffReadings(priorPrices, readings, today);
    Object.assign(prices, diffed.prices);
    fresh.push(...diffed.fresh);
  }

  // Readings from a source that failed this run are carried through untouched, so a network
  // blip cannot look like a price withdrawal.
  for (const [key, entry] of Object.entries(priorPrices)) {
    if (prices[key]) continue;
    if (sources[entry.source]?.ok) continue; // the source was read and no longer lists it
    prices[key] = entry;
  }

  const changes = [...(prior.changes ?? []), ...fresh];
  const payload = {
    scope:
      'Published prices read keyless from three providers\' own /models endpoints: DeepInfra '
      + '(metadata.pricing, USD per 1M tokens), Novita (pricing.*.price_per_m_decimal, USD per '
      + '1M tokens) and the Hugging Face router (providers[].pricing per underlying provider, a '
      + 'no-markup pass-through of that provider\'s own rate). One current reading per '
      + '(source, model[, provider]); changes are append-only and record only values that MOVED. '
      + 'A null price means the source published none — never zero. History begins at the first '
      + 'run and cannot be backfilled. This is each provider\'s own listing price: for a model '
      + 'served directly by its publisher it is the publisher\'s rate, and for the HF router it '
      + 'is the named underlying provider\'s rate as HF publishes it.',
    
    firstRunAt: prior.firstRunAt ?? now,
    sources,
    prices,
    changes
  };

  await writeLedger(payload);
  await mkdir(dirname(MIRROR), { recursive: true });
  await writeFile(MIRROR, JSON.stringify(payload, null, 2), 'utf8');

  if (!quiet) {
    const perSource = Object.values(sources)
      .map((s) => `${s.label}: ${s.ok ? `${s.listings} listings` : `FAILED (${s.error})`}`)
      .join(' · ');
    const failed = Object.values(sources).filter((s) => !s.ok).length;
    console.log(
      `provider prices — ${Object.keys(prices).length} readings across ${Object.keys(sources).length} sources`
    );
    console.log(`  ${perSource}`);
    console.log(
      `  changes:     ${changes.length} total, ${fresh.length} new today`
        + (firstRun ? ' (first run — baseline only, no history yet)' : '')
        + (failed > 0 ? ` · ${failed} source(s) failed, prior readings kept` : '')
    );
    console.log(`  ledger:      ${LEDGER}`);
  }
}

main().catch((err) => {
  console.error(`snapshot-provider-prices: ${err?.message ?? err}`);
  process.exitCode = 1;
});
