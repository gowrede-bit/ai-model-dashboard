import { describe, it, expect, beforeEach, afterEach, beforeAll } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

import { AuthStore } from './cloud/store.mjs';
import { createDataApiRoutes } from './dataApi.mjs';
import { createSnapshotStore } from './cloud/statusSnapshots.mjs';

/**
 * The public data API, against real SQLite and the real status store.
 *
 * Every endpoint requires an API key. Free users are gated at 403; Pro users get data.
 */

const PEPPER = 'test-pepper-do-not-use-in-production';

function makeHarness(clock, extra = {}) {
  const dbPath = ':memory:';
  const db = new DatabaseSync(dbPath);
  const store = new AuthStore(db, { pepper: PEPPER, now: () => clock.now });

  // Create an in-memory status snapshot store for status-history tests.
  const snapshots = createSnapshotStore(db);

  const handleRequest = createDataApiRoutes({ store, snapshots, priceIndex: priceIndexFixture, ...extra });

  return { db, store, snapshots, handleRequest };
}

function fakeReq(method, path, headers = {}) {
  return {
    method,
    url: path,
    headers
  };
}

function fakeRes() {
  const chunks = [];
  let status = 200;
  const headers = {};
  return {
    writeHead(s, h) {
      status = s;
      Object.assign(headers, h);
    },
    end(body) {
      chunks.push(typeof body === 'string' ? Buffer.from(body, 'utf8') : body);
    },
    get status() {
      return status;
    },
    get headers() {
      return headers;
    },
    get body() {
      return Buffer.concat(chunks).toString('utf8');
    },
    get json() {
      return JSON.parse(this.body);
    }
  };
}

const clock = { now: Date.parse('2026-10-17T10:00:00.000Z') };

beforeEach(() => {
  clock.now = Date.parse('2026-10-17T10:00:00.000Z');
});

afterEach(() => {
  // Nothing persistent to clean up — :memory: database dies with the test.
});

describe('data API authentication', () => {
  it('rejects a request with no Authorization header', async () => {
    const { handleRequest } = makeHarness(clock);
    const req = fakeReq('GET', '/auth-api/data/price-history');
    const res = fakeRes();
    const handled = await handleRequest(req, res);
    expect(handled).toBe(true);
    expect(res.status).toBe(401);
    expect(res.json.code).toBe('unauthenticated');
  });

  it('rejects a malformed Authorization header', async () => {
    const { handleRequest } = makeHarness(clock);
    const req = fakeReq('GET', '/auth-api/data/price-history', { authorization: 'NotBearer key' });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(401);
  });

  it('rejects an unknown API key', async () => {
    const { handleRequest } = makeHarness(clock);
    const req = fakeReq('GET', '/auth-api/data/price-history', { authorization: 'Bearer unknown-key' });

    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(401);
  });

  it('rejects a revoked API key', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Revoked' });
    store.revokeApiKey({ userId: user.id, keyId: store.db.prepare('SELECT id FROM api_keys').get().id });

const req = fakeReq('GET', '/auth-api/data/price-history', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(401);
  });
});

/**
 * The price index these tests answer from, built in memory and injected.
 *
 * It used to be written to `src/data/priceIndexData.json` — a file the repository tracks and the
 * site publishes from — which meant every run of this suite replaced the real index with a
 * reduced one: the projection here has no catalogue-only list and no ledger block, so the file
 * the data API was about to serve (and the page reads) lost them silently, and the next `git
 * status` showed a modified data file that no-one had touched. Nothing failed; the published
 * numbers were just quietly poorer.
 *
 * So the data is handed to the route factory instead of being written next to it, and this test
 * never has a reason to open the repository's own data for writing.
 */
let priceIndexFixture = null;

async function seedPriceIndex() {
  if (priceIndexFixture) return priceIndexFixture;
  const { priceIndex } = await import('../src/services/priceIndex.ts');
  const { REGISTRY_SNAPSHOT } = await import('../src/data/registrySnapshot.ts');
  priceIndexFixture = priceIndex(REGISTRY_SNAPSHOT, { limit: 10 });
  return priceIndexFixture;
}

