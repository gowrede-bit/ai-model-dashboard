#!/usr/bin/env node
/**
 * Catalogue changelog generator — what entered and left the catalogue, and when.
 *
 * Run:  node scripts/catalogue-changelog.mjs [--dry-run]
 *
 * WHY THIS IS NOT PURELY GIT-DERIVED
 * The roadmap said "derive it from git". That was wrong, and the repository proves it: only TWO
 * commits have ever touched `src/data/modelsData.ts` (2026-09-13 initial, 2026-09-27 provenance
 * rework), while the entire recent churn — one model added, six dead ones removed — is
 * UNCOMMITTED and therefore invisible to git history. A git-only changelog would have been
 * almost empty and would have missed precisely the events this feature exists to record.
 *
 * So the ledger has two honest sources:
 *
 *   1. COMMITTED history — walked commit by commit, each entry citing its commit SHA.
 *   2. OBSERVED working tree — the delta between the last committed revision and the file on
 *      disk right now, dated by that file's mtime. That is a real observation, not a guess: it
 *      is the moment the file was last written. It is coarse, and `evidence` says so.
 *
 * Going forward the daily sweep appends to the same ledger, so the future is recorded by
 * observation rather than reconstructed.
 *
 * WHY IT MERGES INSTEAD OF OVERWRITING
 * Regenerating from scratch every run would erase observed entries that git knows nothing
 * about. Existing entries are preserved and new ones appended, keyed so a re-run is idempotent.
 * The ledger is append-only in effect.
 *
 * WHAT IT WILL NOT DO
 * It never infers a date it does not have. An uncommitted change gets the file mtime and is
 * labelled `observed`; it does not get a fabricated commit date. A change whose date is genuinely
 * unknown is not silently dropped — it is recorded with the evidence that exists.
 */
import { readFile, writeFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
// The catalogue has two committed sources, and the changelog has to cover both.
//
// The **hand-curated** file is the rows a curator wrote. The **registry intake** is the rows
// drafted from OpenRouter's own registry listing — which is where most of the catalogue's
// churn actually happens. Tracking only the first meant the panel said "no change" on days
// when the registry had added and removed listings the reader could see on the first page,
// which is exactly how a changelog reads as abandoned.
const SOURCES = [
  { path: 'src/data/modelsData.ts', kind: 'curated' },
  { path: 'src/data/catalogueIntake.ts', kind: 'registry' }
];
// Emitted as a TypeScript module rather than JSON: the app's tsconfig has no
// `resolveJsonModule`, and every other data source in this project is a `src/data/*.ts` module.
// Matching that convention means no tsconfig change and a fully typed import.
const LEDGER = join(ROOT, 'src', 'data', 'catalogueChangelog.ts');
// The freshness stamp. Separate file on purpose — see the write below.
const CHECK = join(ROOT, 'src', 'data', 'catalogueCheck.ts');

/** Fields whose change is worth recording. Values are NOT recorded — only which fields moved. */
const SPEC_FIELDS = ['contextWindow', 'parameterSize', 'providerId', 'freeTierType'];

// ---------------------------------------------------------------------------
// parsing a revision of the catalogue
// ---------------------------------------------------------------------------

/** Top-level model ids sit at exactly four spaces of indentation. */
const ID_RE = /^ {4}id: '([^']+)',/gm;

function field(block, name, quote = true) {
  const m = quote
    ? block.match(new RegExp(`^ {4}${name}: '((?:[^'\\\\]|\\\\.)*)',`, 'm'))
    : block.match(new RegExp(`^ {4}${name}: ([^,\\n]+),`, 'm'));
  return m ? m[1] : null;
}

/**
 * Every model in a revision of the source, as {id -> {name, providerId, ...specs}}.
 *
 * Blocks are sliced between consecutive top-level ids rather than parsed with a nested-object
 * regex — a model contains `pricing: { ... }` and `metrics: { ... }`, and a regex spanning those
 * would happily run past the end of one model into the next.
 */
function parseCatalogue(source) {
  const out = new Map();
  const hits = [...source.matchAll(ID_RE)];
  for (let i = 0; i < hits.length; i++) {
    const id = hits[i][1];
    const start = hits[i].index;
    const end = i + 1 < hits.length ? hits[i + 1].index : source.length;
    const block = source.slice(start, end);
    out.set(id, {
      id,
      name: field(block, 'name'),
      providerId: field(block, 'providerId'),
      contextWindow: field(block, 'contextWindow', false),
      parameterSize: field(block, 'parameterSize'),
      freeTierType: field(block, 'freeTierType')
    });
  }
  return out;
}

