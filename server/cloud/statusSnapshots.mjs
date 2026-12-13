/**
 * The provider status history.
 *
 * ## What this stores
 *
 * One row per provider per day: what the gateway was doing, and how long it took to answer.
 * That is the whole of the history behind `/status`, and it is recorded rather than
 * assembled — a status page whose bars were drawn from somewhere other than a measurement
 * would be a decoration.
 *
 * ## Why it is one row per day
 *
 * The page shows a day per bar, so a row per day is what it needs. It also keeps the table
 * small enough to hold a year of history for every provider in a few megabytes, which
 * matters because the database is the one thing that gets backed up.
 *
 * The day's row is **replaced**, not appended, when the provider is probed again. A day
 * that has been measured eight times should still be one bar, and the last measurement is
 * the one worth showing.
 *
 * ## Why the state is what it is
 *
 * The state comes from the server-side gateway probe, and it is deliberately narrow:
 *
 *   - `operational` — the gateway answered, and the answer was not a 5xx.
 *   - `degraded`    — the gateway did not answer in time, or answered with a 4xx.
 *   - `down`        — the gateway answered with a 5xx. That is the only verdict that is
 *                     evidence of an outage rather than an absence of one.
 *
 * A probe that received no answer says so. "We did not hear back" is not "it is down", and
 * the distinction is the whole reason this project exists.
 */
/** The states a snapshot can hold. */
export const SNAPSHOT_STATES = ['operational', 'degraded', 'down', 'unknown'];

/**
 * How bad a state is.
 *
 * `unknown` sits **below** `operational`, and that ordering is the point. `unknown` is the
 * absence of a reading, not a state a provider is in: one timed-out probe out of eight is
 * not a day the provider was unwell. It only becomes the day's state when nothing was
 * heard at all.
 */
const SEVERITY = { unknown: 0, operational: 1, degraded: 2, down: 3 };

/**
 * The worse of two states.
 *
 * Used to keep the worst state seen during a day, so a provider that was down at 09:00 and
 * healthy again at 18:00 still records a day that happened.
 *
 * @param {string|null} a
 * @param {string|null} b
 * @returns {string|null}
 */
export function worseState(a, b) {
  if (!a) return b;
  if (!b) return a;
  return (SEVERITY[b] ?? 0) > (SEVERITY[a] ?? 0) ? b : a;
}

