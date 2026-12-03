#!/usr/bin/env node
/**
 * Catalogue intake — draft catalogue rows for new registry listings.
 *
 * Run:  node scripts/draft-catalogue-intake.mjs [--dry-run] [--json] [--quiet]
 *                                          [--window=45] [--max=25]
 *
 * WHAT IT DOES
 * Reads the registry snapshot, works out which listings the curated catalogue does not already
 * cover, and drafts a catalogue-shaped row for each of the new ones — built **only** from fields
 * the registry published. The result is written to `src/data/catalogueIntake.ts`, which
 * `src/data/modelsData.ts` appends to the catalogue.
 *
 * WHY THIS EXISTS
 * The catalogue is hand-curated and does not grow by itself, so a model published today is
 * invisible to the committed catalogue — and therefore to the prerendered pages and the assistant
 * index — until a person types a row. This is the daily job that types the row a machine can:
 * the id, the name, the price, the context window and the capability flags the registry states.
 *
 * WHAT IT WILL NOT DO
 * It never invents a value. A field the registry published nothing for is named in the row's
 * `missing` and left out; `rateLimits` and `parameterSize` are never stated at all, because no
 * registry publishes them and they need vendor documentation. Every drafted row is `unverified`
 * with empty metrics — a reading, not a checked fact.
 *
 * WHY THE ROWS PERSIST
 * The recency window decides what may *enter*; it never evicts what is already in. A row drops
 * out only when the curated catalogue gains the model by hand (it is covered), when the registry
 * stops publishing it, or when the listing contradicts itself. Otherwise the model would leave
 * the catalogue again 45 days after it stopped being news.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  selectIntake,
  mergeIntake,
  coveredKeysFor,
  isNew,
  renderModule,
  stablePart,
  DEFAULT_WINDOW_DAYS,
  DEFAULT_MAX_PER_RUN
} from './lib/catalogueIntake.mjs';
import { applyResearchToRows, mergeResearchRecords } from './lib/catalogueResearch.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'src', 'data', 'catalogueIntake.ts');
const RESEARCH = join(ROOT, 'src', 'data', 'catalogueIntakeResearch.ts');
/** The local mirror `snapshot-registry.mjs` writes earlier in the same chain run. */
const MIRROR = join(ROOT, '.workbuddy-ai', 'registry', 'latest.json');
const SNAPSHOT = join(ROOT, 'src', 'data', 'registrySnapshot.ts');
const SNAPSHOT_MARKER = 'export const REGISTRY_SNAPSHOT: RegistrySnapshot = ';
const OUT_MARKER = 'export const CATALOGUE_INTAKE: CatalogueIntake = ';
const RESEARCH_MARKER = 'export const CATALOGUE_INTAKE_RESEARCH: CatalogueIntakeResearch = ';

/** The registry readings: the run's own mirror first, the committed snapshot as a fallback. */
async function loadLatest() {
  try {
    const mirror = JSON.parse(await readFile(MIRROR, 'utf8'));
    if (mirror?.latest && Object.keys(mirror.latest).length > 0) {
      return { latest: mirror.latest, from: '.workbuddy-ai/registry/latest.json' };
    }
  } catch {
    // fall through to the committed snapshot
  }
  const text = await readFile(SNAPSHOT, 'utf8');
  const start = text.indexOf(SNAPSHOT_MARKER);
  if (start === -1) throw new Error(`${SNAPSHOT} has no REGISTRY_SNAPSHOT export`);
  const parsed = JSON.parse(text.slice(start + SNAPSHOT_MARKER.length).trim().replace(/;\s*$/, ''));
  return { latest: parsed.latest ?? {}, from: 'src/data/registrySnapshot.ts' };
}

async function readExisting() {
  try {
    const text = await readFile(OUT, 'utf8');
    const start = text.indexOf(OUT_MARKER);
    if (start === -1) return null;
    return JSON.parse(text.slice(start + OUT_MARKER.length).trim().replace(/;\s*$/, ''));
  } catch {
    return null;
  }
}

/**
 * The research already on disk.
 *
 * A row is rebuilt from the current registry reading on every run, which deliberately drops
 * every value it cannot re-derive. The citations research added are not re-derivable from the
 * registry, so they are re-applied here. Without this, one daily pass would silently erase every
 * vendor-sourced fact and the next research pass would have to buy them again.
 */
async function readExistingResearch() {
  try {
    const text = await readFile(RESEARCH, 'utf8');
    const start = text.indexOf(RESEARCH_MARKER);
    if (start === -1) return null;
    return JSON.parse(text.slice(start + RESEARCH_MARKER.length).trim().replace(/;\s*$/, ''));
  } catch {
    return null;
  }
}

