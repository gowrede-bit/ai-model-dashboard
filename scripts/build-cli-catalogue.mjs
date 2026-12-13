#!/usr/bin/env node
/**
 * Build the CLI's bundled catalogue.
 *
 * The CLI runs on a machine that has no checkout of this site and no network promise, so it
 * carries a dated snapshot instead of fetching one. That is the honest shape: `modelpulse check`
 * answers "what did the catalogue know when this version was published?" and prints the date.
 * Live status is the site's job, not the binary's.
 *
 * Run after `npm run build:assistant-index`, which projects the TypeScript catalogue.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SOURCE = join(ROOT, 'server', 'data', 'assistant-catalogue.json');
const OUT = join(ROOT, 'packages', 'cli', 'data', 'catalogue.json');

const raw = JSON.parse(await readFile(SOURCE, 'utf8'));
const entries = (raw.entries ?? []).map((entry) => ({
  id: entry.id,
  name: entry.name,
  shortName: entry.shortName,
  provider: entry.provider,
  providerId: entry.providerId ?? null,
  servingProviderId: entry.servingProviderId ?? null,
  category: entry.category ?? null,
  lifecycle: entry.lifecycle ?? 'unverified',
  contextWindow: entry.contextWindow ?? null,
  inputPerMillion: entry.inputPerMillion ?? null,
  outputPerMillion: entry.outputPerMillion ?? null,
  priceSource: entry.priceSource ?? null,
  freeTier: entry.freeTier === true,
  freeTierType: entry.freeTierType ?? null,
  statusMessage: entry.statusMessage ?? null,
  deprecatedAt: entry.deprecatedAt ?? null,
  retiredAt: entry.retiredAt ?? null,
  retiresAt: entry.retiresAt ?? null,
  successorId: entry.successorId ?? null,
  successorLabel: entry.successorLabel ?? null,
  lastVerified: entry.lastVerified ?? null,
  officialDocUrl: entry.officialDocUrl ?? null,
  upstreamModelId: entry.upstreamModelId ?? null
}));

const payload = {
  generatedAt: raw.generatedAt ?? new Date().toISOString(),
  generatedBy: raw.generatedBy ?? 'scripts/build-cli-catalogue.mjs',
  source: 'https://aimodeldashboard.com',
  // The licence travels with the snapshot, so a copy of the file carries the credit with it.
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  count: entries.length,
  entries
};

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, `${JSON.stringify(payload, null, 1)}\n`);
console.log(`[cli-catalogue] ${entries.length} entries -> ${OUT}`);