/**
 * Every model in a revision of the **registry intake**, as the same shape.
 *
 * The intake is a generated module whose rows are JSON, so it is read as JSON rather than
 * sliced by regex. The fields the ledger records are the same ones the curated file carries,
 * so the two sources diff identically.
 */
function parseIntake(source) {
  const out = new Map();
  const marker = 'export const CATALOGUE_INTAKE: CatalogueIntake = ';
  const start = source.indexOf(marker);
  if (start === -1) return out;
  let parsed;
  try {
    parsed = JSON.parse(source.slice(start + marker.length).trim().replace(/;\s*$/, ''));
  } catch {
    return out;
  }
  for (const row of parsed.rows ?? []) {
    const model = row?.model;
    if (!model || typeof model.id !== 'string') continue;
    out.set(model.id, {
      id: model.id,
      name: model.name ?? null,
      providerId: model.providerId ?? null,
      contextWindow: model.contextWindow ?? null,
      parameterSize: model.parameterSize ?? null,
      freeTierType: model.freeTierType ?? null
    });
  }
  return out;
}

/** The parser for one source. */
const parserFor = (kind) => (kind === 'registry' ? parseIntake : parseCatalogue);

// ---------------------------------------------------------------------------
// git history
// ---------------------------------------------------------------------------

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

/**
 * Every commit that touched one catalogue source, oldest first, with the file's content at
 * that commit.
 *
 * `--follow` so the history survives a rename, and `-z`-free output because we only need the
 * metadata plus a `git show` per revision.
 */
function committedRevisions(source) {
  const parse = parserFor(source.kind);
  const log = git(['log', '--follow', '--reverse', '--format=%H%x1f%aI%x1f%s', '--', source.path]);
  const rows = log.split('\n').filter(Boolean).map((line) => {
    const [sha, at, subject] = line.split('\x1f');
    return { sha, at, subject };
  });
  return rows.map((row) => {
    let content = '';
    try {
      content = git(['show', `${row.sha}:${source.path}`]);
    } catch {
      // The path did not exist at this revision (e.g. an earlier name under --follow).
    }
    return { ...row, models: parse(content) };
  });
}

// ---------------------------------------------------------------------------
// building the ledger
// ---------------------------------------------------------------------------

/** A stable identity for an entry, so a re-run does not duplicate it. */
const entryKey = (e) => `${e.kind}|${e.modelId}|${e.at}|${e.evidence}`;

function change(kind, model, at, evidence, extra = {}) {
  return {
    at,
    kind,
    modelId: model?.id ?? extra.modelId ?? null,
    name: model?.name ?? null,
    providerId: model?.providerId ?? null,
    evidence,
    ...extra
  };
}

/** Diff two parsed catalogues into ledger entries. */
function diffCatalogue(prev, next, at, evidence, commit) {
  const entries = [];
  const meta = { evidence, ...(commit ? { commit } : {}) };

  for (const [id, model] of next) {
    if (!prev.has(id)) {
      entries.push(change('added', model, at, evidence, commit ? { commit } : {}));
      continue;
    }
    const before = prev.get(id);
    const fields = SPEC_FIELDS.filter((f) => String(before[f]) !== String(model[f]));
    if (fields.length > 0) {
      entries.push(change('spec-changed', model, at, evidence, { fields, ...(commit ? { commit } : {}) }));
    }
  }
  for (const [id, model] of prev) {
    if (!next.has(id)) {
      // The model is gone, so its current metadata no longer exists; keep the last known name.
      entries.push(change('removed', model, at, evidence, { ...meta, name: model.name }));
    }
  }
  return entries;
}

async function buildLedger() {
  const entries = [];

  for (const source of SOURCES) {
    const revisions = committedRevisions(source);

    for (let i = 0; i < revisions.length; i++) {
      const rev = revisions[i];
      const prev = i > 0 ? revisions[i - 1].models : new Map();
      // The very first revision has no predecessor: everything in it is an addition, dated by
      // that commit. Recorded rather than skipped, so the ledger accounts for the whole catalogue.
      entries.push(...diffCatalogue(prev, rev.models, rev.at, 'commit', rev.sha.slice(0, 7)));
    }

    // The working tree, against the newest committed revision.
    const committedNow = revisions.length > 0 ? revisions[revisions.length - 1].models : new Map();
    const parse = parserFor(source.kind);
    const working = parse(await readFile(join(ROOT, source.path), 'utf8'));
    const mtime = (await stat(join(ROOT, source.path))).mtime.toISOString();
    entries.push(...diffCatalogue(committedNow, working, mtime, 'observed'));
  }

  const working = new Map();
  for (const source of SOURCES) {
    const parse = parserFor(source.kind);
    const rows = parse(await readFile(join(ROOT, source.path), 'utf8'));
    for (const [id, model] of rows) working.set(id, model);
  }
  const mtime = (await stat(join(ROOT, SOURCES[0].path))).mtime.toISOString();

  return { entries, working, mtime };
}

