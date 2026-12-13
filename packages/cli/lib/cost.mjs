/**
 * Cost estimation from published prices and a stated workload.
 *
 * The catalogue carries an input and an output rate per million tokens. It does not carry a cached
 * input rate, a batch discount, or a minimum spend, so this module refuses to assume any of them:
 * every discount is a flag the caller sets, and the default is none. A cached token is priced at
 * the standard input rate and the estimate says so.
 */

/** A finite, non-negative number, or the fallback. */
function nonNegative(value, fallback = 0) {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return fallback;
  return n;
}

function rate(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * @param {object} entry A catalogue entry with `inputPerMillion` / `outputPerMillion`.
 * @param {object} workload
 * @param {number} workload.requestsPerDay
 * @param {number} workload.inputTokens  Average input tokens per request.
 * @param {number} workload.outputTokens Average output tokens per request.
 * @param {number} [workload.days]
 * @param {number} [workload.cacheHitRate]  Fraction of input tokens served from cache, priced at
 *   the standard input rate unless `cacheRate` is given.
 * @param {number} [workload.cacheRate]     Cached-input rate per million, when the caller knows it.
 * @param {number} [workload.batchShare]    Fraction of tokens sent at a batch rate.
 * @param {number} [workload.batchRate]     Batch rate multiplier (for example 0.5), when known.
 * @param {number} [workload.retries]       Retry multiplier on requests.
 * @param {number} [workload.growthPct]     Month-over-month growth, percent.
 */
export function estimateCost(entry, workload = {}) {
  const inputRate = rate(entry?.inputPerMillion);
  const outputRate = rate(entry?.outputPerMillion);
  if (inputRate === null && outputRate === null) return null;

  const days = Math.max(1, Math.min(366, nonNegative(workload.days, 30) || 30));
  const requestsPerDay = nonNegative(workload.requestsPerDay, 0);
  const inputTokens = nonNegative(workload.inputTokens, 0);
  const outputTokens = nonNegative(workload.outputTokens, 0);
  const cacheHitRate = Math.min(1, nonNegative(workload.cacheHitRate, 0));
  const cacheRate = rate(workload.cacheRate);
  const batchShare = Math.min(1, nonNegative(workload.batchShare, 0));
  const batchMultiplier = workload.batchRate === undefined ? 1 : Math.max(0, nonNegative(workload.batchRate, 1));
  const retries = Math.max(1, 1 + nonNegative(workload.retries, 0));
  const growth = Math.max(0, 1 + nonNegative(workload.growthPct, 0) / 100);

  // Growth is applied as the average of the window's first and last day rather than compounding
  // silently: a statement about an average is checkable, an undisclosed compounding assumption is
  // not.
  const growthFactor = (1 + growth) / 2;
  const requests = requestsPerDay * days * retries * growthFactor;
  const totalInput = requests * inputTokens;
  const totalOutput = requests * outputTokens;

  const cachedTokens = totalInput * cacheHitRate;
  const billedInput = totalInput - cachedTokens;
  const batchedTokens = (billedInput + totalOutput) * batchShare;

  const cachePrice = cacheRate === null ? inputRate : cacheRate;
  const inputCost = inputRate === null ? null : (billedInput / 1_000_000) * inputRate;
  const cacheCost = cachePrice === null ? null : (cachedTokens / 1_000_000) * cachePrice;
  const outputCost = outputRate === null ? null : (totalOutput / 1_000_000) * outputRate;
  const batchDiscount =
    batchMultiplier < 1 && (inputRate !== null || outputRate !== null)
      ? (batchedTokens / 1_000_000) * ((inputRate ?? 0) * 0.5 + (outputRate ?? 0) * 0.5) * (1 - batchMultiplier)
      : 0;

  const subtotal = (inputCost ?? 0) + (cacheCost ?? 0) + (outputCost ?? 0);
  const total = inputCost === null || outputCost === null ? null : Math.max(0, subtotal - batchDiscount);

  return {
    model: entry?.id ?? null,
    currency: 'USD',
    days,
    requests: Math.round(requests),
    inputTokens: Math.round(totalInput),
    outputTokens: Math.round(totalOutput),
    cachedTokens: Math.round(cachedTokens),
    inputCost: inputCost === null ? null : Math.round(inputCost * 100) / 100,
    cacheCost: cacheCost === null ? null : Math.round(cacheCost * 100) / 100,
    outputCost: outputCost === null ? null : Math.round(outputCost * 100) / 100,
    batchDiscount: Math.round(batchDiscount * 100) / 100,
    total: total === null ? null : Math.round(total * 100) / 100,
    assumptions: {
      cachedInputPricedAt: cacheRate === null ? 'standard input rate (catalogue has no cached rate)' : 'caller-supplied cache rate',
      batchDiscountApplied: batchMultiplier < 1,
      retries,
      growthAveraged: growthFactor,
      priceSource: entry?.provider ?? null
    }
  };
}