/**
 * The gateway round-trip history.
 *
 * ## Why this exists
 *
 * The dashboard's live sweep measures every provider gateway in the browser, and those readings
 * used to exist only while a tab was open. Reload the page and the chart was back to one point —
 * "1 reading · too few to summarise" — which reads like the measurement never worked, even though
 * the server had been probing the same gateways for days. The server *was* always on; it just was
 * not keeping the readings.
 *
 * So the server keeps them. Every round it probes (see `statusRecorder.mjs`) appends one row per
 * gateway that answered, and the page loads that series on boot, before its own live sweep adds
 * the readings of the current visit. The chart then opens on real history instead of on a single
 * point, and the history is the same on every browser and every device because it lives in the
 * database rather than in one browser's storage.
 *
 * ## What is stored, and what is not
 *
 * Only **completed round trips**: `latencyMs` is a number. A timeout or a refused connection is
 * the time taken to fail, not a round trip, and storing it would put a fake low-latency point on
 * every chart — the exact bug `applyProbe.ts` documents on the client. A failed probe therefore
 * contributes no sample; the status page records the failure separately, where "no answer" has
 * its own state.
 *
 * ## Append-only, with an age limit
 *
 * A reading is never edited: a trigger rejects `UPDATE`, so a later round cannot rewrite what an
 * earlier one measured. Rows are only ever **added**, and aged out by `prune` once they are older
 * than the retention window. That keeps the table a record rather than a cache, while keeping the
 * database — the one thing that is backed up — small enough to hold years of it.
 *
 * ## Why the primary key is (gateway, at)
 *
 * A round that is retried, or a seed that runs on every boot, must not double a reading. The pair
 * is unique by construction and `INSERT OR IGNORE` makes both operations idempotent.
 */

/**
 * How long a reading is kept.
 *
 * 30 days at the server's recording cadence is ~120 readings per gateway, which is three times
 * what the chart shows. Older readings are not "wrong", they are simply no longer what a reader
 * opening the page needs, and the table is in the file that gets backed up off the machine.
 */
export const RTT_RETENTION_DAYS = 30;

/** How many readings per gateway the API returns unless the caller asks for fewer. */
export const RTT_READ_DEFAULT_LIMIT = 40;

/** The ceiling on `limit`, so one request cannot ask for the whole table. */
export const RTT_READ_MAX_LIMIT = 500;

/** The floor on `limit`: a chart with no points is not a chart. */
export const RTT_READ_MIN_LIMIT = 1;

/**
 * Open (or create) the history in an existing database.
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {{ now?: () => number, log?: (message: string) => void }} [options]
 */
