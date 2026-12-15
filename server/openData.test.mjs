import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { afterAll, beforeEach, describe, it } from 'vitest';

import { clearCatalogueCache } from './catalogue.mjs';
import { createOpenDataRoutes } from './openData.mjs';

/**
 * The open-data routes.
 *
 * Two things are being guarded here. The first is the **licence**: the data is published under
 * CC BY 4.0, so every payload says so and points at the licence — a copy that carries the credit
 * is the whole point of an open grant. The second is the **delay**: the catalogue is current,
 * because it is public fact, and the feed is one build behind, because the live half of the
 * product is what the subscription is for.
 */

const CATALOGUE = {
  generatedAt: '2026-12-13T00:00:00.000Z',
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
      outputPerMillion: 2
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

function request(url) {
  return { method: 'GET', url, headers: { host: 'data.example.test' }, socket: { remoteAddress: '127.0.0.1' } };
}

describe('open data', () => {
  let rootDir;
  let handler;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const snapshots = {
    latest: () => new Map([['alpha', { status: 'operational', day: today }]]),
    history: () => new Map([['alpha', [{ status: 'operational', day: yesterday }]]]),
    recordingSince: () => '2026-12-01'
  };
  const statusIndex = { providers: [{ id: 'alpha', name: 'Alpha', statusPageUrl: null }] };
  const stacks = { listPublicStacks: () => [] };

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'modelpulse-open-data-'));
    await mkdir(join(rootDir, 'server', 'data'), { recursive: true });
    await mkdir(join(rootDir, 'src', 'data'), { recursive: true });
    await writeFile(
      join(rootDir, 'server', 'data', 'assistant-catalogue.json'),
      JSON.stringify(CATALOGUE)
    );
    await writeFile(
      join(rootDir, 'src', 'data', 'priceIndexData.json'),
      JSON.stringify({ generatedAt: '2026-12-12', changes: 12, tracked: 2 })
    );
    clearCatalogueCache();
    handler = createOpenDataRoutes({ rootDir, snapshots, stacks, statusIndex });
  });

  afterAll(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  it('states the licence in the index and in every dataset', async () => {
    const index = response();
    await handler(request('/data'), index);
    const payload = JSON.parse(index.body);
    assert.equal(payload.attribution.license, 'CC BY 4.0');
    assert.match(payload.attribution.licenseUrl, /creativecommons\.org\/licenses\/by\/4\.0/);
    assert.equal(payload.freshness.catalogue, 'current — the catalogue is public fact');

    const catalogue = response();
    await handler(request('/data/catalogue.json'), catalogue);
    const cataloguePayload = JSON.parse(catalogue.body);
    assert.equal(cataloguePayload.attribution.license, 'CC BY 4.0');
    assert.equal(cataloguePayload.count, 1);

    const index2 = response();
    await handler(request('/data/price-index.json'), index2);
    assert.equal(JSON.parse(index2.body).attribution.license, 'CC BY 4.0');
  });

  it('publishes the catalogue current and the feed one build behind', async () => {
    const catalogue = response();
    await handler(request('/data/catalogue.json'), catalogue);
    assert.equal(JSON.parse(catalogue.body).generatedAt, CATALOGUE.generatedAt);

    const status = response();
    await handler(request('/data/status.json?days=30'), status);
    const statusPayload = JSON.parse(status.body);
    assert.equal(statusPayload.delayed, true);
    assert.equal(statusPayload.providers[0].current.day, yesterday);
  });

  /**
   * The real-call figures in the open data.
   *
   * The same rules as the rest of the feed: one build behind, licensed, and a provider with no
   * real calls gets no figure rather than a borrowed request time.
   */
  it('publishes the real-call figures with their basis, and only where there are calls', async () => {
    const figure = {
      providerId: 'alpha',
      basis: 'real_calls',
      samples: 3,
      models: 1,
      medianTtftMs: 420,
      p95TtftMs: 700,
      costUsd: 0.0021,
      perModel: [{ modelId: 'alpha-one', shortName: 'Alpha', samples: 3, medianTtftMs: 420 }]
    };
    const withCalls = createOpenDataRoutes({
      rootDir,
      snapshots,
      stacks,
      statusIndex,
      readCallLatency: async () => ({
        basis: 'real_calls',
        windowDays: 7,
        providers: [figure],
        byProvider: { alpha: figure }
      })
    });

    const status = response();
    await withCalls(request('/data/status.json?days=30'), status);
    const statusPayload = JSON.parse(status.body);
    assert.equal(statusPayload.providers[0].callLatency.basis, 'real_calls');
    assert.equal(statusPayload.providers[0].callLatency.medianTtftMs, 420);

    const dataset = response();
    await withCalls(request('/data/call-latency.json'), dataset);
    const payload = JSON.parse(dataset.body);
    assert.equal(payload.basis, 'real_calls');
    assert.equal(payload.count, 1);
    assert.equal(payload.providers[0].perModel[0].modelId, 'alpha-one');
    assert.equal(payload.attribution.license, 'CC BY 4.0');
    assert.equal(payload.delayed, true);

    const index = response();
    await withCalls(request('/data'), index);
    assert.equal(JSON.parse(index.body).datasets.callLatency, '/data/call-latency.json');
  });

  it('carries no call figure at all on a deployment that has made no real calls', async () => {
    const status = response();
    await handler(request('/data/status.json?days=30'), status);
    assert.equal(JSON.parse(status.body).providers[0].callLatency, null);

    const dataset = response();
    await handler(request('/data/call-latency.json'), dataset);
    const payload = JSON.parse(dataset.body);
    assert.equal(payload.count, 0);
    assert.deepEqual(payload.providers, []);
  });
});
