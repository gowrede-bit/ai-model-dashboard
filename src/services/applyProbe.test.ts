import { describe, it, expect } from 'vitest';
import {
  applyProviderProbes,
  applyInferenceSample,
  applyGatewayStates,
  appendRttSample,
  RTT_SWEEP_HISTORY_LIMIT,
  RTT_MANUAL_HISTORY_LIMIT
} from './applyProbe';
import type { ProviderProbe } from './providerStatusService';
import { makeModel, makeRegistryModel, makeRttSamples } from '../test/makeModel';
import type { InferenceSample, RttSample } from '../types/model';

const sample = (over: Partial<InferenceSample> = {}): InferenceSample => ({
  at: '2026-09-26T14:00:00.000Z',
  ttftMs: 180,
  totalMs: 1400,
  outputTokens: 40,
  tokensEstimated: false,
  tokensPerSec: 32,
  costUsd: 0.0001,
  modelId: 'a',
  ...over
});

const probe = (over: Partial<ProviderProbe> = {}): ProviderProbe => ({
  latencyMs: 180,
  status: 'operational',
  httpCode: 200,
  statusVerified: true,
  ...over
});

/** A gateway reading. `at` is explicit so nothing in these tests depends on the wall clock. */
const rtt = (value: number, at: number, source: RttSample['source'] = 'sweep'): RttSample => ({
  at,
  value,
  source
});

const AT = 1_700_000_000_000;

