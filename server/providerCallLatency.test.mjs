import { describe, expect, it } from 'vitest';

import {
  buildProviderCallLatency,
  median,
  percentile,
  providerCallLatencyFor,
  providerCallLatencyObject
} from './providerCallLatency.mjs';

/**
 * The provider-level real-call figures.
 *
 * The thing this has to get right: a time to first token belongs to a **model**, and a
 * provider-level aggregate is only honest when it says which models it covers. So the module
 * publishes the model list with every aggregate, and publishes **nothing** at all when there is
 * no evidence.
 */
const NOW = Date.parse('2026-12-14T12:00:00.000Z');

function sample(at, ttftMs, extra = {}) {
  return { at, ttftMs, totalMs: ttftMs + 200, tokensPerSec: 50, costUsd: 0.001, ...extra };
}

describe('the percentiles', () => {
  it('uses nearest rank and refuses an empty set', () => {
    expect(percentile([], 95)).toBeNull();
    expect(percentile([10, 20, 30, 40], 50)).toBe(20);
    expect(percentile([10, 20, 30, 40], 95)).toBe(40);
    expect(median([5, 1, 3])).toBe(3);
  });
});

describe('the provider-level real-call figures', () => {
  it('publishes nothing for a provider with no calls', () => {
    const out = buildProviderCallLatency({}, { now: NOW });
    expect(out.size).toBe(0);
  });

  it('publishes the aggregate and the model list together', () => {
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai' }),
          sample('2026-12-14T11:00:00.000Z', 500, { providerId: 'openai' }),
          sample('2026-12-14T11:30:00.000Z', 600, { providerId: 'openai' })
        ],
        'claude-haiku': [
          sample('2026-12-14T10:30:00.000Z', 900, { providerId: 'anthropic' }),
          sample('2026-12-14T11:30:00.000Z', 1000, { providerId: 'anthropic' })
        ]
      },
      { now: NOW, nameOf: (id) => id.toUpperCase() }
    );

    const openai = out.get('openai');
    expect(openai.basis).toBe('real_calls');
    expect(openai.samples).toBe(3);
    expect(openai.models).toBe(1);
    expect(openai.medianTtftMs).toBe(500);
    expect(openai.p95TtftMs).toBe(600);
    expect(openai.perModel[0].modelId).toBe('gpt-4o-mini');
    expect(openai.perModel[0].shortName).toBe('GPT-4O-MINI');
    // The cost of the site's own measurements travels with the figure.
    expect(openai.costUsd).toBeCloseTo(0.003, 6);

    // Two samples: the aggregate is absent, and the per-model figures stand on their own.
    const anthropic = out.get('anthropic');
    expect(anthropic.samples).toBe(2);
    expect(anthropic.medianTtftMs).toBeNull();
    // Nearest rank, the same convention the server's percentile uses: with two readings the
    // median is the lower of them.
    expect(anthropic.perModel[0].medianTtftMs).toBe(900);
  });

  it('separates providers by the serving provider, not by the model', () => {
    // An Anthropic model served through OpenRouter is an OpenRouter measurement. Calling it an
    // Anthropic one would put another provider's front door in the number.
    const out = buildProviderCallLatency(
      {
        'claude-haiku': [
          sample('2026-12-14T10:00:00.000Z', 800, { providerId: 'openrouter' }),
          sample('2026-12-14T10:30:00.000Z', 820, { providerId: 'openrouter' }),
          sample('2026-12-14T11:00:00.000Z', 840, { providerId: 'openrouter' })
        ]
      },
      { now: NOW }
    );

    expect(out.has('openrouter')).toBe(true);
    expect(out.has('anthropic')).toBe(false);
  });

  it('ignores calls older than the window', () => {
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-01T10:00:00.000Z', 100, { providerId: 'openai' }),
          sample('2026-12-02T10:00:00.000Z', 100, { providerId: 'openai' }),
          sample('2026-12-03T10:00:00.000Z', 100, { providerId: 'openai' })
        ]
      },
      { now: NOW, windowDays: 7 }
    );

    expect(out.size).toBe(0);
  });

  it('ignores a sample with no time to first token', () => {
    // A failed call produces no sample at all, and a sample without a first token is not one.
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai' }),
          { at: '2026-12-14T10:05:00.000Z', ttftMs: null, providerId: 'openai' }
        ]
      },
      { now: NOW }
    );

    expect(out.get('openai').samples).toBe(1);
  });

  it('lists the slowest model first, because that is the one a caller waits for', () => {
    const out = buildProviderCallLatency(
      {
        fast: [sample('2026-12-14T10:00:00.000Z', 200, { providerId: 'p' })],
        slow: [sample('2026-12-14T10:00:00.000Z', 2000, { providerId: 'p' })]
      },
      { now: NOW }
    );

    const models = out.get('p').perModel;
    expect(models[0].modelId).toBe('slow');
    expect(models[1].modelId).toBe('fast');
  });

  it('leaves out the calls after the end of the window', () => {
    // The keyless surfaces publish the previous build: the window ends at the start of today,
    // so today's calls stay behind the key.
    const midnight = Date.parse('2026-12-14T00:00:00.000Z');
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-13T10:00:00.000Z', 400, { providerId: 'openai' }),
          sample('2026-12-13T11:00:00.000Z', 500, { providerId: 'openai' }),
          sample('2026-12-13T12:00:00.000Z', 600, { providerId: 'openai' }),
          sample('2026-12-14T09:00:00.000Z', 700, { providerId: 'openai' })
        ]
      },
      { now: midnight, until: midnight }
    );

    const openai = out.get('openai');
    expect(openai.samples).toBe(3);
    expect(openai.medianTtftMs).toBe(500);
    expect(openai.newestAt).toBe('2026-12-13T12:00:00.000Z');
  });

  it('counts a call made on a free allowance as costing nothing', () => {    // A free call has no cost, so the sum is the cash that left the account — not the list price
    // of tokens nobody paid for.
    const out = buildProviderCallLatency(
      {
        free: [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openrouter', costUsd: null }),
          sample('2026-12-14T11:00:00.000Z', 500, { providerId: 'openrouter', costUsd: null }),
          sample('2026-12-14T12:00:00.000Z', 600, { providerId: 'openrouter', costUsd: null })
        ],
        paid: [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai', costUsd: 0.002 })
        ]
      },
      { now: NOW }
    );

    expect(out.get('openrouter').costUsd).toBe(0);
    expect(out.get('openai').costUsd).toBeCloseTo(0.002, 6);
  });

  it('compares the call with the front door, over the same window', () => {
    // The site's own **first** request to the same provider: the one that opened the connection.
    // The real call opened a connection too, so the two are the same kind of measurement and the
    // difference between them is the part a developer waits for that answering the door does not
    // cover.
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai' }),
          sample('2026-12-14T11:00:00.000Z', 500, { providerId: 'openai' }),
          sample('2026-12-14T12:00:00.000Z', 600, { providerId: 'openai' })
        ]
      },
      { now: NOW, requestTimes: { openai: [180, 200, 220] } }
    );

    const openai = out.get('openai');
    expect(openai.request.basis).toBe('first_request');
    expect(openai.request.medianMs).toBe(200);
    expect(openai.request.samples).toBe(3);
    // 500ms of calls against a 200ms request.
    expect(openai.request.differenceMs).toBe(300);
  });

  it('has no comparison when the provider has no request readings, or too few calls', () => {
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai' }),
          sample('2026-12-14T11:00:00.000Z', 500, { providerId: 'openai' }),
          sample('2026-12-14T12:00:00.000Z', 600, { providerId: 'openai' })
        ]
      },
      { now: NOW }
    );
    // No request readings: there is nothing to compare against.
    expect(out.get('openai').request.medianMs).toBeNull();
    expect(out.get('openai').request.differenceMs).toBeNull();

    const thin = buildProviderCallLatency(
      {
        'gpt-4o-mini': [sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai' })]
      },
      { now: NOW, requestTimes: { openai: [180, 200, 220] } }
    );
    // One call is not an aggregate, so there is no comparison either.
    expect(thin.get('openai').medianTtftMs).toBeNull();
    expect(thin.get('openai').request.differenceMs).toBeNull();
  });
});