export function createRttHistoryStore(db, { now = () => Date.now(), log = () => {} } = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS gateway_rtt_samples (
      gateway_id TEXT NOT NULL,          -- the provider id the gateway belongs to
      at         TEXT NOT NULL,          -- ISO-8601 instant, UTC
      latency_ms INTEGER NOT NULL CHECK (latency_ms > 0),
      http_code  INTEGER,                -- null when the status could not be read
      verified   INTEGER NOT NULL,       -- 1 when http_code was actually read
      source     TEXT NOT NULL,          -- server_round | snapshot_seed
      PRIMARY KEY (gateway_id, at)
    );
    CREATE INDEX IF NOT EXISTS idx_gateway_rtt_at ON gateway_rtt_samples (gateway_id, at);

    -- A reading is evidence of what was measured, so it is never rewritten. Aging out is a
    -- DELETE and stays allowed; editing a value in place is not.
    CREATE TRIGGER IF NOT EXISTS trg_gateway_rtt_no_update
    BEFORE UPDATE ON gateway_rtt_samples
    BEGIN
      SELECT RAISE(ABORT, 'gateway_rtt_samples is append-only');
    END;
  `);

  const insert = db.prepare(`
    INSERT OR IGNORE INTO gateway_rtt_samples
      (gateway_id, at, latency_ms, http_code, verified, source)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  /**
   * Append one round of readings.
   *
   * @param {Record<string, { latencyMs?: number|null, httpCode?: number|null, statusVerified?: boolean }>} probes
   * @param {number} [atMs] When the round completed. Passed in so a test can place it.
   * @returns {number} Rows actually written (a retried round writes none).
   */
  function record(probes, atMs = now()) {
    const at = new Date(atMs).toISOString();
    let written = 0;

    db.exec('BEGIN');
    try {
      for (const [gatewayId, probe] of Object.entries(probes ?? {})) {
        const latency = probe?.latencyMs;
        // No round trip, no sample. See the header: the time taken to fail is not a reading.
        if (typeof latency !== 'number' || !Number.isFinite(latency) || latency <= 0) continue;

        const httpCode = typeof probe.httpCode === 'number' ? probe.httpCode : null;
        const result = insert.run(
          gatewayId,
          at,
          Math.round(latency),
          httpCode,
          probe.statusVerified === true ? 1 : 0,
          'server_round'
        );
        written += Number(result.changes ?? 0);
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return written;
  }

  /**
   * Seed the series from the daily status snapshots that predate it.
   *
   * The status page has been recording one row per provider per day since long before this table
   * existed, and each of those rows carries a real measured latency. Ignoring them would start
   * every chart at zero even though the machine had been measuring for days. They are inserted
   * with their own `recorded_at` as the instant, so the series keeps the order the readings
   * actually happened in, and `INSERT OR IGNORE` makes a second boot a no-op.
   *
   * Only rows inside the retention window are considered, so a year-old snapshot is not inserted
   * only to be pruned in the same breath.
   *
   * @returns {number} Rows written.
   */
  function seedFromSnapshots() {
    const cutoff = new Date(now() - RTT_RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();

    let rows;
    try {
      rows = db
        .prepare(`
          SELECT provider_id, latency_ms, http_code, recorded_at
          FROM provider_snapshots
          WHERE latency_ms IS NOT NULL AND latency_ms > 0 AND recorded_at >= ?
        `)
        .all(cutoff);
    } catch (err) {
      // The snapshots table may not exist yet on a database created before this feature. A
      // missing history is not a reason to fail the boot.
      log(`[modelpulse] no status snapshots to seed the RTT history from: ${err?.message ?? err}`);
      return 0;
    }

    let written = 0;
    db.exec('BEGIN');
    try {
      for (const row of rows) {
        const result = insert.run(
          row.provider_id,
          row.recorded_at,
          Math.round(row.latency_ms),
          typeof row.http_code === 'number' ? row.http_code : null,
          typeof row.http_code === 'number' ? 1 : 0,
          'snapshot_seed'
        );
        written += Number(result.changes ?? 0);
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    if (written > 0) {
      log(`[modelpulse] seeded ${written} gateway readings from the daily status snapshots`);
    }
    return written;
  }

  /**
   * Read the series, oldest first.
   *
   * @param {{ sinceMs?: number, limit?: number }} [options]
   * @returns {{ gateways: Record<string, Array<{ at: string, ms: number }>>, sampleCount: number, oldestAt: string|null, newestAt: string|null }}
   */
  function read({ sinceMs = 0, limit = RTT_READ_DEFAULT_LIMIT } = {}) {
    const capped = Math.min(RTT_READ_MAX_LIMIT, Math.max(RTT_READ_MIN_LIMIT, Math.trunc(limit) || 1));
    const since = new Date(sinceMs).toISOString();

    const rows = db
      .prepare(`
        SELECT gateway_id, at, latency_ms
        FROM gateway_rtt_samples
        WHERE at >= ?
        ORDER BY at ASC
      `)
      .all(since);

    /** @type {Record<string, Array<{ at: string, ms: number }>>} */
    const gateways = {};
    for (const row of rows) {
      (gateways[row.gateway_id] ??= []).push({ at: row.at, ms: row.latency_ms });
    }

    let sampleCount = 0;
    let oldestAt = null;
    let newestAt = null;
    for (const [gatewayId, samples] of Object.entries(gateways)) {
      // Newest N, still oldest-first: a chart wants the recent window, not the first N ever.
      const kept = samples.length > capped ? samples.slice(-capped) : samples;
      gateways[gatewayId] = kept;
      sampleCount += kept.length;

      const first = kept[0]?.at;
      const last = kept.at(-1)?.at;
      if (first && (oldestAt === null || first < oldestAt)) oldestAt = first;
      if (last && (newestAt === null || last > newestAt)) newestAt = last;
    }

    return { gateways, sampleCount, oldestAt, newestAt };
  }

  /** Delete readings older than the retention window. Returns how many rows went. */
  function prune() {
    const cutoff = new Date(now() - RTT_RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const result = db.prepare('DELETE FROM gateway_rtt_samples WHERE at < ?').run(cutoff);
    return Number(result.changes ?? 0);
  }

  /** How many readings the table holds. */
  function count() {
    const row = db.prepare('SELECT COUNT(*) AS n FROM gateway_rtt_samples').get();
    return Number(row?.n ?? 0);
  }

  return { record, seedFromSnapshots, read, prune, count };
}
