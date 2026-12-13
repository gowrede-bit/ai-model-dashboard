/**
 * Build the assistant's catalogue digest.
 *
 *   node scripts/build-assistant-index.mjs
 *
 * ## Why a digest exists at all
 *
 * The assistant runs server-side (it must: it holds LLM and search credentials and spends credit),
 * but the catalogue lives in the browser's bundle. When the assistant needs to recommend a model —
 * "cheapest free model with a 128k context" — it cannot read the page's memory. So the catalogue is
 * projected into a small JSON file the server can search, generated from the same seed data the app
 * ships. One source, one projection, no second catalogue to drift.
 *
 * ## Provenance is preserved, not flattened
 *
 * The digest is not a summary — it is a projection. Every rule the display layer enforces survives
 * into it:
 *
 *  - **A null stays null.** `contextWindow: null` means the provider publishes none, and the
 *    assistant must say "not published" rather than guess.
 *  - **`priceSource` travels.** A registry listing's price is OpenRouter's, not the publisher's,
 *    and the digest says which one every figure came from.
 *  - **`origin` is recorded.** `curated` entries are the hand-checked catalogue; `registry`
 *    entries are OpenRouter's listing and carry only what the registry reports.
 *  - **Source refs are copied**, so anything the assistant quotes can be traced back to the page
 *    a human read it from.
 *
 * Requires Node ≥ 22.18 for type-stripped `import` of the `.ts` seed files. The *server* never
 * imports them — it reads the JSON this writes — so the running app has no such requirement.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DATA_DIR = join(ROOT, 'server', 'data');
const OUT_PATH = join(DATA_DIR, 'assistant-catalogue.json');

/** Longest description kept, characters. The registry's blurbs are product marketing. */
const DESCRIPTION_LIMIT = 300;

function clip(value, limit = DESCRIPTION_LIMIT) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (text === '') return null;
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

/** Numbers only; anything else (a string, undefined) becomes an honest null. */
function numOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The source ref, copied whole. Absent stays absent — never invented. */
function sourceRef(ref) {
  if (!ref || typeof ref.url !== 'string' || ref.url === '') return null;
  return {
    url: ref.url,
    authority: ref.authority ?? 'secondary',
    readAt: ref.readAt ?? null,
    ...(typeof ref.title === 'string' && ref.title !== '' ? { title: ref.title } : {})
  };
}

/**
 * One curated catalogue entry, as the assistant needs it.
 *
 * `servingProvider` is the gateway when the listing is served by one (`gatewayId`) — the same
 * distinction `servingProviderId` makes in the app, because "who made it" and "whose key calls it"
 * are different questions and conflating them once sent an OpenAI key to OpenRouter.
 */
function curatedEntry(model) {
  return {
    id: model.id,
    name: model.name,
    shortName: model.shortName,
    provider: model.providerName,
    providerId: model.providerId ?? null,
    // The id a provider's own API expects. It is not always the catalogue id, and a repo
    // configured for the provider will contain *this* string rather than ours.
    upstreamModelId: model.upstreamModelId ?? null,
    servingProvider: model.gatewayId ? model.providerName : null,
    servingProviderId: model.gatewayId ?? model.providerId ?? null,
    // Exact ids, carried beside the display names: the assistant's evidence graph joins these
    // to the status and round-trip stores, which are keyed by id, never by a brand name.
    gatewayId: model.gatewayId ?? null,
    category: model.category,
    categoryLabel: model.categoryLabel,
    description: clip(model.description),
    contextWindow: numOrNull(model.contextWindow),
    maxOutputTokens: numOrNull(model.maxOutputTokens),
    parameterSize: model.parameterSize ?? null,
    releaseDate: model.releaseDate ?? null,
    modality: model.modality ?? null,
    knowledgeCutoff: model.knowledgeCutoff ?? null,
    freeTier: model.pricing?.freeTier === true,
    freeTierType: model.freeTierType,
    requiresCreditCard: model.requiresCreditCard === true,
    status: model.status,
    statusMessage: model.statusMessage ?? null,
    lifecycle: model.lifecycle ?? (model.status === 'deprecated' ? 'deprecated' : 'active'),
    availability: model.availability ?? null,
    deprecatedAt: model.deprecatedAt ?? null,
    retiredAt: model.retiredAt ?? null,
    successorId: model.successorId ?? null,
    successorLabel: model.successorLabel ?? null,
    lastVerified: model.lastVerified ?? null,
    inputPerMillion: numOrNull(model.pricing?.inputPerMillion),
    outputPerMillion: numOrNull(model.pricing?.outputPerMillion),
    priceSource: model.pricing?.priceSource ?? null,
    bestFor: Array.isArray(model.bestFor) ? model.bestFor.slice(0, 6) : [],
    tags: Array.isArray(model.tags) ? model.tags.slice(0, 8) : [],
    officialDocUrl: model.officialDocUrl ?? null,
    source: sourceRef(model.provenance?.contextWindow ?? model.pricing?.source ?? null),
    origin: 'curated'
  };
}

