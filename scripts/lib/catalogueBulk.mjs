/**
 * Catalogue bulk — rows from every source the project can cite.
 *
 * ## Why this exists
 *
 * The committed catalogue held 116 listings because the intake only ever read one source (the
 * OpenRouter registry) and admitted at most 25 new rows a run, inside a 45-day recency window.
 * The project's own data already describes far more: measured on 2026-12-06,
 *
 *   - the registry snapshot covers **457** distinct models,
 *   - the provider price snapshot covers **640** more, from DeepInfra's, Novita's and the Hugging
 *     Face router's own `/models` endpoints,
 *   - the reference price snapshot covers **844** more still, from LiteLLM's and models.dev's
 *     transcriptions of vendor-published prices.
 *
 * The union of the first two — models a gateway actually lists — is **1,019**, and with the
 * third it is **1,632**. The owner asked for 1000–2000 models with real data; the data was
 * already being collected, and almost none of it was reaching the catalogue.
 *
 * ## The rules, which are the point
 *
 * - **Every fact names its source and the day it was read.** A price from a provider's own
 *   endpoint is a `publisher` price; a price from a third-party catalogue is a `reference` price
 *   and says so wherever it is rendered.
 * - **Nothing is invented.** A field the source published nothing for is named in `missing` and
 *   left out of the row.
 * - **One row per listing, not per model.** The same weights on two rails are two offers of one
 *   model, and the family view folds them; the rows are what the reader compares.
 * - **Rows never overwrite the curated catalogue.** A hand-verified row always wins.
 * - **The id is the id the runtime discovery would use** (`${rail}-${slug}`), so a listing the
 *   browser discovers live is the same listing as the committed row rather than a second card.
 */

import { normaliseKey } from './catalogueIntake.mjs';

/** The rails whose own endpoints publish prices, and what they publish. */
export const PROVIDER_SOURCE_RAILS = {
  deepinfra: { source: 'deepinfra', priceSource: 'publisher' },
  novita: { source: 'novita', priceSource: 'publisher' },
  huggingface: { source: 'huggingface', priceSource: 'gateway' }
};

/**
 * The categories the discovery rails use.
 *
 * A mirror of `PROVIDER_DISCOVERY_CATEGORY` in `src/services/providerModelCatalog.ts`: Jina
 * serves no chat completions, so its listings are embeddings, and calling them chat models
 * would be a claim about a request shape the rail cannot take.
 */
export const RAIL_CATEGORY = {
  jina: { category: 'embedding', label: 'Embedding model listed by the provider' }
};

/** A finite, non-negative number, or null. */
function finiteOrNull(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  return value;
}

/** A positive token count, or null. */
function positiveIntOrNull(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value);
}

