import { describe, it, expect } from 'vitest';
import { applyProviderProbes, applyInferenceSample } from './applyProbe';
import type { ProviderProbe } from './providerStatusService';
import { makeModel } from '../test/makeModel';
import type { InferenceSample } from '../types/model';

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

describe('applyProviderProbes', () => {
  it('records a real round trip as a sample', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(models, { groq: probe({ latencyMs: 180 }) }, 40);

    expect(updated.metrics.latencyMs).toBe(180);
    expect(updated.metrics.rttHistory).toEqual([180]);
    expect(updated.metrics.probed).toBe(true);
    expect(updated.status).toBe('operational');
    expect(updated.metrics.statusVerified).toBe(true);
  });

  it('adds no sample when the probe completed no round trip', () => {
    // The regression guard for the fabricated-graph bug: a failed probe used to report its
    // time-to-failure as a latency, which landed on the chart as a fast-looking point.
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(
      models,
      { groq: probe({ latencyMs: null, status: 'degraded', httpCode: null, statusVerified: false }) },
      40
    );

    expect(updated.metrics.rttHistory).toEqual([]);
    expect(updated.metrics.latencyMs).toBeNull();
    expect(updated.status).toBe('degraded');
  });

  it('preserves real history across a failed probe', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' }, { latencyMs: 150, rttHistory: [140, 150], probed: true })];

    const [updated] = applyProviderProbes(models, { groq: probe({ latencyMs: null }) }, 40);

    // The two real samples survive; only the current reading becomes unknown.
    expect(updated.metrics.rttHistory).toEqual([140, 150]);
    expect(updated.metrics.latencyMs).toBeNull();
  });

  it('caps the history at the supplied limit', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' }, { rttHistory: [1, 2, 3] })];

    const [updated] = applyProviderProbes(models, { groq: probe({ latencyMs: 4 }) }, 3);

    expect(updated.metrics.rttHistory).toEqual([2, 3, 4]);
  });

  it('leaves models of other providers untouched', () => {
    const models = [
      makeModel({ id: 'groq-model', providerId: 'groq' }),
      makeModel({ id: 'openai-model', providerId: 'openai' })
    ];

    const updated = applyProviderProbes(models, { groq: probe() }, 40);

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

    const updated = applyProviderProbes(models, { groq: probe({ latencyMs: 210 }) }, 40);

    expect(updated[0].metrics.rttHistory).toEqual([210]);
    expect(updated[1].metrics.rttHistory).toEqual([210]);
  });

  it('never writes TTFT or throughput from a reachability probe', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' })];

    const [updated] = applyProviderProbes(models, { groq: probe() }, 40);

    expect(updated.metrics.ttftMs).toBeNull();
    expect(updated.metrics.tokensPerSec).toBeNull();
  });

  it('leaves models alone when their provider was not probed', () => {
    const models = [makeModel({ id: 'a', providerId: 'groq' })];
    const updated = applyProviderProbes(models, {}, 40);
    expect(updated[0]).toBe(models[0]);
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