/** The table. One row per provider per day. */
export function createSnapshotSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS provider_snapshots (
      provider_id TEXT NOT NULL,
      day         TEXT NOT NULL,      -- YYYY-MM-DD, UTC
      status      TEXT NOT NULL,      -- operational | degraded | down | unknown
      latency_ms  INTEGER,            -- null when the gateway did not answer
      http_code   INTEGER,
      detail      TEXT,               -- what happened, in one line
      recorded_at TEXT NOT NULL,      -- when the row was written
      PRIMARY KEY (provider_id, day)
    );
    CREATE INDEX IF NOT EXISTS idx_snapshots_day ON provider_snapshots (day);
  `);

  // The day's worst state, added after the first version of this table shipped.
  //
  // Before it, a day's row held only the **last** reading of that day. So a provider that
  // was down for two hours in the morning and healthy by evening recorded an operational
  // day, and the outage was invisible — in the bar, in the feed, and in any alert built on
  // top of it. A status page that cannot see a morning outage is not a status page.
  //
  // The migration backfills from the existing `status`, because for the days already
  // recorded the last reading is the best information there is.
  const columns = db.prepare('PRAGMA table_info(provider_snapshots)').all().map((c) => c.name);
  for (const [column, definition] of [
    ['worst_status', 'TEXT'],
    ['worst_detail', 'TEXT'],
    ['worst_latency_ms', 'INTEGER'],
    // The request over a connection that was already open. Added after `latency_ms` was found to
    // be a first-request figure — DNS, TCP and TLS included — which is not what an application
    // in steady state sees, and made every provider look far slower than it is.
    ['warm_latency_ms', 'INTEGER'],
    ['worst_warm_latency_ms', 'INTEGER']
  ]) {
    if (!columns.includes(column)) {
      db.exec(`ALTER TABLE provider_snapshots ADD COLUMN ${column} ${definition}`);
    }
  }
  db.exec(
    `UPDATE provider_snapshots
     SET worst_status = status, worst_detail = detail, worst_latency_ms = latency_ms
     WHERE worst_status IS NULL`
  );
}

/**
 * The snapshot store.
 *
 * @param {DatabaseSync} db
 * @param {{ now?: () => number }} options
 */
export function createSnapshotStore(db, { now = () => Date.now() } = {}) {
  createSnapshotSchema(db);

  /** Today, in UTC, as `YYYY-MM-DD`. */
  function today() {
    return new Date(now()).toISOString().slice(0, 10);
  }

  /**
   * Record one provider's state for today.
   *
   * The row replaces any earlier row for the same provider and day, so a day is one bar.
   * The **latest** reading is kept as the current state, and the **worst** reading of the
   * day is kept beside it, so a day that went wrong stays visible after it recovers.
   *
   * Two latencies are kept. `latencyMs` is the **first** request — DNS, TCP and TLS included —
   * and `warmLatencyMs` is the repeat over the connection that first request opened, which is
   * what an application in steady state sees. Keeping both means a reader can see the cost of
   * the handshake instead of having it folded into the provider's apparent speed.
   */
  function record({
    providerId,
    status,
    latencyMs = null,
    warmLatencyMs = null,
    httpCode = null,
    detail = null
  }) {
    if (!providerId) return null;
    if (!SNAPSHOT_STATES.includes(status)) status = 'unknown';
    const day = today();
    const recordedAt = new Date(now()).toISOString();

    const existing = db
      .prepare(
        'SELECT worst_status, worst_detail, worst_latency_ms, worst_warm_latency_ms FROM provider_snapshots WHERE provider_id = ? AND day = ?'
      )
      .get(providerId, day);

    const previousWorst = existing?.worst_status ?? null;
    const worstStatus = worseState(previousWorst, status);
    // The worst moment of the day keeps its own detail and latency, so the bar's tooltip
    // explains the worst thing that happened rather than the last thing.
    const isNewWorst = previousWorst === null || previousWorst !== worstStatus;
    const worstDetail = isNewWorst ? detail : (existing?.worst_detail ?? detail);
    const worstLatencyMs = isNewWorst ? latencyMs : (existing?.worst_latency_ms ?? latencyMs);
    const worstWarmLatencyMs = isNewWorst
      ? warmLatencyMs
      : (existing?.worst_warm_latency_ms ?? warmLatencyMs);

    db.prepare(
      `INSERT INTO provider_snapshots
         (provider_id, day, status, latency_ms, warm_latency_ms, http_code, detail, recorded_at,
          worst_status, worst_detail, worst_latency_ms, worst_warm_latency_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (provider_id, day) DO UPDATE SET
         status = excluded.status,
         latency_ms = excluded.latency_ms,
         warm_latency_ms = excluded.warm_latency_ms,
         http_code = excluded.http_code,
         detail = excluded.detail,
         recorded_at = excluded.recorded_at,
         worst_status = excluded.worst_status,
         worst_detail = excluded.worst_detail,
         worst_latency_ms = excluded.worst_latency_ms,
         worst_warm_latency_ms = excluded.worst_warm_latency_ms`
    ).run(
      providerId,
      day,
      status,
      latencyMs,
      warmLatencyMs,
      httpCode,
      detail,
      recordedAt,
      worstStatus,
      worstDetail,
      worstLatencyMs,
      worstWarmLatencyMs
    );

    return { providerId, day, status, latencyMs, warmLatencyMs, httpCode, worstStatus };
  }

  /**
   * The whole history, newest day last.
   *
   * The shape is one entry per provider, each with its days in order — which is what the
   * page draws, and what a reader would want to see.
   */
  function history({ days = 90 } = {}) {
    // The query is day-granular, so the start date is inclusive. Subtracting `days` would
    // return today plus `days` earlier dates — 91 rows for a 90-day window — so subtract
    // `days - 1` and let the start date supply the final day.
    const since = new Date(now() - Math.max(0, days - 1) * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const rows = db
      .prepare(
        `SELECT provider_id, day, status, latency_ms, warm_latency_ms, http_code, detail,
                worst_status, worst_detail, worst_latency_ms, worst_warm_latency_ms
         FROM provider_snapshots
         WHERE day >= ?
         ORDER BY provider_id ASC, day ASC`
      )
      .all(since);

    const byProvider = new Map();
    for (const row of rows) {
      if (!byProvider.has(row.provider_id)) byProvider.set(row.provider_id, []);
      byProvider.get(row.provider_id).push({
        day: row.day,
        status: row.status,
        latencyMs: row.latency_ms,
        // The repeat over the connection the first request opened. Null for the days recorded
        // before the collector started taking it.
        warmLatencyMs: row.warm_latency_ms ?? null,
        httpCode: row.http_code,
        detail: row.detail,
        // The worst state seen that day. Before this existed, a morning outage was erased
        // by the evening's healthy reading.
        worstStatus: row.worst_status ?? row.status,
        worstDetail: row.worst_detail ?? row.detail,
        worstLatencyMs: row.worst_latency_ms ?? row.latency_ms,
        worstWarmLatencyMs: row.worst_warm_latency_ms ?? row.warm_latency_ms ?? null
      });
    }
    return byProvider;
  }

  /** The earliest day recorded, for any provider. `null` when nothing has been recorded. */
  function recordingSince() {
    const row = db.prepare('SELECT MIN(day) AS day FROM provider_snapshots').get();
    return row?.day ?? null;
  }

  /** How many days have been recorded for a provider. */
  function daysRecorded(providerId) {
    const row = db
      .prepare('SELECT COUNT(*) AS n FROM provider_snapshots WHERE provider_id = ?')
      .get(providerId);
    return row?.n ?? 0;
  }

  /** The most recent snapshot for every provider. */
  function latest() {
    const rows = db
      .prepare(
        `SELECT s.provider_id, s.day, s.status, s.latency_ms, s.warm_latency_ms, s.http_code,
                s.detail, s.recorded_at
         FROM provider_snapshots s
         JOIN (SELECT provider_id, MAX(day) AS day FROM provider_snapshots GROUP BY provider_id) m
           ON s.provider_id = m.provider_id AND s.day = m.day`
      )
      .all();
    const out = new Map();
    for (const row of rows) out.set(row.provider_id, row);
    return out;
  }

  return { record, history, latest, recordingSince, daysRecorded, today };
}
