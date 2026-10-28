#!/usr/bin/env node
/**
 * Registry snapshot — everything a public registry publishes about every model it lists.
 *
 * Run:  node scripts/snapshot-registry.mjs [--json] [--quiet]
 *
 * WHY THIS CAN COVER EVERYTHING
 * OpenRouter publishes its full registry with no key and no auth, and it publishes a great deal
 * per entry: price (input, output and cached-read), context window, maximum output tokens,
 * modality, knowledge cutoff, Hugging Face id, moderation flag, creation date, expiry, reasoning
 * support and a description. All 468 entries carry the core fields.
 *
 * That is the difference between this and the catalogue verifier. The verifier is *confirming
 * claims the site makes*, so it can only check the handful of curated models that match a
 * registry entry confidently — which is why most of the original 29 were skipped. This script makes no claims.
 * It records what a source said, for every model the source lists. Its coverage is the
 * registry's, not the catalogue's.
 *
 * WHY IT RECORDS MOVEMENT, NOT STATE
 * `changes` holds only values that MOVED, so the file records history rather than accumulating a
 * daily copy of everything. `latest` holds one reading per model, so the next run has something
 * to diff against. A history that is a stack of identical daily snapshots tells you nothing and
 * grows forever.
 *
 * WHAT IT CANNOT DO — the honest limit
 * It records OpenRouter's listing price. That is OpenRouter's price, not the publisher's: for a
 * model served directly by Anthropic or Groq the two are different numbers. Every reading
 * carries a `source` for exactly that reason. And it cannot supply what no registry publishes —
 * rate limits, free-tier terms, the things the Free Quota tab runs on. Those are per-PROVIDER
 * facts, not per-model, and they need research against vendor documentation.
 *
 * HISTORY STARTS NOW. It cannot be backfilled: nobody recorded yesterday's prices, and inventing
 * a series would be the fabrication this project refuses.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const LEDGER = join(ROOT, 'src', 'data', 'registrySnapshot.ts');
const SNAPSHOT = join(ROOT, '.workbuddy-ai', 'registry', 'latest.json');
const MARKER = 'export const REGISTRY_SNAPSHOT: RegistrySnapshot = ';
const REGISTRY = 'https://openrouter.ai/api/v1/models';
const UA = 'ModelPulse-registry-snapshot/1.0 (+local QA; keyless)';

/**
 * Fields where a change is worth recording.
 *
 * `description` and `name` are deliberately absent: registries reword them constantly, and a
 * change log full of copy edits would bury a price rise. `released`, `modality`, `knowledgeCutoff`
 * and `huggingFaceId` are absent because they are facts about the model that do not move — if one
 * of them changes, the entry has probably been repointed at a different model, which is a
 * different kind of problem and not one a silent edit should absorb.
 */
const TRACKED = ['input', 'output', 'cacheRead', 'context', 'maxOutput', 'moderated', 'expires'];

/** Per-token price string -> USD per 1M tokens, rounded to 6dp, or null. */
function perMillion(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 1e6 * 1e6) / 1e6;
}

/** Unix seconds -> `YYYY-MM-DD`, or null. */
function isoDay(seconds) {
  const n = Number(seconds);
  if (!Number.isFinite(n) || n <= 0) return null;
  const d = new Date(n * 1000);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

async function fetchRegistry() {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 30_000);
  try {
    const res = await fetch(REGISTRY, { signal: ac.signal, headers: { 'user-agent': UA } });
    if (!res.ok) throw new Error(`http ${res.status}`);
    const body = await res.json();
    return Array.isArray(body?.data) ? body.data : [];
  } finally {
    clearTimeout(timer);
  }
}

/** The existing ledger, or an empty one. Anchored on the export, never on a bare brace. */
async function readLedger() {
  let text;
  try {
    text = await readFile(LEDGER, 'utf8');
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err;
    return { latest: {}, changes: [] };
  }
  const start = text.indexOf(MARKER);
  if (start === -1) throw new Error(`${LEDGER} exists but has no export to merge into`);
  try {
    return JSON.parse(text.slice(start + MARKER.length).trim().replace(/;\s*$/, ''));
  } catch {
    // A truncated or hand-edited ledger must not be silently discarded and rebuilt.
    throw new Error(`${LEDGER} could not be parsed — refusing to overwrite it`);
  }
}

/** Everything the registry publishes about one model, in the shape the app understands. */
function readModel(entry, today) {
  const p = entry.pricing ?? {};
  return {
    at: today,
    source: 'openrouter',
    name: entry.name ?? entry.id,
    context: typeof entry.context_length === 'number' ? entry.context_length : null,
    maxOutput: Number.isFinite(entry.top_provider?.max_completion_tokens)
      ? entry.top_provider.max_completion_tokens : null,
    input: perMillion(p.prompt),
    output: perMillion(p.completion),
    cacheRead: perMillion(p.input_cache_read),
    modality: entry.architecture?.modality ?? null,
    knowledgeCutoff: entry.knowledge_cutoff ?? null,
    huggingFaceId: entry.hugging_face_id ?? null,
    moderated: typeof entry.top_provider?.is_moderated === 'boolean'
      ? entry.top_provider.is_moderated : null,
    released: isoDay(entry.created),
    expires: entry.expiration_date ? String(entry.expiration_date).slice(0, 10) : null,
    reasoning: Boolean(entry.reasoning),
    description: typeof entry.description === 'string' ? entry.description : null
  };
}


