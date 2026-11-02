/**
 * Price history from the Jarvis ledger — read-only.
 *
 * ## Why this exists
 *
 * The site's own snapshot (`registrySnapshot.ts`) records today's reading and then only
 * the values that moved, and it says so in its own header: history begins at the first
 * run and cannot be backfilled. It is 18 days deep. A model card that claims "how much
 * did this cost in March" cannot be answered from it.
 *
 * The price ledger in the assistant repo is that history: 3.0 million dated readings
 * across 466 providers, back to 2021-11, one row per model per day per source, rebuilt
 * from the catalogues' own git histories. The site server runs on the same machine as
 * the ledger, so reading it costs one file open and no network.
 *
 * ## What this module refuses to do
 *
 * - **It never writes.** The database is opened `readOnly`; a page request cannot
 *   corrupt the ledger, and a failure mode of "the site damaged the price history" does
 *   not exist.
 * - **It never invents a day.** A gap in the series stays a gap. There is no forward
 *   fill, no interpolation, and no "assume yesterday's price" — see `onePerDay`.
 * - **It never claims a publisher's price.** Every figure in the ledger was read from a
 *   third-party catalogue (LiteLLM, models.dev, OpenRouter, the Internet Archive), so
 *   every response is labelled `catalogue` provenance. That is the same distinction the
 *   cards already draw between a publisher's figure and a transcription of one.
 *
 * ## One reading per day, chosen by a declared order
 *
 * Up to five sources hold a reading for the same model on the same day, and they
 * disagree — a gateway's listing has its own margin. So a day yields ONE point, picked
 * by `SOURCE_PRIORITY`: LiteLLM first, because it is the catalogue the site's own
 * `fetch:reference-prices` step already consumes, which keeps the chart consistent with
 * the price the card shows. The source that won is named on the point, so a reader can
 * see that a day's figure is LiteLLM's rather than OpenRouter's.
 *
 * A day where a source published ONE price and never said which side of the call it
 * belongs to arrives as `usage` with `input`/`output` null. That is the ledger's own
 * field for "published one figure, side unknown" and it is passed through unchanged —
 * it is never split across input and output to make a prettier chart.
 */
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..');

/** Where the ledger lives. Override in .env; the default is the sibling assistant repo. */
export const LEDGER_DB =
  process.env.LEDGER_DB || join(REPO_ROOT, '..', 'my assistant', 'jarvis', 'data',
                                'price_history.db');

/** The generated identity map: which ledger identity holds each catalogue id's history. */
export const LEDGER_MAP =
  process.env.LEDGER_MAP || join(REPO_ROOT, 'src', 'data', 'ledgerCanonicalMap.json');

// Declared, documented order. Nothing clever: the first source that has a reading for a
// day owns that day's point.
export const SOURCE_PRIORITY = [
  'litellm',
  'modelsdev-history',
  'modelsdev',
  'openrouter',
  // The same OpenRouter document, as the Internet Archive captured it (2023-07 onwards).
  // It sits after the live feed because for a day both hold, the live read is the fresher
  // one; it exists for the days the live feed never saw.
  'openrouter-archive',
  'wayback',
];

/** A request may ask for at most this many days. */
export const MAX_DAYS = 730;

export function ledgerConfigured() {
  return existsSync(LEDGER_DB);
}

let _db = null;
export function ledgerDb() {
  if (_db) return _db;
  if (!ledgerConfigured()) return null;
  const db = new DatabaseSync(LEDGER_DB, { readOnly: true });
  _db = db;
  return db;
}

/** Test seam: drop the handle so the next read re-opens (or refuses to). */
export function _resetForTest() {
  if (_db) {
    try { _db.close(); } catch { /* already closed */ }
  }
  _db = null;
}

let _map = null;
export function canonicalMap() {
  if (_map) return _map;
  if (!existsSync(LEDGER_MAP)) return null;
  try {
    _map = JSON.parse(readFileSync(LEDGER_MAP, 'utf8'));
  } catch {
    return null;
  }
  return _map;
}

/**
 * Which ledger identity answers for a catalogue id.
 *
 * The identity rules live in the ledger, next to their tests, and are projected into
 * `ledgerCanonicalMap.json`. Re-implementing them here in a second language is how a
 * matcher drifts and quietly stops matching, so this returns null rather than guessing.
 */
export function canonicalFor(catalogueId) {
  const map = canonicalMap();
  if (!map) return null;
  const row = (map.models || []).find((m) => m.id === catalogueId);
  if (!row || !row.matched) return null;
  return row.canonicalKey;
}

/**
 * Collapse readings to one point per day.
 *
 * Rows arrive `(observed_on, source, provider, input, output, usage)` for ONE canonical
 * key. A day is emitted at most once, and only from a row that actually carried a
 * figure — a day whose only row is all-null contributes nothing, because "no price was
 * published" is not a price and must not be drawn as a point.
 */