/**
 * One registry entry.
 *
 * The registry reports an id, an owner and a handful of specifications. It reports **nothing**
 * about free tiers, rate limits or status — those fields are absent here rather than defaulted,
 * because a default is indistinguishable from a published fact once it reaches the model.
 */
function registryEntry(id, reading) {
  const slash = id.indexOf('/');
  return {
    id,
    name: reading.name ?? id,
    shortName: id.slice(slash + 1),
    provider: slash > 0 ? id.slice(0, slash) : id,
    providerId: slash > 0 ? id.slice(0, slash) : id,
    upstreamModelId: id,
    servingProvider: 'OpenRouter',
    servingProviderId: 'openrouter',
    gatewayId: 'openrouter',
    category: null,
    categoryLabel: null,
    description: clip(reading.description),
    contextWindow: numOrNull(reading.context),
    maxOutputTokens: numOrNull(reading.maxOutput),
    parameterSize: null,
    releaseDate: null,
    modality: reading.modality ?? null,
    knowledgeCutoff: reading.knowledgeCutoff ?? null,
    freeTier: null,
    freeTierType: null,
    requiresCreditCard: null,
    status: null,
    statusMessage: null,
    // A registry row came from the provider's current model list, so it is current by
    // construction; that is evidence of existence, not proof that every fact is checked.
    lifecycle: 'active',
    availability: 'public',
    deprecatedAt: null,
    retiredAt: null,
    successorId: null,
    successorLabel: null,
    lastVerified: reading.at ?? null,
    inputPerMillion: numOrNull(reading.input),
    outputPerMillion: numOrNull(reading.output),
    // The registry's listing price is the gateway's, never the publisher's own rate.
    priceSource: 'gateway',
    bestFor: [],
    tags: [],
    officialDocUrl: null,
    source: {
      url: 'https://openrouter.ai/api/v1/models',
      authority: 'gateway',
      readAt: reading.at ?? null,
      title: 'OpenRouter registry listing'
    },
    origin: 'registry'
  };
}

async function main() {
  const { MODELS_DATA } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href);
  const { REGISTRY_SNAPSHOT } = await import(
    pathToFileURL(join(ROOT, 'src', 'data', 'registrySnapshot.ts')).href
  );

  const entries = MODELS_DATA.map(curatedEntry);

  // A curated entry and its OpenRouter listing are the same model through different doors. Both
  // stay in the digest — the assistant should be able to say "served by Anthropic at $5/$15 and by
  // OpenRouter at $5.25/$15.75" — but the registry row is keyed so search can pair them.
  for (const [id, reading] of Object.entries(REGISTRY_SNAPSHOT.latest ?? {})) {
    entries.push(registryEntry(id, reading));
  }

  const digest = {
    generatedAt: new Date().toISOString(),
    generatedBy: 'scripts/build-assistant-index.mjs',
    registrySnapshotAt: REGISTRY_SNAPSHOT.generatedAt ?? null,
    counts: {
      total: entries.length,
      curated: entries.filter((entry) => entry.origin === 'curated').length,
      registry: entries.filter((entry) => entry.origin === 'registry').length
    },
    entries
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(OUT_PATH, `${JSON.stringify(digest, null, 1)}\n`);

  const sizeKb = Math.round(Buffer.byteLength(JSON.stringify(digest)) / 1024);
  console.log(
    `[assistant-index] ${digest.counts.total} entries (${digest.counts.curated} curated, ` +
      `${digest.counts.registry} registry) → server/data/assistant-catalogue.json (${sizeKb} KB)`
  );
}

main().catch((err) => {
  console.error(`[assistant-index] failed: ${err?.message ?? err}`);
  if (err?.code === 'ERR_UNKNOWN_FILE_extension' || /Unknown file extension/.test(String(err?.message))) {
    console.error(
      'This script imports the .ts seed files with Node type stripping, which needs Node ≥ 22.18.'
    );
  }
  process.exitCode = 1;
});