/** The payload as committed: without the run timestamp, with sorted model keys. */
function committed(payload) {
  const { generatedAt: _generatedAt, ...rest } = payload;
  return {
    ...rest,
    latest: Object.fromEntries(
      Object.entries(rest.latest ?? {}).sort(([a], [b]) => a.localeCompare(b))
    )
  };
}

function writeLedger(payload) {
  const header = [
    '/**',
    ' * Registry snapshot — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/snapshot-registry.mjs',
    ' *',
    ' * `latest` is one reading per model, used as the diff base for the next run.',
    ' * `changes` is append-only and records only values that MOVED.',
    ' *',
    " * `source` on every reading is the registry it came from. For OpenRouter entries that is",
    " * OpenRouter's own listing price, NOT the publisher's — the two differ for any model served",
    ' * directly by its publisher.',
    ' *',
    ' * Not imported by the app: it is read by scripts and reported on the /site page, so it does',
    ' * not enter the bundle.',
    ' */',
    "import type { RegistrySnapshot } from '../types/registry';",
    '',
    // `generatedAt` is left out of the committed file: it changes on every run, which would
    // make every run a commit even when no price moved. The mirror below keeps it, and the
    // file's own git history says when it was written.
    MARKER + JSON.stringify(committed(payload), null, 2) + ';',
    ''
  ].join('\n');
  return writeFile(LEDGER, header, 'utf8');
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const today = new Date().toISOString().slice(0, 10);

  const registry = await fetchRegistry();
  if (registry.length === 0) {
    console.error('snapshot-registry: the registry returned nothing — refusing to write a blank ledger');
    process.exitCode = 1;
    return;
  }

  const prior = await readLedger();
  const priorLatest = prior.latest ?? {};
  const priorChanges = prior.changes ?? [];
  const firstRun = Object.keys(priorLatest).length === 0;

  const latest = {};
  const fresh = [];

  for (const entry of registry) {
    if (!entry?.id) continue;
    const reading = readModel(entry, today);
    latest[entry.id] = reading;

    const before = priorLatest[entry.id];
    if (!before) continue;                    // newly listed — the baseline carries it
    for (const field of TRACKED) {
      const from = before[field] ?? null;
      const to = reading[field] ?? null;
      // A null means the source published nothing, which is not a change to zero — so a null is
      // recorded only when it appears or disappears, never when one unmeasurable value replaces
      // another.
      if (from === to) continue;
      if (from === null && to === null) continue;
      fresh.push({ at: today, id: entry.id, field, from, to, source: 'openrouter' });
    }
  }

  const changes = [...priorChanges, ...fresh];
  const expiring = Object.entries(latest).filter(([, m]) => m.expires);

  const payload = {
    scope:
      'Everything the OpenRouter registry publishes about every model it lists, read keyless: '
      + 'price (input, output, cached read), context window, maximum output, modality, knowledge '
      + 'cutoff, Hugging Face id, moderation, release date, expiry, reasoning support and '
      + 'description. This is OpenRouter\'s listing price, not the publisher\'s. It does NOT '
      + 'cover rate limits or free-tier terms — no registry publishes those, they are per-provider '
      + 'facts, and they need research against vendor documentation. History begins at the first '
      + 'run and cannot be backfilled.',
    generatedAt: new Date().toISOString(),
    firstRunAt: prior.firstRunAt ?? new Date().toISOString(),
    tracked: Object.keys(latest).length,
    latest,
    changes
  };

  await writeLedger(payload);
  await mkdir(join(ROOT, '.workbuddy-ai', 'registry'), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify({
    generatedAt: payload.generatedAt,
    scope: payload.scope,
    tracked: payload.tracked,
    changeCount: changes.length,
    firstRunAt: payload.firstRunAt,
    expiringCount: expiring.length,
    changes,
    latest
  }, null, 2), 'utf8');

  if (!args.has('--quiet')) {
    console.log(`registry snapshot — ${payload.tracked} models, full published spec`);
    console.log(`  baseline:   ${firstRun ? 'seeded today (history starts here)' : `since ${payload.firstRunAt.slice(0, 10)}`}`);
    console.log(`  changes:    ${changes.length} total, ${fresh.length} new today`);
    for (const c of fresh.slice(0, 10)) console.log(`    ${c.id}  ${c.field}: ${c.from} -> ${c.to}`);
    if (fresh.length > 10) console.log(`    ... and ${fresh.length - 10} more`);
    console.log(`  expiring:   ${expiring.length} listing(s) carry an expiry date`);
    console.log(`  ledger:     ${LEDGER}`);
  }
  if (args.has('--json')) {
    console.log(JSON.stringify({ tracked: payload.tracked, changes: changes.length, new: fresh.length, expiring: expiring.length }));
  }
}

main().catch((err) => {
  console.error(`snapshot-registry FAILED: ${err?.stack || err}`);
  process.exitCode = 1;
});
