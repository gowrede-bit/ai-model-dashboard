#!/usr/bin/env node
/**
 * Build SITE-02's static, read-only fallback.
 *
 * This script never builds or starts the React application and never starts the Node server. It
 * reads committed repository data, renders five static files, and writes them to `dist-site02`.
 *
 * Run:  npm run build:site02-fallback
 */
import { register } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  SITE02_ARTIFACT_FILES,
  buildSite02Evidence,
  findForbiddenClaims,
  renderSite02Artifact,
  validateSite02Evidence
} from './lib/site02Fallback.mjs';

register('./lib/ts-resolve.mjs', import.meta.url);

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'dist-site02');
const src = (file) => pathToFileURL(join(ROOT, 'src', file)).href;

function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

function sourceState() {
  let revision = '';
  try {
    revision = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
  } catch {
    revision = 'unversioned';
  }
  let dirty = true;
  try {
    const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    dirty = status.length > 0;
  } catch {
    dirty = true;
  }
  if (process.env.GITHUB_SHA && revision !== process.env.GITHUB_SHA) {
    throw new Error(`checked-out revision ${revision} does not match GITHUB_SHA ${process.env.GITHUB_SHA}`);
  }
  if (process.env.GITHUB_SHA && process.env.SITE02_SOURCE_REVISION
      && process.env.SITE02_SOURCE_REVISION !== process.env.GITHUB_SHA) {
    throw new Error('SITE02_SOURCE_REVISION must equal GITHUB_SHA in GitHub Actions');
  }
  if (process.env.GITHUB_ACTIONS && dirty) {
    throw new Error('refusing to build SITE-02 from a dirty GitHub Actions checkout');
  }
  if (dirty && process.env.SITE02_ALLOW_DIRTY !== '1') {
    throw new Error('refusing to build SITE-02 from a dirty worktree; commit first or set SITE02_ALLOW_DIRTY=1 for a marked preview');
  }
  return {
    revision: process.env.SITE02_SOURCE_REVISION || (dirty ? `dirty-${revision}` : revision),
    dirty
  };
}

async function generatorFingerprint() {
  const files = [
    'scripts/build-site02-fallback.mjs',
    'scripts/check-site02-fallback.mjs',
    'scripts/lib/site02Fallback.mjs'
  ];
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(file);
    hash.update(await readFile(join(ROOT, file)));
  }
  return hash.digest('hex');
}

const { MODELS_DATA } = await import(src('data/modelsData.ts'));
const { PROVIDERS } = await import(src('data/providersData.ts'));
const { attachProviderSources } = await import(src('services/providerSources.ts'));
const { CATALOGUE_CHECK } = await import(src('data/catalogueCheck.ts'));
const { CATALOGUE_INTAKE } = await import(src('data/catalogueIntake.ts'));
const { REGISTRY_SNAPSHOT } = await import(src('data/registrySnapshot.ts'));
const { PROVIDER_PRICE_SNAPSHOT } = await import(src('data/providerPriceSnapshot.ts'));
const { REFERENCE_PRICE_SNAPSHOT } = await import(src('data/referencePriceSnapshot.ts'));

// The provider pass fills missing row sources from the provider's own pricing page. It does not
// create a row verification date: those remain separate facts in the evidence contract.
const models = attachProviderSources(MODELS_DATA, PROVIDERS);

// Read the committed JSON, not the generated TypeScript module. The JSON is the server-facing
// copy and, at the time of writing, carries the ledger block that the fallback must publish.
const priceIndex = JSON.parse(
  await readFile(join(ROOT, 'src', 'data', 'priceIndexData.json'), 'utf8')
);

const artifactBuiltAt = process.env.SITE02_ARTIFACT_BUILT_AT ?? new Date().toISOString();
const source = sourceState();
const evidence = buildSite02Evidence({
  models,
  providers: PROVIDERS,
  catalogueCheck: CATALOGUE_CHECK,
  catalogueIntake: CATALOGUE_INTAKE,
  priceIndex,
  registrySnapshot: REGISTRY_SNAPSHOT,
  providerPriceSnapshot: PROVIDER_PRICE_SNAPSHOT,
  referencePriceSnapshot: REFERENCE_PRICE_SNAPSHOT,
  artifactBuiltAt,
  sourceRevision: source.revision,
  sourceDirty: source.dirty
});

const sourceEvidence = { ...evidence };
delete sourceEvidence.artifactBuiltAt;
delete sourceEvidence.sourceFingerprint;
evidence.sourceFingerprint = createHash('sha256')
  .update(stableJson({
    sourceEvidence,
    generatorFingerprint: await generatorFingerprint()
  }), 'utf8')
  .digest('hex');

const issues = validateSite02Evidence(evidence);
if (issues.length > 0) {
  throw new Error(`SITE-02 evidence is invalid:\n- ${issues.join('\n- ')}`);
}

const files = renderSite02Artifact(evidence);
const names = Object.keys(files).sort();
const expected = [...SITE02_ARTIFACT_FILES].sort();
if (JSON.stringify(names) !== JSON.stringify(expected)) {
  throw new Error(`SITE-02 file set is wrong: ${names.join(', ')}`);
}

for (const [name, contents] of Object.entries(files)) {
  const forbidden = findForbiddenClaims(contents);
  if (forbidden.length > 0) {
    throw new Error(`SITE-02 ${name} contains forbidden claims: ${forbidden.join(', ')}`);
  }
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const name of SITE02_ARTIFACT_FILES) {
  await writeFile(join(OUT, name), files[name], 'utf8');
}

console.log(
  `[site-02] ${evidence.counts.catalogueRows} catalogue rows ` +
    `(${evidence.counts.pricedRows} priced, ${evidence.counts.unpricedRows} not published); ` +
    `catalogue check ${evidence.sources.catalogue.check.checkedAt}; ` +
    `price index ${evidence.sources.priceIndex.generatedAt}; ` +
    `ledger through ${evidence.sources.priceIndex.ledger.asOf}; ` +
    `wrote ${SITE02_ARTIFACT_FILES.length} files to dist-site02`
);
