import type { AIModel, ModelCategory, ModelFamily, ProviderId } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { STATIC_PROVIDER_MODEL_IDS } from '../data/providerModelIds';
import { PROVIDER_MODELS_URLS, fetchProviderModelIds, normaliseModelId } from './modelIdResolver';
import { toUpstreamModelId, servingProviderId } from './apiProber';
import type { UserApiKeys } from './apiProber';
import { familyLifecycle } from './modelLifecycle';
import { providerPriceFor, providerPriceSourceState } from './providerPrices';
import { referencePriceFor, referencePriceSourceState } from './referencePrices';

/**
 * Discovery of the models a provider publishes but our catalogue does not list.
 *
 * The catalogue is hand-curated and covers a couple of dozen entries; providers offer many more —
 * Google AI Studio lists ~30, Groq ~15. Their `/models` endpoints are the authority, and the
 * browser can call them with the user's own key, so the full list is discoverable at runtime
 * rather than transcribed by hand (and then left to drift).
 *
 * What most of these endpoints do **not** publish is pricing, free-tier terms or a context
 * window — for most providers they return an id and an owner and nothing else. Those fields are
 * therefore left genuinely empty and rendered as "—" or "Not published". Filling them with
 * plausible values is exactly the failure mode this project exists to avoid.
 *
 * The exception, recorded rather than assumed: three of the discovered providers — DeepInfra,
 * Novita and the Hugging Face router — *do* publish prices on these same endpoints.
 * `scripts/snapshot-provider-prices.mjs` records them daily into
 * `src/data/providerPriceSnapshot.ts`, and `toDiscoveredModel` below fills a listing's price
 * from that snapshot when it has one. Everything else still renders "Not published" — except
 * where LiteLLM's catalogue (read out of Jarvis's price ledger by
 * `scripts/import-reference-prices.mjs`) transcribes the vendor's published price, which fills
 * the rest as an explicitly-labelled third-party figure.
 */

/** Chat-completions endpoint per provider. Matches the URLs already used by the catalogue. */
export const PROVIDER_CHAT_URL: Partial<Record<ProviderId, string>> = {
  openai: 'https://api.openai.com/v1/chat/completions',
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  deepseek: 'https://api.deepseek.com/v1/chat/completions',
  mistral: 'https://api.mistral.ai/v1/chat/completions',
  xai: 'https://api.x.ai/v1/chat/completions',
  qwen: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
  zhipu: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
  together: 'https://api.together.xyz/v1/chat/completions',
  google: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
  nvidia_nim: 'https://integrate.api.nvidia.com/v1/chat/completions',
  deepinfra: 'https://api.deepinfra.com/v1/openai/chat/completions',
  huggingface: 'https://router.huggingface.co/v1/chat/completions',
  novita: 'https://api.novita.ai/v3/openai/chat/completions',
  jina: 'https://api.jina.ai/v1/embeddings',
  modelscope: 'https://api-inference.modelscope.cn/v1/chat/completions',
  // Anthropic's Messages API, not an OpenAI-compatible surface: different path, different body,
  // and `apiFormat` below is what keeps a discovered card honest about which one it speaks.
  anthropic: 'https://api.anthropic.com/v1/messages',
  // SambaNova's `/models` answers 200 with no credential but sends no CORS headers, so its ids
  // travel the static path in `providerModelIds.ts` (verified against the live list on 2026-10-15,
  // all 6 ids matching). Without this entry `discoverStaticModels` skipped the provider entirely —
  // it gates on `PROVIDER_CHAT_URL[providerId]` — so six listed models were invisible.
  sambanova: 'https://api.sambanova.ai/v1/chat/completions',
  // Auth-gated today, path verified by curl 2026-10-17: a POST to each of these returned 401, not
  // 404, so the route exists and discovery fills in as soon as a key is in the vault.
  //
  // **Fireworks and Cerebras joined that list on 2026-12-10**, after their chat routes were
  // probed directly: Fireworks answers 404 with *"Model not found, inaccessible, and/or not
  // deployed"* — a route that parsed the request and then complained about the model, which is
  // exactly what a live OpenAI-compatible endpoint does — and Cerebras answers 401 *"Wrong API
  // Key"*. Both are therefore real rails this site can call.
  //
  // What the old comment got wrong: it said Fireworks' chat surface is "not OpenAI-compatible".
  // It is. The exclusion was a gap in this site, and it is closed.
  //
  // Hyperbolic stays absent, and the reason is now the verified one: its inference endpoint
  // answers 404 — *"This inference endpoint has been decommissioned and is no longer available"*
  // — so a card on that rail would name an endpoint that cannot answer. Replicate stays absent
  // too: its chat route exists (401), but it serves model versions rather than models.
  siliconflow: 'https://api.siliconflow.cn/v1/chat/completions',
  fireworks: 'https://api.fireworks.ai/inference/v1/chat/completions',
  cerebras: 'https://api.cerebras.ai/v1/chat/completions',
  nebius: 'https://api.studio.nebius.com/v1/chat/completions',
  stepfun: 'https://api.stepfun.com/v1/chat/completions',
  z_ai: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
  volcengine_ark: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
  tencent_hunyuan: 'https://api.hunyuan.cloud.tencent.com/v1/chat/completions',
  baichuan: 'https://api.baichuan-ai.com/v1/chat/completions'
};

