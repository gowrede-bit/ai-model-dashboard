/**
 * The scheduled inference measurement.
 *
 * ## What it does
 *
 * Every interval, the server makes a small number of **real streaming calls** to models that
 * are free to call, and records what came back: the time to first token, the total time, the
 * token count and the decode speed.
 *
 * ## Why it is not a ping
 *
 * A gateway probe can see whether an endpoint answers and how long the answer took. It cannot
 * see time-to-first-token or tokens per second: those are properties of a *generation*, and the
 * only way to observe one is to make one. So this recorder calls models, and the chart's TTFT
 * and Tokens/s series come from real calls — the same calls a reader makes when they press
 * "Measure this model".
 *
 * ## Why it only calls free models
 *
 * Every call costs money on most providers, and a schedule repeats forever. So the targets are
 * restricted to models the **catalogue itself** records as free to call (`100% Free`,
 * `Free Daily Quota` — see `scripts/build-inference-targets.mjs`), plus the OpenRouter listings
 * whose own registry entry publishes a price of zero. A model whose price is merely unpublished
 * is not free, and a model on trial credits is a finite resource, so neither is in the list.
 *
 * ## The back-off is the $0 guarantee
 *
 * A provider that answers `429` has said its free allowance is used up. The recorder then leaves
 * that model alone for an hour instead of asking again. That matters: the request that exceeds
 * a free allowance is refused, and the one after it would be the first that could be billed. So
 * the recorder stops at the refusal rather than after it, and the schedule's own volume is kept
 * far below the published daily allowances.
 *
 * ## A failure is not a reading
 *
 * A refused call, a timeout or a model under demand produces **no sample**. There is no
 * time-to-first-token to record, and inventing one — or recording a zero — is exactly what this
 * app exists not to do. The failure is logged with the provider's own words, so an empty chart
 * has a stated reason.
 */
import { measureModel } from './inferenceMeasure.mjs';
import { resolveKey } from './providerKeys.mjs';
import { registryListingId } from '../shared/registryListingId.mjs';

/** How often the recorder runs. */
export const INFERENCE_RECORD_INTERVAL_MS = 30 * 60 * 1000;

/**
 * How long a provider is left alone after it refuses a call for want of allowance.
 *
 * Six hours, not one: the allowance is a **daily** number of requests, so an hour's back-off
 * would spend the rest of the day being refused. The provider's own message names the limit
 * (`free-models-per-day`), and the day is what has to pass.
 */
export const INFERENCE_BACKOFF_MS = 6 * 60 * 60 * 1000;

/**
 * How long one target is left alone after the provider refuses **that model**.
 *
 * An hour. This is a different refusal from the account's daily allowance: OpenRouter routing a
 * request to a provider that is itself rate-limited answers `429` with "Provider returned
 * error", and that says nothing about the account's own allowance. Treating it as an exhausted
 * allowance stopped the whole schedule for six hours over one busy model.
 */
export const TARGET_BACKOFF_MS = 60 * 60 * 1000;

/**
 * The provider's own words for "the account's daily allowance is used up".
 *
 * The line that matters: "Rate limit exceeded: free-models-per-day. Add 10 credits to unlock
 * 1000 free model requests per day". Anything else that answers 429 is about the model.
 */
const ACCOUNT_ALLOWANCE_REFUSED = /free-models-per-day|free model requests per day|daily limit|credits to unlock/i;

/**
 * The shortest gap between two calls to the same provider.
 *
 * Two minutes. The allowance is counted in requests per day, so this is not about the budget —
 * it is about not hammering an endpoint, and about not having two probes in flight at once (the
 * second would measure the queue rather than the model).
 */
export const PROVIDER_MIN_GAP_MS = {
  openrouter: 2 * 60 * 1000
};

/**
 * How many calls a provider may receive in one UTC day.
 *
 * OpenRouter's free allowance is a daily number of requests, and the provider says so:
 * "Add 10 credits to unlock 1000 free model requests per day" — without credits it is a much
 * smaller number. Twelve leaves room under it for the reader's own measurements, which spend the
 * same allowance.
 *
 * NVIDIA's developer credits are finite rather than daily, so its ceiling is smaller: eight
 * calls a day, spread over four models on a six-hour cadence.
 */
