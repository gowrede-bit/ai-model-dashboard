#!/usr/bin/env node
/**
 * Reference price snapshot — fetched from the catalogues' public sources, for CI.
 *
 * Run:  node scripts/fetch-reference-prices.mjs [--quiet]
 *
 * ## Why this exists alongside import-reference-prices.mjs
 *
 * The importer reads the catalogues out of Jarvis's price ledger — a local SQLite file that
 * only exists on the owner's machine, and carries years of history. That is the right source
 * when the machine is available, but it cannot run in CI, and the collection must not depend
 * on a laptop being open.
 *
 * This script fetches the same two catalogues from their public homes instead:
 *
 * - LiteLLM: `model_prices_and_context_window.json` on raw.githubusercontent.com
 * - models.dev: `https://models.dev/api.json`
 *
 * Same shape, same builder, same labels. The only difference is the source of the bytes.
 *
 * ## The unit rule, and why only one catalogue needs converting
 *
 * LiteLLM publishes **per-token floats** (`input_cost_per_token: 0.0000025`), so it is scaled
 * by 1,000,000 here — exactly as Jarvis's ledger does on ingest. models.dev publishes
 * **per-1M** already (`cost.input: 2.5`), so it is stored as published. Neither is ever scaled
 * twice: the ledger importer applies no conversion because the ledger is already per-1M.
 *
 * Cross-checked 2026-10-26 against the ledger-derived snapshot: gpt-4o 2.5 / 10.0 on both
 * paths, so the conversion is verified rather than assumed.
 */
import { buildSnapshot, writeSnapshot, countBySource, SOURCE_URLS } from './lib/referenceSnapshot.mjs';
import { toReferenceEntries } from './lib/referencePriceImport.mjs';

const LITELLM_URL =
  'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json';
const MODELSDEV_URL = 'https://models.dev/api.json';

/**
 * USD per 1M tokens from LiteLLM's per-token float, or null.
 *
 * Rounded to six decimal places after scaling: `0.0000016 × 1e6` evaluates to
 * 1.5999999999999999 in binary floating point, and a snapshot storing that noise would render
 * as a different price from the same figure read through the ledger. Six places is finer than
 * any catalogue quotes (LiteLLM's floats carry 1e-7 per token, i.e. 0.1 per 1M) and removes
 * the artefact.
 */
function perMillion(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  return Number((value * 1_000_000).toFixed(6));
}

/**
 * LiteLLM's file → the ledger row shape the importer already understands.
 *
 * `litellm_provider` is the slug; the model key is the catalogue's own key (bare for OpenAI
 * and Anthropic, prefixed for most). `toReferenceEntries` applies the strip rule.
 */
function litellmRows(body, observedOn) {
  const rows = [];
  for (const [modelKey, entry] of Object.entries(body ?? {})) {
    if (!entry || typeof entry !== 'object') continue;
    const provider = entry.litellm_provider;
    if (typeof provider !== 'string' || provider === '') continue;
    rows.push({
      model_key: modelKey,
      provider,
      input_per_m: perMillion(entry.input_cost_per_token),
      output_per_m: perMillion(entry.output_cost_per_token),
      cache_read_per_m: perMillion(entry.cache_read_input_token_cost),
      observed_on: observedOn
    });
  }
  return rows;
}

/**
 * models.dev's api.json → the same row shape.
 *
 * The file is keyed by provider SLUG (`openai`, `alibaba`) with a `name` display field, and
 * each provider holds `models: { id: { cost: { input, output, cache_read } } }` — already
 * per-1M. `toReferenceEntries` maps models.dev by display name, so the name is passed through.
 */
function modelsdevRows(body, observedOn) {
  const rows = [];
  for (const provider of Object.values(body ?? {})) {
    if (!provider || typeof provider !== 'object' || !provider.models) continue;
    const name = provider.name;
    const slug = provider.id;
    if (typeof name !== 'string' || typeof slug !== 'string') continue;
    for (const [modelId, model] of Object.entries(provider.models)) {
      const cost = model?.cost;
      if (!cost) continue;
      rows.push({
        model_key: `${slug}/${modelId}`,
        provider: name,
        input_per_m: typeof cost.input === 'number' ? cost.input : null,
        output_per_m: typeof cost.output === 'number' ? cost.output : null,
        cache_read_per_m: typeof cost.cache_read === 'number' ? cost.cache_read : null,
        observed_on: observedOn
      });
    }
  }
  return rows;
}

async function fetchJson(url, label) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'ModelPulse-price-fetch/1.0 (+CI; keyless)' },
    signal: AbortSignal.timeout(60_000)
  });
  if (!res.ok) throw new Error(`${label}: http ${res.status}`);
  return res.json();
}

async function main() {
  const quiet = process.argv.includes('--quiet');
  const today = new Date().toISOString().slice(0, 10);

  const sources = {};
  const conflicts = [];
  let entries = {};
  let skipped = 0;

  // LiteLLM first — the wider catalogue. models.dev fills only the gaps.
  for (const [source, url, parse] of [
    ['litellm', LITELLM_URL, litellmRows],
    ['modelsdev', MODELSDEV_URL, modelsdevRows]
  ]) {
    try {
      const body = await fetchJson(url, source);
      const projected = toReferenceEntries(parse(body, today), source, entries);
      entries = projected.entries;
      skipped += projected.skipped;
      conflicts.push(...projected.conflicts);
      sources[source] = { sourceDay: today, sourceUrl: SOURCE_URLS[source] };
    } catch (err) {
      // A failed fetch must not wipe the other catalogue's entries — the snapshot is written
      // from whatever was read, and the failed source is simply absent from `sources`.
      console.error(`fetch-reference-prices: ${err?.message ?? err}`);
    }
  }

  if (Object.keys(entries).length === 0) {
    throw new Error('no entries projected — both catalogue fetches failed');
  }

  await writeSnapshot(buildSnapshot({ entries, sources }));

  if (!quiet) {
    const bySource = countBySource(entries);
    console.log(
      `reference prices (fetched) — ${Object.keys(entries).length} entries `
        + `(${Object.entries(bySource).map(([s, n]) => `${s} ${n}`).join(' · ')})`
    );
    console.log(`  sources:     ${Object.keys(sources).join(' · ')}`);
    console.log(`  skipped:     ${skipped} rows (unmapped providers, null provider)`);
    if (conflicts.length > 0) {
      console.log(`  conflicts:   ${conflicts.length} — ${conflicts.slice(0, 3).join('; ')}`);
    }
  }
}

main().catch((err) => {
  console.error(`fetch-reference-prices: ${err?.message ?? err}`);
  process.exitCode = 1;
});