describe('the payload helpers', () => {
  it('turns the figures into an object, because a Map serialises to nothing', () => {
    const out = buildProviderCallLatency(
      {
        'gpt-4o-mini': [
          sample('2026-12-14T10:00:00.000Z', 400, { providerId: 'openai' }),
          sample('2026-12-14T11:00:00.000Z', 500, { providerId: 'openai' }),
          sample('2026-12-14T12:00:00.000Z', 600, { providerId: 'openai' })
        ]
      },
      { now: NOW }
    );

    const object = providerCallLatencyObject(out);
    expect(Object.keys(object)).toEqual(['openai']);
    expect(object.openai.medianTtftMs).toBe(500);
    // The thing that would have emptied the payload silently.
    expect(JSON.parse(JSON.stringify(object)).openai.medianTtftMs).toBe(500);
  });

  it('gives one provider its figure, and nothing at all when there is no evidence', () => {
    const figures = { openai: { providerId: 'openai', basis: 'real_calls' } };
    expect(providerCallLatencyFor(figures, 'openai').basis).toBe('real_calls');
    // A provider with no real calls gets no figure — never the request time wearing this label.
    expect(providerCallLatencyFor(figures, 'anthropic')).toBeNull();
    expect(providerCallLatencyFor(null, 'openai')).toBeNull();
  });
});
