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

/** How long a provider is left alone after it refuses a call for want of allowance. */
export const INFERENCE_BACKOFF_MS = 60 * 60 * 1000;

/**
 * How many of the OpenRouter free listings are measured per round.
 *
 * One. OpenRouter's free allowance is counted in requests per day for the whole account — not
 * per model — so a round that measured several of them would spend the day's allowance in one
 * go and be refused for the rest of it.
 */
export const OPENROUTER_FREE_PER_ROUND = 1;

/**
 * The shortest gap between two calls to the same provider.
 *
 * OpenRouter's free allowance is a daily number of requests, and the recorder runs every half
 * hour: two hours apart keeps it to a dozen calls a day, well inside what an account without
 * credits is given. Every other provider uses the round's own interval.
 */
export const PROVIDER_MIN_INTERVAL_MS = {
  openrouter: 2 * 60 * 60 * 1000
};

/**
 * How many tokens the recorder asks for.
 *
 * More than a reader's own measurement asks for, and for one reason: a **reasoning** model can
 * spend the whole budget thinking and emit no content at all, and a stream with no content has
 * no first token to time. The call is on a free allowance either way, so the larger budget
 * costs nothing in money and turns "no measurement" into a measurement.
 */
export const RECORDER_MAX_TOKENS = 256;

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
  resolve = resolveKey,
  measure = measureModel,
  discover = discoverOpenRouterFreeTargets,
  log = () => {},
  now = () => Date.now(),
  intervalMs = INFERENCE_RECORD_INTERVAL_MS,
  backoffMs = INFERENCE_BACKOFF_MS,
  freePerRound = OPENROUTER_FREE_PER_ROUND
}) {
  /**
   * providerId -> the instant before which this provider is left alone.
   *
   * The key is the **provider**, not the model: a free allowance is counted for the account, so
   * one model's refusal means the whole provider is out of allowance for now.
   */
  const blockedUntil = new Map();

  /** providerId -> when it was last called. Used to keep the gaps between calls wide enough. */
  const lastCallAt = new Map();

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
   * The targets for one round: the curated free models, plus a rotating slice of the free
   * OpenRouter listings.
   */
  async function roundTargets() {
    const list = [...targets];

    const discovered = await discover();
    if (discovered.length > 0) {
      // Rotate, so every free listing is measured over time rather than the same two forever.
      const start = Math.floor(now() / Math.max(1, intervalMs)) % discovered.length;
      for (let i = 0; i < Math.min(freePerRound, discovered.length); i += 1) {
        const target = discovered[(start + i) % discovered.length];
        if (!list.some((existing) => existing.id === target.id)) list.push(target);
      }
    }

    return list;
  }

  /** Measure one target and record what came back. */
  async function measureTarget(target) {
    if (retired.has(target.id)) {
      return { id: target.id, status: 'skipped', reason: 'the provider says this listing is no longer free' };
    }

    const blocked = blockedUntil.get(target.providerId);
    if (blocked !== undefined && blocked > now()) {
      return { id: target.id, status: 'skipped', reason: 'backing off after the provider refused it' };
    }

    // The gap between two calls to the same provider. A daily allowance is spent by requests,
    // so the recorder keeps its calls far apart rather than using the day's budget in one go.
    const minGap = PROVIDER_MIN_INTERVAL_MS[target.providerId] ?? intervalMs;
    const last = lastCallAt.get(target.providerId);
    if (last !== undefined && now() - last < minGap) {
      return { id: target.id, status: 'skipped', reason: 'the provider is left alone between rounds' };
    }

    const { key } = resolve(target.providerId);
    if (!key) {
      const reason = `no key for ${target.providerId} on this machine`;
      lastOutcome.set(target.id, { at: new Date(now()).toISOString(), status: 'no_key', reason });
      return { id: target.id, status: 'no_key', reason };
    }

    lastCallAt.set(target.providerId, now());

    const result = await measure({
      model: {
        id: target.id,
        shortName: target.shortName,
        providerId: target.providerId,
        providerName: target.providerName,
        endpointUrl: target.endpointUrl,
        apiFormat: target.apiFormat,
        upstreamModelId: target.upstreamModelId ?? undefined,
        outputPerMillion: target.outputPerMillion ?? undefined
      },
      apiKey: key,
      modelsUrl: target.modelsUrl ?? undefined,
      maxTokens: RECORDER_MAX_TOKENS
    });

    if (!result?.ok) {
      const reason = String(result?.reason ?? 'the call did not produce a reading');
      const refused = /429|rate limit|quota/i.test(reason);
      // The back-off is per provider: the allowance that ran out is the account's, not this
      // model's.
      if (refused) blockedUntil.set(target.providerId, now() + backoffMs);
      // A listing the provider says is no longer free is retired, and its paid slug is never
      // used as a substitute — a paid slug is a paid call.
      if (/unavailable for free/i.test(reason)) {
        retired.add(target.id);
        log(`[modelpulse] ${target.id}: retired — ${reason.slice(0, 200)}`);
      }
      lastOutcome.set(target.id, {
        at: new Date(now()).toISOString(),
        status: refused ? 'refused' : retired.has(target.id) ? 'retired' : 'failed',
        reason
      });
      if (!retired.has(target.id)) {
        log(`[modelpulse] ${target.id}: ${refused ? 'refused' : 'failed'} — ${reason.slice(0, 200)}`);
      }
      return { id: target.id, status: refused ? 'refused' : 'failed', reason };
    }

    const written = store.record(result.sample, { providerId: target.providerId });
    blockedUntil.delete(target.providerId);
    lastOutcome.set(target.id, {
      at: new Date(now()).toISOString(),
      status: written ? 'measured' : 'duplicate',
      reason: written
        ? `ttft ${result.sample.ttftMs}ms, ${result.sample.tokensPerSec ?? 'speed not observable'} t/s`
        : 'this exact sample was already recorded'
    });
    log(
      `[modelpulse] ${target.id}: ttft ${result.sample.ttftMs}ms, ` +
        `total ${result.sample.totalMs}ms, ${result.sample.outputTokens} tokens` +
        (result.sample.tokensPerSec === null ? '' : `, ${result.sample.tokensPerSec} t/s`)
    );
    return { id: target.id, status: written ? 'measured' : 'duplicate' };
  }

  /** One round over every target. Never throws. */
  async function round() {
    let measured = 0;
    let failed = 0;
    try {
      const list = await roundTargets();
      for (const target of list) {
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
    /** The last outcome per target, for the status endpoint. */
    outcomes: () => Object.fromEntries(lastOutcome),
    blockedUntil: () => Object.fromEntries(blockedUntil),
    retired: () => [...retired]
  };
}
