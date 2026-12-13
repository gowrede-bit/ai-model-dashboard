import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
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
  const snapshots = {
    latest: () => new Map([['alpha', { status: 'operational', day: '2026-12-12' }]]),
    history: () => new Map(),
    recordingSince: () => '2026-12-01'
  };
  const statusIndex = { providers: [{ id: 'alpha', name: 'Alpha', statusPageUrl: null }] };

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'modelpulse-public-api-'));
    await mkdir(join(rootDir, 'server', 'data'), { recursive: true });
    await writeFile(join(rootDir, 'server', 'data', 'assistant-catalogue.json'), JSON.stringify(CATALOGUE));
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
});