/**
 * The inference-sample history.
 *
 * ## What it stores
 *
 * One row per **completed real generation**: the time to first token, the total time, the token
 * count and the decode speed, with the instant the call finished.
 *
 * These are the only measurements in this app that cost money to take. Every one of them is a
 * real streaming call to a provider's endpoint, so the history is a record of calls that were
 * made — never of calls that were imagined. A provider that answered with an error, or not at
 * all, produces **no row**: there is no reading to record, and the recorder says so in its log
 * instead of writing a zero.
 *
 * ## Why it is on the server
 *
 * The browser's own measurements live in `localStorage` and are restored on load. They are
 * measurements of *that reader's* key, from *that reader's* machine, so keeping them in the
 * browser is right. But the server is always on, and a scheduled measurement of a free-allowance
 * model is the same measurement for everybody — so the server keeps its own record, and the page
 * loads it on boot next to the reader's own samples.
 *
 * The two are told apart by `source`, and each has its own cap, so a long visit cannot push the
 * server's record out of the chart and vice versa.
 *
 * ## Append-only
 *
 * A measurement is evidence of what was measured, so a later run cannot rewrite it: a trigger
 * rejects `UPDATE`. Rows are only added, and aged out once they are older than the retention
 * window.
 */

/** How long a sample is kept. */
export const INFERENCE_RETENTION_DAYS = 30;

/** How many samples per model the API returns unless the caller asks for fewer. */
export const INFERENCE_READ_DEFAULT_LIMIT = 30;

/** The ceiling on `limit`, so one request cannot ask for the whole table. */
export const INFERENCE_READ_MAX_LIMIT = 200;

/**
 * Open (or create) the history in an existing database.
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {{ now?: () => number, log?: (message: string) => void }} [options]
 */
