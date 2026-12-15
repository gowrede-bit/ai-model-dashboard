import { mkdtemp, mkdir, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { afterAll, beforeEach, describe, it } from 'vitest';

import { clearCatalogueCache } from './catalogue.mjs';
import { createPublicApiRoutes } from './publicApi.mjs';
import { createBadgeRoutes } from './badges.mjs';

const CATALOGUE = {
  generatedAt: '2026-12-01T00:00:00.000Z',
  entries: [
    {
      id: 'alpha-one',
      name: 'Alpha One',
      shortName: 'Alpha',
      provider: 'Alpha',
      providerId: 'alpha',
      category: 'coding',
      lifecycle: 'active',
      inputPerMillion: 1,
      outputPerMillion: 2,
      contextWindow: 200000,
      freeTier: true,
      upstreamModelId: 'vendor/alpha-one'
    },
    {
      id: 'alpha-old',
      name: 'Alpha Old',
      shortName: 'Old',
      provider: 'Alpha',
      providerId: 'alpha',
      category: 'coding',
      lifecycle: 'retired',
      retiredAt: '2025-10-28',
      successorId: 'alpha-one',
      successorLabel: 'Alpha One',
      inputPerMillion: 3,
      outputPerMillion: 9
    },
    {
      id: 'beta-one',
      name: 'Beta One',
      shortName: 'Beta',
      provider: 'Beta',
      providerId: 'beta',
      category: 'chat',
      lifecycle: 'active',
      inputPerMillion: 5,
      outputPerMillion: 6
    }
  ]
};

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

function request(url, { method = 'GET', headers = {} } = {}) {
  return { method, url, headers: { host: 'api.example.test', ...headers }, socket: { remoteAddress: '127.0.0.1' } };
}

describe('public API v1 and badges', () => {
  let rootDir;
  let handler;
  let badges;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const snapshots = {
    // Alpha was measured yesterday; beta was measured today. The keyless surface publishes the
    // first and withholds the second.
    latest: () =>
      new Map([
        ['alpha', { status: 'operational', day: yesterday }],
        ['beta', { status: 'degraded', day: today }]
      ]),
    history: () => new Map([['alpha', [{ status: 'operational', day: yesterday }]]]),
    recordingSince: () => '2026-12-01'
  };
  const statusIndex = {
    providers: [
      { id: 'alpha', name: 'Alpha', statusPageUrl: null },
      { id: 'beta', name: 'Beta', statusPageUrl: null }
    ]
  };

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'modelpulse-public-api-'));
    await mkdir(join(rootDir, 'server', 'data'), { recursive: true });
    await mkdir(join(rootDir, 'src', 'data'), { recursive: true });
    await writeFile(join(rootDir, 'server', 'data', 'assistant-catalogue.json'), JSON.stringify(CATALOGUE));
    await writeFile(
      join(rootDir, 'src', 'data', 'priceIndexData.json'),
      JSON.stringify({ generatedAt: '2026-12-11', changes: 10, tracked: 3 })
    );
    clearCatalogueCache();
    handler = createPublicApiRoutes({ rootDir, snapshots, statusIndex });
    badges = createBadgeRoutes({ rootDir, snapshots });
  });

  afterAll(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  it('serves the catalogue, resolves upstream ids, and filters', async () => {
    const index = response();
    await handler(request('/api/v1'), index);
    assert.equal(index.status, 200);
    assert.equal(JSON.parse(index.body).version, 1);

    const list = response();
    await handler(request('/api/v1/models?provider=alpha&limit=10'), list);
    const payload = JSON.parse(list.body);
    assert.equal(payload.count, 2);
    assert.equal(payload.models[0].provider, 'Alpha');

    const one = response();
    await handler(request('/api/v1/models/vendor/alpha-one'), one);
    assert.equal(JSON.parse(one.body).model.id, 'alpha-one');
    assert.equal(JSON.parse(one.body).resolvedFrom, 'alias');

    const missing = response();
    await handler(request('/api/v1/models/nope'), missing);
    assert.equal(missing.status, 404);
  });

  it('serves provider scorecards and fallbacks computed by the shared engine', async () => {
    const provider = response();
    await handler(request('/api/v1/providers/alpha'), provider);
    const payload = JSON.parse(provider.body);
    assert.equal(payload.provider.models.total, 2);
    assert.equal(payload.models.length, 2);

    const fallback = response();
    await handler(request('/api/v1/fallback/alpha-old'), fallback);
    const plan = JSON.parse(fallback.body);
    assert.equal(plan.risk, 'retired');
    assert.equal(plan.alternatives[0].id, 'alpha-one');
    assert.equal(plan.alternatives[0].reason, 'publisher-named replacement');
  });

  it('answers conditional requests with 304 and sets CORS', async () => {
    const first = response();
    await handler(request('/api/v1/models'), first);
    const etag = first.headers.etag;
    assert.ok(etag);
    assert.equal(first.headers['access-control-allow-origin'], '*');

    const second = response();
    await handler(request('/api/v1/models', { headers: { 'if-none-match': etag } }), second);
    assert.equal(second.status, 304);
  });

  it('states the licence in every response', async () => {
    const index = response();
    await handler(request('/api/v1'), index);
    const payload = JSON.parse(index.body);
    assert.equal(payload.attribution.license, 'CC BY 4.0');
    assert.match(payload.attribution.licenseUrl, /creativecommons\.org\/licenses\/by\/4\.0/);
  });

  it('renders model and provider badges with a backlink', async () => {
    const model = response();
    await badges(request('/badge/model/alpha-one.svg'), model);
    assert.equal(model.status, 200);
    assert.match(model.body, /<svg/);
    assert.match(model.body, /aimodeldashboard\.com\/models\/alpha-one/);

    const provider = response();
    await badges(request('/badge/provider/alpha.svg'), provider);
    assert.equal(provider.status, 200);
    assert.match(provider.body, /operational/);
  });

  /**
   * The keyless surface is one build behind. The live feed is what the Pro plan sells, so
   * today's reading is not published here — and it is not replaced with a guess either: a
   * provider measured only today has no published state, which is `unknown`, not `degraded`.
   */
  it('does not publish today’s reading', async () => {
    const status = response();
    await handler(request('/api/v1/status?days=30'), status);
    const payload = JSON.parse(status.body);
    assert.equal(payload.delayed, true);

    const alpha = payload.providers.find((provider) => provider.id === 'alpha');
    const beta = payload.providers.find((provider) => provider.id === 'beta');
    assert.equal(alpha.current.status, 'operational');
    assert.equal(alpha.current.day, yesterday);
    assert.equal(beta.current, null);

    const badge = response();
    await badges(request('/badge/provider/beta.svg'), badge);
    assert.equal(badge.status, 200);
    assert.doesNotMatch(badge.body, /degraded/);
  });

  it('publishes the price index one build behind', async () => {
    const path = join(rootDir, 'src', 'data', 'priceIndexData.json');

    const first = response();
    await handler(request('/api/v1/price-index'), first);
    const firstPayload = JSON.parse(first.body);
    assert.equal(firstPayload.changes, 10);
    assert.equal(firstPayload.delayed, false);

    // A new build lands: the public copy is still the previous one.
    await writeFile(path, JSON.stringify({ generatedAt: '2026-12-12', changes: 99, tracked: 3 }));
    const future = new Date(Date.now() + 5_000);
    await utimes(path, future, future);

    const second = response();
    await handler(request('/api/v1/price-index'), second);
    const secondPayload = JSON.parse(second.body);
    assert.equal(secondPayload.changes, 10);
    assert.equal(secondPayload.generatedAt, '2026-12-11');
    assert.equal(secondPayload.delayed, true);
    assert.ok(secondPayload.asOf);
  });

  /**
   * The provider-level real-call figures on the keyless surface.
   *
   * The request time is the provider's front door; this is the wait a developer feels. It
   * carries its basis, the models it covers and what the calls cost — and a provider with no
   * real calls gets no figure at all rather than a borrowed request time.
   */
  it('publishes the real-call figures with their basis, and only for providers that have them', async () => {
    const withCalls = createPublicApiRoutes({
      rootDir,
      snapshots,
      statusIndex,
      readCallLatency: async () => ({
        basis: 'real_calls',
        windowDays: 7,
        providers: [
          {
            providerId: 'alpha',
            basis: 'real_calls',
            samples: 3,
            models: 1,
            medianTtftMs: 420,
            p95TtftMs: 700,
            costUsd: 0.0021,
            perModel: [{ modelId: 'alpha-one', shortName: 'Alpha', samples: 3, medianTtftMs: 420 }]
          }
        ],
        byProvider: {
          alpha: {
            providerId: 'alpha',
            basis: 'real_calls',
            samples: 3,
            models: 1,
            medianTtftMs: 420,
            p95TtftMs: 700,
            costUsd: 0.0021,
            perModel: [{ modelId: 'alpha-one', shortName: 'Alpha', samples: 3, medianTtftMs: 420 }]
          }
        }
      })
    });

    const providers = response();
    await withCalls(request('/api/v1/providers'), providers);
    const list = JSON.parse(providers.body).providers;
    const alpha = list.find((provider) => provider.id === 'alpha');
    assert.equal(alpha.callLatency.basis, 'real_calls');
    assert.equal(alpha.callLatency.medianTtftMs, 420);
    assert.equal(alpha.callLatency.perModel[0].modelId, 'alpha-one');
    // A provider with no real calls: no figure, not a request time in disguise.
    assert.equal(list.find((provider) => provider.id === 'beta').callLatency, null);

    const one = response();
    await withCalls(request('/api/v1/providers/alpha'), one);
    assert.equal(JSON.parse(one.body).provider.callLatency.medianTtftMs, 420);

    const status = response();
    await withCalls(request('/api/v1/status?days=30'), status);
    const statusPayload = JSON.parse(status.body);
    assert.equal(statusPayload.callLatency.basis, 'real_calls');
    assert.equal(statusPayload.callLatency.windowDays, 7);
    assert.equal(statusPayload.callLatency.providers.length, 1);
    const statusAlpha = statusPayload.providers.find((provider) => provider.id === 'alpha');
    assert.equal(statusAlpha.callLatency.medianTtftMs, 420);
    assert.equal(statusPayload.providers.find((provider) => provider.id === 'beta').callLatency, null);
  });

  it('carries no call figure at all on a deployment that has made no real calls', async () => {
    const status = response();
    await handler(request('/api/v1/status?days=30'), status);
    const payload = JSON.parse(status.body);
    assert.equal(payload.callLatency.basis, 'real_calls');
    assert.deepEqual(payload.callLatency.providers, []);
    assert.equal(payload.providers.find((provider) => provider.id === 'alpha').callLatency, null);
  });
});