/** Merge new entries into an existing ledger, preserving anything already recorded. */
function merge(existing, incoming) {
  const byKey = new Map();
  for (const e of existing) byKey.set(entryKey(e), e);
  let added = 0;
  for (const e of incoming) {
    const k = entryKey(e);
    if (byKey.has(k)) continue;
    byKey.set(k, e);
    added++;
  }
  return { all: [...byKey.values()], added };
}

/**
 * Collapse entries that are the same event recorded more than once.
 *
 * WHY THIS HAS TO EXIST. The observed pass dates its entries by the source file's mtime, and
 * `at` is part of the merge key — so every rewrite of `modelsData.ts` handed the same fact a
 * fresh `at` and appended it again. By 2026-10-11 the ledger held three copies of one removal
 * and three of one addition, which made `counts.added` and `counts.removed` numbers that no
 * longer described anything (it claimed 18 removals; 6 models had actually left). A changelog
 * that overstates its own history is worse than one that omits it, so duplicates are folded
 * rather than left to accumulate.
 *
 * WHAT COUNTS AS THE SAME EVENT. Agreement on `kind`, `modelId`, and — for a spec change —
 * which fields moved. Note this deliberately does NOT include `at`: two entries describing
 * one change are the same change even when the mtime moved.
 *
 * WHICH ONE SURVIVES. A `commit` entry beats an `observed` one, because it cites a SHA the
 * reader can check, and an observation of a fact that a commit already records adds nothing.
 * Among committed duplicates one per SHA survives, so a model genuinely added, removed and
 * added again keeps both additions. Falling back to observation, the earliest survives — the
 * first time the change was seen.
 *
 * **A commit does not beat a LATER observation.** The rule is about the same event, and an
 * observation that is newer than every committed entry is a *later* event: the model was
 * removed by a commit and is present again in the working tree, uncommitted. Dropping that
 * observation made the ledger say the model was gone while the catalogue had it, so the
 * ledger's `net` stopped matching `added − removed` — and the site's own test caught it.
 * Measured on 2026-12-09, one registry listing removed on 2026-12-03 and drafted again that
 * day was the whole difference: 127 models, 126 accounted for.
 */
