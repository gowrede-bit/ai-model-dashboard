/**
 * Opt-in community measurements.
 *
 * ## What is collected
 *
 * One row per measurement: the model id, the provider id, time to first token, streaming
 * throughput, total latency, and the coarse region the browser reports. **No prompt, no key, no
 * account id, and no IP address.** A row cannot be traced back to a person by the fields it
 * holds, which is the point.
 *
 * ## When it is shown
 *
 * Aggregates are published only at or above `MIN_SAMPLES`. Below the threshold the endpoint says
 * how many it has and nothing else — a "p95" over three samples is a rumour, not a measurement.
 *
 * ## When it is sent
 *
 * Only after the reader opts in. The client sends `consent: true`; a request without it is
 * dropped before a row is written.
 */
import { randomBytes } from 'node:crypto';

export const MIN_SAMPLES = 20;

export function createCommunitySchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS community_samples (
      id           TEXT PRIMARY KEY,
      model_id     TEXT NOT NULL,
      provider_id  TEXT,
      ttft_ms      REAL,
      tokens_per_sec REAL,
      latency_ms   REAL,
      region       TEXT,
      created_at   TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_community_model ON community_samples(model_id, created_at DESC);
  `);
}

function finiteOrNull(value, { max = 600_000 } = {}) {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n * 100) / 100;
}

function cleanRegion(value) {
  if (typeof value !== 'string') return null;
  const region = value.trim().slice(0, 48);
  return region === '' ? null : region;
}

export function createCommunityStore(db, { now = () => Date.now() } = {}) {
  createCommunitySchema(db);

  function record({ modelId, providerId = null, ttftMs = null, tokensPerSec = null, latencyMs = null, region = null } = {}) {
    if (typeof modelId !== 'string' || modelId.trim() === '') return false;
    db.prepare(
      `INSERT INTO community_samples
         (id, model_id, provider_id, ttft_ms, tokens_per_sec, latency_ms, region, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `cs_${randomBytes(9).toString('base64url')}`,
      modelId.trim().slice(0, 120),
      typeof providerId === 'string' ? providerId.trim().slice(0, 60) : null,
      finiteOrNull(ttftMs, { max: 120_000 }),
      finiteOrNull(tokensPerSec, { max: 10_000 }),
      finiteOrNull(latencyMs, { max: 600_000 }),
      cleanRegion(region),
      new Date(now()).toISOString()
    );
    return true;
  }

  /** Recent samples for one model, for the aggregate. Enough for a p95, bounded for memory. */
  function samples(modelId, { limit = 5000 } = {}) {
    return db
      .prepare(
        `SELECT model_id, provider_id, ttft_ms, tokens_per_sec, latency_ms, region, created_at
         FROM community_samples
         WHERE model_id = ?
         ORDER BY created_at DESC
         LIMIT ?`
      )
      .all(String(modelId), Math.max(1, Math.min(20_000, limit)));
  }

  function countsByModel() {
    return db
      .prepare('SELECT model_id, COUNT(*) AS n FROM community_samples GROUP BY model_id ORDER BY n DESC')
      .all();
  }

  function prune({ days = 365 } = {}) {
    const cutoff = new Date(now() - days * 24 * 60 * 60 * 1000).toISOString();
    db.prepare('DELETE FROM community_samples WHERE created_at < ?').run(cutoff);
  }

  return { record, samples, countsByModel, prune };
}

export function percentile(values, p) {
  const sorted = values.filter((value) => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

/**
 * The aggregate for one model.
 *
 * Returns `sufficient: false` below the threshold and never a statistic alongside it.
 */
export function aggregate(samples, { minSamples = MIN_SAMPLES } = {}) {
  const count = samples.length;
  if (count < minSamples) {
    return { sufficient: false, sampleCount: count, requiredSamples: minSamples };
  }
  const ttfts = samples.map((row) => row.ttft_ms).filter((value) => typeof value === 'number');
  const throughputs = samples.map((row) => row.tokens_per_sec).filter((value) => typeof value === 'number');
  return {
    sufficient: true,
    sampleCount: count,
    requiredSamples: minSamples,
    ttft: { p50: percentile(ttfts, 50), p95: percentile(ttfts, 95) },
    tokensPerSec: { p50: percentile(throughputs, 50), p10: percentile(throughputs, 10) },
    window: {
      newest: samples[0]?.created_at ?? null,
      oldest: samples[samples.length - 1]?.created_at ?? null
    }
  };
}