/**
 * Provider price sources — fetch and parse, with every unit verified before use.
 *
 * ## Why this exists
 *
 * The registry snapshot records OpenRouter's listing prices, which is one rail. Three more
 * providers publish machine-readable prices on their own public `/models` endpoints, keyless —
 * and the site was already discovering those same endpoints at runtime without reading the
 * price fields. This module reads them.
 *
 * ## The units, and how each was verified (2026-10-25)
 *
 * No figure is converted on a hunch. Each source's unit is pinned by evidence, recorded here so
 * the next reader does not have to take it on trust:
 *
 * - **DeepInfra** — `metadata.pricing.{input_tokens, output_tokens, cache_read_tokens}` are USD
 *   per 1M tokens, unconverted. Evidence: the API's figures equal DeepInfra's own pricing page
 *   figures, whose column headers read "$ per 1M input tokens" / "$ per 1M output tokens"
 *   (Llama-3.1-8B-Turbo 0.02/0.04 on both; DeepSeek-V4-Flash-0731 0.06/0.18 with 0.015 cached on
 *   both). The field is already the unit the catalogue uses.
 *
 * - **Novita** — `pricing.{prompt,completion,input_cache_read}.price_per_m_decimal` is a decimal
 *   string of USD per 1M tokens ("0.3"). The sibling integer field is the same price scaled by
 *   10,000 (3000), which is why the decimal field is the one parsed: it states its own unit.
 *   The integer is never used to derive a price — deriving would mean assuming the scale.
 *
 * - **Hugging Face router** — `providers[].pricing.{input,output}` is USD per 1M tokens, per
 *   underlying provider. Evidence: HF's figures equal the providers' own published figures —
 *   the deepinfra entries match DeepInfra's API exactly (Qwen3.8-27B 0.2/2.5, DeepSeek-V4.1-Flash
 *   0.2/0.6, GLM-5.3-Flash 0.15/0.5) and the novita entry matches Novita's own decimal field
 *   (DeepSeek-V4.1-Flash 0.3/1.2). HF documents the rates as a no-markup pass-through, and the
 *   cross-check confirms it. There is no cached-read figure in this shape, so `cacheRead` is
 *   null for every HF entry rather than guessed.
 *
 * A missing or unparseable figure is null — "not published" — never zero and never carried over
 * from another source. Zero is a price (a free listing); null is the absence of one.
 */

/**
 * One normalised price reading: what one source published for one model on one day.
 *
 * The shape lives in `src/types/providerPrices.ts` as `ProviderPriceEntry`; this script works in
 * plain JS and keeps the two in step by construction — the storer writes exactly these fields.
 *
 * @typedef {Object} PriceReading
 * @property {'deepinfra'|'novita'|'huggingface'} source
 * @property {string} modelId      the source's own id, exactly as published
 * @property {string|null} provider  underlying provider (HF router), else null
 * @property {number|null} input     USD per 1M input tokens, or null when unpublished
 * @property {number|null} output    USD per 1M output tokens, or null
 * @property {number|null} cacheRead USD per 1M cached-read tokens, or null
 */

/** The sources, with the provenance each reading carries. */
export const PRICE_SOURCES = {
  deepinfra: {
    url: 'https://api.deepinfra.com/v1/openai/models',
    authority: 'vendor',
    label: 'DeepInfra',
    note: "DeepInfra's own listing price, from its public /models endpoint (keyless). USD per 1M tokens, verified against deepinfra.com/pricing."
  },
  novita: {
    url: 'https://api.novita.ai/v3/openai/models',
    authority: 'vendor',
    label: 'Novita AI',
    note: "Novita's own listing price, from its public /models endpoint (keyless). USD per 1M tokens, from the endpoint's own per-million decimal field."
  },
  huggingface: {
    url: 'https://router.huggingface.co/v1/models',
    authority: 'vendor',
    label: 'Hugging Face Inference Providers',
    note: "The HF router's published price for the named underlying provider — a pass-through of that provider's own rate, no markup (HF docs), cross-checked against DeepInfra and Novita directly."
  }
};

/** @typedef {'deepinfra'|'novita'|'huggingface'} PriceSourceId */

