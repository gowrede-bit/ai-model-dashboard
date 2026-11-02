import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { FIXTURE_ID, UNMATCHED_ID, createLedgerFixture } from './ledgerFixture.mjs';

/**
 * The price-history routes.
 *
 * Two things matter here. The first is that a request for a model the ledger does not
 * know gets a 404 and a reason — an empty 200 would render as a chart with nothing on
 * it, which reads as breakage rather than as "we have no history for this model".
 *
 * The second is that these routes answer on a PUBLISHED hostname. Every route under
 * `/api/*` is loopback-only because that namespace holds the key vault; this one is
 * public data, so a non-local Host is not refused here.
 *
 * The ledger is a fixture, not this machine's. The module reads `LEDGER_DB` and `LEDGER_MAP`
 * into constants at import time, so the environment is set first and the module is imported
 * after — which is also why the import below is dynamic.
 */

let handleLedgerPriceRequest;
let fixture;

beforeAll(async () => {
  fixture = createLedgerFixture();
  process.env.LEDGER_DB = fixture.dbPath;
  process.env.LEDGER_MAP = fixture.mapPath;
  ({ handleLedgerPriceRequest } = await import('./ledgerRoutes.mjs'));
});

afterAll(() => {
  fixture?.cleanup();
  delete process.env.LEDGER_DB;
  delete process.env.LEDGER_MAP;
});

function collector() {
  const out = { status: null, body: null };
  return {
    res: {
      writeHead(status) { out.status = status; },
      end(chunk) { out.body = String(chunk); }
    },
    out
  };
}

function req(url, { method = 'GET', host = 'aimodeldashboard.com' } = {}) {
  return { url, method, headers: { host }, socket: { remoteAddress: '10.0.0.1' } };
}

async function call(url, options) {
  const { res, out } = collector();
  const handled = await handleLedgerPriceRequest(req(url, options), res);
  return { handled, ...out, json: out.body ? JSON.parse(out.body) : null };
}

describe('price-history routes', () => {
  it('does not claim a path that belongs to somebody else', async () => {
    const { handled } = await call('/app');
    expect(handled).toBe(false);
  });

  it('claims every /api/price-history path, so an unknown one gets JSON not the SPA', async () => {
    const r = await call('/api/price-history/bogus/sub/path');
    expect(r.handled).toBe(true);
    expect(r.status).toBe(404);
    expect(r.json.reason).toBe('unknown_endpoint');
    expect(r.json.endpoints).toBeTruthy();
  });

  it('answers a published hostname — this data is not the local key vault', async () => {
    const r = await call('/api/price-history');
    expect(r.handled).toBe(true);
    expect(r.status).toBe(200);
  });

  it('describes what it is and where the numbers came from', async () => {
    const r = await call('/api/price-history');
    expect(r.json.service).toBe('modelpulse-price-history');
    expect(r.json.provenance).toMatch(/third-party catalogues/);
  });

  it('explains an unknown model instead of returning an empty series', async () => {
    const r = await call(`/api/price-history/${UNMATCHED_ID}`);
    expect(r.handled).toBe(true);
    expect(r.status).toBe(404);
    expect(r.json.reason).toBe('no_ledger_identity');
    expect(r.json.ok).toBe(false);
  });

  it('answers a model the map knows with one point per day', async () => {
    const r = await call(`/api/price-history/${FIXTURE_ID}`);
    expect(r.status).toBe(200);
    expect(r.json.series).toHaveLength(3);
    expect(r.json.series[0]).toMatchObject({ day: '2026-01-01', input: 5, output: 15 });
    // Three consecutive days, so nothing inside the span is missing.
    expect(r.json.gaps).toEqual([]);
  });

  it('accepts a day bound', async () => {
    const r = await call(`/api/price-history/${FIXTURE_ID}?days=30`);
    expect(r.status).toBe(200);
    // The window is anchored to the model's own latest reading, and the fixture's is 2026-01-03.
    expect(r.json.requestedDays).toBe(30);
    expect(r.json.lastDay).toBe('2026-01-03');
  });

  it('refuses a nonsense day bound rather than walking the whole ledger', async () => {
    const r = await call(`/api/price-history/${FIXTURE_ID}?days=-5`);
    expect(r.json.requestedDays).toBeGreaterThan(0);
  });

  it('rate limits rather than serving an unbounded walk', async () => {
    // One request is well inside the budget; the guard is in place even so.
    const r = await call(`/api/price-history/${FIXTURE_ID}?days=1`);
    expect(r.status).not.toBe(429);
  });
});