/**
 * The wire format each provider's endpoint speaks.
 *
 * Absent means OpenAI-compatible, which is true of everything else here. Anthropic is the one
 * exception: a card that claimed `apiFormat: 'openai'` would send an OpenAI-shaped body to
 * `/v1/messages` and fail with a 400 that looks like a bad key.
 */
const PROVIDER_API_FORMAT: Partial<Record<ProviderId, 'openai' | 'anthropic'>> = {
  anthropic: 'anthropic'
};

/**
 * Providers discovery must not touch over the network.
 *
 * OpenRouter is excluded because the registry merge already loads its listings with far richer
 * data (pricing, context, capabilities) under a different id convention — discovering it again
 * would produce a second card for every model. NVIDIA is excluded because its endpoint sends no
 * CORS headers, so a browser fetch cannot succeed; its ids come from the baked list instead, via
 * `discoverStaticModels`.
 */
const DISCOVERY_EXCLUDED: ProviderId[] = ['openrouter', 'nvidia_nim'];

/**
 * Providers whose model list answers **without a credential**.
 *
 * Discovery otherwise gates on holding a key, which is correct for the auth-gated tier: the key is
 * what makes those lists readable. These five are a different case — the endpoint returns 200 to an
 * anonymous caller, so requiring a key would leave models we can already see permanently
 * undiscovered. Each was curl-probed on 2026-10-15 and each returns CORS headers a browser can
 * read, which is why the fetch happens in the page rather than being baked.
 *
 * SambaNova is deliberately absent: its list is keyless but sends no CORS headers, so it travels
 * the static path in `providerModelIds.ts` instead.
 */
const KEYLESS_PROVIDERS: ProviderId[] = ['deepinfra', 'huggingface', 'novita', 'jina', 'modelscope'];

/**
 * Category for providers whose listings are not chat models.
 *
 * `toDiscoveredModel` defaults to `chat`, which is right for a text endpoint and wrong for Jina —
 * it serves embeddings and rerankers and no chat completions at all, so labelling its listings as
 * chat would be a claim the endpoint contradicts. Providers absent here keep the default.
 */
const PROVIDER_DISCOVERY_CATEGORY: Partial<
  Record<ProviderId, { category: ModelCategory; label: string }>
> = {
  jina: { category: 'embedding', label: 'Embedding model listed by the provider' }
};

/** Providers excluded from the *static* path too — OpenRouter is covered by the registry merge. */
const STATIC_DISCOVERY_EXCLUDED: ProviderId[] = ['openrouter'];