/** A finite, non-negative number, or null. Everything else the source sent is not a price. */
function finiteOrNull(value) {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return null;
  return n;
}

/** A positive integer, or null. Anything else the endpoint sent is not a token count. */
function positiveIntOrNull(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value);
}

/** The day an endpoint's timestamp states, or null. Seconds and milliseconds both occur. */
function releasedFrom(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  const millis = value > 1e11 ? value : value * 1000;
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

/** A trimmed description, or null. An endpoint that published none published none. */
function textOrNull(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

/**
 * DeepInfra: one entry per model, prices under `metadata.pricing`.
 *
 * The field names say `_tokens` but the values are per 1M — see the unit note at the top of
 * this file. They are taken as published, with no scaling.
 *
 * The same `metadata` object publishes the context window, the maximum output and a
 * description, so those are read from it too: they are the endpoint's own facts about the
 * model, published in the same listing on the same day as the price.
 */
export function parseDeepInfra(body) {
  const data = body?.data;
  if (!Array.isArray(data)) return [];
  const readings = [];
  for (const entry of data) {
    const id = entry?.id;
    if (typeof id !== 'string' || id === '') continue;
    const metadata = entry?.metadata ?? {};
    const pricing = metadata?.pricing;
    readings.push({
      source: 'deepinfra',
      modelId: id,
      provider: null,
      input: finiteOrNull(pricing?.input_tokens),
      output: finiteOrNull(pricing?.output_tokens),
      cacheRead: finiteOrNull(pricing?.cache_read_tokens),
      context: positiveIntOrNull(metadata?.context_length),
      maxOutput: positiveIntOrNull(metadata?.max_tokens),
      description: textOrNull(metadata?.description),
      released: releasedFrom(entry?.created)
    });
  }
  return readings;
}

/**
 * Novita: one entry per model, prices under `pricing`, in `{prompt, completion,
 * input_cache_read}` groups that each carry both an integer and a per-million decimal string.
 *
 * Only the decimal string is read. The integer (e.g. 3000 for $0.30) encodes a scale this
 * module has no business assuming, and the decimal field states the price outright.
 *
 * Novita's listing also publishes the context window (`context_size`), the maximum output, the
 * description, the input/output modalities and the creation timestamp — all read from the same
 * listing, and null when absent.
 */
export function parseNovita(body) {
  const data = body?.data;
  if (!Array.isArray(data)) return [];
  const readings = [];
  for (const entry of data) {
    const id = entry?.id;
    if (typeof id !== 'string' || id === '') continue;
    const pricing = entry?.pricing;
    const inputs = Array.isArray(entry?.input_modalities) ? entry.input_modalities : null;
    const outputs = Array.isArray(entry?.output_modalities) ? entry.output_modalities : null;
    const modality =
      inputs && outputs
        ? `${inputs.join('+')}->${outputs.join('+')}`
        : null;
    readings.push({
      source: 'novita',
      modelId: id,
      provider: null,
      input: finiteOrNull(pricing?.prompt?.price_per_m_decimal),
      output: finiteOrNull(pricing?.completion?.price_per_m_decimal),
      cacheRead: finiteOrNull(pricing?.input_cache_read?.price_per_m_decimal),
      context: positiveIntOrNull(entry?.context_size),
      maxOutput: positiveIntOrNull(entry?.max_output_tokens),
      description: textOrNull(entry?.description),
      modality,
      released: releasedFrom(entry?.created)
    });
  }
  return readings;
}

/**
 * Hugging Face router: one entry per model, with a `providers` array — one priced entry per
 * underlying provider.
 *
 * Providers without a `pricing` object are skipped, not zeroed: HF lists providers whose rate
 * is not published in this shape, and an absent price is not a free one.
 *
 * The context window is published per underlying provider (`providers[].context_length`) and is
 * the same figure for every one of them, so the first provider that published it supplies it.
 */
export function parseHuggingFace(body) {
  const data = body?.data;
  if (!Array.isArray(data)) return [];
  const readings = [];
  for (const entry of data) {
    const id = entry?.id;
    if (typeof id !== 'string' || id === '') continue;
    const providers = entry?.providers;
    if (!Array.isArray(providers)) continue;
    let context = null;
    for (const providerEntry of providers) {
      const published = positiveIntOrNull(providerEntry?.context_length);
      if (published !== null) {
        context = published;
        break;
      }
    }
    for (const providerEntry of providers) {
      const provider = providerEntry?.provider;
      const pricing = providerEntry?.pricing;
      if (typeof provider !== 'string' || provider === '' || !pricing) continue;
      readings.push({
        source: 'huggingface',
        modelId: id,
        provider,
        input: finiteOrNull(pricing.input),
        output: finiteOrNull(pricing.output),
        cacheRead: finiteOrNull(pricing.cacheRead ?? pricing.cached_input),
        context,
        released: releasedFrom(entry?.created)
      });
    }
  }
  return readings;
}

/** Parse a source's response body into normalised readings. */
export function parseSource(source, body) {
  switch (source) {
    case 'deepinfra':
      return parseDeepInfra(body);
    case 'novita':
      return parseNovita(body);
    case 'huggingface':
      return parseHuggingFace(body);
  }
}

/** Fetch one source's model list as JSON, or throw. Keyless for all three. */
export async function fetchSource(source, timeoutMs = 30_000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(PRICE_SOURCES[source].url, {
      signal: ac.signal,
      headers: { 'user-agent': 'ModelPulse-provider-prices/1.0 (+local QA; keyless)' }
    });
    if (!res.ok) throw new Error(`http ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The stable key a reading is stored under.
 *
 * Direct sources key on the source and the model; the HF router keys on the underlying provider
 * too, because the same model has a different published price behind each one and collapsing
 * them would silently pick a winner.
 */
export function readingKey(reading) {
  return reading.provider === null
    ? `${reading.source}:${reading.modelId}`
    : `${reading.source}:${reading.modelId}:${reading.provider}`;
}

/** The fields a price can move on. */
const TRACKED_FIELDS = ['input', 'output', 'cacheRead'];

/**
 * Diff today's readings against the ledger's current prices.
 *
 * Pure, so the recording rules can be tested without a filesystem. Returns the new current
 * prices and the changes to append:
 *
 * - A model the source lists for the first time is carried into `prices` with **no** change —
 *   the baseline holds it. A history cannot be backfilled, and the first reading is not a move.
 * - A value that moved is recorded with `from` and `to`.
 * - A null is the absence of a published price, not a change to zero. It is recorded only when
 *   it appears or disappears; one null replacing another is not a change.
 *
 * @param {Record<string, Object>} priorPrices the ledger's current prices
 * @param {PriceReading[]} readings today's readings from one source
 * @param {string} today `YYYY-MM-DD`
 * @returns {{ prices: Record<string, Object>, fresh: Object[] }}
 */
export function diffReadings(priorPrices, readings, today) {
  const prices = {};
  const fresh = [];

  for (const reading of readings) {
    const key = readingKey(reading);
    const entry = {
      source: reading.source,
      modelId: reading.modelId,
      provider: reading.provider,
      input: reading.input,
      output: reading.output,
      cacheRead: reading.cacheRead,
      // The facts the same listing published alongside the price. They are carried on the
      // reading, not tracked as movements: this ledger is a price history, and a window that
      // changed is a new fact about the model rather than a price that moved.
      ...(reading.context === undefined ? {} : { context: reading.context }),
      ...(reading.maxOutput === undefined ? {} : { maxOutput: reading.maxOutput }),
      ...(reading.description === undefined ? {} : { description: reading.description }),
      ...(reading.modality === undefined ? {} : { modality: reading.modality }),
      ...(reading.released === undefined ? {} : { released: reading.released }),
      at: today
    };
    prices[key] = entry;

    const before = priorPrices[key];
    if (!before) continue; // newly listed — the baseline carries it
    for (const field of TRACKED_FIELDS) {
      const from = before[field] ?? null;
      const to = entry[field] ?? null;
      if (from === to) continue;
      if (from === null && to === null) continue;
      fresh.push({
        at: today,
        key,
        source: reading.source,
        modelId: reading.modelId,
        provider: reading.provider,
        field,
        from,
        to
      });
    }
  }

  return { prices, fresh };
}
