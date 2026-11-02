/**
 * A throwaway price ledger for the tests.
 *
 * The price-history tests used to run against whatever `price_history.db` happened to be on the
 * machine: green on the owner's Mac because the 1.3 GB production ledger is sitting at the
 * default path, and red on the deploy box, where that ledger lives somewhere else and the routes
 * therefore answered `503 ledger_unavailable` to every question. A test that passes because of a
 * file outside the repository is not testing the code.
 *
 * This builds the smallest database that answers the queries the routes actually run — one model
 * with three consecutive days and one recorded move, plus an identity map that knows that model
 * and does not know `not-a-real-model-id` — in a temporary directory, and hands back the paths.
 *
 *   const fixture = createLedgerFixture();
 *   process.env.LEDGER_DB = fixture.dbPath;
 *   process.env.LEDGER_MAP = fixture.mapPath;
 *   const { handleLedgerPriceRequest } = await import('./ledgerRoutes.mjs');  // after the env
 *
 * The import has to be dynamic: `ledgerPrice.mjs` reads both paths into module constants, so
 * setting the environment after it has been evaluated changes nothing.
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** The catalogue id the fixture knows, and the ledger identity that answers for it. */
export const FIXTURE_ID = 'gpt-4o';
export const FIXTURE_KEY = 'openai/gpt-4o';

/** A catalogue id the fixture's map deliberately does not match. */
export const UNMATCHED_ID = 'not-a-real-model-id';

export function createLedgerFixture() {
  const dir = mkdtempSync(join(tmpdir(), 'modelpulse-ledger-'));
  const dbPath = join(dir, 'price_history.db');
  const mapPath = join(dir, 'ledgerCanonicalMap.json');

  const db = new DatabaseSync(dbPath);
  try {
    db.exec(`
      CREATE TABLE price_snapshots (
        source        TEXT NOT NULL,
        provider      TEXT NOT NULL,
        model_key     TEXT NOT NULL,
        canonical_key TEXT NOT NULL,
        observed_on   TEXT NOT NULL,
        input_per_m   REAL,
        output_per_m  REAL,
        usage_per_m   REAL,
        raw           TEXT
      );
      CREATE TABLE price_changes (
        source        TEXT NOT NULL,
        canonical_key TEXT NOT NULL,
        kind          TEXT NOT NULL,
        from_value    REAL,
        to_value      REAL,
        detected_on   TEXT NOT NULL
      );
    `);

    const read = db.prepare(
      `INSERT INTO price_snapshots
         (source, provider, model_key, canonical_key, observed_on, input_per_m, output_per_m, usage_per_m, raw)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    // Three consecutive days, with a real move between the first and the second, so the series
    // has something to show and `gaps` stays empty. The figures are illustrative, not a claim
    // about gpt-4o — nothing in the test asserts a price.
    read.run('litellm', 'openai', FIXTURE_ID, FIXTURE_KEY, '2026-01-01', 5, 15, null, '{}');
    read.run('litellm', 'openai', FIXTURE_ID, FIXTURE_KEY, '2026-01-02', 4, 12, null, '{}');
    read.run('litellm', 'openai', FIXTURE_ID, FIXTURE_KEY, '2026-01-03', 4, 12, null, '{}');

    db.prepare(
      `INSERT INTO price_changes (source, canonical_key, kind, from_value, to_value, detected_on)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run('litellm', FIXTURE_KEY, 'input', 5, 4, '2026-01-02');
  } finally {
    db.close();
  }

  writeFileSync(
    mapPath,
    `${JSON.stringify(
      {
        generatedAt: '2026-01-04T00:00:00.000Z',
        ids: 2,
        identities: 1,
        models: [
          { id: FIXTURE_ID, canonicalKey: FIXTURE_KEY, matched: true, days: 3 },
          { id: UNMATCHED_ID, canonicalKey: null, matched: false, days: 0 }
        ]
      },
      null,
      1
    )}\n`
  );

  return {
    dir,
    dbPath,
    mapPath,
    cleanup() {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch {
        /* a leftover temp directory is not worth failing a test over */
      }
    }
  };
}