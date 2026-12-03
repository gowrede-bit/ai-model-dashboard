import { describe, expect, it } from 'vitest';

import {
  applyServerInferenceHistory,
  fetchInferenceHistory,
  summariseServerMeasurements
} from './inferenceHistory';
import type { AIModel, InferenceSample } from '../types/model';

/**
 * The server's measured generations.
 *
 * Two things would quietly mislead here: a sample attributed to the reader's own click when the
 * server took it, and the same sample drawn twice because the reader also measured that model.
 */
function model(samples: InferenceSample[] = []): AIModel {
  return {
    id: 'groq-gpt-oss-120b',
    providerId: 'groq',
    metrics: {
      ttftMs: null,
      tokensPerSec: null,
      inferenceSamples: samples,
      latencyMs: null,
      rttHistory: []
    }
  } as unknown as AIModel;
}

const serverSample = (at: string, ttftMs: number): InferenceSample => ({
  at,
  ttftMs,
  totalMs: ttftMs + 600,
  outputTokens: 64,
  tokensEstimated: false,
  tokensPerSec: 42,
  costUsd: 0,
  modelId: 'groq-gpt-oss-120b',
  source: 'server'
});

describe('folding the server samples in', () => {
  it('puts them on the model they belong to', () => {
    const updated = applyServerInferenceHistory([model()], {
      'groq-gpt-oss-120b': [serverSample('2026-11-28T06:00:00.000Z', 870)]
    });

    expect(updated[0].metrics.inferenceSamples).toHaveLength(1);
    expect(updated[0].metrics.inferenceSamples[0].source).toBe('server');
    // And the headline follows the newest measurement.
    expect(updated[0].metrics.ttftMs).toBe(870);
    expect(updated[0].metrics.tokensPerSec).toBe(42);
  });

  it('keeps the reader’s own sample and adds the server’s', () => {
    const local: InferenceSample = {
      at: '2026-11-28T07:00:00.000Z',
      ttftMs: 500,
      totalMs: 900,
      outputTokens: 20,
      tokensEstimated: false,
      tokensPerSec: 30,
      costUsd: 0,
      modelId: 'groq-gpt-oss-120b',
      source: 'local'
    };

    const updated = applyServerInferenceHistory([model([local])], {
      'groq-gpt-oss-120b': [serverSample('2026-11-28T06:00:00.000Z', 870)]
    });

    expect(updated[0].metrics.inferenceSamples.map((s) => s.at)).toEqual([
      '2026-11-28T06:00:00.000Z',
      '2026-11-28T07:00:00.000Z'
    ]);
    // The newest sample is the reader's, so the headline is theirs.
    expect(updated[0].metrics.ttftMs).toBe(500);
  });

  it('does not draw the same sample twice', () => {
    const existing = serverSample('2026-11-28T06:00:00.000Z', 870);
    const updated = applyServerInferenceHistory([model([existing])], {
      'groq-gpt-oss-120b': [serverSample('2026-11-28T06:00:00.000Z', 870)]
    });

    expect(updated[0].metrics.inferenceSamples).toHaveLength(1);
  });

  it('leaves a model the server has not measured alone', () => {
    const before = model();
    const updated = applyServerInferenceHistory([before], { 'other-model': [serverSample('2026-11-28T06:00:00.000Z', 870)] });
    expect(updated[0]).toBe(before);
  });

  it('keeps the newest samples when there are more than the cap', () => {
    const stored = Array.from({ length: 40 }, (_, i) =>
      serverSample(new Date(Date.parse('2026-11-28T00:00:00Z') + i * 60_000).toISOString(), 100 + i)
    );

    const updated = applyServerInferenceHistory([model()], { 'groq-gpt-oss-120b': stored }, 30);
    expect(updated[0].metrics.inferenceSamples).toHaveLength(30);
    expect(updated[0].metrics.ttftMs).toBe(139);
  });

  it('is a no-op with no history at all', () => {
    const before = model();
    expect(applyServerInferenceHistory([before], {})[0]).toBe(before);
  });
});

/**
 * The join is by listing, not by name.
 *
 * A catalogue id is a page slug, so it cannot carry OpenRouter's `:free` suffix, and the server
 * names the listing it called with that suffix. The two names are the same listing, so the
 * sample has to find its row through the id the provider itself uses — the only join that cannot
 * copy one listing's numbers onto another.
 */