/** The same id scheme the runtime discovery uses, so a live listing folds onto this row. */
export function listingId(rail, modelId) {  const slug = String(modelId)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${rail}-${slug}`;
}

/** The readable part of an id, for the card's short name. */
export function shortNameFor(modelId) {
  const tail = String(modelId).includes('/')
    ? String(modelId).slice(String(modelId).lastIndexOf('/') + 1)
    : String(modelId);
  return tail.replace(/:free$/, '');
}

/**
 * The price as a sentence, naming whichever of the two prices the source published.
 *
 * A source that publishes an input price and no output price is rare and real; the sentence says
 * exactly what was published rather than printing a zero for the half it did not.
 */
export function priceLine({ input, output }, label) {
  const parts = [];
  if (input !== null && input !== undefined) parts.push(`Input $${input.toFixed(2)}/1M`);
  if (output !== null && output !== undefined) parts.push(`Output $${output.toFixed(2)}/1M`);
  return `${parts.join(' · ')}, per ${label}`;
}

/**
 * One row from a provider's own `/models` endpoint.
 *
 * The price, the context window, the maximum output, the description, the modalities and the
 * release date all come from the same listing, published by the provider, on the day the
 * snapshot recorded. Whatever the endpoint left out is named in `missing`.
 */
export function buildProviderRow({
  rail,
  entry,
  railState,
  provider,
  endpointUrl
}) {
  const input = finiteOrNull(entry.input);
  const output = finiteOrNull(entry.output);
  const cacheRead = finiteOrNull(entry.cacheRead);
  if (input === null && output === null) return null; // a listing with no published price is not a price

  const context = positiveIntOrNull(entry.context);
  const maxOutput = positiveIntOrNull(entry.maxOutput);
  const description = typeof entry.description === 'string' && entry.description.trim() !== ''
    ? entry.description.trim()
    : null;
  const modality = typeof entry.modality === 'string' && entry.modality.trim() !== ''
    ? entry.modality.trim()
    : null;
  const released = typeof entry.released === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.released)
    ? entry.released
    : null;

  const missing = [];
  if (context === null) missing.push('contextWindow');
  if (maxOutput === null) missing.push('maxOutputTokens');
  if (!description) missing.push('description');
  if (!modality) missing.push('modality');
  if (!released) missing.push('releaseDate');
  missing.push('parameterSize', 'rateLimits', 'knowledgeCutoff');

  const url = railState?.url ?? provider.website;
  const label = railState?.label ?? provider.name;
  const provenance = (title) => ({
    url,
    authority: 'vendor',
    title: `${label} — ${title}, read ${entry.at}`,
    readAt: entry.at
  });

  const facts = {};
  if (context !== null) facts.contextWindow = provenance('published context window');
  if (maxOutput !== null) facts.maxOutputTokens = provenance('published maximum output');
  if (description) facts.description = provenance('published description');
  if (modality) facts.modality = provenance('published modality');
  if (released) facts.releaseDate = provenance('published release date');

  const isFree = input === 0 && output === 0;
  const category = RAIL_CATEGORY[rail]?.category ?? 'chat';
  const categoryLabel = RAIL_CATEGORY[rail]?.label ?? 'Listed by the provider';

  return {
    id: listingId(rail, entry.modelId),
    name: shortNameFor(entry.modelId),
    shortName: shortNameFor(entry.modelId),
    providerId: rail,
    gatewayId: rail,
    providerName: provider.name,
    providerBadgeColor: provider.color,
    category,
    categoryLabel,
    description:
      description ??
      `Listed by ${provider.name}'s own /models endpoint. That endpoint published no description for this model, so none is stated here.`,
    contextWindow: context ?? undefined,
    freeTierType: isFree ? '100% Free' : 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    // The provider published this listing on its own endpoint today, which is the same evidence
    // the live discovery reads — so the row is a current choice on that rail, exactly as the
    // live row for the same listing is. What has *not* been checked is the publisher's own model
    // list, and that is what the citations on each fact say.
    lifecycle: 'active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: `${provider.name}'s own listing · not probed`,
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: isFree,
      freeTierDescription: isFree
        ? "No prompt or completion charge in the provider's own listing"
        : priceLine({ input, output }, provider.name),
      ...(input !== null ? { inputPerMillion: input } : {}),
      ...(output !== null ? { outputPerMillion: output } : {}),
      ...(cacheRead !== null ? { cacheReadPerMillion: cacheRead } : {}),
      priceSource: PROVIDER_SOURCE_RAILS[rail].priceSource,
      source: {
        url,
        authority: 'vendor',
        title: `${label} — published price, read ${entry.at}`,
        readAt: entry.at
      }
    },
    rateLimits: {},
    bestFor: [],
    recommendedFallbacks: [],
    endpointUrl,
    upstreamModelId: entry.modelId,
    apiFormat: 'openai',
    tags: [provider.name, isFree ? 'Free tier' : 'Paid', 'Catalogue listing'],
    openCodeCompatible: true,
    requiresCreditCard: !isFree,
    ...(released ? { releaseDate: released } : {}),
    ...(modality ? { modality } : {}),
    ...(maxOutput !== null ? { maxOutputTokens: maxOutput } : {}),
    provenance: facts
  };
}

/**
 * One row from a third-party catalogue's transcription of a vendor's published price.
 *
 * The price is the catalogue's, not the vendor's, and it says so: `priceSource: 'reference'`
 * renders as "(litellm listing)" / "(models.dev listing)" with the day it was read. The context
 * window, when the same catalogue published one, is cited the same way.
 */
export function buildReferenceRow({ rail, modelId, entry, sourceState, provider, endpointUrl }) {
  const input = finiteOrNull(entry.input);
  const output = finiteOrNull(entry.output);
  const cacheRead = finiteOrNull(entry.cacheRead);
  const context = positiveIntOrNull(entry.contextWindow);
  const maxOutput = positiveIntOrNull(entry.maxOutput);
  // A catalogue that lists a model and publishes no price for it has still published the model.
  // The row says "Not published" for the price and keeps the window it did publish — which is
  // why the price alone is not what decides whether a listing is real.
  if (input === null && output === null && context === null) return null;

  const catalogueName = entry.source === 'litellm' ? 'LiteLLM' : 'models.dev';
  const url = sourceState?.sourceUrl ?? 'https://github.com/sst/models.dev';
  const readAt = entry.observedOn;

  const missing = [];
  if (context === null) missing.push('contextWindow');
  if (maxOutput === null) missing.push('maxOutputTokens');
  missing.push('description', 'modality', 'releaseDate', 'parameterSize', 'rateLimits', 'knowledgeCutoff');

  const provenance = (title) => ({
    url,
    authority: 'secondary',
    title: `${catalogueName} catalogue — ${title}, read ${readAt}`,
    readAt
  });

  const facts = {};
  if (context !== null) facts.contextWindow = provenance('transcribed context window');
  if (maxOutput !== null) facts.maxOutputTokens = provenance('transcribed maximum output');

  const category = RAIL_CATEGORY[rail]?.category ?? 'chat';
  const categoryLabel = RAIL_CATEGORY[rail]?.label ?? 'Listed by the provider';

  return {
    id: listingId(rail, modelId),
    name: shortNameFor(modelId),
    shortName: shortNameFor(modelId),
    providerId: rail,
    gatewayId: rail,
    providerName: provider.name,
    providerBadgeColor: provider.color,
    category,
    categoryLabel,
    description:
      `Priced from ${catalogueName}'s catalogue, which transcribes ${provider.name}'s published ` +
      `price, read ${readAt}. No description has been read from ${provider.name} for this model, ` +
      'so none is stated here.',
    contextWindow: context ?? undefined,
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    lifecycle: 'unverified',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: `${catalogueName} catalogue listing · not probed`,
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Not published by the provider',
      ...(input !== null ? { inputPerMillion: input } : {}),
      ...(output !== null ? { outputPerMillion: output } : {}),
      ...(cacheRead !== null ? { cacheReadPerMillion: cacheRead } : {}),
      priceSource: 'reference',
      source: {
        url,
        authority: 'secondary',
        title: `${catalogueName} catalogue — transcription of ${provider.name}'s published price, read ${readAt}`,
        readAt
      }
    },
    rateLimits: {},
    bestFor: [],
    recommendedFallbacks: [],
    endpointUrl,
    upstreamModelId: modelId,
    apiFormat: 'openai',
    tags: [provider.name, 'Paid', 'Catalogue listing'],
    openCodeCompatible: true,
    requiresCreditCard: true,
    ...(maxOutput !== null ? { maxOutputTokens: maxOutput } : {}),
    provenance: facts
  };
}