describe('applyProviderProbes', () => {
  it('records a real round trip as a sweep sample carrying its timestamp', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(models, { groq: probe({ latencyMs: 180 }) }, AT);

    expect(updated.metrics.latencyMs).toBe(180);
    expect(updated.metrics.rttHistory).toEqual([{ at: AT, value: 180, source: 'sweep' }]);
    expect(updated.metrics.probed).toBe(true);
    expect(updated.status).toBe('operational');
    expect(updated.metrics.statusVerified).toBe(true);
  });

  it('does not revive a retired model just because the provider gateway answers', () => {
    // A provider probe measures reachability of the gateway, not the lifecycle of one model.
    // Anthropic retiring claude-3-5-sonnet left api.anthropic.com up, so a 200 was overwriting
    // `deprecated` with `operational` and the card claimed a dead model was callable.
    const models = [
      makeModel({
        id: 'claude-3-5-sonnet',
        providerId: 'anthropic',
        status: 'deprecated',
        lifecycle: 'retired'
      })
    ];

    const [updated] = applyProviderProbes(models, { anthropic: probe({ latencyMs: 595 }) }, AT);

    expect(updated.status).toBe('deprecated');
    // The probe still owns the measurements it actually made.
    expect(updated.metrics.latencyMs).toBe(595);
    expect(updated.metrics.probed).toBe(true);
  });

  it('adds no sample and no verdict when the probe completed no round trip', () => {
    // The regression guard for two bugs. A failed probe used to report its time-to-failure as a
    // latency, which landed on the chart as a fast-looking point. It also used to mark every
    // model on the gateway `degraded`, so a remote reader whose browser was blocked by CORS saw
    // the whole catalogue turn red even while the site server was measuring every gateway up.
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(
      models,
      {
        groq: probe({
          latencyMs: null,
          status: 'degraded',
          httpCode: null,
          statusVerified: false,
          errorMessage: 'Request did not complete.'
        })
      },
      AT
    );

    expect(updated.metrics.rttHistory).toEqual([]);
    expect(updated.metrics.latencyMs).toBeNull();
    expect(updated.metrics.lastProbeError).toBe('Request did not complete.');
    expect(updated.status).toBe('operational');
  });

  it('adopts a verdict from a probe that did complete', () => {
    // The other half of the rule: withholding a failed probe's verdict must not withhold a real
    // one. A gateway that answered with a 5xx is genuinely down.
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(
      models,
      { groq: probe({ latencyMs: 120, status: 'down', httpCode: 503, statusVerified: true }) },
      AT
    );

    expect(updated.status).toBe('down');
    expect(updated.metrics.latencyMs).toBe(120);
    expect(updated.metrics.lastProbeError).toBeUndefined();
  });

  it('preserves real history across a failed probe', () => {
    const history = makeRttSamples([140, 150]);
    const models = [
      makeModel({ id: 'a', providerId: 'groq' }, { latencyMs: 150, rttHistory: history, probed: true })
    ];

    const [updated] = applyProviderProbes(models, { groq: probe({ latencyMs: null }) }, AT);

    // The two real samples survive; only the current reading becomes unknown.
    expect(updated.metrics.rttHistory).toBe(history);
    expect(updated.metrics.latencyMs).toBeNull();
  });

  it('caps the sweep series at its own limit', () => {
    const full = makeRttSamples(Array.from({ length: RTT_SWEEP_HISTORY_LIMIT }, (_, i) => i + 1));
    const models = [
      makeModel({ id: 'a', providerId: 'groq' }, { rttHistory: full, probed: true })
    ];

    const [updated] = applyProviderProbes(models, { groq: probe({ latencyMs: 999 }) }, AT + 10_000_000);

    expect(updated.metrics.rttHistory).toHaveLength(RTT_SWEEP_HISTORY_LIMIT);
    expect(updated.metrics.rttHistory[0].value).toBe(2);
    expect(updated.metrics.rttHistory.at(-1)?.value).toBe(999);
  });

  it('attributes a reading to the serving gateway, not the model publisher', () => {
    // A registry listing can say `providerId: 'openai'` while every request goes through
    // OpenRouter. Keying on the publisher attached OpenRouter's reading to OpenAI listings and
    // left the OpenRouter card blank — or, worse here, showed OpenAI's round trip on a card
    // whose provider header named OpenRouter.
    const direct = makeModel({ id: 'direct', providerId: 'openai' });
    const throughGateway = makeRegistryModel({ id: 'via-openrouter' });

    const updated = applyProviderProbes(
      [direct, throughGateway],
      {
        openai: probe({ latencyMs: 90 }),
        openrouter: probe({ latencyMs: 410 })
      },
      AT
    );

    expect(updated[0].metrics.latencyMs).toBe(90);
    expect(updated[1].metrics.latencyMs).toBe(410);
  });

  it('leaves models of other providers untouched', () => {
    const models = [
      makeModel({ id: 'groq-model', providerId: 'groq' }),
      makeModel({ id: 'openai-model', providerId: 'openai' })
    ];

    const updated = applyProviderProbes(models, { groq: probe() }, AT);

    expect(updated[1]).toBe(models[1]);
    expect(updated[1].metrics.probed).toBe(false);
  });

  it('applies one provider reading to every model on that provider', () => {
    // Documented behaviour: the probe targets the provider gateway, not the model, so models on
    // the same provider necessarily share a series.
    const models = [
      makeModel({ id: 'a', providerId: 'groq' }),
      makeModel({ id: 'b', providerId: 'groq' })
    ];

    const updated = applyProviderProbes(models, { groq: probe({ latencyMs: 210 }) }, AT);

    expect(updated[0].metrics.rttHistory).toEqual([{ at: AT, value: 210, source: 'sweep' }]);
    expect(updated[1].metrics.rttHistory).toEqual([{ at: AT, value: 210, source: 'sweep' }]);
  });

  it('never writes TTFT or throughput from a reachability probe', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(models, { groq: probe() }, AT);

    expect(updated.metrics.ttftMs).toBeNull();
    expect(updated.metrics.tokensPerSec).toBeNull();
  });

  it('leaves models alone when their provider was not probed', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' })];
    const updated = applyProviderProbes(models, {}, AT);
    expect(updated[0]).toBe(models[0]);
  });

  it('is pure in time: the same probe at the same instant produces the same series', () => {
    // StrictMode invokes a state updater twice. A `Date.now()` inside this function would give the
    // same probe two different positions in the series across those two invocations.
    const models = [makeModel({ id: 'a', providerId: 'groq' })];
    const first = applyProviderProbes(models, { groq: probe({ latencyMs: 120 }) }, AT);
    const second = applyProviderProbes(models, { groq: probe({ latencyMs: 120 }) }, AT);
    expect(first[0].metrics.rttHistory).toEqual(second[0].metrics.rttHistory);
  });
});

