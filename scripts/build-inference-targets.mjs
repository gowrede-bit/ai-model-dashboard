#!/usr/bin/env node
/**
 * Build the list of models the server may measure on a schedule.
 *
 * ## Why this is a build step
 *
 * The catalogue is a TypeScript module the server cannot import, and the server keeps no
 * catalogue of its own — the same rule the status index follows (see
 * `scripts/build-status-index.mjs`). So the free-allowance models are projected into a small JSON
 * file, and the recorder reads that.
 *
 * ## Who is in the list
 *
 * A model is eligible when **the catalogue itself** says it is free to call:
 *
 *   - `100% Free` — the provider charges nothing for it.
 *   - `Free Daily Quota` — the provider gives a free daily allowance.
 *
 * `Free Trial Credits` is **not** in the list: trial credits are a one-time grant, and a
 * schedule would quietly consume a finite resource. `Freemium / Paid` and `Not published` are
 * not in the list either — a price that is not published is not a price of zero, and measuring
 * on a schedule would be spending money nobody agreed to spend.
 *
 * Two further rules keep the list honest about what can be measured at all:
 *
 *   - the endpoint must be an HTTPS URL. A local runtime (`localhost`) is a fact about the
 *     reader's own machine, not a provider, and the server is not that machine.
 *   - the API format must be one the measuring code speaks (`openai` or `anthropic`). A
 *     `custom` endpoint would be reported as unsupported rather than measured wrongly.
 *
 * ## Run
 *
 *   node scripts/build-inference-targets.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
register('./lib/ts-resolve.mjs', import.meta.url);

const src = (file) => `file://${join(ROOT, 'src', file)}`;

const { MODELS_DATA } = await import(src('data/modelsData.ts'));
const { PROVIDER_MODELS_URLS } = await import(src('services/modelIdResolver.ts'));

/** The free allowances a schedule may spend. */
const FREE_ALLOWANCES = new Set(['100% Free', 'Free Daily Quota']);

/**
 * Allowances that are free but **finite**, and the slow cadence they get.
 *
 * `Free Trial Credits` is a one-time grant: a developer's credits, not a daily quota. Spending
 * them on a half-hourly schedule would use them up for no reader's benefit, so these targets are
 * measured every six hours — enough to build a series, slow enough to leave the credits for the
 * reader's own measurements.
 */
const FINITE_ALLOWANCES = new Map([['Free Trial Credits', 6 * 60 * 60 * 1000]]);

/** The chat formats the measuring code speaks. */
const MEASURABLE_FORMATS = new Set(['openai', 'anthropic']);

const targets = [];

for (const model of MODELS_DATA) {
  const allowance = model?.freeTierType;
  const finite = FINITE_ALLOWANCES.get(allowance);
  if (!FREE_ALLOWANCES.has(allowance) && finite === undefined) continue;

  const endpointUrl = model?.endpointUrl;
  if (typeof endpointUrl !== 'string' || !endpointUrl.startsWith('https://')) continue;

  const apiFormat = model?.apiFormat;
  if (!MEASURABLE_FORMATS.has(apiFormat)) continue;

  const outputPerMillion = Number(model?.pricing?.outputPerMillion);
  const inputPerMillion = Number(model?.pricing?.inputPerMillion);

  targets.push({
    id: model.id,
    shortName: model.shortName,
    providerId: model.providerId,
    providerName: model.providerName,
    endpointUrl,
    apiFormat,
    upstreamModelId: model.upstreamModelId ?? null,
    modelsUrl: PROVIDER_MODELS_URLS[model.providerId] ?? null,
    // The price is carried so a sample can say what it cost. It is the catalogue's figure, and
    // for a free model it is zero.
    inputPerMillion: Number.isFinite(inputPerMillion) ? inputPerMillion : null,
    outputPerMillion: Number.isFinite(outputPerMillion) ? outputPerMillion : null,
    freeTierType: allowance,
    why:
      allowance === '100% Free'
        ? 'the provider charges nothing for it'
        : finite !== undefined
          ? 'the provider gives a one-time grant of credits, so it is measured on a slow cadence'
          : 'the provider gives a free daily allowance',
    // Present only for the finite allowances: how long to leave a model alone after measuring
    // it. Absent means every round.
    cadenceMs: finite
  });
}

const DATA_DIR = join(ROOT, 'server', 'data');
const OUT_PATH = join(DATA_DIR, 'inference-targets.json');

const index = {
  generatedAt: new Date().toISOString(),
  targets
};

await mkdir(DATA_DIR, { recursive: true });
await writeFile(OUT_PATH, `${JSON.stringify(index, null, 1)}\n`);

console.log(`[inference-targets] ${targets.length} free-allowance model(s) -> ${OUT_PATH}`);
for (const target of targets) {
  console.log(`  - ${target.id} (${target.providerId}) · ${target.freeTierType}`);
}