/** A stable, readable internal id. The upstream id is what actually gets sent. */
function internalId(providerId: ProviderId, upstreamId: string): string {
  const slug = upstreamId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${providerId}-${slug}`;
}

/** The part after the vendor prefix, which is the readable bit: `meta/llama-3.3-70b` → `llama-3.3-70b`. */
function shortNameFor(upstreamId: string): string {
  const tail = upstreamId.includes('/') ? upstreamId.slice(upstreamId.lastIndexOf('/') + 1) : upstreamId;
  return tail.replace(/:free$/, '');
}

/** Short ids would match almost anything; below this length only an exact match counts. */
const MIN_CONTAINMENT_LENGTH = 4;

/**
 * Whether the catalogue already covers this upstream id.
 *
 * Containment rather than equality, because the catalogue's `groq-llama-3.3-70b` resolves to
 * Groq's `llama-3.3-70b-versatile` — an equality check would add a second card beside an existing
 * one. This mirrors the matching `modelIdResolver` uses, so "already covered" means the same thing
 * in both places.
 *
 * The trade-off is that a variant sharing the prefix is suppressed too, which errs toward one card
 * per model rather than two near-identical ones.
 */
function isAlreadyCovered(normalisedId: string, covered: Set<string>): boolean {
  if (normalisedId === '') return true;
  if (covered.has(normalisedId)) return true;

  for (const existing of covered) {
    if (existing.length < MIN_CONTAINMENT_LENGTH) continue;
    if (normalisedId.includes(existing) || existing.includes(normalisedId)) return true;
  }
  return false;
}

/**
 * Normalised upstream ids the catalogue already covers, **keyed by serving provider**.
 *
 * Scoped per provider on purpose. `meta-llama/llama-3.1-405b-instruct` on OpenRouter and
 * `meta/llama-3.1-405b-instruct` on NVIDIA NIM are the same weights reached two different ways —
 * different keys, different endpoints, potentially different terms. Collapsing them would hide a
 * real choice, and this app is about choosing where to send a request.
 */
function coveredUpstreamIdsByProvider(models: AIModel[]): Map<ProviderId, Set<string>> {
  const byProvider = new Map<ProviderId, Set<string>>();

  for (const model of models) {
    const providerId = servingProviderId(model);
    const covered = byProvider.get(providerId) ?? new Set<string>();
    covered.add(normaliseModelId(model.upstreamModelId ?? toUpstreamModelId(model)));
    byProvider.set(providerId, covered);
  }

  return byProvider;
}

function emptyMetrics(): AIModel['metrics'] {
  return {
    latencyMs: null,
    ttftMs: null,
    tokensPerSec: null,
    lastChecked: 'Discovered · not probed',
    rttHistory: [],
    probed: false,
    lastHttpCode: null,
    statusVerified: false
  };
}

/**
 * Map one provider listing to a catalogue model.
 *
 * Exported for the pricing-wiring tests: the mapping is where a recorded provider price either
 * reaches the card or honestly does not, and that boundary is worth pinning down directly.
 */
export function toDiscoveredModel(
  providerId: ProviderId,
  upstreamId: string,
  badgeColor: string
): AIModel | null {
  const provider = PROVIDERS.find((p) => p.id === providerId);
  const endpointUrl = PROVIDER_CHAT_URL[providerId];
  if (!provider || !endpointUrl) return null;

  // The published price, when this provider's endpoint records one. Three of the discovered
  // providers publish prices on the very endpoint their model list is read from — DeepInfra,
  // Novita and the Hugging Face router — and `scripts/snapshot-provider-prices.mjs` records
  // them daily. A model with no recorded price keeps "Not published"; nothing is inferred from
  // another provider's figure for the same weights.
  const price = providerPriceFor(providerId, upstreamId);
  const priceSourceState = price ? providerPriceSourceState(price.source) : null;

  // The reference fallback: a third-party catalogue's transcription of the vendor's published
  // price, for the providers that publish nothing machine-readable at all (OpenAI, Anthropic,
  // Google, Groq…). Only consulted when the provider's own endpoint recorded nothing, and
  // always rendered as a transcription — `priceSource: 'reference'`, "(litellm listing)" /
  // "(models.dev listing)" — with the day it was read. Exact id match only; a model no
  // catalogue lists stays unpublished.
  const reference = price ? null : referencePriceFor(providerId, upstreamId);
  const referenceSource = reference ? referencePriceSourceState(reference.source) : null;

  const description = price
    ? `Listed by ${provider.name}'s own /models endpoint. That endpoint publishes no description or context window for this model, so those are left unstated rather than filled in. The price is the one ${provider.name} published on ${price.at}.`
    : reference
      ? `Listed by ${provider.name}'s own /models endpoint. That endpoint publishes no description or context window for this model, so those are left unstated rather than filled in. ${provider.name} publishes no machine-readable price; the figure shown is ${reference.source === 'litellm' ? 'LiteLLM' : 'models.dev'}'s transcription of its published price, read ${reference.observedOn}.`
      : `Listed by ${provider.name}'s own /models endpoint. That endpoint publishes no description, context window or price for this model, so those are left unstated rather than filled in.`;

  return {
    id: internalId(providerId, upstreamId),
    name: upstreamId,
    shortName: shortNameFor(upstreamId),
    providerId,
    providerName: provider.name,
    providerBadgeColor: badgeColor,
    category: PROVIDER_DISCOVERY_CATEGORY[providerId]?.category ?? 'chat',
    categoryLabel: PROVIDER_DISCOVERY_CATEGORY[providerId]?.label ?? 'Listed by the provider',
    description,
    // contextWindow is deliberately omitted — the provider does not publish one.
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: emptyMetrics(),
    pricing: price
      ? {
          freeTier: false,
          freeTierDescription: 'Not published by the provider',
          ...(price.input !== null ? { inputPerMillion: price.input } : {}),
          ...(price.output !== null ? { outputPerMillion: price.output } : {}),
          // The HF router is a gateway: its figure is the underlying provider's published
          // rate, and `priceLabel` renders that as "gateway listing". DeepInfra and Novita
          // publish their own rate, which is the publisher figure for the rail you pay.
          priceSource: price.source === 'huggingface' ? 'gateway' : 'publisher',
          source: {
            url: priceSourceState?.url ?? provider.officialPricingUrl ?? provider.website,
            authority: 'vendor',
            title: `${priceSourceState?.label ?? provider.name} — published price, read ${price.at}`,
            readAt: price.at
          }
        }
      : reference
        ? {
            freeTier: false,
            freeTierDescription: 'Not published by the provider',
            ...(reference.input !== null ? { inputPerMillion: reference.input } : {}),
            ...(reference.output !== null ? { outputPerMillion: reference.output } : {}),
            priceSource: 'reference',
            source: {
              url: referenceSource?.sourceUrl ?? 'https://github.com/sst/models.dev',
              authority: 'secondary',
              title: `${reference.source === 'litellm' ? 'LiteLLM' : 'models.dev'} catalogue — transcription of ${provider.name}'s published price, read ${reference.observedOn}`,
              readAt: reference.observedOn
            }
          }
        : {
            freeTier: false,
            freeTierDescription: 'Not published by the provider',
            // No recorded price for this listing. The provider's own endpoint is the source of
            // record here, and it published none — `priceLabel` renders "Not published" before
            // this value is ever consulted.
            priceSource: 'publisher'
          },
    rateLimits: {},
    bestFor: [],
    recommendedFallbacks: [],
    endpointUrl,
    // The whole point: the id comes straight from the provider, so nothing has to be resolved.
    upstreamModelId: upstreamId,
    apiFormat: PROVIDER_API_FORMAT[providerId] ?? 'openai',
    tags: [provider.name, 'Discovered'],
    openCodeCompatible: true,
    requiresCreditCard: false
  };
}

