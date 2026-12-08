/**
 * The evidence graph: everything this site has recorded about one model or one gateway.
 *
 * ## Why this exists
 *
 * The catalogue can say what a model costs *today*. The price ledger, the gateway round-trip
 * history, the daily status snapshots and the server's measured generations can say what
 * happened *before* today — but only if someone reads four different stores and joins them by
 * hand. The assistant is asked exactly the questions that join needs: "why was this model
 * slow?", "what changed in its price?", "which gateway caused it?".
 *
 * So this module assembles one graph per subject. It is a **read**, not a measurement: every
 * store is injected by the caller, nothing here opens a database, calls a network or writes a
 * row. The facts were recorded by the collectors that already run; this only puts them in one
 * place, in date order, with the source that produced each one.
 *
 * ## The rules
 *
 *  - **Citations travel with the facts.** A listing carries the price's source URL and the day
 *    it was read. A price point carries its day. A latency point carries its instant. A status
 *    carries its day. Nothing is quoted without the record that backs it.
 *  - **An absent fact is `null`, never a zero.** No ledger history means `priceHistory: null`,
 *    not an empty series that reads as "the price was nothing". No round trips means
 *    `latency: null`, not a fast model. No generation means `inferences: []`.
 *  - **One listing per door.** A model sold by its publisher and again through a gateway has
 *    two listings with their own prices, sources and ids. The graph never averages them into
 *    one price, because the difference is the fact a buyer needs.
 *  - **A gateway that never answered contributes nothing.** A timeout is not an outage and it
 *    is not a day with no latency; it produces no row, and the graph says so by omission.
 *  - **The window is bounded.** `days` (default 30, at most 90) bounds the price window, the
 *    latency series, the status days and the generation samples, so one question cannot drag
 *    the whole history into a prompt.
 *  - **No prediction.** The graph reports what was recorded. It does not forecast, smooth or
 *    fill a gap, and the assistant's prompt says the same thing.
 *
 * ## Shape
 *
 * ```js
 * {
 *   ok: true,
 *   model: { id, name, shortName, providerId, providerName, gatewayId, category,
 *            categoryLabel, lifecycle, contextWindow, priceSource, sources } | null,
 *   listings: [{ providerId, providerName, gatewayId, upstreamModelId, endpointUrl,
 *                price: { input, output, cacheRead, priceSource, sourceUrl, readAt },
 *                contextWindow, lifecycle }],
 *   priceHistory: { days, firstDay, lastDay, gaps, current, lowest, highest, moves } | null,
 *   latency: { count, latestMs, p50, p95, oldestAt, newestAt,
 *              series: [{ at, latencyMs, source }] } | null,
 *   statuses: [{ gatewayId, day, status, latencyMs, httpCode }],
 *   inferences: [{ modelId, at, ttftMs, totalMs, outputTokens, tokensPerSec }]
 * }
 * ```
 *
 * `model` is `null` when the question names a gateway instead of a model: there is no single
 * model to describe, and inventing one would be the exact thing this module exists to avoid.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAYS = 30;
const MAX_DAYS = 90;
/** One listing per door, so this is generous; it is a runaway guard, not a product limit. */
const MAX_LISTINGS = 24;
/** The newest N round trips. A chart wants the recent window; a prompt has a token budget. */
const MAX_SERIES = 40;
/** The newest N generation samples, same reason. */
const MAX_INFERENCES = 10;
/** The newest N days per gateway; the status page draws 90, the assistant needs the recent ones. */
const MAX_STATUS_DAYS = 14;
/** The newest N recorded price moves, so one volatile model cannot fill the prompt. */
const MAX_MOVES = 20;

/** Bound the requested window the same way the tool declaration does. */
export function clampDays(value, fallback = DEFAULT_DAYS) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(MAX_DAYS, Math.max(1, Math.trunc(parsed)));
}

/** An identifier the status stores and the page can share: lowercase, hyphenated. */
function slug(value) {
  if (typeof value !== 'string') return null;
  const text = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return text === '' ? null : text;
}

