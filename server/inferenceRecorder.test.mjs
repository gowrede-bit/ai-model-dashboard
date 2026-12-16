import { describe, expect, it, vi } from 'vitest';

import {
  createInferenceRecorder,
  discoverOpenRouterFreeTargets,
  INFERENCE_BACKOFF_MS,
  PAID_CALLS_PER_PROVIDER_PER_DAY
} from './inferenceRecorder.mjs';

/**
 * The scheduled inference measurement.
 *
 * The rules that matter are the ones that would spend money or publish a number that was never
 * measured: calling a model that is not free, calling again after the provider refused for want
 * of allowance, and recording a sample from a call that failed.
 */
function fakeStore() {
  const written = [];
  return {
    written,
    record: (sample, context) => {
      written.push({ sample, context });
      return true;
    },
    prune: () => 0,
    /**
     * The samples, as the real store answers them.
     *
     * The provider id lives beside the sample in the store's own shape, and the budget is
     * measured from what the store holds — a counter in memory would forget on a restart, and
     * a restart is exactly when a ceiling has to hold.
     */
    read: ({ sinceMs = 0 } = {}) => {
      const samples = {};
      for (const { sample, context } of written) {
        if (Date.parse(sample.at) < sinceMs) continue;
        (samples[sample.modelId] ??= []).push({
          ...sample,
          // The store's own rule: a call on a free allowance carries no cost, whatever the
          // catalogue's list price says.
          costUsd: context?.paid === true ? sample.costUsd : null,
          providerId: context?.providerId
        });
      }
      return { samples };
    },
    /**
     * The newest sample per model, as the real store answers it.
     *
     * The recorder orders its pool by this, so a store that always said "nothing measured"
     * would make the rotation measure the same listing over and over.
     */
    latest: () => {
      const latest = {};
      for (const { sample } of written) {
        latest[sample.modelId] = { at: sample.at, ttftMs: sample.ttftMs, tokensPerSec: sample.tokensPerSec };
      }
      return latest;
    }
  };
}