export function collapse(entries) {
  const groupKey = (e) =>
    e.kind === 'spec-changed'
      ? `${e.kind}|${e.modelId}|${(e.fields ?? []).join(',')}`
      : `${e.kind}|${e.modelId}`;

  const groups = new Map();
  for (const e of entries) {
    const k = groupKey(e);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(e);
  }

  const out = [];
  for (const group of groups.values()) {
    const committed = group.filter((e) => e.evidence === 'commit');
    if (committed.length > 0) {
      const bySha = new Map();
      for (const e of committed) if (!bySha.has(e.commit)) bySha.set(e.commit, e);
      out.push(...bySha.values());

      // An observation newer than every committed entry is a later change, not a duplicate.
      const latestCommitted = committed.reduce(
        (latest, e) => (String(e.at) > String(latest.at) ? e : latest),
        committed[0]
      );
      for (const e of group) {
        if (e.evidence === 'commit') continue;
        if (String(e.at) > String(latestCommitted.at)) out.push(e);
      }
      continue;
    }
    const observed = [...group].sort((a, b) => String(a.at).localeCompare(String(b.at)));
    out.push(observed[0]);
  }

  // Newest first; ties broken by id so the file is stable across runs.
  return out.sort(
    (a, b) => b.at.localeCompare(a.at) || String(a.modelId).localeCompare(String(b.modelId))
  );
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const { entries, working, mtime } = await buildLedger();

  let existing = [];
  try {
    const prior = await readFile(LEDGER, 'utf8');
    // Anchor on the export, NOT on the first '{' — the file begins with
    // `import type { CatalogueLedger } ...`, so a naive brace scan parses the import and fails,
    // which silently reset the ledger and re-added all 41 entries on every run.
    const marker = 'export const CATALOGUE_CHANGELOG: CatalogueLedger = ';
    const start = prior.indexOf(marker);
    if (start === -1) throw new Error('ledger has no export to merge into');
    const json = prior.slice(start + marker.length).trim().replace(/;\s*$/, '');
    existing = JSON.parse(json).entries ?? [];
  } catch {
    // No ledger yet — first run.
  }

  const { all: merged } = merge(existing, entries);
  const all = collapse(merged);

  const byKind = all.reduce((acc, e) => ({ ...acc, [e.kind]: (acc[e.kind] ?? 0) + 1 }), {});
  const addedIds = all.filter((e) => e.kind === 'added').length;
  const removedIds = all.filter((e) => e.kind === 'removed').length;

  const payload = {
    // Stated in the file itself so a reader cannot mistake the ledger's scope for the whole
    // catalogue's history. The two **committed** sources are both tracked; the models the
    // reader's browser merges in at runtime are not, because they are not ours to record.
    scope:
      'the committed catalogue (the hand-curated rows and the registry intake) — the listings a '
      + 'reader’s browser merges in at runtime are not tracked',
    generatedAt: new Date().toISOString(),
    sourceFileMtime: mtime,
    counts: {
      entries: all.length,
      added: addedIds,
      removed: removedIds,
      net: working.size,
      byKind
    },
    entries: all
  };

  // Compared against what is already on disk, not against how many were appended: `collapse`
  // may fold entries the previous run duplicated, and that is a change worth writing even when
  // nothing new was appended.
  const delta = all.length - existing.length;

  if (dryRun) {
    console.log(JSON.stringify(payload.counts, null, 2));
    console.log(`would change ${delta} entr${Math.abs(delta) === 1 ? 'y' : 'ies'}`);
    return;
  }

  // The FRESHNESS stamp, written on EVERY run — including runs that change nothing. "When the
  // catalogue last changed" and "when we last looked" are different facts, and a page that shows
  // only the first makes a daily maintenance job look abandoned (which is exactly how the owner
  // read a changelog frozen at 2026-10-28). It lives in its own file so the ledger keeps its
  // property above: a diff there means an entry moved, not just that the clock advanced.
  const checkAt = new Date().toISOString();
  const checkHeader = [
    '/**',
    ' * Catalogue check — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by `scripts/catalogue-changelog.mjs` on every run, including runs that change',
    ' * nothing. The website-keeper runs the catalogue chain once a day, so this is the honest',
    ' * answer to "is the catalogue still being maintained?" — it moves daily even on a day when',
    ' * no published value moved.',
    ' */',
    '',
    'export const CATALOGUE_CHECK = ' + JSON.stringify({
      checkedAt: checkAt,
      entries: all.length,
      models: working.size,
      added: addedIds,
      removed: removedIds
    }, null, 2) + ';',
    ''
  ].join('\n');
  await writeFile(CHECK, checkHeader, 'utf8');

  // Written only when the ENTRIES change. `generatedAt` moves on every run, so an unconditional
  // write left the file permanently dirty with a one-line diff and no change in meaning — and a
  // diff that is always present is a diff nobody reads.
  if (delta === 0 && JSON.stringify(all) === JSON.stringify(existing)) {
    console.log(`catalogue changelog — ${all.length} entries (unchanged, not rewritten)`);
    console.log(`  catalogue now: ${working.size} models`);
    console.log(`  added: ${addedIds}   removed: ${removedIds}`);
    console.log(`  checked at: ${checkAt}`);
    return;
  }

  const header = [
    '/**',
    ' * Catalogue changelog — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Regenerate with:  node scripts/catalogue-changelog.mjs',
    ' *',
    ' * Scope: ' + payload.scope + '.',
    ' *',
    " * `evidence` says how each change is known. `commit` means a git commit records it and",
    ' * `commit` cites the SHA. `observed` means it was found in the working tree before it was',
    " * committed, dated by the source file's mtime — coarse, and labelled as such. Nothing is",
    ' * inferred: a change with no date is not given one.',
    ' */',
    "import type { CatalogueLedger } from '../types/catalogue';",
    '',
    'export const CATALOGUE_CHANGELOG: CatalogueLedger = ' + JSON.stringify(payload, null, 2) + ';',
    ''
  ].join('\n');

  await writeFile(LEDGER, header, 'utf8');
  console.log(`catalogue changelog — ${all.length} entries (${delta >= 0 ? '+' : ''}${delta})`);
  console.log(`  catalogue now: ${working.size} models`);
  console.log(`  added: ${addedIds}   removed: ${removedIds}`);
  console.log(`  by kind: ${JSON.stringify(byKind)}`);
  console.log(`  ledger: ${LEDGER}`);
}

// Only a direct run writes the ledger and the freshness stamp. Importing this module for
// `collapse` — as the tests do — used to run `main()` as a side effect and move
// `src/data/catalogueCheck.ts` on every `npm test`.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`catalogue changelog FAILED: ${err?.stack || err}`);
    process.exitCode = 1;
  });
}