/**
 * The per-instrument budget.
 *
 * This is the fix for a real defect: the series used to be one 40-slot array, so forty rapid
 * clicks on Ping evicted the whole ~8.8 minutes of sweep history — and because the chart drew both
 * as one series, the result looked like ordinary traffic rather than like the sweep data having
 * been overwritten.
 */
describe('appendRttSample', () => {
  it('keeps the series ordered by time however the instruments interleave', () => {
    // Sorted rather than appended: a ping that lands mid-sweep belongs in the middle of the
    // series, not at the end, or the chart draws a shape that never happened.
    let history: RttSample[] = [];
    history = appendRttSample(history, rtt(100, 3000, 'sweep'));
    history = appendRttSample(history, rtt(200, 1000, 'manual'));
    history = appendRttSample(history, rtt(300, 2000, 'sweep'));

    expect(history.map((entry) => entry.at)).toEqual([1000, 2000, 3000]);
    expect(history.map((entry) => entry.value)).toEqual([200, 300, 100]);
  });

  it('never lets a manual ping evict a sweep sample', () => {
    const sweep = makeRttSamples(Array.from({ length: RTT_SWEEP_HISTORY_LIMIT }, () => 200));
    let history = sweep;
    for (let index = 0; index < RTT_MANUAL_HISTORY_LIMIT * 3; index += 1) {
      history = appendRttSample(history, rtt(50 + index, AT + index * 200, 'manual'));
    }

    expect(history.filter((entry) => entry.source === 'sweep')).toHaveLength(RTT_SWEEP_HISTORY_LIMIT);
    expect(history.filter((entry) => entry.source === 'manual')).toHaveLength(RTT_MANUAL_HISTORY_LIMIT);
  });

  it('never lets a sweep evict a manual ping either', () => {
    // The budget is per source, not "manual is always evicted first" — the rule is symmetric so
    // neither instrument can be starved by the other.
    let history: RttSample[] = [];
    for (let index = 0; index < RTT_MANUAL_HISTORY_LIMIT; index += 1) {
      history = appendRttSample(history, rtt(50, AT + index, 'manual'));
    }
    for (let index = 0; index < RTT_SWEEP_HISTORY_LIMIT * 2; index += 1) {
      history = appendRttSample(history, rtt(200, AT + 1_000_000 + index * 13_250, 'sweep'));
    }

    expect(history.filter((entry) => entry.source === 'manual')).toHaveLength(RTT_MANUAL_HISTORY_LIMIT);
    expect(history.filter((entry) => entry.source === 'sweep')).toHaveLength(RTT_SWEEP_HISTORY_LIMIT);
  });

  it('does not mutate the array it was given', () => {
    const history = makeRttSamples([100, 200]);
    appendRttSample(history, rtt(300, AT + 999_999));
    expect(history).toHaveLength(2);
  });
});

describe('applyInferenceSample', () => {
  it('records the sample on the model it came from', () => {
    const models = [makeModel({ id: 'a' })];

    const [updated] = applyInferenceSample(models, sample({ modelId: 'a', ttftMs: 180 }), 30);

    expect(updated.metrics.inferenceSamples).toHaveLength(1);
    expect(updated.metrics.inferenceSamples?.[0].ttftMs).toBe(180);
  });

  it('promotes the newest sample into the headline metrics', () => {
    const models = [
      makeModel({ id: 'a' }, { inferenceSamples: [sample({ modelId: 'a', ttftMs: 900, tokensPerSec: 10 })] })
    ];

    const [updated] = applyInferenceSample(
      models,
      sample({ modelId: 'a', ttftMs: 120, tokensPerSec: 88 }),
      30
    );

    // The headline always describes the most recent real call, not an average.
    expect(updated.metrics.ttftMs).toBe(120);
    expect(updated.metrics.tokensPerSec).toBe(88);
  });

  it('leaves every other model untouched', () => {
    const models = [makeModel({ id: 'a' }), makeModel({ id: 'b' })];

    const updated = applyInferenceSample(models, sample({ modelId: 'a' }), 30);

    expect(updated[1]).toBe(models[1]);
  });

  it('keeps only the newest samples up to the limit', () => {
    const existing = Array.from({ length: 3 }, (_, i) =>
      sample({ modelId: 'a', ttftMs: i })
    );
    const models = [makeModel({ id: 'a' }, { inferenceSamples: existing })];

    const [updated] = applyInferenceSample(models, sample({ modelId: 'a', ttftMs: 99 }), 3);

    expect(updated.metrics.inferenceSamples).toHaveLength(3);
    expect(updated.metrics.inferenceSamples?.map((s) => s.ttftMs)).toEqual([1, 2, 99]);
  });

  it('starts a history for a model that had none', () => {
    const models = [makeModel({ id: 'a' })];

    const [updated] = applyInferenceSample(models, sample({ modelId: 'a' }), 30);

    expect(updated.metrics.inferenceSamples).toEqual([expect.objectContaining({ modelId: 'a' })]);
  });
});