export function createInferenceHistoryStore(db, { now = () => Date.now(), log = () => {} } = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS inference_samples (
      model_id           TEXT NOT NULL,      -- the catalogue id, e.g. groq-gpt-oss-120b
      provider_id        TEXT,               -- the provider that served it
      at                 TEXT NOT NULL,      -- ISO-8601 instant, UTC
      ttft_ms            INTEGER NOT NULL CHECK (ttft_ms > 0),
      total_ms           INTEGER NOT NULL CHECK (total_ms > 0),
      output_tokens      INTEGER NOT NULL,
      tokens_estimated   INTEGER NOT NULL,   -- 1 when the provider published no token count
      tokens_per_sec     REAL,               -- null when the decode window was too short to divide
      decode_window_ms   INTEGER,
      upstream_model_id  TEXT,
      cost_usd           REAL,               -- null when the token count was estimated
      PRIMARY KEY (model_id, at)
    );
    CREATE INDEX IF NOT EXISTS idx_inference_samples_at ON inference_samples (model_id, at);

    /**
     * The last thing that happened to each target the schedule calls.
     *
     * Durable, because the *reason* a model has no measurement is the useful part: it is what
     * tells a reader whether the provider refused it, the call failed, the listing is no longer
     * free, or there is no key. Held in memory it would be lost on every restart, and the page
     * that publishes it would go quiet exactly when the deployment was newest.
     */
    CREATE TABLE IF NOT EXISTS measurement_outcomes (
      target_id TEXT PRIMARY KEY,
      status    TEXT NOT NULL,
      reason    TEXT,
      at        TEXT NOT NULL
    );

    CREATE TRIGGER IF NOT EXISTS trg_inference_samples_no_update
    BEFORE UPDATE ON inference_samples
    BEGIN
      SELECT RAISE(ABORT, 'inference_samples is append-only');
    END;
  `);

  // The `paid` column, for a database that was created before it existed.
  //
  // `CREATE TABLE IF NOT EXISTS` does not add a column to a table that is already there, so the
  // migration is explicit and conditional. An `ALTER TABLE ... ADD COLUMN` is not an UPDATE, so
  // the append-only trigger does not object — and the rows it leaves behind keep their values.
  // Every existing row is a free call: the paid set did not exist before, which is exactly what
  // the default says.
  const columns = db.prepare('PRAGMA table_info(inference_samples)').all();
  if (!columns.some((column) => column.name === 'paid')) {
    db.exec('ALTER TABLE inference_samples ADD COLUMN paid INTEGER NOT NULL DEFAULT 0');
  }

  const insert = db.prepare(`
    INSERT OR IGNORE INTO inference_samples
      (model_id, provider_id, at, ttft_ms, total_ms, output_tokens, tokens_estimated,
       tokens_per_sec, decode_window_ms, upstream_model_id, cost_usd, paid)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  /**
   * Append one measured sample.
   *
   * @param {object} sample The sample the measuring code produced.
   * @param {{ providerId?: string, paid?: boolean }} [context]
   *   `paid` says whether the call was charged. A call on a provider's free allowance is not,
   *   and its cost is recorded as **none** rather than as the catalogue's list price for the
   *   tokens — the site did not pay that, and the day's measurement budget must not count it.
   * @returns {boolean} Whether a row was written.
   */
  function record(sample, { providerId = null, paid = false } = {}) {
    if (!sample || typeof sample !== 'object') return false;
    const ttftMs = Number(sample.ttftMs);
    const totalMs = Number(sample.totalMs);
    if (!Number.isFinite(ttftMs) || ttftMs <= 0) return false;
    if (!Number.isFinite(totalMs) || totalMs <= 0) return false;

    const at = typeof sample.at === 'string' ? sample.at : new Date(now()).toISOString();
    const outputTokens = Number.isFinite(Number(sample.outputTokens)) ? Number(sample.outputTokens) : 0;

    // `null` is a real answer for the speed — the decode window was too short to divide by — so
    // it must stay null and not become a zero. `Number(null)` is 0, which would turn "not
    // observable" into "no tokens at all" on the chart.
    const rate = sample.tokensPerSec;
    const tokensPerSec = typeof rate === 'number' && Number.isFinite(rate) ? rate : null;
    const window = sample.decodeWindowMs;
    const decodeWindowMs = typeof window === 'number' && Number.isFinite(window) ? Math.round(window) : null;
    const cost = sample.costUsd;
    // A free call has no cost. The catalogue's list price for its tokens is what a *paid* call
    // would cost, and the site is not paying it, so the number is not stored.
    const costUsd =
      paid === true && typeof cost === 'number' && Number.isFinite(cost) ? cost : null;

    const result = insert.run(
      String(sample.modelId ?? ''),
      providerId,
      at,
      Math.round(ttftMs),
      Math.round(totalMs),
      Math.round(outputTokens),
      sample.tokensEstimated === true ? 1 : 0,
      tokensPerSec,
      decodeWindowMs,
      typeof sample.upstreamModelId === 'string' ? sample.upstreamModelId : null,
      costUsd,
      paid === true ? 1 : 0
    );
    return Number(result.changes ?? 0) > 0;
  }

  /**
   * Read the samples, oldest first, per model.
   *
   * @param {{ sinceMs?: number, limit?: number }} [options]
   * @returns {{ samples: Record<string, Array<object>>, sampleCount: number, oldestAt: string|null, newestAt: string|null }}
   */
  function read({ sinceMs = 0, limit = INFERENCE_READ_DEFAULT_LIMIT } = {}) {
    const capped = Math.min(
      INFERENCE_READ_MAX_LIMIT,
      Math.max(1, Math.trunc(limit) || 1)
    );
    const since = new Date(sinceMs).toISOString();

    const rows = db
      .prepare(`
        SELECT model_id, provider_id, at, ttft_ms, total_ms, output_tokens, tokens_estimated,
               tokens_per_sec, decode_window_ms, upstream_model_id, cost_usd, paid
        FROM inference_samples
        WHERE at >= ?
        ORDER BY at ASC
      `)
      .all(since);

    /** @type {Record<string, Array<object>>} */
    const samples = {};
    for (const row of rows) {
      (samples[row.model_id] ??= []).push({
        at: row.at,
        ttftMs: row.ttft_ms,
        totalMs: row.total_ms,
        outputTokens: row.output_tokens,
        tokensEstimated: row.tokens_estimated === 1,
        tokensPerSec: row.tokens_per_sec === null ? null : row.tokens_per_sec,
        decodeWindowMs: row.decode_window_ms ?? undefined,
        upstreamModelId: row.upstream_model_id ?? undefined,
        // The cost of a **free** call is none, whatever the catalogue's list price says. The
        // column is what tells the two apart, so a figure published from these rows is the cash
        // the site spent and not the price of tokens nobody paid for.
        costUsd: row.paid === 1 && row.cost_usd !== null ? row.cost_usd : null,
        paid: row.paid === 1,
        providerId: row.provider_id ?? undefined,
        source: 'server'
      });
    }

    let sampleCount = 0;
    let oldestAt = null;
    let newestAt = null;
    for (const [modelId, list] of Object.entries(samples)) {
      const kept = list.length > capped ? list.slice(-capped) : list;
      samples[modelId] = kept;
      sampleCount += kept.length;
      const first = kept[0]?.at;
      const last = kept.at(-1)?.at;
      if (first && (oldestAt === null || first < oldestAt)) oldestAt = first;
      if (last && (newestAt === null || last > newestAt)) newestAt = last;
      void modelId;
    }

    return { samples, sampleCount, oldestAt, newestAt };
  }

  /** Delete samples older than the retention window. Returns how many rows went. */
  function prune() {
    const cutoff = new Date(now() - INFERENCE_RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const result = db.prepare('DELETE FROM inference_samples WHERE at < ?').run(cutoff);
    return Number(result.changes ?? 0);
  }

  /** How many samples the table holds. */
  function count() {
    const row = db.prepare('SELECT COUNT(*) AS n FROM inference_samples').get();
    return Number(row?.n ?? 0);
  }

  /**
   * Record what happened to a target.
   *
   * The row is replaced rather than appended: it is the **last** outcome for that target, not a
   * log of them, and a reader wants the current state.
   *
   * @param {string} targetId
   * @param {{ status: string, reason?: string, at?: string }} outcome
   */
  function recordOutcome(targetId, { status, reason = '', at = new Date(now()).toISOString() } = {}) {
    if (!targetId) return false;
    db.prepare(
      `INSERT INTO measurement_outcomes (target_id, status, reason, at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(target_id) DO UPDATE SET status = excluded.status, reason = excluded.reason, at = excluded.at`
    ).run(String(targetId), String(status), String(reason), String(at));
    return true;
  }

  /** The last outcome per target, oldest first by target id. */
  function outcomes() {
    const rows = db
      .prepare('SELECT target_id, status, reason, at FROM measurement_outcomes ORDER BY target_id ASC')
      .all();
    const result = {};
    for (const row of rows) {
      result[row.target_id] = { status: row.status, reason: row.reason ?? '', at: row.at };
    }
    return result;
  }

  /** The newest sample per model, for the headline figures. */
  function latest() {
    const rows = db
      .prepare(`
        SELECT model_id, at, ttft_ms, tokens_per_sec
        FROM inference_samples AS sample
        WHERE at = (
          SELECT MAX(at) FROM inference_samples WHERE model_id = sample.model_id
        )
      `)
      .all();
    const latestByModel = {};
    for (const row of rows) {
      latestByModel[row.model_id] = {
        at: row.at,
        ttftMs: row.ttft_ms,
        tokensPerSec: row.tokens_per_sec === null ? null : row.tokens_per_sec
      };
    }
    return latestByModel;
  }

  void log;
  return { record, read, prune, count, latest, recordOutcome, outcomes };
}