function flag(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  if (!hit) return fallback;
  const value = Number(hit.slice(name.length + 3));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const quiet = args.has('--quiet');
  const windowDays = flag('window', DEFAULT_WINDOW_DAYS);
  const maxNewPerRun = flag('max', DEFAULT_MAX_PER_RUN);
  const today = new Date().toISOString().slice(0, 10);

  const { latest, from } = await loadLatest();
  if (Object.keys(latest).length === 0) {
    console.error('draft-catalogue-intake: no registry readings — nothing to draft from');
    process.exitCode = 1;
    return;
  }

  // A source module is imported by URL, never by bare path: on Windows `join(ROOT, ...)` is
  // `C:\...` and the ESM loader reads `c:` as a scheme (ERR_UNSUPPORTED_ESM_URL_SCHEME).
  const { CURATED_MODELS } = await import(
    pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href
  );

  // Coverage is measured against the CURATED rows only. Measuring against `MODELS_DATA` would
  // count this file's own rows and every drafted row would vanish on the next run. Every
  // identifier a curated row declares counts, so a registry listing cannot slip past an alias.
  const coveredKeys = coveredKeysFor(CURATED_MODELS);

  const { rows: eligible, considered, rejected } = selectIntake({ latest, coveredKeys, today });
  const existing = await readExisting();
  const { rows: draftedRows, added, dropped, deferred } = mergeIntake({
    existingRows: existing?.rows ?? [],
    eligibleRows: eligible,
    today,
    windowDays,
    maxNewPerRun
  });

  // Re-apply the vendor research this run did not re-read. The rebuild above is a fresh registry
  // reading, and research facts are not registry fields — dropping them here would undo the
  // research pass every day.
  //
  // The research is **reconciled against the rows as they are now drafted** before it is
  // applied, because a fact can stop naming its model: another listing with the same family
  // token joins the catalogue, and the family rule that let a shared word stand in for the
  // model's name is withdrawn. Reconciling first means such a fact is dropped here rather than
  // carried, and the value it had written is never written again.
  const research = await readExistingResearch();
  const reconciled = mergeResearchRecords({
    existingRecords: research?.records ?? [],
    rows: draftedRows,
    refreshedRecords: []
  });
  const rows = applyResearchToRows(draftedRows, { ...(research ?? {}), records: reconciled });

  const tooOld = eligible.filter((r) => !isNew(r, today, windowDays)).length;
  const intake = {
    scope:
      'Registry listings (OpenRouter, keyless) the curated catalogue does not already cover, '
      + 'drafted into catalogue rows from the fields the registry published. Every value cites the '
      + 'registry; fields it published nothing for are named in `missing` and omitted. Vendor '
      + 'research in `catalogueIntakeResearch.ts` fills only fields the registry left empty, and '
      + 'only when its exact quote was verified against a fetched vendor page. Rate limits and '
      + 'prices are never copied from the vendor’s direct API onto a gateway row. Rows enter only while '
      + `within ${windowDays} days of release, at most ${maxNewPerRun} per run, and are kept until `
      + 'the curated catalogue covers the model or the registry withdraws it.',
    generatedAt: new Date().toISOString(),
    windowDays,
    maxPerRun: maxNewPerRun,
    considered,
    rejected: { ...rejected, ...(tooOld > 0 ? { 'too-old-to-enter': tooOld } : {}) },
    deferred,
    rows
  };

  const changed = !existing || stablePart(existing) !== stablePart(intake);
  if (args.has('--dry-run')) {
    console.log(`would ${changed ? 'write' : 'leave unchanged'}: ${rows.length} intake row(s)`
      + ` (+${added} new, -${dropped} dropped, ${deferred} deferred)`);
    if (args.has('--json')) console.log(JSON.stringify(intake, null, 2));
    return;
  }

  if (changed) await writeFile(OUT, renderModule(intake), 'utf8');

  if (!quiet) {
    console.log(`catalogue intake — ${rows.length} row(s), from ${from}`);
    console.log(`  considered: ${considered} registry listing(s) not already covered by hand`);
    console.log(`  drafted:    +${added} new, -${dropped} dropped, ${deferred} deferred`);
    console.log(`  rejected:   ${Object.entries(intake.rejected).map(([k, v]) => `${k}=${v}`).join(' ') || 'none'}`);
    console.log(`  file:       ${changed ? 'written' : 'unchanged'} — ${OUT}`);
  }
  if (args.has('--json')) console.log(JSON.stringify(intake, null, 2));
}

main().catch((err) => {
  console.error(`draft-catalogue-intake FAILED: ${err?.stack ?? err}`);
  process.exitCode = 1;
});