/**
 * What one discovery pass found, and which of it the reader's own keys unlocked.
 *
 * The attribution matters because it is the whole explanation for a number that otherwise looks
 * like a bug: **the catalogue is reader-specific**. A browser holding keys for OpenAI, Google,
 * Groq and Anthropic can read those gateways' own `/models` lists, so it ends up with more
 * models than a browser with no keys. Measured on 2026-12-05: the same live page showed **611
 * models with no keys and 688 with them** — the same seventy-seven models, from the same
 * gateways, in both cases. The UI has to say so rather than let two browsers disagree silently.
 */
export interface ProviderDiscovery {
  /** The listings the discovery found, in the order they were read. */
  models: AIModel[];
  /** Ids of the listings that were fetched because the reader holds a key for that gateway. */
  keyedListingIds: string[];
  /** The gateways whose list was read because the reader holds a key for them. */
  keyedProviders: ProviderId[];
}

/**
 * Fetch every keyed provider's model list and return the models the catalogue does not already
 * cover.
 *
 * Deduplication is by **upstream id**, not internal id: the catalogue's `groq-llama-3.3-70b`
 * resolves to Groq's `llama-3.3-70b-versatile`, so comparing internal ids would add a second card
 * for a model that is already listed.
 */
export async function discoverProviderModelsDetailed(
  apiKeys: UserApiKeys,
  existingModels: AIModel[]
): Promise<ProviderDiscovery> {
  const coveredByProvider = coveredUpstreamIdsByProvider(existingModels);

  const providers = (Object.keys(PROVIDER_MODELS_URLS) as ProviderId[]).filter(
    (providerId) =>
      !DISCOVERY_EXCLUDED.includes(providerId) &&
      PROVIDER_CHAT_URL[providerId] !== undefined &&
      (KEYLESS_PROVIDERS.includes(providerId) || (apiKeys[providerId] ?? '').trim() !== '')
  );

  const settled = await Promise.allSettled(
    providers.map(async (providerId) => {
      const ids = await fetchProviderModelIds(providerId, (apiKeys[providerId] ?? '').trim());
      return { providerId, ids: ids ?? [] };
    })
  );

  const discovered: AIModel[] = [];
  const keyedListingIds: string[] = [];
  const keyedProviders: ProviderId[] = [];
  // Deduped **per provider**, not globally. Within one provider's list the same upstream id twice
  // is a genuine duplicate and must be dropped. Across providers it is the opposite: the same
  // upstream id means *the same model served by two different gateways*, which is exactly what the
  // family view exists to show.
  //
  // A global `seen` set quietly deleted the second provider instead. HuggingFace and DeepInfra both
  // publish `qwen/qwen3.8-27b`; whichever list was read first kept it and the other lost a model it
  // really serves — and which one won depended on key insertion order, so adding a Groq key moved
  // two models off DeepInfra's and HuggingFace's chips. `groupModelsIntoFamilies` merges the two
  // listings into one card and `computeCatalogCounts` credits each provider once, so per-provider
  // dedupe loses no card and stops the counts depending on iteration order.
  const seenByProvider = new Map<ProviderId, Set<string>>();

  for (const outcome of settled) {
    if (outcome.status !== 'fulfilled') continue;
    const { providerId, ids } = outcome.value;
    const badgeColor =
      existingModels.find((m) => m.providerId === providerId)?.providerBadgeColor ?? '#64748b';
    const seen = seenByProvider.get(providerId) ?? new Set<string>();
    seenByProvider.set(providerId, seen);

    // A provider whose list was read *because* a key was present. The keyless five are read by
    // everybody — a key for one of them changes nothing about what the reader can see — so they
    // are not attributed to the reader's keys.
    const keyed =
      !KEYLESS_PROVIDERS.includes(providerId) && (apiKeys[providerId] ?? '').trim() !== '';
    if (keyed) keyedProviders.push(providerId);

    for (const upstreamId of ids) {
      const normalised = normaliseModelId(upstreamId);
      const covered = coveredByProvider.get(providerId) ?? new Set<string>();
      if (isAlreadyCovered(normalised, covered) || seen.has(normalised)) continue;

      const model = toDiscoveredModel(providerId, upstreamId, badgeColor);
      if (!model) continue;

      seen.add(normalised);
      discovered.push(model);
      if (keyed) keyedListingIds.push(model.id);
    }
  }

  return { models: discovered, keyedListingIds, keyedProviders };
}

