/**
 * The assistant-facing boundary around the evidence graph. The graph owns the stores and their
 * query rules; this adapter bounds model-supplied input and hands back a summary small enough to
 * survive the provider's request budget.
 *
 * ## Why the summary
 *
 * The graph itself is generous — forty latency points, fourteen status days, twenty price moves —
 * because the reader of a graph wants the record. A model working inside a 4,000-token input
 * budget does not: the system prompt and the tool declarations already spend most of it, and a
 * tool result that overflows the budget is **clipped** to a fragment. Measured live on 2026-12-08,
 * a clipped JSON result made the model call `evidence_graph` four times in one turn, each time
 * asking for the same subject, until the tool-round cap ended the answer mid-sentence.
 *
 * So the tool returns the facts a question needs — the current level, the bounds, the dated moves,
 * the most recent points — and says plainly that it is a summary. Asking for a narrower window
 * returns more of the same record; nothing is hidden.
 */

/** Listings shown: the doors that matter, each with its own price and citation. */
const MAX_LISTINGS = 3;
/** Recorded price moves: the newest ones, because "what changed" means recently. */
const MAX_MOVES = 5;
/** Latency points: enough to see a trend, not enough to fill a prompt. */
const MAX_LATENCY_POINTS = 4;
/** Status days: the recent run of days, not the whole quarter. */
const MAX_STATUS_DAYS = 4;
/** Measured generations: a sample of what this box actually measured. */
const MAX_INFERENCES = 2;

/** Keep only the fields a reader of the answer needs, and keep them dated. */
function compactListing(listing) {
  const price = {
    input: listing.price?.input ?? null,
    output: listing.price?.output ?? null,
    priceSource: listing.price?.priceSource ?? null,
    sourceUrl: listing.price?.sourceUrl ?? null,
    readAt: listing.price?.readAt ?? null
  };
  // A null cache-read price is not a fact; leaving it in spends budget on an absence.
  if (listing.price?.cacheRead !== null && listing.price?.cacheRead !== undefined) {
    price.cacheRead = listing.price.cacheRead;
  }
  const compact = { gatewayId: listing.gatewayId, upstreamModelId: listing.upstreamModelId, price };
  if (listing.lifecycle) compact.lifecycle = listing.lifecycle;
  return compact;
}

function compactGraph(graph, days) {
  const listings = (graph.listings ?? []).slice(0, MAX_LISTINGS).map(compactListing);
  const priceHistory = graph.priceHistory
    ? {
        days: graph.priceHistory.days,
        firstDay: graph.priceHistory.firstDay,
        lastDay: graph.priceHistory.lastDay,
        gaps: graph.priceHistory.gaps,
        current: graph.priceHistory.current ?? null,
        lowest: graph.priceHistory.lowest ?? null,
        highest: graph.priceHistory.highest ?? null,
        moves: (graph.priceHistory.moves ?? []).slice(-MAX_MOVES)
      }
    : null;
  const latency = graph.latency
    ? {
        count: graph.latency.count,
        latestMs: graph.latency.latestMs,
        p50: graph.latency.p50,
        p95: graph.latency.p95,
        oldestAt: graph.latency.oldestAt,
        newestAt: graph.latency.newestAt,
        // The source is one thing for the whole series, so it is said once.
        source: graph.latency.series?.[0]?.source ?? 'gateway_round_trip',
        series: (graph.latency.series ?? [])
          .slice(-MAX_LATENCY_POINTS)
          .map((point) => ({ at: point.at, latencyMs: point.latencyMs }))
      }
    : null;
  const statuses = (graph.statuses ?? []).slice(-MAX_STATUS_DAYS);
  const inferences = (graph.inferences ?? []).slice(-MAX_INFERENCES);
  const droppedListings = (graph.listings?.length ?? 0) - listings.length;

  const summary = {
    ok: true,
    window: { days },
    model: graph.model ?? null,
    listings,
    priceHistory,
    latency,
    statuses,
    inferences,
    note:
      'Summary of the newest recorded points. Ask for fewer days, or a model id for one door.'
  };
  if (droppedListings > 0) {
    summary.note += ` ${droppedListings} further listings exist.`;
  }
  return summary;
}

export async function runEvidenceTool(args = {}, stores) {
  if (!stores) {
    // No stores means this deployment did not wire the history: say that, rather than call
    // every real model "unknown" because the catalogue it would have been checked against
    // was never handed over.
    return { ok: false, reason: 'evidence_unavailable' };
  }
  const requestedDays = Number(args?.days);
  const days = Number.isFinite(requestedDays)
    ? Math.min(90, Math.max(1, Math.trunc(requestedDays)))
    : 30;

  try {
    // Loaded at call time so the rest of the assistant remains usable if history storage is not
    // available in this deployment. The module itself contains no assistant or HTTP concerns.
    const { buildEvidenceGraph } = await import('../evidenceGraph.mjs');
    const graph = await buildEvidenceGraph(stores, {
      modelId: args?.modelId,
      gatewayId: args?.gatewayId,
      days
    });
    if (!graph || graph.ok !== true) return graph;
    return compactGraph(graph, days);
  } catch {
    return { ok: false, reason: 'evidence_unavailable' };
  }
}

export { compactGraph, MAX_LISTINGS, MAX_MOVES, MAX_LATENCY_POINTS, MAX_STATUS_DAYS, MAX_INFERENCES };