beforeAll(async () => {
  await seedPriceIndex();
});

  describe('entitlements', () => {
  it('403s a free user on price history', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Free key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/price-history', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(403);
    expect(res.json.code).toBe('entitlement_required');
  });

  it('403s a free user on export', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Free key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/export?type=price-history&format=csv', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(403);
  });

  it('lets a Pro user access price history', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    const { key } = store.createApiKey({ userId: user.id, name: 'Pro key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/price-history', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(200);
    expect(res.json.ok).toBe(true);
    expect(res.json.history).toBeDefined();
    expect(Array.isArray(res.json.history)).toBe(true);
  });

  it('answers 503 when the price index has not been generated, without unlinking the real file', async () => {
    // Before the index was injectable, the only way to reach this branch was to delete or fail to
    // build `src/data/priceIndexData.json` — the repository's own published data — from inside a
    // test. So the branch was never covered, and the file spent the whole suite at the mercy of
    // whatever the test did to it.
    const { store, handleRequest } = makeHarness(clock, { priceIndex: null });
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    const { key } = store.createApiKey({ userId: user.id, name: 'Pro key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/price-history', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(503);
    expect(res.json.code).toBe('data_unavailable');
  });

  it('lets a Pro user access status history', async () => {
    const { store, snapshots, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    // Record a status row so there is something to read.
    snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 100, detail: 'ok' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Pro key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/status-history', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(200);
    expect(res.json.ok).toBe(true);
    expect(res.json.providers).toBeDefined();
    expect(res.json.providers.openai).toBeDefined();
    expect(res.json.providers.openai[0].status).toBe('operational');
  });

  it('lets a Pro user export price history as CSV', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    const { key } = store.createApiKey({ userId: user.id, name: 'Export key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/export?type=price-history&format=csv', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('attachment');
    expect(res.body).toContain('day,up,down');
  });

  it('lets a Pro user export the whole catalogue as CSV', async () => {
    // The catalogue is the one dataset the site holds that no page hands over in bulk: 500+ models
    // with a price per million, a context window and a lifecycle. Injected here so the test does
    // not depend on a build artifact that only exists after `npm run build:assistant-index`.
    const catalogue = {
      generatedAt: '2026-10-25T00:00:00.000Z',
      entries: [
        {
          id: 'gpt-5-4',
          name: 'GPT-5.4',
          provider: 'openai',
          servingProvider: 'openai',
          category: 'frontier',
          contextWindow: 400000,
          inputPerMillion: 1.25,
          outputPerMillion: 10,
          priceSource: 'reference',
          lifecycle: 'active',
          freeTierType: 'Freemium / Paid',
          releaseDate: '2026-09-01',
          officialDocUrl: 'https://platform.openai.com/docs/models'
        }
      ]
    };

    const { store, handleRequest } = makeHarness(clock, { catalogue });
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    const { key } = store.createApiKey({ userId: user.id, name: 'Catalogue key' });

    const req = fakeReq('GET', '/auth-api/data/export?type=catalogue&format=csv', {
      authorization: `Bearer ${key}`
    });
    const res = fakeRes();
    await handleRequest(req, res);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('modelpulse-catalogue');
    expect(res.body).toContain('id,name,provider');
    expect(res.body).toContain('gpt-5-4');
    expect(res.body).toContain('400000');
    // The price source travels with the price, so a spreadsheet cell can be traced back.
    expect(res.body).toContain('reference');
  });

  it('refuses the catalogue export to a free account, like every other export', async () => {
    const { store, handleRequest } = makeHarness(clock, { catalogue: { entries: [] } });
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Free key' });

    const req = fakeReq('GET', '/auth-api/data/export?type=catalogue&format=csv', {
      authorization: `Bearer ${key}`
    });
    const res = fakeRes();
    await handleRequest(req, res);

    expect(res.status).toBe(403);
    expect(res.json.code).toBe('entitlement_required');
  });

  it('lets a Pro user export status history as JSON', async () => {
    const { store, snapshots, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    snapshots.record({ providerId: 'groq', status: 'degraded', latencyMs: 400, detail: 'slow' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Export key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/export?type=status-history&format=json', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/json');
    const parsed = res.json;
    expect(parsed.historyDays).toBe(365);
    // The export is a flat list of rows; find the groq row.
    const groqRow = parsed.providers.find((r) => r.provider_id === 'groq');
    expect(groqRow).toBeDefined();
    expect(groqRow.status).toBe('degraded');
  });

  it('rejects a bad export type', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    const { key } = store.createApiKey({ userId: user.id, name: 'Pro key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/export?type=invalid&format=csv', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(400);
  });

  it('limits history to the plan entitlement', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    // Pro users get 365 days. Asking for 730 is rejected.
    const { key } = store.createApiKey({ userId: user.id, name: 'Pro key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/status-history?days=730', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    await handleRequest(req, res);
    expect(res.status).toBe(400);
    expect(res.json.code).toBe('bad_days');
  });
});

describe('unknown paths', () => {
  it('404s on an unknown data API path', async () => {
    const { store, handleRequest } = makeHarness(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    const { key } = store.createApiKey({ userId: user.id, name: 'Pro key' });

    const _keyHash = createHash('sha256').update(key).digest('hex');
    const req = fakeReq('GET', '/auth-api/data/does-not-exist', { authorization: `Bearer ${key}` });
    const res = fakeRes();
    const handled = await handleRequest(req, res);
    expect(handled).toBe(true);
    expect(res.status).toBe(404);
    expect(res.json.code).toBe('unknown_endpoint');
  });
});
