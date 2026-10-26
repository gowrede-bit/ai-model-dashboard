#!/usr/bin/env node
/**
 * Build the provider status index.
 *
 * ## Why this is a build step
 *
 * The status page needs to name the providers it is tracking, and the names live in
 * `src/data/providersData.ts` — a TypeScript module the server cannot import, because the
 * server runs under bare `node` with no build step.
 *
 * So the names are projected into a small JSON file, exactly as the assistant's catalogue
 * digest is. The server reads the projection and keeps no provider table of its own, so the
 * status page cannot describe a provider the catalogue does not have.
 *
 * ## What it holds
 *
 * One entry per tracked provider: its id, its name, the gateway it is probed at, and whether
 * it is a runtime on the reader's own machine rather than a hosted service.
 *
 * Run:  node scripts/build-status-index.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
register('./lib/ts-resolve.mjs', import.meta.url);

const src = (file) => `file://${join(ROOT, 'src', file)}`;

const { PROVIDERS } = await import(src('data/providersData.ts'));
const { PROVIDER_PING_TARGETS, LOCAL_RUNTIME_PROVIDERS } = await import(
  `file://${join(ROOT, 'shared', 'providerPingTargets.mjs')}`
);

const DATA_DIR = join(ROOT, 'server', 'data');
const OUT_PATH = join(DATA_DIR, 'status-index.json');

const providers = [];
const runtimes = [];

/**
 * Every provider with a gateway to be measured at.
 *
 * The local runtimes are kept out of this list even when the catalogue has a row for them.
 * A runtime on the reader's own machine is not a provider: its state is a fact about that
 * computer rather than about a company, and putting it in the same table says something the
 * site does not know. They get their own section below.
 */
for (const provider of PROVIDERS) {
  const url = PROVIDER_PING_TARGETS[provider.id];
  if (!url) continue;
  const entry = {
    id: provider.id,
    name: provider.name,
    url,
    statusPageUrl: provider.statusPageUrl ?? provider.website ?? null,
    local: LOCAL_RUNTIME_PROVIDERS.has(provider.id)
  };
  if (entry.local) runtimes.push(entry);
  else providers.push(entry);
}

/**
 * The runtimes with no catalogue row.
 *
 * A local runtime is worth measuring either way — "is my Ollama up" is a question people
 * ask — so a runtime the catalogue does not have is still recorded, under a plain name.
 */
for (const id of LOCAL_RUNTIME_PROVIDERS) {
  if (runtimes.some((runtime) => runtime.id === id)) continue;
  const url = PROVIDER_PING_TARGETS[id];
  if (!url) continue;
  runtimes.push({
    id,
    name: id === 'ollama' ? 'Ollama (local)' : 'LM Studio (local)',
    url,
    statusPageUrl: null,
    local: true
  });
}

const index = {
  generatedAt: new Date().toISOString(),
  providers,
  runtimes
};

await mkdir(DATA_DIR, { recursive: true });
await writeFile(OUT_PATH, `${JSON.stringify(index, null, 1)}\n`);

console.log(
  `[status-index] ${providers.length} providers and ${runtimes.length} local runtimes -> ${OUT_PATH}`
);