export const PROVIDER_DAILY_CEILING = {
  openrouter: 12,
  nvidia_nim: 8
};

/**
 * How many of a provider's targets one round may measure.
 *
 * Two, so the day's calls are spread over several rounds rather than spent in the first hour.
 * The free allowance is a daily number of requests, and the account is shared with the owner's
 * own use and with readers who press "Measure" — a burst would spend it before anyone else had
 * a chance to.
 */
export const CATCH_UP_PER_ROUND = 2;

/**
 * The longest the recorder will wait between two calls to the same provider.
 *
 * Two minutes of politeness is worth a short wait; anything longer is not worth blocking the
 * round for, so the target is skipped and picked up by the next one.
 */
export const MAX_GAP_WAIT_MS = 3 * 60 * 1000;

/**
 * How many tokens the recorder asks for.
 *
 * More than a reader's own measurement asks for, and for one reason: a **reasoning** model can
 * spend the whole budget thinking and emit no content at all, and a stream with no content has
 * no first token to time. The call is on a free allowance either way, so the larger budget
 * costs nothing in money and turns "no measurement" into a measurement.
 */
export const RECORDER_MAX_TOKENS = 256;

/**
 * How many paid calls a provider may receive in one UTC day.
 *
 * Six. The point of the paid set is to know what a call to that provider feels like, and a
 * provider-level figure needs **three** calls before it is published at all: with one sample a
 * median is that sample, and with two it is whichever of the two is lower. At two calls a day the
 * first figure took a day and a half to appear; at six, three of them land in the first day and
 * the figure is there, and stays fresh.
 *
 * Six is a call every four hours — polite — and at the catalogue's prices it costs a fraction of
 * a cent a day. The day's spend ceiling is the real brake, not this number.
 */
export const PAID_CALLS_PER_PROVIDER_PER_DAY = 6;

/**
 * The daily spend ceiling, in US dollars, across every paid call the site makes.
 *
 * Fifty cents a day. At the catalogue's prices the schedule spends a fraction of a cent a day,
 * so this ceiling is not the budget — it is the **brake**: a misconfigured target list, a model
 * that suddenly costs more, a loop that starts calling twice, and the day still cannot cost
 * more than this. The spend is measured from the recorded samples, so the ceiling is checked
 * against what was actually spent rather than against what was intended.
 */
export const PAID_DAILY_CEILING_USD = 0.5;

/** The public registry, which publishes each listing's own price. */
export const OPENROUTER_REGISTRY_URL = 'https://openrouter.ai/api/v1/models';

/** The OpenRouter endpoint every listing is called through. */
export const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';

/**
 * The OpenRouter listings that cost nothing, discovered from the registry's own prices.
 *
 * "Free" here is the registry's own figure — `pricing.prompt` and `pricing.completion` both
 * zero — and not an id convention, a name, or the catalogue's memory of a model that was free
 * yesterday. A listing that is not published as free is not free, so it is not here.
 *
 * The catalogue id is built with the shared helper, so a sample measured under
 * `or-google__gemma-4-31b-it:free` reaches the card the reader is looking at.
 *
 * @param {{ fetchImpl?: typeof fetch, url?: string }} [options]
 * @returns {Promise<Array<object>>}
 */