/** The listings discovery found, without the attribution. */
export async function discoverProviderModels(
  apiKeys: UserApiKeys,
  existingModels: AIModel[]
): Promise<AIModel[]> {
  return (await discoverProviderModelsDetailed(apiKeys, existingModels)).models;
}

/**
 * How many **models** exist only because the reader's keys unlocked their gateways.
 *
 * Not the number of listings: several listings can be one model (the same model on two
 * gateways), and a keyed listing that joins a model the public catalogue already lists adds
 * nothing to the count. So this counts the models whose *every* offering came from a keyed
 * listing — the ones a reader without keys cannot see at all. On 2026-12-05 that was 77: the
 * catalogue went from 611 models to 688.
 */
export function countKeyedOnlyModels(families: ModelFamily[], keyedListingIds: string[]): number {
  if (keyedListingIds.length === 0) return 0;
  const keyed = new Set(keyedListingIds);
  return families.filter(
    (family) =>
      family.offers.length > 0 &&
      family.offers.every((offer) => keyed.has(offer.id)) &&
      familyLifecycle(family) !== 'retired'
  ).length;
}

/**
 * Models from providers whose list a browser cannot fetch, taken from the baked id list.
 *
 * Same mapping and the same dedupe as the network path — the only difference is where the ids come
 * from. NVIDIA NIM lands here: it sends no CORS headers, so the page can never read its list, but
 * the ids are public and the local measurement service can call the models.
 */
export function discoverStaticModels(existingModels: AIModel[]): AIModel[] {
  const coveredByProvider = coveredUpstreamIdsByProvider(existingModels);

  const discovered: AIModel[] = [];
  // Per provider, for the same reason as the network path above.
  const seenByProvider = new Map<ProviderId, Set<string>>();

  for (const [rawProviderId, ids] of Object.entries(STATIC_PROVIDER_MODEL_IDS)) {
    const providerId = rawProviderId as ProviderId;
    if (STATIC_DISCOVERY_EXCLUDED.includes(providerId)) continue;
    if (!PROVIDER_CHAT_URL[providerId]) continue;

    const badgeColor =
      existingModels.find((m) => m.providerId === providerId)?.providerBadgeColor ?? '#64748b';
    const seen = seenByProvider.get(providerId) ?? new Set<string>();
    seenByProvider.set(providerId, seen);

    for (const upstreamId of ids ?? []) {
      const normalised = normaliseModelId(upstreamId);
      const covered = coveredByProvider.get(providerId) ?? new Set<string>();
      if (isAlreadyCovered(normalised, covered) || seen.has(normalised)) continue;

      const model = toDiscoveredModel(providerId, upstreamId, badgeColor);
      if (!model) continue;

      seen.add(normalised);
      discovered.push(model);
    }
  }

  return discovered;
}