describe('one round', () => {
  it('measures a target with a key and records what came back', async () => {
    const store = fakeStore();
    const measure = vi.fn(async () => ({
      ok: true,
      sample: {
        at: '2026-11-28T06:00:00.000Z',
        ttftMs: 870,
        totalMs: 1500,
        outputTokens: 64,
        tokensEstimated: false,
        tokensPerSec: 42,
        modelId: 'groq-gpt-oss-120b'
      }
    }));

    const recorder = createInferenceRecorder({
      store,
      targets: [
        {
          id: 'groq-gpt-oss-120b',
          providerId: 'groq',
          endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
          apiFormat: 'openai',
          upstreamModelId: 'openai/gpt-oss-120b'
        }
      ],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      log: () => {}
    });

    const outcome = await recorder.round();
    expect(outcome.measured).toBe(1);
    expect(store.written).toHaveLength(1);
    expect(store.written[0].sample.ttftMs).toBe(870);
    expect(store.written[0].context.providerId).toBe('groq');
  });

  it('skips a model with no key on this machine', async () => {
    const store = fakeStore();
    const measure = vi.fn();
    const recorder = createInferenceRecorder({
      store,
      targets: [{ id: 'glm-4-flash-free', providerId: 'zhipu', apiFormat: 'openai' }],
      resolve: () => ({ key: null, source: null }),
      measure,
      discover: async () => [],
      log: () => {}
    });

    const outcome = await recorder.round();
    expect(outcome.measured).toBe(0);
    expect(measure).not.toHaveBeenCalled();
    expect(store.written).toHaveLength(0);
  });

  it('records nothing when the call failed', async () => {
    // A failed call has no time-to-first-token. Recording one would draw a point on the chart
    // that no provider ever produced.
    const store = fakeStore();
    const recorder = createInferenceRecorder({
      store,
      targets: [{ id: 'gemini-2.5-flash', providerId: 'google', apiFormat: 'openai' }],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure: async () => ({ ok: false, kind: 'failed', reason: 'HTTP 503: high demand' }),
      discover: async () => [],
      log: () => {}
    });

    const outcome = await recorder.round();
    expect(outcome.failed).toBe(1);
    expect(store.written).toHaveLength(0);
  });

  it('leaves a model alone after the provider refuses it for want of allowance', async () => {
    // The request that exceeds a free allowance is refused; the one after it could be billed.
    // So the recorder stops at the refusal rather than after it.
    const store = fakeStore();
    const measure = vi.fn(async () => ({
      ok: false,
      kind: 'failed',
      reason: 'HTTP 429: Rate limit exceeded: free-models-per-day'
    }));

    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store,
      targets: [{ id: 'groq-gpt-oss-120b', providerId: 'groq', apiFormat: 'openai' }],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => clock,
      log: () => {}
    });

    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(1);

    // The next round, inside the back-off window, does not call at all.
    clock += 60_000;
    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(1);

    // After the window, it tries again.
    clock += INFERENCE_BACKOFF_MS + 1_000;
    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(2);
  });

  it('leaves the whole provider alone only when the account’s allowance is gone', async () => {
    // Two refusals that look alike and are not: OpenRouter's own daily limit, and an upstream
    // provider that was busy. The first stops everything for the day; the second stops one
    // model for an hour. Treating the second like the first took the whole schedule down over
    // one busy model.
    const measure = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        kind: 'failed',
        reason: 'HTTP 429: {"error":{"message":"Provider returned error","code":429,"metadata":{"raw":"google/gemma-4-26b-a4b-it..."}}}'
      })
      .mockResolvedValue({
        ok: true,
        sample: {
          at: '2026-11-28T06:00:00.000Z',
          ttftMs: 500,
          totalMs: 900,
          outputTokens: 200,
          tokensEstimated: false,
          tokensPerSec: 30,
          modelId: 'second'
        }
      });

    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [
        { id: 'first', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'a/model:free' },
        { id: 'second', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'b/model:free' }
      ],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      log: () => {}
    });

    await recorder.round();

    // The busy upstream stopped that one model; the next listing was still measured.
    expect(measure).toHaveBeenCalledTimes(2);
    expect(recorder.outcomes()['first'].status).toBe('refused');
    expect(recorder.outcomes()['second'].status).toBe('measured');
  });

  it('stops the whole provider when the account’s daily allowance is gone', async () => {
    const measure = vi.fn(async () => ({
      ok: false,
      kind: 'failed',
      reason:
        'HTTP 429: {"error":{"message":"Rate limit exceeded: free-models-per-day. Add 10 credits to unlock 1000 free model requests per day"}}'
    }));

    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [
        { id: 'first', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'a/model:free' },
        { id: 'second', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'b/model:free' }
      ],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      log: () => {}
    });

    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('retires a listing the provider says is no longer free, and never calls the paid slug', async () => {
    const measure = vi.fn(async () => ({
      ok: false,
      kind: 'failed',
      reason:
        'HTTP 404: This model is unavailable for free. The paid version is available now - use this slug instead: inclusionai/ling-3.2-flash'
    }));

    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [{ id: 'or-inclusionai__ling-3.2-flash', providerId: 'openrouter', apiFormat: 'openai' }],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => Date.parse('2026-11-28T06:00:00Z'),
      log: () => {}
    });

    await recorder.round();
    expect(recorder.retired()).toEqual(['or-inclusionai__ling-3.2-flash']);

    // The next round does not call it again.
    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('keeps its calls to OpenRouter apart, and stops at the day’s ceiling', async () => {
    // The allowance is a daily number of requests, so the recorder counts them — and the
    // politeness gap between two calls is what keeps it from hammering the endpoint.
    const measure = vi.fn(async () => ({
      ok: true,
      sample: {
        at: '2026-11-28T06:00:00.000Z',
        ttftMs: 500,
        totalMs: 900,
        outputTokens: 200,
        tokensEstimated: false,
        tokensPerSec: 30,
        modelId: 'or-a:free'
      }
    }));

    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [{ id: 'or-a:free', providerId: 'openrouter', apiFormat: 'openai' }],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      log: () => {}
    });

    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(1);

    // The next round, minutes later, is allowed: the gap is minutes, not hours.
    clock += 30 * 60 * 1000;
    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(2);

    // But the day's ceiling stops it. Twelve calls a day is what the recorder allows itself.
    for (let i = 0; i < 20; i += 1) {
      clock += 30 * 60 * 1000;
      await recorder.round();
    }
    expect(measure).toHaveBeenCalledTimes(12);
  });

  it('measures several free listings in one round, and covers the ones nobody has a number for', async () => {
    // The rotation used to be starved: the curated entries took the only slot every round, so
    // the free listings found in the registry were never measured at all.
    const measured = [];
    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [
        { id: 'or-curated:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'curated/model:free' }
      ],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure: async ({ model }) => {
        measured.push(model.id);
        return {
          ok: true,
          sample: {
            at: '2026-11-28T06:00:00.000Z',
            ttftMs: 500,
            totalMs: 900,
            outputTokens: 200,
            tokensEstimated: false,
            tokensPerSec: 30,
            modelId: model.id
          }
        };
      },
      discover: async () => [
        { id: 'or-a:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'a/model:free' },
        { id: 'or-b:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'b/model:free' },
        { id: 'or-c:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'c/model:free' }
      ],
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      log: () => {}
    });

    await recorder.round();

    // Two of them in this round — the catch-up limit — and the rest in the rounds that follow.
    expect(new Set(measured).size).toBe(2);

    // The next rounds work through the rest of the pool, so no listing is left behind.
    await recorder.round();
    await recorder.round();
    expect(new Set(measured).size).toBe(4);
  });

  it('carries on when one target throws', async () => {
    const store = fakeStore();
    const measure = vi
      .fn()
      .mockRejectedValueOnce(new Error('the socket hung up'))
      .mockResolvedValueOnce({
        ok: true,
        sample: {
          at: '2026-11-28T06:00:00.000Z',
          ttftMs: 500,
          totalMs: 900,
          outputTokens: 20,
          tokensEstimated: false,
          tokensPerSec: 30,
          modelId: 'second'
        }
      });

    const recorder = createInferenceRecorder({
      store,
      targets: [
        { id: 'first', providerId: 'google', apiFormat: 'openai' },
        { id: 'second', providerId: 'groq', apiFormat: 'openai' }
      ],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      log: () => {}
    });

    const outcome = await recorder.round();
    expect(outcome.measured).toBe(1);
    expect(store.written).toHaveLength(1);
  });

  it('rotates through the free listings it discovers', async () => {
    // The same two models forever would leave the other cards on the page empty.
    const discovered = [
      { id: 'or-a:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'a/model:free' },
      { id: 'or-b:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'b/model:free' },
      { id: 'or-c:free', providerId: 'openrouter', apiFormat: 'openai', upstreamModelId: 'c/model:free' }
    ];

    const measured = [];
    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure: async ({ model }) => {
        measured.push(model.id);
        return {
          ok: true,
          sample: {
            at: '2026-11-28T06:00:00.000Z',
            ttftMs: 500,
            totalMs: 900,
            outputTokens: 200,
            tokensEstimated: false,
            tokensPerSec: 30,
            modelId: model.id
          }
        };
      },
      discover: async () => discovered,
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      log: () => {}
    });

    await recorder.round();
    // Two hours on, the provider is called again — and the rotation has moved on.
    clock += 2 * 60 * 60 * 1000;
    await recorder.round();

    expect(new Set(measured).size).toBeGreaterThan(1);
  });
});

