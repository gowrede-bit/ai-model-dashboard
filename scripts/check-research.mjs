#!/usr/bin/env node
/**
 * Research dossier validator.
 *
 * Run:  node --experimental-strip-types scripts/check-research.mjs [--json]
 *
 * WHY IT IMPORTS RATHER THAN PARSES
 * The generated ledgers (`catalogueChangelog.ts`, `catalogueObservations.ts`) are pure JSON
 * because a machine writes them, so the other scripts slice out the object and `JSON.parse` it.
 * This dossier is HAND-WRITTEN, so its long strings are built with `+` concatenation — which is
 * valid TypeScript and invalid JSON. A brace-slice parser fails on it with a syntax error at
 * character 4, which looks like a corrupt file rather than a wrong reader. Importing the module
 * sidesteps the whole class of problem.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { register } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The app's modules use bundler-style extensionless relative imports (`./modelLifecycle`), which
// `--experimental-strip-types` does not resolve. Register the same resolver the prerender script
// uses, so this checker imports the real catalogue instead of failing on a module path.
register('./lib/ts-resolve.mjs', import.meta.url);

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const AUTHORITATIVE = new Set(['vendor', 'registry']);
/**
 * A JSON snapshot for readers that cannot import TypeScript — chiefly the Python report page
 * behind the local `/site` route. Without it the page would have to parse TS by hand, and the
 * dossier's `+`-concatenated strings are not JSON, so that parse fails in a way that looks like
 * a corrupt file.
 */
const SNAPSHOT = join(ROOT, '.workbuddy-ai', 'research', 'latest.json');

/** Catalogue ids, read from the same modules the app uses. */
async function catalogueIds() {
  const [{ MODELS_DATA }, { PROVIDERS }] = await Promise.all([
    import(pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href),
    import(pathToFileURL(join(ROOT, 'src', 'data', 'providersData.ts')).href)
  ]);
  return {
    models: new Set(MODELS_DATA.map((m) => m.id)),
    providers: new Set(PROVIDERS.map((p) => p.id))
  };
}

async function main() {
  const asJson = process.argv.includes('--json');
  // Import by URL, not by bare path: `C:\...` is read as a `c:` scheme by the ESM loader and
  // rejected on Windows (ERR_UNSUPPORTED_ESM_URL_SCHEME), which killed the daily pass there.
  const { RESEARCH_DOSSIER: dossier } =
    await import(pathToFileURL(join(ROOT, 'src', 'data', 'catalogueResearch.ts')).href);
  const ids = await catalogueIds();

  const problems = [];
  const findings = dossier.findings ?? [];

  for (const f of findings) {
    const where = `${f.subject}:${f.id} · ${f.field}`;
    const sources = f.sources ?? [];
    const hasAuthoritative = sources.some((s) => AUTHORITATIVE.has(s.authority));

    // 1. the authority rule
    if (f.verdict === 'contradicted' && !hasAuthoritative) {
      problems.push(`${where} — verdict "contradicted" with no vendor or registry source. `
        + `A blog or a Reddit thread cannot contradict a specification. `
        + `Either cite the vendor, or downgrade to "unconfirmed".`);
    }
    if (f.verdict === 'confirmed' && !hasAuthoritative) {
      problems.push(`${where} — verdict "confirmed" with no vendor or registry source.`);
    }
    if (f.verdict !== 'unconfirmed' && sources.length === 0) {
      problems.push(`${where} — verdict "${f.verdict}" with no sources at all.`);
    }

    // 2. sources must be re-checkable
    for (const s of sources) {
      if (!s.url || !/^https?:\/\//.test(s.url)) problems.push(`${where} — source has no usable url`);
      if (!s.readAt || Number.isNaN(Date.parse(s.readAt))) {
        problems.push(`${where} — source ${s.url} has no readable date; it cannot be re-checked`);
      }
      if (!['vendor', 'registry', 'secondary'].includes(s.authority)) {
        problems.push(`${where} — unknown source authority "${s.authority}"`);
      }
    }

    // 3. findings must be about something that exists
    const pool = f.subject === 'provider' ? ids.providers : ids.models;
    if (!pool.has(f.id)) {
      problems.push(`${where} — no such ${f.subject} in the catalogue`);
    }
  }

  const byVerdict = findings.reduce((a, f) => ({ ...a, [f.verdict]: (a[f.verdict] ?? 0) + 1 }), {});
  const researched = new Set(findings.filter((f) => f.subject === 'model').map((f) => f.id));
  const coverage = dossier.catalogueSize ? researched.size / dossier.catalogueSize : 0;

  const snapshot = {
    checkedAt: new Date().toISOString(),
    scope: dossier.scope,
    catalogueSize: dossier.catalogueSize,
    findings: findings.length,
    byVerdict,
    modelCoverage: researched.size,
    coverage,
    problems,
    entries: findings
  };
  await mkdir(join(ROOT, '.workbuddy-ai', 'research'), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify(snapshot, null, 2), 'utf8');

  if (asJson) {
    console.log(JSON.stringify({ findings: findings.length, byVerdict, coverage, problems }, null, 2));
  } else {
    console.log(`research dossier — ${findings.length} finding(s)`);
    console.log(`  by verdict:  ${JSON.stringify(byVerdict)}`);
    console.log(`  model coverage: ${researched.size} of ${dossier.catalogueSize} `
      + `(${Math.round(coverage * 100)}%) — the rest are UNCHECKED, not fine`);
    console.log(`  contradictions: ${findings.filter((f) => f.verdict === 'contradicted').length}`);
    if (problems.length) {
      console.log('');
      console.log(`  ${problems.length} PROBLEM(S):`);
      for (const p of problems) console.log(`    - ${p}`);
    } else {
      console.log('  authority rules: OK (every confident verdict cites a vendor or registry)');
    }
  }

  if (problems.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(`check-research FAILED: ${err?.stack || err}`);
  process.exitCode = 1;
});
