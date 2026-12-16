import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { createScorecardRoutes, renderScorecardsPage } from './scorecardPage.mjs';

/**
 * The scorecards page.
 *
 * The page's job is to report what was measured without borrowing one measurement for another.
 * The request columns are the provider's front door; the real-call columns are what a developer
 * waits for. They are never merged, and the real-call figure always names the models it covers.
 */
const INDEX = {
  providers: [
    { id: 'openai', name: 'OpenAI', statusPageUrl: 'https://openai.example/status' },
    { id: 'anthropic', name: 'Anthropic', statusPageUrl: null }
  ]
};

const CATALOGUE = {
  generatedAt: '2026-12-14T00:00:00.000Z',
  entries: [
    { id: 'gpt-4o-mini', name: 'OpenAI: GPT-4o mini', shortName: 'GPT-4o mini', providerId: 'openai' }
  ]
};

const CALL_FIGURE = {
  providerId: 'openai',
  basis: 'real_calls',
  samples: 3,
  models: 1,
  medianTtftMs: 420,
  p95TtftMs: 700,
  medianTotalMs: 900,
  medianTokensPerSec: 48,
  costUsd: 0.0021,
  // The front door the call knocked at: the site's own first request, over the same week.
  request: { basis: 'first_request', medianMs: 200, samples: 28, differenceMs: 220 },
  perModel: [
    { modelId: 'gpt-4o-mini', shortName: 'GPT-4o mini', samples: 3, medianTtftMs: 420, costUsd: 0.0021 }
  ]
};

function snapshots() {
  return {
    history: () =>
      new Map([
        ['openai', [{ day: '2026-12-13', status: 'operational', worstStatus: 'operational', latencyMs: 200 }]]
      ]),
    recordingSince: () => '2026-12-01'
  };
}

function response() {
  return {
    status: 0,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    writeHead(status, headers = {}) {
      this.status = status;
      this.headers = { ...this.headers, ...headers };
    },
    end(body = '') {
      this.body = String(body ?? '');
    }
  };
}

function request(url) {
  return { method: 'GET', url, headers: { host: 'cards.example.test' }, socket: { remoteAddress: '127.0.0.1' } };
}

describe('the scorecards page', () => {
  it('puts the request time and the real call in two columns', () => {
    const html = renderScorecardsPage({
      scorecards: [
        {
          id: 'openai',
          name: 'OpenAI',
          current: { day: '2026-12-13', state: 'operational', latencyMs: 200, warmLatencyMs: 198 },
          models: { total: 4, freeToStart: 1, retired: 1, deprecated: 0, deprecatedInWindow: 1 },
          reliability: { uptimePct: 100, measuredDays: 1, badDays: 0, medianLatencyMs: 200, p95LatencyMs: 210 },
          vantage: { vantage: 'one machine', source: 'the site', cadence: 'six-hourly', latency: 'warm request time' },
          callLatency: CALL_FIGURE
        },
        {
          id: 'anthropic',
          name: 'Anthropic',
          current: null,
          models: { total: 2, freeToStart: 0, retired: 0, deprecated: 0, deprecatedInWindow: 0 },
          reliability: { uptimePct: null, measuredDays: 0, badDays: 0, medianLatencyMs: null, p95LatencyMs: null },
          vantage: { vantage: 'one machine', source: 'the site', cadence: 'six-hourly', latency: 'warm request time' },
          callLatency: null
        }
      ],
      origin: 'https://cards.example.test'
    });

    assert.match(html, /Real call TTFT/);
    // The provider with no real calls says so, rather than borrowing the request figure.
    assert.match(html, /not measured/);
    assert.match(html, /What a real call feels like/);
    assert.match(html, /GPT-4o mini/);
    assert.match(html, /\$0\.0021/);
    // The comparison with the front door is computed and labelled.
    assert.match(html, /\+220ms/);
    assert.match(html, /against a 200ms request/);
  });

  it('carries the real-call figure into the JSON route', async () => {
    const handler = createScorecardRoutes({
      snapshots: snapshots(),
      statusIndex: INDEX,
      loadCatalogue: async () => CATALOGUE,
      readCallLatency: async () => ({ basis: 'real_calls', windowDays: 7, providers: [CALL_FIGURE], byProvider: { openai: CALL_FIGURE } })
    });

    const json = response();
    await handler(request('/scorecards.json'), json);
    assert.equal(json.status, 200);
    const payload = JSON.parse(json.body);
    const openai = payload.providers.find((provider) => provider.id === 'openai');
    assert.equal(openai.callLatency.basis, 'real_calls');
    assert.equal(openai.callLatency.medianTtftMs, 420);
    const anthropic = payload.providers.find((provider) => provider.id === 'anthropic');
    assert.equal(anthropic.callLatency, null);
  });

  it('leaves the cards without a call figure when the deployment has made no real calls', async () => {
    const handler = createScorecardRoutes({
      snapshots: snapshots(),
      statusIndex: INDEX,
      loadCatalogue: async () => CATALOGUE,
      readCallLatency: async () => null
    });

    const json = response();
    await handler(request('/scorecards.json'), json);
    const payload = JSON.parse(json.body);
    for (const provider of payload.providers) {
      assert.equal(provider.callLatency, null);
    }
  });
});