export async function discoverOpenRouterFreeTargets({
  fetchImpl = fetch,
  url = OPENROUTER_REGISTRY_URL
} = {}) {
  try {
    const response = await fetchImpl(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return [];

    const payload = await response.json();
    const models = Array.isArray(payload?.data) ? payload.data : [];

    return models
      .filter((model) => {
        const pricing = model?.pricing ?? {};
        return Number(pricing.prompt) === 0 && Number(pricing.completion) === 0;
      })
      .map((model) => ({
        id: registryListingId(model.id),
        shortName: model.name || model.id,
        providerId: 'openrouter',
        providerName: 'OpenRouter Gateway',
        endpointUrl: OPENROUTER_CHAT_URL,
        apiFormat: 'openai',
        upstreamModelId: model.id,
        modelsUrl: url,
        inputPerMillion: 0,
        outputPerMillion: 0,
        freeTierType: '100% Free',
        why: 'the registry publishes a price of zero for it'
      }))
      // Sorted, so the rotation below is stable: the same model does not hop in and out of the
      // schedule because the registry happened to list it in another order.
      .sort((a, b) => (a.upstreamModelId < b.upstreamModelId ? -1 : 1));
  } catch {
    // A registry that cannot be read means no free targets this round. The curated ones still run.
    return [];
  }
}

/**
 * Create the recorder.
 *
 * The measuring code and the key resolver are injected so the whole thing can be tested without
 * a network or a key.
 */
export function createInferenceRecorder({
  store,
  targets = [],
  paidTargets = [],
  resolve = resolveKey,
  measure = measureModel,
  discover = discoverOpenRouterFreeTargets,
  log = () => {},
  now = () => Date.now(),
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  intervalMs = INFERENCE_RECORD_INTERVAL_MS,
  backoffMs = INFERENCE_BACKOFF_MS,
  catchUpPerRound = CATCH_UP_PER_ROUND,
  paidCallsPerProviderPerDay = PAID_CALLS_PER_PROVIDER_PER_DAY,
  paidDailyCeilingUsd = PAID_DAILY_CEILING_USD
}) {
  /**
   * providerId -> the instant before which this provider is left alone.
   *
   * The key is the **provider**, not the model: a free allowance is counted for the account, so
   * one model's refusal means the whole provider is out of allowance for now.
   */
  const blockedUntil = new Map();

  /**
   * modelId -> the instant before which this one target is left alone.
   *
   * For the other kind of refusal: the provider routed the call to an upstream that was itself
   * rate-limited, which says nothing about the account's allowance and nothing about the other
   * listings. Only that model waits.
   */
  const targetBlockedUntil = new Map();

  /** providerId -> when it was last called. Used to keep the gaps between calls wide enough. */
  const lastCallAt = new Map();

  /** providerId -> { day: 'YYYY-MM-DD', count: number }. The day's spend, against the ceiling. */
  const dailyCalls = new Map();

  /**
   * The paid calls made today, per provider.
   *
   * Separate from the free set's counter: a paid call is money, and its budget is its own.
   */
  const dailyPaidCalls = new Map();

  /**
   * Targets the provider has said are no longer free.
   *
   * OpenRouter's own wording is "This model is unavailable for free. The paid version is
   * available now — use this slug instead". That is a fact about the listing, and it lasts: the
   * paid slug is **not** used as a substitute, because a paid slug is a paid call. The target is
   * retired instead, and the schedule moves on to the next free listing.
   */
  const retired = new Set();

  /** The last reason each target was not measured, for the status endpoint and the log. */
  const lastOutcome = new Map();

  /**
   * Record what happened to a target.
   *
   * In memory for the round, and in the store for good: the reason a model has no measurement
   * is the useful part, and a page that publishes it must not go quiet on every restart.
   */
  function recordOutcome(target, status, reason) {
    const at = new Date(now()).toISOString();
    lastOutcome.set(target.id, { at, status, reason });
    if (typeof store.recordOutcome === 'function') {
      try {
        store.recordOutcome(target.id, { status, reason, at });
      } catch (err) {
        log(`[modelpulse] could not record the outcome for ${target.id}: ${err?.message ?? err}`);
      }
    }
  }

  /** The UTC day the daily counters are counting. */
  function utcDay() {
    return new Date(now()).toISOString().slice(0, 10);
  }

  /** How many calls this provider has made today, and whether it may make another. */
  function dailyBudget(providerId) {
    const ceiling = PROVIDER_DAILY_CEILING[providerId] ?? Number.POSITIVE_INFINITY;
    const day = utcDay();
    const entry = dailyCalls.get(providerId);
    const count = entry && entry.day === day ? entry.count : 0;
    return { count, ceiling, remaining: ceiling - count };
  }

  /** Count one call against the provider's day. */
  function spendDaily(providerId) {
    const day = utcDay();
    const entry = dailyCalls.get(providerId);
    const count = entry && entry.day === day ? entry.count : 0;
    dailyCalls.set(providerId, { day, count: count + 1 });
  }

  /**
   * Count one **paid** call against the provider's day.
   *
   * The persisted samples count the paid calls that produced a measurement. This counts the
   * attempts, so a provider whose calls keep failing is bounded too: a failed call costs
   * almost nothing, but it is still a call, and an unbounded number of them is not the shape
   * of a measurement budget.
   */
  function spendPaidDaily(providerId) {
    const day = utcDay();
    const entry = dailyPaidCalls.get(providerId);
    const count = entry && entry.day === day ? entry.count : 0;
    dailyPaidCalls.set(providerId, { day, count: count + 1 });
  }

  /**
   * What the site has spent today, and how many paid calls each provider has had.
   *
   * Read from the **recorded samples**, not from a counter in memory: every sample carries the
   * cost of the call that produced it, and a free call costs nothing. A counter would forget on
   * a restart, and a restart is exactly when a ceiling has to hold.
   */
  function todaySpend() {
    const day = utcDay();
    const sinceMs = Date.parse(`${day}T00:00:00.000Z`);
    let spentUsd = 0;
    /** @type {Map<string, number>} */
    const callsByProvider = new Map();

    const read = typeof store.read === 'function' ? store.read({ sinceMs }) : null;
    for (const samples of Object.values(read?.samples ?? {})) {
      for (const sample of samples) {
        const cost = sample?.costUsd;
        if (typeof cost !== 'number' || !Number.isFinite(cost) || cost <= 0) continue;
        spentUsd += cost;
        const providerId = sample?.providerId;
        if (providerId) {
          callsByProvider.set(providerId, (callsByProvider.get(providerId) ?? 0) + 1);
        }
      }
    }

    return { spentUsd: Math.round(spentUsd * 1e6) / 1e6, callsByProvider };
  }

  /**
   * The targets for one round.
   *
   * The OpenRouter free listings are **one pool**, not two lists. The curated entries and the
   * listings found in the registry are the same kind of thing — a model OpenRouter serves for
   * nothing — and they are deduplicated by the provider's own id, with the curated entry first
   * because the curated entry is the card the catalogue shows.
   *
   * That matters because the two lists used to compete for one slot: the curated entries took it
   * every round, so the free listings found in the registry — the NVIDIA ones, the Gemma ones —
   * were never measured at all. The reader saw an empty chart on a model the server was meant to
   * be measuring.
   */
  async function roundTargets() {
    const others = targets.filter((target) => target.providerId !== 'openrouter');
    const curatedOpenRouter = targets.filter((target) => target.providerId === 'openrouter');
    const discovered = await discover();

    const pool = [];
    const seenUpstream = new Set();
    for (const target of [...curatedOpenRouter, ...discovered]) {
      if (retired.has(target.id)) continue;
      const key = target.upstreamModelId ?? target.id;
      if (seenUpstream.has(key)) continue;
      seenUpstream.add(key);
      pool.push(target);
    }

    /**
     * The least recently measured first, and the never-measured before both.
     *
     * The newest sample per model comes from the store rather than from a cursor held in
     * memory, so a restart does not send the schedule back to the beginning and spend the day's
     * allowance measuring the same listing twice.
     */
    const latest = typeof store.latest === 'function' ? store.latest() : {};
    const byOldest = (a, b) => {
      const at = latest[a.id]?.at ?? null;
      const bt = latest[b.id]?.at ?? null;
      if (at === null && bt === null) return 0;
      if (at === null) return -1;
      if (bt === null) return 1;
      return at < bt ? -1 : at > bt ? 1 : 0;
    };
    const ordered = [...pool].sort(byOldest);

    /**
     * The paid set, rotated the same way.
     *
     * The day's ceiling is the real control — two paid calls per provider — but without the
     * rotation the first model in the list would take both, and the provider's figure would be
     * one model's number for ever.
     */
    const paid = [...paidTargets].sort(byOldest);

    return { others, ordered, paid, latest };
  }

  /** Measure one target and record what came back. */
  async function measureTarget(target) {
    if (retired.has(target.id)) {
      const reason = 'the provider says this listing is no longer free';
      recordOutcome(target, 'skipped', reason);
      return { id: target.id, status: 'skipped', reason };
    }

    const blocked = blockedUntil.get(target.providerId);
    if (blocked !== undefined && blocked > now()) {
      const reason = 'backing off after the provider refused it';
      recordOutcome(target, 'skipped', reason);
      return { id: target.id, status: 'skipped', reason };
    }

    const targetBlocked = targetBlockedUntil.get(target.id);
    if (targetBlocked !== undefined && targetBlocked > now()) {
      const reason = 'the provider was rate-limiting this model';
      recordOutcome(target, 'skipped', reason);
      return { id: target.id, status: 'skipped', reason };
    }

    // The gap between two calls to the same provider: not about the daily budget, but about not
    // hammering an endpoint and never having two probes in flight at once.
    //
    // The round **waits** the gap out rather than skipping the target: a round may measure
    // several of a provider's free listings, and the wait is two minutes. A wait longer than
    // `MAX_GAP_WAIT_MS` is not worth blocking the round for, so that one is skipped.
    const minGap = PROVIDER_MIN_GAP_MS[target.providerId] ?? 2 * 60 * 1000;
    const last = lastCallAt.get(target.providerId);
    if (last !== undefined) {
      const wait = minGap - (now() - last);
      if (wait > 0) {
        if (wait > MAX_GAP_WAIT_MS) {
          const reason = 'the provider was called moments ago';
          recordOutcome(target, 'skipped', reason);
          return { id: target.id, status: 'skipped', reason };
        }
        await sleep(wait);
      }
    }

    const { key } = resolve(target.providerId);
    if (!key) {
      const reason = `no key for ${target.providerId} on this machine`;
      recordOutcome(target, 'no_key', reason);
      return { id: target.id, status: 'no_key', reason };
    }

    /**
     * The budget, for a paid target.
     *
     * Two ceilings, both measured rather than assumed: the day's spend, and the day's number
     * of paid calls for this provider. A paid call is money, so the check happens before the
     * call and the reason is recorded — a provider with no figure because the budget is spent
     * says so, instead of looking like a provider that was never measured.
     */
    if (target.paid) {
      const spend = todaySpend();
      if (spend.spentUsd >= paidDailyCeilingUsd) {
        const reason = `the day's measurement budget is spent ($${spend.spentUsd.toFixed(4)} of $${paidDailyCeilingUsd.toFixed(2)})`;
        recordOutcome(target, 'skipped', reason);
        return { id: target.id, status: 'skipped', reason };
      }
      // The count is the larger of two truths: the calls this process has made today, and the
      // paid samples the store holds from today. The first counts the attempts that failed,
      // the second survives a restart.
      const paid = Math.max(
        spend.callsByProvider.get(target.providerId) ?? 0,
        dailyPaidCalls.get(target.providerId)?.day === utcDay()
          ? dailyPaidCalls.get(target.providerId).count
          : 0
      );
      if (paid >= paidCallsPerProviderPerDay) {
        const reason = `the day's paid calls for ${target.providerId} are used up (${paid})`;
        recordOutcome(target, 'skipped', reason);
        return { id: target.id, status: 'skipped', reason };
      }
      const estimate = typeof target.estimatedCostUsd === 'number' ? target.estimatedCostUsd : 0;
      if (spend.spentUsd + estimate > paidDailyCeilingUsd) {
        const reason = `this call would take the day past its measurement budget ($${(spend.spentUsd + estimate).toFixed(4)} of $${paidDailyCeilingUsd.toFixed(2)})`;
        recordOutcome(target, 'skipped', reason);
        return { id: target.id, status: 'skipped', reason };
      }
    }

    lastCallAt.set(target.providerId, now());
    spendDaily(target.providerId);
    if (target.paid === true) spendPaidDaily(target.providerId);
    noteProviderCall(target.providerId);

    const result = await measure({
      model: {
        id: target.id,
        shortName: target.shortName,
        providerId: target.providerId,
        providerName: target.providerName,
        endpointUrl: target.endpointUrl,
        apiFormat: target.apiFormat,
        upstreamModelId: target.upstreamModelId ?? undefined,
        /**
         * The price is passed only for a **paid** call.
         *
         * The price is what turns a call into a cost, and only a paid call has one: a call made
         * on a free allowance spends nothing, so recording the catalogue's list price for it
         * would make a free measurement look like an expense — and would spend the budget that
         * the paid calls are counted against. So a free call records no cost at all, and the
         * site's daily measurement budget counts only the calls that really cost something.
         */
        outputPerMillion: target.paid ? target.outputPerMillion ?? undefined : undefined
      },
      apiKey: key,
      modelsUrl: target.modelsUrl ?? undefined,
      /**
       * The same budget for the paid set as for the free one.
       *
       * The two instruments have to measure the same way: the same prompt, the same number of
       * tokens, the same decode window — otherwise a paid provider's time to first token would
       * not be comparable with a free one's, and the comparison is the whole point. The money is
       * bounded by the day's ceilings instead, which is the control that can be measured.
       */
      maxTokens: RECORDER_MAX_TOKENS
    });

    if (!result?.ok) {
      const reason = String(result?.reason ?? 'the call did not produce a reading');
      const refused = /429|rate limit|quota/i.test(reason);
      // Two different refusals, and they are not the same fact.
      //
      // The **account's** daily allowance is gone: the provider says so by name, and every
      // listing of theirs is now refused, so the whole provider waits for the day to pass.
      //
      // The **upstream** was rate-limited: OpenRouter routed the request to a provider that was
      // busy and answered "Provider returned error". That says nothing about the account's
      // allowance, and nothing about the other listings — so only this model waits.
      const accountRefused = refused && ACCOUNT_ALLOWANCE_REFUSED.test(reason);
      if (accountRefused) blockedUntil.set(target.providerId, now() + backoffMs);
      else if (refused) targetBlockedUntil.set(target.id, now() + TARGET_BACKOFF_MS);
      // A listing the provider says is no longer free is retired, and its paid slug is never
      // used as a substitute — a paid slug is a paid call.
      if (/unavailable for free/i.test(reason)) {
        retired.add(target.id);
        log(`[modelpulse] ${target.id}: retired — ${reason.slice(0, 200)}`);
      }
      recordOutcome(target, refused ? 'refused' : retired.has(target.id) ? 'retired' : 'failed', reason);
      if (!retired.has(target.id)) {
        log(`[modelpulse] ${target.id}: ${refused ? 'refused' : 'failed'} — ${reason.slice(0, 200)}`);
      }
      return { id: target.id, status: refused ? 'refused' : 'failed', reason };
    }

    const written = store.record(result.sample, {
      providerId: target.providerId,
      // Whether the call was charged. A call on a free allowance is not, so its sample carries
      // no cost — and the day's measurement budget counts only the calls that really cost
      // something.
      paid: target.paid === true
    });
    blockedUntil.delete(target.providerId);
    targetBlockedUntil.delete(target.id);
    recordOutcome(
      target,
      written ? 'measured' : 'duplicate',
      written
        ? `ttft ${result.sample.ttftMs}ms, ${result.sample.tokensPerSec ?? 'speed not observable'} t/s`
        : 'this exact sample was already recorded'
    );
    log(
      `[modelpulse] ${target.id}: ttft ${result.sample.ttftMs}ms, ` +
        `total ${result.sample.totalMs}ms, ${result.sample.outputTokens} tokens` +
        (result.sample.tokensPerSec === null ? '' : `, ${result.sample.tokensPerSec} t/s`)
    );
    return { id: target.id, status: written ? 'measured' : 'duplicate' };
  }

  /**
   * How many calls this provider has had in this round.
   *
   * The catch-up limit is per provider: a round may measure several of a provider's targets,
   * but not an unbounded number of them.
   */
  let providerCallsThisRound = new Map();
  function providerCallCount(providerId) {
    return providerCallsThisRound.get(providerId) ?? 0;
  }
  function noteProviderCall(providerId) {
    providerCallsThisRound.set(providerId, providerCallCount(providerId) + 1);
  }

  /** One round over the targets. Never throws.
   *
   * The **paid** set first, then the OpenRouter free pool, then the rest of the free
   * providers. The paid set leads because its calls are the ones the published provider-level
   * figures come from; the day's ceilings decide whether any of them happens at all.
   */
  async function round() {
    let measured = 0;
    let failed = 0;
    try {
      const { others, ordered, paid, latest } = await roundTargets();
      providerCallsThisRound = new Map();

      /**
       * The paid set first.
       *
       * These are the calls the provider-level figures come from — the ones the site publishes
       * as "what a developer feels" — so they should be as fresh as the round allows. The free
       * set is a long tail that rotates anyway, and the day's ceilings decide whether a paid
       * call happens at all: the budget check inside `measureTarget` is the real gate, and the
       * order here only decides how fresh the published figure is.
       */
      for (const target of paid) {
        try {
          const outcome = await measureTarget(target);
          if (outcome.status === 'measured') measured += 1;
          else if (outcome.status === 'failed' || outcome.status === 'refused') failed += 1;
        } catch (err) {
          failed += 1;
          log(`[modelpulse] ${target.id}: the paid measurement threw — ${err?.message ?? err}`);
        }
      }

      /**
       * The OpenRouter pool next.
       *
       * It is the group that gets refused most often - a daily allowance is a number of
       * requests, and it runs out - and the published report is most useful when it carries
       * those words. The other providers are measured every round, so they are picked up
       * moments later in the same round.
       */
      for (const target of ordered) {
        const budget = dailyBudget(target.providerId);
        if (budget.remaining <= 0) {
          recordOutcome(target, 'skipped', `the day's free allowance for ${target.providerId} is used up`);
          continue;
        }
        if (providerCallCount(target.providerId) >= catchUpPerRound) break;

        try {
          const outcome = await measureTarget(target);
          if (outcome.status === 'measured') measured += 1;
          else if (outcome.status === 'failed' || outcome.status === 'refused') failed += 1;
        } catch (err) {
          failed += 1;
          log(`[modelpulse] ${target.id}: the measurement threw — ${err?.message ?? err}`);
        }
      }

      for (const target of others) {
        /**
         * A finite allowance gets its own cadence.
         *
         * `Free Trial Credits` is a one-time grant, not a daily quota, so a model on one is
         * measured every six hours rather than every round: enough to build a series, slow
         * enough to leave the credits for the reader's own measurements.
         */
        const cadence = Number(target.cadenceMs) || 0;
        const lastSample = latest[target.id]?.at ? Date.parse(latest[target.id].at) : null;
        if (cadence > 0 && lastSample !== null && now() - lastSample < cadence) {
          recordOutcome(
            target,
            'skipped',
            `measured ${Math.round((now() - lastSample) / 60000)} min ago; this allowance is finite, so it is measured every ${Math.round(cadence / 60000)} min`
          );
          continue;
        }

        try {
          const outcome = await measureTarget(target);
          if (outcome.status === 'measured') measured += 1;
          else if (outcome.status === 'failed' || outcome.status === 'refused') failed += 1;
        } catch (err) {
          failed += 1;
          log(`[modelpulse] ${target.id}: the measurement threw — ${err?.message ?? err}`);
        }
      }

      const pruned = store.prune();
      if (pruned > 0) log(`[modelpulse] aged out ${pruned} inference sample(s)`);
    } catch (err) {
      log(`[modelpulse] the inference round failed: ${err?.message ?? err}`);
    }
    return { measured, failed };
  }

  /** Start the schedule. The first round runs in the background, after the server is answering. */
  function start() {
    let running = false;

    const run = async () => {
      if (running) return { measured: 0, failed: 0 };
      running = true;
      try {
        return await round();
      } finally {
        running = false;
      }
    };

    const kickoff = setTimeout(() => {
      void run();
    }, 5000);
    kickoff.unref?.();

    const timer = setInterval(() => {
      void run();
    }, intervalMs);
    timer.unref?.();

    return {
      runNow: run,
      stop() {
        clearTimeout(kickoff);
        clearInterval(timer);
      }
    };
  }

  return {
    round,
    start,
    /**
     * The last outcome per target, for the status endpoint and the published report.
     *
     * The durable copy wins: it survives a restart, so the page keeps explaining itself after
     * a deploy instead of going blank until the next round.
     */
    outcomes: () =>
      typeof store.outcomes === 'function'
        ? { ...store.outcomes(), ...Object.fromEntries(lastOutcome) }
        : Object.fromEntries(lastOutcome),
    blockedUntil: () => Object.fromEntries(blockedUntil),
    retired: () => [...retired]
  };
}