export function onePerDay(rows) {
  const byDay = new Map();
  for (const r of rows) {
    const day = String(r.observed_on || r[0] || '');
    const source = r.source || r[1] || '';
    const input = r.input_per_m ?? r[2] ?? null;
    const output = r.output_per_m ?? r[3] ?? null;
    const usage = r.usage_per_m ?? r[4] ?? null;
    if (!day) continue;
    if (input === null && output === null && usage === null) continue;
    const rank = SOURCE_PRIORITY.indexOf(source);
    const prev = byDay.get(day);
    if (!prev || (rank === -1 ? Infinity : rank) < prev.rank) {
      byDay.set(day, { day, source, rank, input, output, usage });
    }
  }
  return [...byDay.values()]
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
    .map(({ day, source, input, output, usage }) => ({ day, source, input, output, usage }));
}

/** The gaps inside the series' own span — the days a reader would assume are covered. */
export function gapsIn(series) {
  if (series.length < 2) return [];
  const first = series[0].day;
  const last = series[series.length - 1].day;
  const have = new Set(series.map((p) => p.day));
  const out = [];
  const start = Date.parse(first);
  const end = Date.parse(last);
  for (let t = start; t <= end; t += 86400000) {
    const day = new Date(t).toISOString().slice(0, 10);
    if (!have.has(day)) out.push(day);
  }
  return out;
}

/** What the UI shows: the level now, the span it covers, and the recorded moves. */
export function summarize(series, moves = []) {
  const priced = series.filter((p) => p.input !== null && p.output !== null);
  const usage = series.filter((p) => p.usage !== null && p.input === null);
  const levels = series.flatMap((p) =>
    [p.input, p.output, p.usage].filter((v) => v !== null && v > 0));
  return {
    days: series.length,
    firstDay: series.length ? series[0].day : null,
    lastDay: series.length ? series[series.length - 1].day : null,
    gaps: gapsIn(series),
    // The series itself. A chart is the point of the endpoint, so it ships: one point
    // per observed day, in order, with the source that won that day named on the point.
    series,
    // The most recent reading is the level "now"; it is not an average of the series.
    current: series.length ? series[series.length - 1] : null,
    lowest: levels.length ? Math.min(...levels) : null,
    highest: levels.length ? Math.max(...levels) : null,
    inputOutputDays: priced.length,
    usageOnlyDays: usage.length,
    moves,
  };
}

/**
 * Read one model's history from the ledger.
 *
 * Returns `{ ok: false, reason }` — never throws — so a route can turn it into a quiet
 * 404/503 and the page can say "the ledger has no history for this model" instead of
 * rendering an empty chart that reads as a broken one.
 */
export function queryHistory(catalogueId, { days = MAX_DAYS } = {}) {
  const key = canonicalFor(catalogueId);
  if (!key) {
    return { ok: false, reason: 'no_ledger_identity', id: catalogueId };
  }
  const db = ledgerDb();
  if (!db) return { ok: false, reason: 'ledger_unavailable', id: catalogueId };
  const span = Math.max(1, Math.min(Number(days) || MAX_DAYS, MAX_DAYS));
  let rows;
  let latest;
  try {
    // The window is anchored to the model's own most recent reading, not to today. A
    // ledger that has not been collected for a week would otherwise answer `days=30` with
    // 23 days of data while holding 30 — the bound would be measuring the collector's
    // uptime rather than the history. `>` on `latest - N` yields exactly N days.
    latest = db.prepare(
      'SELECT MAX(observed_on) AS last FROM price_snapshots WHERE canonical_key = ?'
    ).get(key)?.last ?? null;
    rows = db.prepare(
      `SELECT observed_on, source, provider, input_per_m, output_per_m, usage_per_m
         FROM price_snapshots
        WHERE canonical_key = ?
          AND observed_on > date(?, ?)
        ORDER BY observed_on`).all(key, latest, `-${span} days`);
  } catch {
    return { ok: false, reason: 'ledger_unreadable', id: catalogueId };
  }
  let moves = [];
  try {
    moves = db.prepare(
      `SELECT kind, from_value, to_value, detected_on
         FROM price_changes
        WHERE canonical_key = ? AND kind IN ('input','output','usage','cache_read')
          AND detected_on > date(?, ?)
        ORDER BY detected_on`).all(key, latest, `-${span} days`);
  } catch {
    moves = [];
  }
  const series = onePerDay(rows);
  return {
    ok: true,
    id: catalogueId,
    canonicalKey: key,
    requestedDays: span,
    ...summarize(series, moves.map((m) => ({
      kind: m.kind,
      from: m.from_value,
      to: m.to_value,
      day: m.detected_on,
    }))),
  };
}

/** Coverage across the whole catalogue, for the /price-index page. */
export function coverage() {
  const map = canonicalMap();
  if (!map) return { ok: false, reason: 'map_unavailable' };
  const models = map.models || [];
  const matched = models.filter((m) => m.matched);
  const bands = { year: 0, quarter: 0, month: 0, any: 0 };
  for (const m of matched) {
    if (m.days >= 365) bands.year += 1;
    if (m.days >= 90) bands.quarter += 1;
    if (m.days >= 30) bands.month += 1;
    if (m.days > 1) bands.any += 1;
  }
  return {
    ok: true,
    generatedAt: map.generatedAt || null,
    catalogueIds: map.ids || models.length,
    identities: map.identities || matched.length,
    matched: matched.length,
    ...bands,
  };
}