/** A number the publisher wrote, or null. A string is not a price. */
function numOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function entriesOf(digest) {
  if (Array.isArray(digest)) return digest;
  if (Array.isArray(digest?.entries)) return digest.entries;
  return [];
}

function findEntry(entries, wanted) {
  const key = String(wanted ?? '').trim().toLowerCase();
  if (key === '') return null;
  return (
    entries.find((entry) => String(entry?.id ?? '').toLowerCase() === key) ??
    entries.find((entry) => String(entry?.shortName ?? '').toLowerCase() === key) ??
    null
  );
}

/**
 * Is `candidate` the same model as `primary` through another door?
 *
 * The digest keeps a curated row and its OpenRouter listing as two entries on purpose — they
 * carry different prices and different ids. Pairing them here, narrowly, is what lets one
 * question return both doors without merging their prices. Only a registry id that ends in the
 * curated id counts: `openai/gpt-4o` pairs with `gpt-4o`, but a substring match never does.
 */
function sameModel(primary, candidate) {
  if (!primary || !candidate) return false;
  if (primary === candidate) return true;
  const a = String(primary.id ?? '').toLowerCase();
  const b = String(candidate.id ?? '').toLowerCase();
  if (a === '' || b === '') return false;
  if (a === b) return true;
  // Two page-catalogue rows are the same model through different gateways when they name the
  // same upstream id. That is the page's own pairing rule, and it is exact: a shared name is not
  // enough, because two providers can publish a model with the same display name.
  if (primary.origin === 'catalogue' && candidate.origin === 'catalogue') {
    const upstreamA = String(primary.upstreamModelId ?? '').toLowerCase();
    const upstreamB = String(candidate.upstreamModelId ?? '').toLowerCase();
    return upstreamA !== '' && upstreamA === upstreamB;
  }
  const registry = primary.origin === 'registry' ? primary : candidate.origin === 'registry' ? candidate : null;
  const other = registry === primary ? candidate : primary;
  const registryId = String(registry?.id ?? '').toLowerCase();
  const otherId = String(other?.id ?? '').toLowerCase();
  return registryId !== '' && otherId !== '' && registryId.endsWith(`/${otherId}`);
}

/** One entry as one listing: who sells it, at what price, read where and when. */
function listingOf(entry) {
  const providerName = typeof entry?.provider === 'string' ? entry.provider : null;
  const servingName = typeof entry?.servingProvider === 'string' ? entry.servingProvider : null;
  // The digest now carries the exact ids. Older digests carry only names, so the slug is the
  // honest fallback rather than a guess at a different gateway.
  const gatewayId =
    slug(entry?.gatewayId) ?? slug(servingName) ?? slug(providerName) ?? null;
  const source = entry?.source && typeof entry.source === 'object' ? entry.source : null;
  return {
    providerId: slug(entry?.providerId) ?? slug(providerName),
    providerName,
    gatewayId,
    upstreamModelId: entry?.upstreamModelId ?? entry?.id ?? null,
    endpointUrl: typeof entry?.endpointUrl === 'string' ? entry.endpointUrl : null,
    price: {
      input: numOrNull(entry?.inputPerMillion),
      output: numOrNull(entry?.outputPerMillion),
      cacheRead: numOrNull(entry?.cacheReadPerMillion),
      priceSource: entry?.priceSource ?? null,
      sourceUrl: typeof source?.url === 'string' ? source.url : null,
      readAt: source?.readAt ?? entry?.lastVerified ?? null
    },
    contextWindow: numOrNull(entry?.contextWindow),
    lifecycle: entry?.lifecycle ?? null
  };
}

/** The ledger window, reduced to what the panel shows — no invention when it is empty. */
function priceHistoryOf(stores, catalogueId, days) {
  if (typeof stores?.queryHistory !== 'function') return null;
  let result;
  try {
    result = stores.queryHistory(catalogueId, { days });
  } catch {
    return null;
  }
  if (!result || result.ok !== true) return null;
  return {
    days: Number(result.days) || 0,
    firstDay: result.firstDay ?? null,
    lastDay: result.lastDay ?? null,
    gaps: Array.isArray(result.gaps) ? result.gaps : [],
    current: result.current ?? null,
    lowest: result.lowest ?? null,
    highest: result.highest ?? null,
    moves: Array.isArray(result.moves) ? result.moves.slice(-MAX_MOVES) : []
  };
}

