#!/usr/bin/env node
/**
 * Build the publishable open-data bundle.
 *
 *   node scripts/export-open-dataset.mjs
 *   node scripts/export-open-dataset.mjs --out exports/my-bundle
 *
 * The bundle is the files a DOI or a Hugging Face/Kaggle upload actually needs: the catalogue, the
 * provider history, the price index and the published stacks, plus a manifest with attribution and
 * SHA-256 checksums so a mirror can be verified against this build. Nothing is fetched; every file
 * comes from the same generator the site reads.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT_INDEX = process.argv.indexOf('--out');
const day = new Date().toISOString().slice(0, 10);
const OUT = OUT_INDEX !== -1 ? process.argv[OUT_INDEX + 1] : join('exports', `modelpulse-open-data-${day}`);

const { createCloudServices } = await import(pathToFileURL(join(ROOT, 'server', 'cloud', 'index.mjs')).href);
const { loadCatalogueDigest } = await import(pathToFileURL(join(ROOT, 'server', 'catalogue.mjs')).href);
const { buildStackReport } = await import(pathToFileURL(join(ROOT, 'shared', 'stack.mjs')).href);

const ATTRIBUTION = {
  source: 'ModelPulse AI',
  url: 'https://aimodeldashboard.com',
  license: 'CC BY 4.0 (attribution required)',
  note:
    'Prices are publisher or registry figures. Unknown values are null, never zero. Provider state is a probe of the API host recorded by the ModelPulse server.'
};

const cloud = await createCloudServices({ rootDir: ROOT, env: process.env, log: () => {} });
const digest = await loadCatalogueDigest(ROOT);
if (!digest) {
  console.error('[open-dataset] catalogue digest missing; run `npm run build:assistant-index`.');
  cloud.close();
  process.exit(1);
}

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

const priceIndex = await readFile(join(ROOT, 'src', 'data', 'priceIndexData.json'), 'utf8')
  .then((raw) => JSON.parse(raw))
  .catch(() => null);

const latest = cloud.snapshots?.latest?.() ?? new Map();
const history = cloud.snapshots?.history?.({ days: 90 }) ?? new Map();
const statusByProvider = {};
for (const [providerId, row] of latest) statusByProvider[providerId] = row.status;

const status = {
  generatedAt: new Date().toISOString(),
  recordingSince: cloud.snapshots?.recordingSince?.() ?? null,
  providers: (cloud.statusIndex?.providers ?? []).map((provider) => ({
    id: provider.id,
    name: provider.name,
    statusPageUrl: provider.statusPageUrl ?? null,
    current: latest.get(provider.id) ?? null,
    days: history.get(provider.id) ?? []
  }))
};

const stacks = cloud.stacks.listPublicStacks({ limit: 500 }).map((stack) => {
  const report = buildStackReport({ stack, catalogue: digest.entries, statusByProvider });
  return {
    name: stack.name,
    slug: stack.slug,
    url: `/s/${stack.slug}`,
    updatedAt: stack.updatedAt,
    summary: report.summary,
    models: report.orderedModels.map((model) => ({
      id: model.id,
      name: model.name,
      provider: model.provider,
      risk: model.risk,
      lifecycle: model.lifecycle,
      status: model.status,
      inputPerMillion: model.inputPerMillion,
      outputPerMillion: model.outputPerMillion
    }))
  };
});

const files = {
  'catalogue.json': JSON.stringify(
    { generatedAt: digest.generatedAt, count: digest.entries.length, attribution: ATTRIBUTION, entries: digest.entries },
    null,
    1
  ),
  'status.json': JSON.stringify({ attribution: ATTRIBUTION, ...status }, null, 1),
  'price-index.json': JSON.stringify(
    priceIndex ? { attribution: ATTRIBUTION, ...priceIndex } : { attribution: ATTRIBUTION, unavailable: true },
    null,
    1
  ),
  'stacks.json': JSON.stringify(
    { generatedAt: status.generatedAt, count: stacks.length, attribution: ATTRIBUTION, stacks },
    null,
    1
  )
};

const manifest = {
  dataset: 'ModelPulse open data',
  generatedAt: new Date().toISOString(),
  day,
  site: 'https://aimodeldashboard.com',
  attribution: ATTRIBUTION,
  files: Object.entries(files).map(([name, body]) => ({
    name,
    bytes: Buffer.byteLength(body),
    sha256: sha256(body),
    rows:
      name === 'catalogue.json'
        ? digest.entries.length
        : name === 'status.json'
          ? status.providers.length
          : name === 'stacks.json'
            ? stacks.length
            : priceIndex?.priced ?? null
  })),
  notes: [
    'Run `npm run export:open-data` again on the day of publication; the checksums change with the data.',
    'Zenodo: create a GitHub release and let Zenodo mint the DOI, then paste the DOI into the dataset attribution.',
    'Hugging Face: `huggingface-cli upload <repo> ./exports/<bundle>`',
    'Kaggle: `kaggle datasets create -p ./exports/<bundle>`'
  ]
};

const absolute = join(ROOT, OUT);
await mkdir(absolute, { recursive: true });
for (const [name, body] of Object.entries(files)) {
  await writeFile(join(absolute, name), body);
}
await writeFile(join(absolute, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const written = await readdir(absolute);
console.log(`[open-dataset] wrote ${written.length} files to ${OUT}`);
for (const file of manifest.files) {
  console.log(`  ${file.name.padEnd(18)} ${String(file.bytes).padStart(9)} bytes  ${file.rows ?? ''} rows  sha256 ${file.sha256.slice(0, 12)}…`);
}
console.log('[open-dataset] next: publish the folder, then add the DOI to the attribution.');
cloud.close();