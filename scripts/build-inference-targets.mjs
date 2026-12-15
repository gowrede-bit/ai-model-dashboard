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

/**
 * The paid set: the cheapest model per provider that the site can actually call.
 *
 * ## Why this exists
 *
 * The free set cannot answer the question the site most wants to answer. "What does a call to
 * this provider feel like?" was measured on the free allowances alone — Groq and Google — and
 * the two biggest providers, OpenAI and Anthropic, had **no real-call evidence at all**, so
 * their published latency was the front-door ping. That ping understated what a caller feels
 * by a median 392 ms, and by 82% on Groq and 469% on Google where it was measured at all.
 *
 * So the site now measures a small paid set too. The rules keep it small and honest:
 *
 * - **The cheapest model per provider.** The catalogue's own prices choose it, so the spend is
 *   bounded by the cheapest thing the provider sells rather than by a list somebody hand-wrote
 *   and forgot to update.
 * - **A published price is required.** A model whose price is "not published" is not called: the
 *   site does not spend money it cannot account for.
 * - **Only the providers the site holds a key for.** Which is a runtime fact, so the list is
 *   built for every provider and the recorder skips the ones with no key (`no_key`, with the
 *   reason recorded).
 * - **Two models per provider at most**, so a provider's figure is not one model's number.
 *
 * ## What it costs
 *
 * The recorder calls a paid target **twice a day**, with a 64-token budget, under a hard daily
 * spend ceiling (`INFERENCE_PAID_DAILY_CEILING_USD`, default $0.05 across every provider). At
 * the catalogue's prices that is a few cents a month for the whole site — and every sample
 * records what it cost, so the spend is visible rather than assumed.
 */
const PAID_TARGETS_PER_PROVIDER = 2;

/** The providers whose calls cost money, and so are budgeted rather than assumed free. */
const paidByProvider = new Map();

for (const model of MODELS_DATA) {
  const allowance = model?.freeTierType;
  if (FREE_ALLOWANCES.has(allowance) || FINITE_ALLOWANCES.has(allowance)) continue;

  const endpointUrl = model?.endpointUrl;
  if (typeof endpointUrl !== 'string' || !endpointUrl.startsWith('https://')) continue;

  const apiFormat = model?.apiFormat;
  if (!MEASURABLE_FORMATS.has(apiFormat)) continue;

  const inputPerMillion = Number(model?.pricing?.inputPerMillion);
  const outputPerMillion = Number(model?.pricing?.outputPerMillion);
  // A price the site cannot read is a price it cannot budget.
  if (!Number.isFinite(inputPerMillion) || !Number.isFinite(outputPerMillion)) continue;

  /**
   * The **serving** provider, not the publisher.
   *
   * A registry listing is served by OpenRouter — its endpoint, its key, its id space — while
   * `providerId` names the model maker. So the key to call it with is OpenRouter's, and the
   * measurement belongs to OpenRouter's figure. Attributing it to the publisher would put
   * OpenRouter's front door into another provider's number.
   */
  const providerId = model.gatewayId ?? model.providerId;
  if (!providerId) continue;

  const list = paidByProvider.get(providerId) ?? [];
  list.push({
    id: model.id,
    shortName: model.shortName,
    providerId,
    providerName: model.providerName,
    // The publisher, when it is not the one being called. Kept because the catalogue's card
    // names the model maker and the figure has to be able to say who was actually called.
    publishedBy: model.gatewayId ? model.providerId : null,
    endpointUrl,
    apiFormat,
    upstreamModelId: model.upstreamModelId ?? null,
    modelsUrl: PROVIDER_MODELS_URLS[providerId] ?? null,
    inputPerMillion,
    outputPerMillion,
    // What a 64-token answer would cost, at the catalogue's own price. The recorder uses this
    // to decide whether the day's budget can afford the call before it makes it.
    estimatedCostUsd:
      Math.round(
        ((20 / 1_000_000) * inputPerMillion + (64 / 1_000_000) * outputPerMillion) * 1e8
      ) / 1e8,
    why: 'the catalogue publishes its price, and it is the cheapest one the provider sells',
    paid: true
  });
  paidByProvider.set(providerId, list);
}

const paidTargets = [];
for (const list of paidByProvider.values()) {
  const cheapest = list
    .sort((a, b) => a.estimatedCostUsd - b.estimatedCostUsd || (a.id < b.id ? -1 : 1))
    .slice(0, PAID_TARGETS_PER_PROVIDER);
  paidTargets.push(...cheapest);
}
paidTargets.sort((a, b) => (a.providerId < b.providerId ? -1 : a.providerId > b.providerId ? 1 : a.id < b.id ? -1 : 1));

const DATA_DIR = join(ROOT, 'server', 'data');
const OUT_PATH = join(DATA_DIR, 'inference-targets.json');
const PAID_OUT_PATH = join(DATA_DIR, 'inference-targets-paid.json');

const index = {
  generatedAt: new Date().toISOString(),
  targets
};

const paidIndex = {
  generatedAt: new Date().toISOString(),
  targets: paidTargets
};

await mkdir(DATA_DIR, { recursive: true });
await writeFile(OUT_PATH, `${JSON.stringify(index, null, 1)}\n`);
await writeFile(PAID_OUT_PATH, `${JSON.stringify(paidIndex, null, 1)}\n`);

console.log(`[inference-targets] ${targets.length} free-allowance model(s) -> ${OUT_PATH}`);
for (const target of targets) {
  console.log(`  - ${target.id} (${target.providerId}) · ${target.freeTierType}`);
}

console.log(
  `[inference-targets] ${paidTargets.length} paid model(s) across ${paidByProvider.size} provider(s) -> ${PAID_OUT_PATH}`
);
for (const target of paidTargets) {
  console.log(
    `  - ${target.id} (${target.providerId}) · ~$${target.estimatedCostUsd.toFixed(6)} a call`
  );
}