function percentile(sorted, p) {
  if (sorted.length === 0) return null;
  const rank = Math.ceil(sorted.length * p);
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

/** The gateway's completed round trips, oldest first, inside the window. */
function latencyOf(rtt, gatewayId, sinceMs) {
  const rows = rtt?.gateways?.[gatewayId];
  if (!Array.isArray(rows)) return null;
  const sinceIso = new Date(sinceMs).toISOString();
  const series = rows
    .map((row) => ({
      at: typeof row?.at === 'string' ? row.at : null,
      latencyMs: numOrNull(row?.ms ?? row?.latencyMs ?? row?.value),
      source: row?.source ?? 'gateway_round_trip'
    }))
    .filter((row) => row.at !== null && row.at >= sinceIso && row.latencyMs !== null && row.latencyMs > 0)
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .slice(-MAX_SERIES);
  if (series.length === 0) return null;
  const values = series.map((point) => point.latencyMs).sort((a, b) => a - b);
  return {
    count: series.length,
    latestMs: series[series.length - 1].latencyMs,
    p50: percentile(values, 0.5),
    p95: percentile(values, 0.95),
    oldestAt: series[0].at,
    newestAt: series[series.length - 1].at,
    series
  };
}

function statusRowsOf(statusHistory, gatewayId, sinceDay) {
  const rows = statusHistory instanceof Map ? statusHistory.get(gatewayId) : statusHistory?.[gatewayId];
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((row) => row && typeof row.day === 'string' && row.day >= sinceDay)
    .slice(-MAX_STATUS_DAYS)
    .map((row) => ({
      gatewayId,
      day: row.day,
      status: row.status ?? null,
      latencyMs: numOrNull(row.latencyMs),
      httpCode: numOrNull(row.httpCode)
    }));
}

function inferencesOf(inferenceHistory, modelIds, sinceMs) {
  const sinceIso = new Date(sinceMs).toISOString();
  const samples = inferenceHistory?.samples;
  if (!samples || typeof samples !== 'object') return [];
  const out = [];
  for (const modelId of modelIds) {
    for (const sample of samples[modelId] ?? []) {
      if (!sample || typeof sample.at !== 'string' || sample.at < sinceIso) continue;
      out.push({
        modelId,
        at: sample.at,
        ttftMs: numOrNull(sample.ttftMs),
        totalMs: numOrNull(sample.totalMs),
        outputTokens: numOrNull(sample.outputTokens),
        tokensPerSec: numOrNull(sample.tokensPerSec)
      });
    }
  }
  return out
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .slice(-MAX_INFERENCES);
}

/**
 * Resolve a gateway the model named against the ids the stores actually use.
 *
 * Models write "GroqCloud" where the stores write `groq`; display names are not identifiers.
 * An exact id wins. Failing that, a unique prefix resolves (`groqcloud` → `groq`), because a
 * prefix that matches two gateways is not evidence of either.
 */
function resolveGatewayId(known, requested) {
  if (!requested) return null;
  if (known.has(requested)) return requested;
  const candidates = [...known].filter(
    (id) => id.length >= 3 && (id.startsWith(requested) || requested.startsWith(id))
  );
  return candidates.length === 1 ? candidates[0] : requested;
}

function plainObject(map) {
  if (map instanceof Map) return Object.fromEntries(map);
  return map && typeof map === 'object' ? map : {};
}

/**
 * Build the graph for one model or one gateway.
 *
 * @param {{
 *   catalogue: () => Promise<object|object[]|null>,
 *   queryHistory?: (catalogueId: string, options: { days: number }) => object,
 *   rttHistory?: (options: { sinceMs: number, limit: number }) => object,
 *   statusHistory?: (options: { days: number }) => Map<string, object[]>|object,
 *   inferenceHistory?: (options: { sinceMs: number, limit: number }) => object
 * }} stores Injected: this function reads, and lets the caller own every connection.
 * @param {{ modelId?: string, gatewayId?: string, days?: number }} [subject]
 * @returns {Promise<object>} The graph, or `{ ok: false, reason }` with a named reason.
 */
export async function buildEvidenceGraph(stores, { modelId, gatewayId, days } = {}) {
  const span = clampDays(days);
  const sinceMs = Date.now() - span * DAY_MS;
  const sinceDay = new Date(sinceMs).toISOString().slice(0, 10);

  let digest = null;
  if (typeof stores?.catalogue === 'function') {
    try {
      digest = await stores.catalogue();
    } catch {
      digest = null;
    }
  }
  const entries = entriesOf(digest);

  const requestedModel = typeof modelId === 'string' && modelId.trim() !== '' ? modelId.trim() : null;
  const requestedGateway = slug(typeof gatewayId === 'string' ? gatewayId : null);
  if (!requestedModel && !requestedGateway) return { ok: false, reason: 'missing_subject' };

  const primary = requestedModel ? findEntry(entries, requestedModel) : null;
  if (requestedModel && !primary) return { ok: false, reason: 'unknown_model' };

  let rtt = null;
  let statusHistory = null;
  let inferenceHistory = null;
  try {
    rtt = typeof stores?.rttHistory === 'function' ? await stores.rttHistory({ sinceMs, limit: MAX_SERIES }) : null;
  } catch {
    rtt = null;
  }
  try {
    statusHistory = typeof stores?.statusHistory === 'function' ? await stores.statusHistory({ days: span }) : null;
  } catch {
    statusHistory = null;
  }
  try {
    inferenceHistory =
      typeof stores?.inferenceHistory === 'function'
        ? await stores.inferenceHistory({ sinceMs, limit: MAX_INFERENCES })
        : null;
  } catch {
    inferenceHistory = null;
  }

  const related = primary ? entries.filter((entry) => sameModel(primary, entry)) : [];
  const listings = primary
    ? related.map(listingOf).slice(0, MAX_LISTINGS)
    : entries
        .map(listingOf)
        .filter((listing) => listing.gatewayId === requestedGateway)
        .slice(0, MAX_LISTINGS);

  const knownGateways = new Set([
    ...Object.keys(rtt?.gateways ?? {}),
    ...Object.keys(plainObject(statusHistory)),
    ...listings.map((listing) => listing.gatewayId).filter(Boolean)
  ]);
  const subjectGateway = resolveGatewayId(knownGateways, requestedGateway) ?? listings[0]?.gatewayId ?? null;
  if (requestedGateway && !knownGateways.has(subjectGateway)) {
    return { ok: false, reason: 'unknown_gateway' };
  }

  const statusGateways = requestedGateway
    ? [subjectGateway]
    : [...new Set(listings.map((listing) => listing.gatewayId).filter(Boolean))];
  const statuses = statusGateways.flatMap((id) => statusRowsOf(statusHistory, id, sinceDay));
  statuses.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));

  const sourceUrls = [
    ...listings.map((listing) => listing.price.sourceUrl),
    primary?.officialDocUrl
  ].filter((url) => typeof url === 'string' && url !== '');

  return {
    ok: true,
    model: primary
      ? {
          id: primary.id,
          name: primary.name ?? primary.id,
          shortName: primary.shortName ?? null,
          providerId: slug(primary.providerId) ?? slug(primary.provider),
          providerName: primary.provider ?? null,
          gatewayId: subjectGateway,
          category: primary.category ?? null,
          categoryLabel: primary.categoryLabel ?? null,
          lifecycle: primary.lifecycle ?? null,
          contextWindow: numOrNull(primary.contextWindow),
          priceSource: primary.priceSource ?? null,
          sources: [...new Set(sourceUrls)]
        }
      : null,
    listings,
    priceHistory: primary ? priceHistoryOf(stores, primary.id, span) : null,
    latency: latencyOf(rtt, subjectGateway, sinceMs),
    statuses,
    inferences: primary ? inferencesOf(inferenceHistory, related.map((entry) => entry.id), sinceMs) : []
  };
}
