import { beforeAll, describe, expect, it } from 'vitest';

/**
 * What the routes say when there is no ledger on this machine.
 *
 * `ledgerPrice.mjs` reads `LEDGER_DB` and `LEDGER_MAP` into module constants, so this cannot be
 * done in `ledgerRoutes.test.mjs` — that file has already imported the module pointed at a
 * fixture. Vitest gives each test file its own module registry, so a second file is the way to
 * get a second, deliberately-broken copy of the same module.
 *
 * The behaviour being pinned down: the site is honest about a missing database. It does not
 * answer 200 with an empty series (which renders as a broken chart), and it names the path it
 * looked at and the variable that points elsewhere, because a deployment failure should be
 * fixable from the response alone.
 */

let handleLedgerPriceRequest;

beforeAll(async () => {
  // A path that cannot exist on any machine.
  process.env.LEDGER_DB = '/nonexistent/modelpulse-test/price_history.db';
  process.env.LEDGER_MAP = '/nonexistent/modelpulse-test/ledgerCanonicalMap.json';
  ({ handleLedgerPriceRequest } = await import('./ledgerRoutes.mjs'));
});

function call(url) {
  const out = { status: null, body: null };
  const res = {
    writeHead(status) { out.status = status; },
    end(chunk) { out.body = String(chunk); }
  };
  const req = {
    url,
    method: 'GET',
    headers: { host: 'aimodeldashboard.com' },
    socket: { remoteAddress: '10.0.0.2' }
  };
  return handleLedgerPriceRequest(req, res).then(() => ({
    ...out,
    json: out.body ? JSON.parse(out.body) : null
  }));
}

describe('price-history routes with no ledger', () => {
  it('answers 503, and says which file it looked for', async () => {
    const r = await call('/api/price-history/gpt-4o');
    expect(r.status).toBe(503);
    expect(r.json.ok).toBe(false);
    expect(r.json.reason).toBe('ledger_unavailable');
    expect(r.json.detail).toContain('price_history.db');
    expect(r.json.howToFix).toContain('LEDGER_DB');
  });

  it('never answers 200 with an empty series', async () => {
    const r = await call('/api/price-history');
    expect(r.status).toBe(503);
    expect(r.json.series).toBeUndefined();
  });
});