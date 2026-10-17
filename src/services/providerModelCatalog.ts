import type { AIModel, ModelCategory, ProviderId } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { STATIC_PROVIDER_MODEL_IDS } from '../data/providerModelIds';
import { PROVIDER_MODELS_URLS, fetchProviderModelIds, normaliseModelId } from './modelIdResolver';
import { toUpstreamModelId, servingProviderId } from './apiProber';
import type { UserApiKeys } from './apiProber';

/**
 * Discovery of the models a provider publishes but our catalogue does not list.
 *
 * The catalogue is hand-curated and covers a couple of dozen entries; providers offer many more —
 * Google AI Studio lists ~30, Groq ~15. Their `/models` endpoints are the authority, and the
 * browser can call them with the user's own key, so the full list is discoverable at runtime
 * rather than transcribed by hand (and then left to drift).
 *
 * What these endpoints do **not** publish is pricing, free-tier terms or a context window — for
 * most providers they return an id and an owner and nothing else. Those fields are therefore left
 * genuinely empty and rendered as "—" or "Not published". Filling them with plausible values is
 * exactly the failure mode this project exists to avoid.
 */

/** Chat-completions endpoint per provider. Matches the URLs already used by the catalogue. */
const PROVIDER_CHAT_URL: Partial<Record<ProviderId, string>> = {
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
  // 404, so the route exists and discovery fills in as soon as a key is in the vault. Fireworks,
  // Hyperbolic, Stability, Oracle OCI and Replicate are deliberately absent — their `/models` route
  // is verified but their chat surface is not OpenAI-compatible (or 404'd), and a discovered card
  // claiming an endpoint it cannot use is worse than no card.
  siliconflow: 'https://api.siliconflow.cn/v1/chat/completions',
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

function toDiscoveredModel(
  providerId: ProviderId,
  upstreamId: string,
  badgeColor: string
): AIModel | null {
  const provider = PROVIDERS.find((p) => p.id === providerId);
  const endpointUrl = PROVIDER_CHAT_URL[providerId];
  if (!provider || !endpointUrl) return null;

  return {
    id: internalId(providerId, upstreamId),
    name: upstreamId,
    shortName: shortNameFor(upstreamId),
    providerId,
    providerName: provider.name,
    providerBadgeColor: badgeColor,
    category: PROVIDER_DISCOVERY_CATEGORY[providerId]?.category ?? 'chat',
    categoryLabel: PROVIDER_DISCOVERY_CATEGORY[providerId]?.label ?? 'Listed by the provider',
    description: `Listed by ${provider.name}'s own /models endpoint. That endpoint publishes no description, context window or price for this model, so those are left unstated rather than filled in.`,
    // contextWindow is deliberately omitted — the provider does not publish one.
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: emptyMetrics(),
    pricing: {
      freeTier: false,
      freeTierDescription: 'Not published by the provider',
      // The provider's own endpoint is the source of record here, and it publishes no price.
      // `priceLabel` short-circuits to "Not published" before consulting this, so the value
      // only matters for the case where a price is later added from the same source.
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
 * Fetch every keyed provider's model list and return the models the catalogue does not already
 * cover.
 *
 * Deduplication is by **upstream id**, not internal id: the catalogue's `groq-llama-3.3-70b`
 * resolves to Groq's `llama-3.3-70b-versatile`, so comparing internal ids would add a second card
 * for a model that is already listed.
 */
export async function discoverProviderModels(
  apiKeys: UserApiKeys,
  existingModels: AIModel[]
): Promise<AIModel[]> {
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

    for (const upstreamId of ids) {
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