/**
 * The paid measurement budget.
 *
 * A provider-level figure needs calls to that provider, and the free allowances do not cover
 * the providers a reader asks about — so there is a paid set. A paid call is money, so it is
 * bounded twice over: two calls a day per provider, and fifty cents a day across every paid
 * call the site makes. Both ceilings are measured from the recorded samples, so they hold
 * across a restart.
 */
describe('the paid measurement budget', () => {
  /**
   * A stand-in for the real measuring code, which prices a call from the catalogue's output
   * price and reports no cost at all when it has no price — which is what a free allowance
   * gets.
   */
  function paidMeasure() {
    return vi.fn(async ({ model }) => ({
      ok: true,
      sample: {
        at: '2026-11-28T06:00:00.000Z',
        ttftMs: 500,
        totalMs: 900,
        outputTokens: 64,
        tokensEstimated: false,
        tokensPerSec: 30,
        costUsd:
          typeof model.outputPerMillion === 'number'
            ? Number(((64 / 1_000_000) * model.outputPerMillion).toFixed(8))
            : null,
        modelId: model.id
      }
    }));
  }

  const PAID_TARGET = {
    id: 'gpt-4o-mini',
    providerId: 'openai',
    apiFormat: 'openai',
    outputPerMillion: 0.6,
    estimatedCostUsd: 0.00004,
    paid: true
  };

  it('measures a paid target and records what the call cost', async () => {
    const store = fakeStore();
    const measure = paidMeasure();
    const recorder = createInferenceRecorder({
      store,
      paidTargets: [PAID_TARGET],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => Date.parse('2026-11-28T06:00:00Z'),
      sleep: async () => {},
      log: () => {}
    });

    const outcome = await recorder.round();
    expect(outcome.measured).toBe(1);
    expect(store.written[0].sample.costUsd).toBeCloseTo((64 / 1_000_000) * 0.6, 10);
    expect(store.written[0].context.providerId).toBe('openai');
    // The call was charged, and the row says so — that is what tells the cost apart from a
    // free call's list price.
    expect(store.written[0].context.paid).toBe(true);
  });

  it('stops at the day’s ceiling of paid calls for one provider', async () => {
    const store = fakeStore();
    const measure = paidMeasure();
    let clock = Date.parse('2026-11-28T06:00:00Z');
    const recorder = createInferenceRecorder({
      store,
      paidTargets: [PAID_TARGET],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      log: () => {}
    });

    await recorder.round();
    expect(measure).toHaveBeenCalledTimes(1);

    // The next rounds are refused by the budget, and the reason says so.
    for (let i = 0; i < PAID_CALLS_PER_PROVIDER_PER_DAY + 3; i += 1) {
      clock += 30 * 60 * 1000;
      await recorder.round();
    }
    expect(measure).toHaveBeenCalledTimes(PAID_CALLS_PER_PROVIDER_PER_DAY);
    expect(recorder.outcomes()['gpt-4o-mini'].status).toBe('skipped');
    expect(recorder.outcomes()['gpt-4o-mini'].reason).toMatch(/paid calls for openai/i);
  });

  it('does not spend the budget on a call made on a free allowance', async () => {
    // The free target carries a catalogue price, but the call is made on the provider's
    // allowance and costs nothing. Recording that price would both make a free measurement
    // look like an expense and spend the budget the paid calls are counted against.
    const store = fakeStore();
    const measure = paidMeasure();
    const recorder = createInferenceRecorder({
      store,
      targets: [{ id: 'free-model', providerId: 'openrouter', apiFormat: 'openai', outputPerMillion: 1.8 }],
      paidTargets: [PAID_TARGET],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => Date.parse('2026-11-28T06:00:00Z'),
      sleep: async () => {},
      log: () => {}
    });

    await recorder.round();
    const free = store.written.find((entry) => entry.sample.modelId === 'free-model');
    expect(free).toBeTruthy();
    // The measuring code had no price to work with, so the call has no cost.
    expect(free.sample.costUsd).toBeNull();
    // And the row is marked as the free call it was.
    expect(free.context.paid).toBe(false);

    // The paid call still happens: the free one did not spend the budget.
    const paid = store.written.find((entry) => entry.sample.modelId === 'gpt-4o-mini');
    expect(paid).toBeTruthy();
  });

  it('measures the paid set first, because its figures are the ones the site publishes', async () => {
    // The free pool is a long tail that rotates anyway; the paid set's calls are what the
    // provider-level figures come from, so they should be as fresh as the round allows.
    const order = [];
    const recorder = createInferenceRecorder({
      store: fakeStore(),
      targets: [{ id: 'free-model', providerId: 'openrouter', apiFormat: 'openai' }],
      paidTargets: [
        { id: 'paid-model', providerId: 'openai', apiFormat: 'openai', paid: true, outputPerMillion: 1 }
      ],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure: async ({ model }) => {
        order.push(model.id);
        return {
          ok: true,
          sample: {
            at: '2026-11-28T06:00:00.000Z',
            ttftMs: 500,
            totalMs: 900,
            outputTokens: 64,
            tokensEstimated: false,
            tokensPerSec: 30,
            modelId: model.id
          }
        };
      },
      discover: async () => [],
      now: () => Date.parse('2026-11-28T06:00:00Z'),
      sleep: async () => {},
      log: () => {}
    });

    await recorder.round();
    expect(order[0]).toBe('paid-model');
  });

  it('skips a paid call that would take the day past its budget', async () => {
    const store = fakeStore();
    const measure = paidMeasure();
    const recorder = createInferenceRecorder({
      store,
      paidTargets: [PAID_TARGET],
      resolve: () => ({ key: 'a-key', source: 'vault' }),
      measure,
      discover: async () => [],
      now: () => Date.parse('2026-11-28T06:00:00Z'),
      sleep: async () => {},
      // A ceiling the estimate cannot fit under.
      paidDailyCeilingUsd: 0.00001,
      log: () => {}
    });

    const outcome = await recorder.round();
    expect(outcome.measured).toBe(0);
    expect(measure).not.toHaveBeenCalled();
    expect(recorder.outcomes()['gpt-4o-mini'].status).toBe('skipped');
    expect(recorder.outcomes()['gpt-4o-mini'].reason).toMatch(/measurement budget/i);
  });
});

describe('finding the free OpenRouter listings', () => {  it('takes only the listings the registry publishes as free', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          data: [
            { id: 'free/one:free', name: 'One', pricing: { prompt: '0', completion: '0' } },
            { id: 'paid/two', name: 'Two', pricing: { prompt: '0.0000003', completion: '0.0000009' } },
            { id: 'paid/three', name: 'Three', pricing: {} }
          ]
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );

    const targets = await discoverOpenRouterFreeTargets({ fetchImpl });
    expect(targets).toHaveLength(1);
    // The catalogue id, built by the shared helper, so the sample reaches the right card.
    expect(targets[0].id).toBe('or-free__one:free');
    expect(targets[0].upstreamModelId).toBe('free/one:free');
    expect(targets[0].outputPerMillion).toBe(0);
  });

  it('finds nothing, rather than failing the round, when the registry cannot be read', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('offline');
    });
    expect(
      await discoverOpenRouterFreeTargets({ fetchImpl })
    ).toEqual([]);
  });
});
