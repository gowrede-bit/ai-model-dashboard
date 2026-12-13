import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { afterAll, beforeEach, describe, it } from 'vitest';

import { clearCatalogueCache } from './catalogue.mjs';
import { createToolRoutes } from './toolsPage.mjs';

const CATALOGUE = {
  generatedAt: '2026-12-01T00:00:00.000Z',
  entries: [
    { id: 'cheap-coder', name: 'Cheap Coder', shortName: 'Cheap', provider: 'Alpha', providerId: 'alpha', category: 'coding', lifecycle: 'active', inputPerMillion: 0.2, outputPerMillion: 0.8, contextWindow: 100000, freeTier: true },
    { id: 'pricey-chat', name: 'Pricey Chat', shortName: 'Pricey', provider: 'Beta', providerId: 'beta', category: 'chat', lifecycle: 'active', inputPerMillion: 10, outputPerMillion: 30, contextWindow: 200000, freeTier: false }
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
  return { method: 'GET', url, headers: { host: 'tools.example.test' }, socket: { remoteAddress: '127.0.0.1' } };
}

describe('Model Finder and Cost Planner pages', () => {
  let rootDir;
  let handler;

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'modelpulse-tools-'));
    await mkdir(join(rootDir, 'server', 'data'), { recursive: true });
    await writeFile(join(rootDir, 'server', 'data', 'assistant-catalogue.json'), JSON.stringify(CATALOGUE));
    clearCatalogueCache();
    handler = createToolRoutes({ rootDir });
  });

  afterAll(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  it('finds a shortlist and explains each row', async () => {
    const found = response();
    await handler(request('/find.json?task=coding&budget=1'), found);
    const payload = JSON.parse(found.body);
    assert.equal(payload.results.length, 1);
    assert.equal(payload.results[0].id, 'cheap-coder');
    assert.match(payload.results[0].reason, /coding work/);
    assert.match(payload.results[0].reason, /free tier/);

    const html = response();
    await handler(request('/find?task=coding'), html);
    assert.equal(html.status, 200);
    assert.match(html.body, /Cheap Coder/);
  });

  it('estimates cost from published rates and states the assumptions', async () => {
    const estimate = response();
    await handler(request('/cost.json?model=cheap-coder&requests=1000&input=1000&output=500&days=30'), estimate);
    const payload = JSON.parse(estimate.body);
    assert.equal(payload.resolved, 'cheap-coder');
    // 30M input at $0.20/M = $6; 15M output at $0.80/M = $12.
    assert.equal(payload.estimate.inputCost, 6);
    assert.equal(payload.estimate.outputCost, 12);
    assert.equal(payload.estimate.total, 18);
    assert.match(payload.estimate.assumptions.cachedInputPricedAt, /standard input rate/);
  });
});