#!/usr/bin/env node
/**
 * Repair a recorded day that was a reading of this machine, not of the providers.
 *
 * ## The fault
 *
 * The status recorder used to map every probe that did not produce an operational or down
 * verdict to `degraded` — including a timeout, where nothing came back at all. When the
 * machine this site runs on loses its connection, every probe times out, and the day is
 * written as fifty providers being degraded at once.
 *
 * That is not a backfill or a guess about the past. It is the opposite: a day whose readings
 * are all the same non-operational value is a day the recorder could not measure, and the
 * truthful row for it is `unknown` — "we did not hear back" — not `degraded`.
 *
 * ## The rule it uses
 *
 * A day is repaired when **at least 90% of the providers recorded that day share one
 * non-operational status**, and at least ten providers were recorded. A day where one
 * provider is down and forty-nine are fine is a real day and is left alone. A day where all
 * fifty are "degraded" is a fact about the recorder's vantage point.
 *
 * The recorder itself is fixed, so this only ever applies to days recorded before the fix.
 *
 * Run:  node scripts/repair-status-unknown.mjs            (dry run — prints, changes nothing)
 *       node scripts/repair-status-unknown.mjs --apply    (writes the repair)
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DB = process.env.MODELPULSE_DB ?? join(ROOT, 'server', 'data', 'modelpulse.db');
const APPLY = process.argv.includes('--apply');

/** The share of one status above which a day is a site-side reading. */
const MASS_SHARE = 0.9;
/** The number of providers below which a share is not meaningful. */
const MIN_PROVIDERS = 10;

if (!existsSync(DB)) {
  console.error(`No database at ${DB}. Nothing to repair.`);
  process.exit(1);
}

const db = new DatabaseSync(DB);

const days = db
  .prepare(
    `SELECT day, status, COUNT(*) AS n
     FROM provider_snapshots
     GROUP BY day, status
     ORDER BY day ASC`
  )
  .all();

/** day → { total, byStatus } */
const byDay = new Map();
for (const row of days) {
  const entry = byDay.get(row.day) ?? { total: 0, byStatus: {} };
  entry.total += row.n;
  entry.byStatus[row.status] = row.n;
  byDay.set(row.day, entry);
}

const suspect = [];
for (const [day, entry] of byDay) {
  if (entry.total < MIN_PROVIDERS) continue;
  for (const [status, count] of Object.entries(entry.byStatus)) {
    if (status === 'operational' || status === 'unknown') continue;
    if (count / entry.total >= MASS_SHARE) {
      suspect.push({ day, status, count, total: entry.total });
      break;
    }
  }
}

if (suspect.length === 0) {
  console.log('No site-side reading days found. Nothing to repair.');
  process.exit(0);
}

const detail =
  'Site-side reading: no provider answered from the recording machine, so the day is ' +
  'recorded as unmeasured rather than as a provider fault.';

console.log(`${APPLY ? 'Repairing' : 'Would repair'} ${suspect.length} day(s):`);
for (const entry of suspect) {
  console.log(
    `  ${entry.day}  ${entry.count}/${entry.total} recorded ${entry.status} → unknown`
  );
}

if (!APPLY) {
  console.log('\nDry run. Re-run with --apply to write the repair.');
  process.exit(0);
}

const update = db.prepare(
  `UPDATE provider_snapshots
   SET status = 'unknown', latency_ms = NULL, detail = ?
   WHERE day = ? AND status = ?`
);

let changed = 0;
for (const entry of suspect) {
  changed += update.run(detail, entry.day, entry.status).changes;
}

console.log(`\nRepaired ${changed} row(s). The status page and the feed will both show these`);
console.log('days as "No answer", which is what they are.');
db.close();