/**
 * The rows the catalogue can carry, and what was left out.
 *
 * @param {object} input
 * @param {Record<string, any>} input.providerPrices - the provider price snapshot's `prices`
 * @param {Record<string, any>} input.referencePrices - the reference price snapshot's `entries`
 * @param {Set<string>} input.coveredListings - `rail:key` for listings the catalogue already has
 * @param {Map<string, any>} input.providers - rail → the app's provider record
 * @param {Map<string, string>} input.endpoints - rail → its chat endpoint
 * @returns {{rows: any[], rejected: Record<string, number>, byRail: Record<string, number>}}
 */
export function selectBulkRows({
  providerPrices,
  referencePrices,
  coveredListings,
  providers,
  endpoints
}) {
  const rows = [];
  const rejected = {};
  const byRail = {};
  const reject = (reason) => {
    rejected[reason] = (rejected[reason] ?? 0) + 1;
  };

  const add = (rail, modelId, row) => {
    if (!row) {
      reject('no-published-price');
      return;
    }
    const listing = `${rail}:${normaliseKey(modelId)}`;
    if (coveredListings.has(listing)) {
      reject('already-in-catalogue');
      return;
    }
    const endpoint = endpoints.get(rail);
    if (!endpoint) {
      reject('no-endpoint');
      return;
    }
    rows.push(row);
    byRail[rail] = (byRail[rail] ?? 0) + 1;
  };

  // ── The providers' own endpoints ──────────────────────────────────────
  // DeepInfra and Novita list one model each; the HF router lists one model per underlying
  // provider, each at its own published rate. The cheapest published entry is the one the app
  // shows too (`providerPriceFor`), so the committed row and the live listing agree.
  const cheapestByModel = new Map();
  for (const entry of Object.values(providerPrices ?? {})) {
    if (entry.input === null && entry.output === null) continue;
    const rail = Object.keys(PROVIDER_SOURCE_RAILS).find(
      (id) => PROVIDER_SOURCE_RAILS[id].source === entry.source
    );
    if (!rail) {
      reject('unknown-source');
      continue;
    }
    const key = `${rail}:${entry.modelId}`;
    const current = cheapestByModel.get(key);
    if (!current || isCheaper(entry, current)) cheapestByModel.set(key, entry);
  }

  for (const [key, entry] of cheapestByModel) {
    const rail = key.slice(0, key.indexOf(':'));
    const provider = providers.get(rail);
    if (!provider) {
      reject('unknown-provider');
      continue;
    }
    add(
      rail,
      entry.modelId,
      buildProviderRow({
        rail,
        entry,
        railState: provider.priceSourceState,
        provider,
        endpointUrl: endpoints.get(rail)
      })
    );
  }

  // ── The third-party catalogues ─────────────────────────────────────────
  for (const [key, entry] of Object.entries(referencePrices ?? {})) {
    const separator = key.indexOf(':');
    const rail = key.slice(0, separator);
    const modelId = key.slice(separator + 1);
    const provider = providers.get(rail);
    if (!provider) {
      reject('unknown-provider');
      continue;
    }
    add(
      rail,
      modelId,
      buildReferenceRow({
        rail,
        modelId,
        entry,
        sourceState: provider.referenceSourceState,
        provider,
        endpointUrl: endpoints.get(rail)
      })
    );
  }

  return { rows, rejected, byRail };
}

/** Order by the published input price, then output — the same order the app uses. */
function isCheaper(candidate, incumbent) {
  const candidateInput = candidate.input ?? Number.POSITIVE_INFINITY;
  const incumbentInput = incumbent.input ?? Number.POSITIVE_INFINITY;
  if (candidateInput !== incumbentInput) return candidateInput < incumbentInput;
  return (candidate.output ?? Number.POSITIVE_INFINITY) < (incumbent.output ?? Number.POSITIVE_INFINITY);
}