describe('joining a server sample to its listing', () => {
  /** A catalogue row for the free variant, whose slug cannot carry the suffix. */
  const freeVariantRow = (): AIModel => ({
    id: 'or-google__gemma-4-31b-it',
    upstreamModelId: 'google/gemma-4-31b-it:free',
    providerId: 'openrouter',
    metrics: {
      ttftMs: null,
      tokensPerSec: null,
      inferenceSamples: [],
      latencyMs: null,
      rttHistory: []
    }
  } as unknown as AIModel);

  it('finds the row through the upstream listing id', () => {
    const sample = {
      ...serverSample('2026-12-02T13:09:29.792Z', 1764),
      modelId: 'or-google__gemma-4-31b-it:free',
      upstreamModelId: 'google/gemma-4-31b-it:free'
    };

    const updated = applyServerInferenceHistory([freeVariantRow()], {
      'or-google__gemma-4-31b-it:free': [sample]
    });

    expect(updated[0].metrics.inferenceSamples).toHaveLength(1);
    expect(updated[0].metrics.ttftMs).toBe(1764);
  });

  it('derives the listing from the sample\'s own id when it carries no upstream id', () => {
    const sample = {
      ...serverSample('2026-12-02T13:09:29.792Z', 1764),
      modelId: 'or-google__gemma-4-31b-it:free',
      upstreamModelId: undefined
    };

    const updated = applyServerInferenceHistory([freeVariantRow()], {
      'or-google__gemma-4-31b-it:free': [sample]
    });

    expect(updated[0].metrics.inferenceSamples).toHaveLength(1);
  });

  it('does not attach a listing to a row that names a different one', () => {
    const sample = {
      ...serverSample('2026-12-02T13:09:29.792Z', 1764),
      modelId: 'or-google__gemma-4-26b-a4b-it:free',
      upstreamModelId: 'google/gemma-4-26b-a4b-it:free'
    };

    const updated = applyServerInferenceHistory([freeVariantRow()], {
      'or-google__gemma-4-26b-a4b-it:free': [sample]
    });

    expect(updated[0].metrics.inferenceSamples ?? []).toHaveLength(0);
  });

  it('does not draw the same sample twice when both names match', () => {
    const sample = {
      ...serverSample('2026-12-02T13:09:29.792Z', 1764),
      modelId: 'or-google__gemma-4-31b-it:free',
      upstreamModelId: 'google/gemma-4-31b-it:free'
    };

    const updated = applyServerInferenceHistory([freeVariantRow()], {
      'or-google__gemma-4-31b-it:free': [sample],
      'or-google__gemma-4-31b-it': [sample]
    });

    expect(updated[0].metrics.inferenceSamples).toHaveLength(1);
  });
});

describe('summarising what the server measured', () => {  it('names each listing, with how many readings it holds and its newest figures', () => {
    const summary = summariseServerMeasurements({
      'groq-gpt-oss-120b': [
        serverSample('2026-12-01T06:00:00.000Z', 700),
        serverSample('2026-12-02T06:00:00.000Z', 666)
      ],
      'gemini-2.5-flash': [serverSample('2026-12-01T12:00:00.000Z', 4424)]
    });

    expect(summary).toHaveLength(2);
    // Newest first: the reading a reader would look for is the most recent one.
    expect(summary[0].id).toBe('groq-gpt-oss-120b');
    expect(summary[0].readings).toBe(2);
    expect(summary[0].latestTtftMs).toBe(666);
    expect(summary[0].latestTokensPerSec).toBe(42);
    expect(summary[1].id).toBe('gemini-2.5-flash');
  });

  it('keeps a null rate as null, because "not observable" is an answer', () => {
    const buffered = { ...serverSample('2026-12-02T06:00:00.000Z', 800), tokensPerSec: null };
    const summary = summariseServerMeasurements({ 'groq-gpt-oss-120b': [buffered] });
    expect(summary[0].latestTokensPerSec).toBeNull();
    expect(summary[0].latestTtftMs).toBe(800);
  });

  it('is empty when the server measured nothing', () => {
    expect(summariseServerMeasurements({})).toEqual([]);
    expect(summariseServerMeasurements({ 'a': [] })).toEqual([]);
  });
});

describe('reading the server response', () => {
  it('returns an empty map when the server is not there', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    try {
      expect(await fetchInferenceHistory()).toEqual({});
    } finally {
      globalThis.fetch = original;
    }
  });

  it('drops a sample it cannot parse rather than repairing it', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          ok: true,
          samples: {
            'groq-gpt-oss-120b': [
              { at: '2026-11-28T06:00:00.000Z', ttftMs: 870, totalMs: 1500, outputTokens: 64 },
              { at: '2026-11-28T06:00:00.000Z', ttftMs: 0, totalMs: 1500, outputTokens: 64 },
              { at: 'not a date', ttftMs: 800, totalMs: 1500, outputTokens: 64 }
            ]
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )) as typeof fetch;
    try {
      const history = await fetchInferenceHistory();
      expect(history['groq-gpt-oss-120b']).toHaveLength(1);
      expect(history['groq-gpt-oss-120b'][0].source).toBe('server');
    } finally {
      globalThis.fetch = original;
    }
  });

  it('keeps a null speed, because it is a real answer', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          ok: true,
          samples: {
            'groq-gpt-oss-120b': [
              { at: '2026-11-28T06:00:00.000Z', ttftMs: 870, totalMs: 1500, outputTokens: 64, tokensPerSec: null }
            ]
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )) as typeof fetch;
    try {
      const history = await fetchInferenceHistory();
      expect(history['groq-gpt-oss-120b'][0].tokensPerSec).toBeNull();
    } finally {
      globalThis.fetch = original;
    }
  });
});