/**
 * The server's verdict on a gateway.
 *
 * The site probes ~47 gateways every six hours from the machine that hosts it, where no CORS
 * header can hide a response. A reader's browser cannot always do that, so without this the
 * models on a blocked gateway sat in **Status unknown** while the site had measured them.
 */
describe("the server's verdict on a gateway", () => {
  const SERVER_STATE = {
    operational: { status: 'operational', latencyMs: 143, httpCode: 200, day: '2026-12-07' },
    silent: { status: 'unknown', latencyMs: null, httpCode: null, day: '2026-12-07' }
  };

  it('reaches every listing that gateway serves', () => {
    const models = [
      makeModel({ id: 'one', providerId: 'groq', gatewayId: 'groq' }),
      makeModel({ id: 'two', providerId: 'anthropic', gatewayId: 'anthropic' })
    ];

    const next = applyGatewayStates(models, { groq: SERVER_STATE.operational });

    expect(next[0].status).toBe('operational');
    expect(next[0].metrics.probed).toBe(true);
    expect(next[0].metrics.latencyMs).toBe(143);
    // The other gateway was not measured, so it is left alone.
    expect(next[1].metrics.probed).toBe(false);
  });

  it('names the server and the day, so it is never read as the reader\'s own probe', () => {
    const [model] = applyGatewayStates(
      [makeModel({ id: 'one', providerId: 'groq', gatewayId: 'groq' })],
      { groq: SERVER_STATE.operational }
    );

    expect(model.statusMessage).toContain('site server');
    expect(model.statusMessage).toContain('2026-12-07');
    expect(model.metrics.lastChecked).toBe('Server probe · 2026-12-07');
  });

  it('adds the reading to the server\'s own series, not the reader\'s sweep', () => {
    const [model] = applyGatewayStates(
      [makeModel({ id: 'one', providerId: 'groq', gatewayId: 'groq' })],
      { groq: SERVER_STATE.operational }
    );

    expect(model.metrics.rttHistory).toHaveLength(1);
    expect(model.metrics.rttHistory[0].source).toBe('server');
  });

  it('contributes nothing when the gateway did not answer', () => {
    // A timeout is not evidence of an outage: the server says `unknown`, and an unknown gateway
    // adds no status and no sample.
    const [model] = applyGatewayStates(
      [makeModel({ id: 'one', providerId: 'groq', gatewayId: 'groq' })],
      { groq: SERVER_STATE.silent }
    );

    expect(model.status).toBe('operational');
    expect(model.metrics.probed).toBe(false);
    expect(model.metrics.rttHistory).toHaveLength(0);
  });

  it('does not lift a publisher\'s retirement', () => {
    const [model] = applyGatewayStates(
      [
        makeModel({
          id: 'one',
          providerId: 'groq',
          gatewayId: 'groq',
          lifecycle: 'retired',
          status: 'deprecated'
        })
      ],
      { groq: SERVER_STATE.operational }
    );

    expect(model.status).toBe('deprecated');
  });

  it('leaves the models alone when the server measured nothing', () => {
    const models = [makeModel({ id: 'one', providerId: 'groq', gatewayId: 'groq' })];

    expect(applyGatewayStates(models, {})).toBe(models);
  });
});
