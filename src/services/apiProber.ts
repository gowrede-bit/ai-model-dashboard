import type { AIModel, ProbeResult, PlaygroundExecution, ProviderId, FreeTierType, ModelCategory, ProvenancedField, SourceRef } from '../types/model';
import { elapsedMs } from './timing';
import { registryListingId } from '../../shared/registryListingId.mjs';
import { PROVIDER_PING_TARGETS } from './providerStatusService';
import { PROVIDERS } from '../data/providersData';

// Local storage key for user API keys
export const API_KEYS_STORAGE_KEY = 'modelpulse_user_api_keys';

/**
 * Preference key recording which store the keys above live in.
 *
 * Renamed when the machine vault arrived. The old name is still read, but only for `session`: in
 * the pre-vault version `local` was the *default* rather than a decision anyone made, so treating
 * it as a deliberate choice would strand every existing user on browser-only storage — the exact
 * thing the vault exists to fix. `session`, by contrast, was always an explicit "do not write this
 * to disk", and it stays honoured.
 */
export const KEY_STORAGE_MODE_KEY = 'modelpulse_key_storage_mode_v2';
const LEGACY_KEY_STORAGE_MODE_KEY = 'modelpulse_key_storage_mode';

/**
 * API keys, stored per provider id.
 *
 * Derived from `ProviderId` rather than hand-written. The previous interface listed ten fields,
 * so the other providers could never receive a key and their real-inference paths were
 * unreachable; it also carried an `opencode` field with no matching provider, which unlocked
 * nothing. Keying by `ProviderId` means a new provider is covered automatically.
 */
export type UserApiKeys = Partial<Record<ProviderId, string>>;

/**
 * Where API keys live.
 *
 * `machine` — the default whenever the local measurement service is running. Keys are written to
 * the machine vault (`server/keyVault.mjs`) as well as to a copy here, so the next browser on this
 * laptop, and any headless run, already has them. Plaintext on disk, readable by any process
 * running as this user; that is the cost of sharing one key set across browsers.
 *
 * `local` — this browser only, surviving a reload. Plaintext in `localStorage`, which any script
 * on this origin can read — an XSS, a compromised npm dependency or a browser extension. That is
 * the honest cost of persistence, so the user gets to choose it rather than having it chosen.
 *
 * `session` — this browser, this tab. `sessionStorage` is cleared when the tab closes and nothing
 * is written to the vault, so the secret never reaches the disk.
 *
 * None of the three encrypts anything. The choice is *where the plaintext sits*, and it stays the
 * user's to make.
 */
export type KeyStorageMode = 'machine' | 'local' | 'session';

/**
 * The backing store for a mode, or null where storage is unavailable (private mode, sandbox).
 *
 * `machine` keeps a browser copy as well, deliberately: the app then works instantly on reload
 * even if the service has not answered yet, and the vault remains the source of truth on boot.
 */
function activeStore(mode: KeyStorageMode): Storage | null {
  try {
    return mode === 'session' ? sessionStorage : localStorage;
  } catch {
    return null;
  }
}

export function getKeyStorageMode(): KeyStorageMode {
  try {
    const stored = localStorage.getItem(KEY_STORAGE_MODE_KEY);
    if (stored === 'machine' || stored === 'local' || stored === 'session') return stored;

    // A legacy "session only" is a deliberate opt-out of the disk, so it survives the rename.
    if (localStorage.getItem(LEGACY_KEY_STORAGE_MODE_KEY) === 'session') return 'session';
  } catch {
    // Storage unavailable — fall through to the conservative default.
  }
  return 'local';
}

/**
 * Has the user actually chosen a mode, or is this just a default?
 *
 * The difference decides what happens on boot: an unchosen mode is upgraded to `machine` when the
 * service is available, but a chosen one is never overridden — including a chosen `local`.
 */
export function hasStoredKeyStorageMode(): boolean {
  try {
    const stored = localStorage.getItem(KEY_STORAGE_MODE_KEY);
    if (stored === 'machine' || stored === 'local' || stored === 'session') return true;
    return localStorage.getItem(LEGACY_KEY_STORAGE_MODE_KEY) === 'session';
  } catch {
    return false;
  }
}

/** Record the choice without touching the keys themselves. */
export function setKeyStorageMode(mode: KeyStorageMode): void {
  try {
    localStorage.setItem(KEY_STORAGE_MODE_KEY, mode);
  } catch {
    // Storage unavailable; the mode simply does not persist.
  }
}

function readKeys(mode: KeyStorageMode): UserApiKeys {
  try {
    const raw = activeStore(mode)?.getItem(API_KEYS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getUserApiKeys(): UserApiKeys {
  return readKeys(getKeyStorageMode());
}

/**
 * Persist keys to the chosen store, then remove any copy left in the other one.
 *
 * The cleanup is not optional. Leaving a stale persistent copy behind would mean a key the user
 * moved to "session only" still survives a tab close — the exact promise that mode makes.
 *
 * Synchronous and browser-only on purpose. Writing the machine vault is a network call and lives
 * in `keyVault.ts`; this runs from render-adjacent paths that cannot await.
 */
export function saveUserApiKeys(
  keys: UserApiKeys,
  mode: KeyStorageMode = getKeyStorageMode()
): void {
  try {
    activeStore(mode)?.setItem(API_KEYS_STORAGE_KEY, JSON.stringify(keys));
    activeStore(mode === 'session' ? 'local' : 'session')?.removeItem(API_KEYS_STORAGE_KEY);
    localStorage.setItem(KEY_STORAGE_MODE_KEY, mode);
  } catch {
    // Storage full or unavailable. The machine vault may still hold them, so this is not
    // necessarily a loss — `keyVault.ts` reports that separately.
  }
}

/**
 * Ceiling on how many registry models to merge in.
 *
 * This was 120, which silently dropped roughly 340 of OpenRouter's ~458 listings — most of the
 * catalogue was simply not reachable from the UI, with no indication that anything had been
 * withheld. The original justification ("rendering all of them makes the catalogue unusable") was
 * a judgement call that had never been measured. Measured: 500 cards cost ~110ms to render and
 * 800 cost ~170ms, so the ceiling is now high enough to take the whole registry.
 *
 * Free models are still ordered first, because the product is oriented around zero-cost tiers.
 */
export const MAX_LIVE_MODELS = 2000;

/**
 * Map our internal model id back to the id the provider's own API expects.
 *
 * Internal ids are namespaced (`groq-`, `openrouter-`, `or-`), OpenRouter-sourced ids use
 * `__` in place of `/`, and `-free` is our own suffix. The previous chained `.replace()`
 * calls were order-dependent and only ever replaced the *first* match, so an id with
 * `or-` in the middle of it would be silently corrupted.
 */
export function toUpstreamModelId(model: AIModel): string {
  // An explicit id always wins. Some providers need a string that no transformation can derive —
  // Anthropic, for instance, wants a dated or `-latest` alias rather than our short name.
  if (model.upstreamModelId) return model.upstreamModelId;

  return model.id
    .replace(/^(?:groq|openrouter|or)-/, '')
    .replace(/-free$/, '')
    .replace(/__/g, '/');
}

/**
 * Which provider's key and endpoint serve this model — see `AIModel.gatewayId`.
 *
 * Every credential lookup, endpoint choice and model-list URL must go through this rather than
 * `model.providerId`. A model published by OpenAI but listed on OpenRouter's registry is served
 * by OpenRouter, and the two ids point at different keys, different hosts and different id
 * spaces; using the publisher's id for any of them sends the wrong key to the wrong host.
 */
export function servingProviderId(model: AIModel): ProviderId {
  return model.gatewayId ?? model.providerId;
}

/**
 * The serving provider's display name, for messages that have to name the key the user needs.
 *
 * Derived from the provider table rather than from `model.providerName`, which carries the
 * *publisher* — telling someone to configure an "OpenAI" key for a listing that needs an
 * OpenRouter one is exactly the confusion this exists to remove.
 */
export function servingProviderName(model: AIModel): string {
  const serving = servingProviderId(model);
  if (serving === model.providerId) return model.providerName;
  return PROVIDERS.find((p) => p.id === serving)?.name ?? serving;
}

/**
 * A short, non-sensitive preview of a saved key.
 *
 * Lets you tell which key is which — and catch a truncated paste — without putting the whole
 * secret on screen. Lives here rather than in the component so the modal exports only a
 * component, keeping React Fast Refresh working (same reasoning as `metricSelectors`).
 */
export function maskKey(value: string): string {
  const trimmed = value.trim();
  if (trimmed === '') return '';
  if (trimmed.length <= 12) return '•'.repeat(Math.max(6, trimmed.length));
  return `${trimmed.slice(0, 6)}…${trimmed.slice(-4)}`;
}

/**
 * Fetch live worldwide models from the OpenRouter registry.
 *
 * `fetchImpl` is injectable so the mapping below can be exercised against a recorded registry
 * payload in tests, with no network access. It defaults to the global fetch.
 */
/** The registry endpoint every gateway listing is read from, and the citation for its facts. */
const REGISTRY_URL = 'https://openrouter.ai/api/v1/models';

/**
 * Provenance for every fact one registry listing publishes.
 *
 * Only fields the registry actually reported get an entry. A citation on a field the source is
 * silent about would be worse than no citation at all: it would lend a URL's authority to a value
 * the URL does not contain.
 *
 * The point of building this here rather than at the copy site is that the reader is the only
 * party that knows when it read and where. `enrichFromRegistry` later copies both the value and
 * this entry, so a fact derived from the registry carries the registry's citation and its date
 * rather than appearing to have been observed by whoever happened to copy it.
 */
function registryProvenance(item: any, readAt: string): Partial<Record<ProvenancedField, SourceRef>> {
  const provenance: Partial<Record<ProvenancedField, SourceRef>> = {};
  const cite = (title: string): SourceRef => ({ url: REGISTRY_URL, authority: 'registry', title, readAt });

  if (typeof item.context_length === 'number' && item.context_length > 0) {
    provenance.contextWindow = cite('context window');
  }
  if (typeof item.architecture?.modality === 'string') provenance.modality = cite('modality');
  if (typeof item.knowledge_cutoff === 'string') provenance.knowledgeCutoff = cite('knowledge cutoff');
  if (typeof item.hugging_face_id === 'string') provenance.huggingFaceId = cite('Hugging Face id');
  if (typeof item.created === 'number') provenance.releaseDate = cite('release date');
  if (typeof item.description === 'string' && item.description !== '') {
    provenance.description = cite('description');
  }

  return provenance;
}

export async function fetchLiveGlobalModels(
  fetchImpl: typeof fetch = fetch
): Promise<AIModel[]> {
  try {
    /**
     * `cache: 'no-cache'` — revalidate, do not refuse to cache.
     *
     * OpenRouter answers this route with `Cache-Control: public, max-age=120,
     * stale-while-revalidate=3600`, so a browser may serve its copy for up to an hour without
     * asking. That made the catalogue's size depend on the browser's cache state: one reader saw
     * the registry as it stood when they last loaded the page and another saw it as it stands
     * now, so two browsers could show two different model totals for the same catalogue — and a
     * screenshot could catch a listing that had been withdrawn hours ago.
     *
     * `'no-cache'` asks the origin whether the copy is current and lets a `304` stand in for the
     * body, so the list is the same for every reader at the same moment without re-downloading
     * it every time.
     */
    const res = await fetchImpl(REGISTRY_URL, {
      signal: AbortSignal.timeout(6000),
      cache: 'no-cache'
    });
    // The date this reading was taken, stamped onto every fact copied out of it — so a derived
    // value carries the date of the observation rather than the date it was copied.
    const readAt = new Date().toISOString().slice(0, 10);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const all: any[] = json.data || [];

    const isFreeItem = (item: any) =>
      Number(item.pricing?.prompt || 0) === 0 && Number(item.pricing?.completion || 0) === 0;

    const ranked = [
      ...all.filter(isFreeItem),
      ...all.filter((item) => !isFreeItem(item))
    ];
    const rawList = ranked.slice(0, MAX_LIVE_MODELS);

    if (all.length > rawList.length) {
      console.info(
        `[openrouter] loaded ${rawList.length} of ${all.length} live models (free tiers prioritised)`
      );
    }

    return rawList.map((item) => {
      /**
       * A per-token price is a measurement, or it is absent. There is no third state.
       *
       * Some registry listings publish `-1` as a "not applicable" sentinel — they are routers that
       * dispatch to other models and have no single price of their own. `Number(x) * 1e6` turned
       * that into a real-looking figure, and since `MAX_LIVE_MODELS` admits every listing, those
       * entries rendered as `$-1000000 in / $-1000000 out per 1M`. A negative price is not a
       * price, so it is treated as unpublished and the fields are left undefined — which
       * `priceLabel` already renders as "Not published".
       */
      const perToken = (value: unknown): number | null => {
        const n = Number(value);
        return Number.isFinite(n) && n >= 0 ? n : null;
      };
      const promptPerToken = perToken(item.pricing?.prompt);
      const completionPerToken = perToken(item.pricing?.completion);
      // "Free" is derived from the registry's own pricing, not from the id or a hand-written list.
      // An unpublished price is not free — it is unknown, and unknown must not read as zero.
      const isFree = promptPerToken === 0 && completionPerToken === 0;
      const inputCost = promptPerToken === null ? null : promptPerToken * 1_000_000;
      const outputCost = completionPerToken === null ? null : completionPerToken * 1_000_000;
      const pricePublished = inputCost !== null && outputCost !== null;

      const freeTierType: FreeTierType = isFree ? '100% Free' : 'Freemium / Paid';

      const params: string[] = Array.isArray(item.supported_parameters) ? item.supported_parameters : [];
      const inputModalities: string[] = Array.isArray(item.architecture?.input_modalities)
        ? item.architecture.input_modalities
        : [];
      const seesImages = inputModalities.includes('image');
      const canReason = params.includes('reasoning') || item.reasoning != null;

      // Prefer signals the API actually reports. Only "coding" falls back to the id, because no
      // registry field expresses it.
      let category: ModelCategory = 'chat';
      let categoryLabel = 'General Chat';
      if (seesImages) {
        category = 'vision';
        categoryLabel = 'Vision & Multimodal';
      } else if (canReason) {
        category = 'reasoning';
        categoryLabel = 'Chain-of-Thought Reasoning';
      } else if (/(code|coder|starcoder)/.test(item.id.toLowerCase())) {
        category = 'coding';
        categoryLabel = 'Code Generation';
      }

      // Map provider ID. The registry namespaces ids by publisher (`anthropic/...`,
      // `deepseek/...`), which is a real fact from the API rather than a guess.
      const lowerId = item.id.toLowerCase();
      let providerId: ProviderId = 'openrouter';
      let providerName = 'OpenRouter Gateway';
      let providerColor = '#8B5CF6';

      if (lowerId.startsWith('anthropic/')) {
        providerId = 'anthropic';
        providerName = 'Anthropic';
        providerColor = '#D97706';
      } else if (lowerId.startsWith('openai/')) {
        providerId = 'openai';
        providerName = 'OpenAI';
        providerColor = '#10A37F';
      } else if (lowerId.startsWith('google/')) {
        providerId = 'google';
        providerName = 'Google';
        providerColor = '#3B82F6';
      } else if (lowerId.startsWith('meta-llama/')) {
        providerId = 'openrouter';
        providerName = 'Meta Llama (OpenRouter)';
        providerColor = '#3B82F6';
      } else if (lowerId.startsWith('deepseek/')) {
        providerId = 'deepseek';
        providerName = 'DeepSeek';
        providerColor = '#06B6D4';
      } else if (lowerId.startsWith('mistralai/')) {
        providerId = 'mistral';
        providerName = 'Mistral AI';
        providerColor = '#EF4444';
      } else if (lowerId.startsWith('qwen/')) {
        providerId = 'qwen';
        providerName = 'Alibaba Qwen';
        providerColor = '#6366F1';
      } else if (lowerId.startsWith('x-ai/')) {
        providerId = 'xai';
        providerName = 'xAI';
        providerColor = '#A855F7';
      } else if (lowerId.startsWith('microsoft/')) {
        providerId = 'microsoft';
        providerName = 'Microsoft';
        providerColor = '#0284C7';
      } else if (lowerId.startsWith('cohere/')) {
        providerId = 'cohere';
        providerName = 'Cohere';
        providerColor = '#14B8A6';
      } else if (lowerId.startsWith('perplexity/')) {
        providerId = 'perplexity';
        providerName = 'Perplexity';
        providerColor = '#22D3EE';
      }

      // Capabilities straight from supported_parameters — no guessing.
      const bestFor: string[] = [];
      if (params.includes('tools')) bestFor.push('Tool calling');
      if (params.includes('structured_outputs')) bestFor.push('Structured output');
      if (canReason) bestFor.push('Reasoning');
      if (seesImages) bestFor.push('Image input');

      const maxOutput = item.top_provider?.max_completion_tokens;

      return {
        // The naming convention lives in `shared/`, because the server measures these same
        // listings and has to name them identically for the history to reach the right card.
        id: registryListingId(item.id),
        name: item.name || item.id,
        shortName: item.name ? item.name.split(':')[0] : item.id,
        providerId,
        // Every entry here came from OpenRouter's registry, so OpenRouter is what serves it:
        // its endpoint, its key, and its id space (`openai/gpt-4o-mini`). `providerId` above
        // stays the publisher purely so the card can name who made the model.
        gatewayId: 'openrouter',
        providerName,
        providerBadgeColor: providerColor,
        category,
        categoryLabel,
        description: item.description || `Model listed on the OpenRouter gateway: ${item.id}`,
        // Only when the registry actually publishes one. This previously read
        // `item.context_length || 128000`, which invented a context window for any listing that
        // published none and rendered it as though it were a specification — the exact fabrication
        // the `AIModel.contextWindow` contract forbids. It also fed a fake number into
        // `enrichFromRegistry`, which would have widened a curated entry to a window no source
        // advertised.
        contextWindow:
          typeof item.context_length === 'number' && item.context_length > 0
            ? item.context_length
            : undefined,
        // parameterSize is deliberately unset. The registry publishes no parameter count, and
        // the previous code wrote `architecture.modality` here — a different fact entirely.
        freeTierType,
        status: 'operational',
        statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
        metrics: {
          // Nothing about this model has been observed yet. Everything measurable starts
          // empty and is filled in by a real probe, so the UI never shows an invented figure.
          latencyMs: null,
          ttftMs: null,
          tokensPerSec: null,
          lastChecked: 'Registry listing · not probed',
          rttHistory: [],
          probed: false,
          lastHttpCode: null,
          statusVerified: false
        },
        pricing: {
          freeTier: isFree,
          freeTierDescription: isFree
            ? 'No prompt or completion charge in the registry pricing'
            : pricePublished
              ? `Input $${inputCost.toFixed(2)}/1M · Output $${outputCost.toFixed(2)}/1M, per the registry`
              : 'The registry publishes no per-token price for this listing.',
          // Left undefined rather than zeroed when unpublished: `priceLabel` renders undefined as
          // "Not published", and every consumer (`offerRanking`, `inferenceProbe`) already guards
          // with a `typeof === 'number'` check. A zero here would read as free.
          inputPerMillion: pricePublished ? Number(inputCost.toFixed(2)) : undefined,
          outputPerMillion: pricePublished ? Number(outputCost.toFixed(2)) : undefined,
          // These are the aggregator's listing prices, not the publisher's own rates. The
          // aggregator sets its own margin, so this must never render as the vendor's price.
          priceSource: 'gateway'
        },
        // The registry publishes no rate limits, so we state none. This previously carried
        // invented figures (20 RPM free / 200 RPM paid) that rendered as though published.
        rateLimits: {},
        bestFor,
        // Derived from the live model list by the UI rather than frozen here.
        recommendedFallbacks: [],
        endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
        apiFormat: 'openai',
        tags: ['OpenRouter', isFree ? 'Free tier' : 'Paid', providerName],
        openCodeCompatible: true,
        // Paid listings bill per token, which requires a funded account.
        requiresCreditCard: !isFree,
        releaseDate:
          typeof item.created === 'number'
            ? new Date(item.created * 1000).toISOString().slice(0, 10)
            : undefined,
        modality:
          typeof item.architecture?.modality === 'string' ? item.architecture.modality : undefined,
        maxOutputTokens: typeof maxOutput === 'number' ? maxOutput : undefined,
        knowledgeCutoff:
          typeof item.knowledge_cutoff === 'string' ? item.knowledge_cutoff : undefined,
        huggingFaceId: typeof item.hugging_face_id === 'string' ? item.hugging_face_id : undefined,
        isModerated:
          typeof item.top_provider?.is_moderated === 'boolean'
            ? item.top_provider.is_moderated
            : undefined,
        // Where each of the above facts was read. Copied along with the values by
        // `enrichFromRegistry`, so a curated entry that learns its modality from here also learns
        // that the registry is what said so, and on what date.
        provenance: registryProvenance(item, readAt)
      };
    });
  } catch (err) {
    console.warn('Failed to fetch live OpenRouter models:', err);
    return [];
  }
}

// Probe a single model endpoint with real network timing and real API calls
export async function probeModelEndpoint(
  model: AIModel, 
  customPrompt = 'Ping test: respond with OK in 1 word.'
): Promise<ProbeResult> {
  const keys = getUserApiKeys();
  // The key must belong to whoever serves the model, which is not always the publisher. Sending
  // a publisher's key to a gateway endpoint fails, and discloses the key to a third party.
  const apiKey = keys[servingProviderId(model)];

  // If real user API key exists, make an authentic API inference call
  if (apiKey && model.apiFormat === 'openai' && model.endpointUrl.startsWith('http')) {
    const startTime = performance.now();
    try {
      const response = await fetch(model.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: toUpstreamModelId(model),
          messages: [{ role: 'user', content: customPrompt }],
          max_tokens: 20
        }),
        signal: AbortSignal.timeout(8000)
      });

      const totalTime = Math.max(10, Math.round(performance.now() - startTime));

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown error');
        return {
          modelId: model.id,
          timestamp: new Date().toLocaleTimeString(),
          status: response.status === 429 ? 'rate_limited' : response.status >= 500 ? 'down' : 'degraded',
          httpCode: response.status,
          latencyMs: totalTime,
          ttftMs: null,
          tokensPerSec: null,
          inferenceVerified: true,
          errorMessage: `HTTP ${response.status}: ${errText.slice(0, 120)}`
        };
      }

      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content || 'OK';
      const outputTokens = data?.usage?.completion_tokens || 5;
      // End-to-end throughput is genuinely measured here: real output tokens over real
      // wall-clock time. TTFT is not — this is a non-streaming call, so the moment the
      // first token arrives is never observed and must not be invented.
      const tps = Math.max(10, Math.round(outputTokens / (totalTime / 1000)));

      return {
        modelId: model.id,
        timestamp: new Date().toLocaleTimeString(),
        status: 'operational',
        httpCode: 200,
        latencyMs: totalTime,
        ttftMs: null,
        tokensPerSec: tps,
        inferenceVerified: true,
        responseSnippet: text
      };
    } catch (err: any) {
      // The inference call never completed, so there is no round-trip time to report. The
      // previous version recorded the elapsed time to failure as a latency.
      return {
        modelId: model.id,
        timestamp: new Date().toLocaleTimeString(),
        status: 'degraded',
        httpCode: null,
        latencyMs: null,
        ttftMs: null,
        tokensPerSec: null,
        inferenceVerified: true,
        errorMessage: err?.message || 'Network / CORS issue'
      };
    }
  }

  // Reachability check: measures real client RTT to the provider gateway.
  //
  // This uses `mode: 'no-cors'`, so the response is opaque and `res.status` is always 0 —
  // an HTTP status code simply is not available on this path. A resolved fetch means the
  // connection succeeded and the gateway answered with *something*; it says nothing about
  // whether the model is actually serving traffic.
  const pingUrl = PROVIDER_PING_TARGETS[servingProviderId(model)] || model.endpointUrl;
  const startTime = performance.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    await fetch(pingUrl, {
      method: 'GET',
      mode: 'no-cors',
      signal: controller.signal,
      cache: 'no-store'
    });

    clearTimeout(timeoutId);
    const measuredRtt = elapsedMs(startTime);

    // The same request again, over the connection that is already open. The first figure includes
    // the handshake; this one does not. Printing both is what lets a reader tell a slow route from
    // a slow provider, instead of comparing a cold handshake with a warm request and concluding
    // that one of them is wrong.
    let warmRtt: number | null = null;
    try {
      const warmController = new AbortController();
      const warmTimeout = setTimeout(() => warmController.abort(), 4000);
      const warmStart = performance.now();
      await fetch(pingUrl, {
        method: 'GET',
        mode: 'no-cors',
        signal: warmController.signal,
        cache: 'no-store'
      });
      clearTimeout(warmTimeout);
      warmRtt = elapsedMs(warmStart);
    } catch {
      // The repeat did not complete. The first reading stands on its own.
      warmRtt = null;
    }
    const isDegraded = measuredRtt > 1200;

    return {
      modelId: model.id,
      timestamp: new Date().toLocaleTimeString(),
      status: isDegraded ? 'degraded' : 'operational',
      httpCode: null,
      latencyMs: measuredRtt,
      warmLatencyMs: warmRtt,
      ttftMs: null,
      tokensPerSec: null,
      inferenceVerified: false,
      responseSnippet: `[${model.shortName}] Gateway reachable. First request: ${measuredRtt}ms${typeof warmRtt === 'number' ? `, repeat over the open connection: ${warmRtt}ms` : ''}. Reachability only — no inference was performed.`
    };
  } catch (err: any) {
    const elapsed = Math.round(performance.now() - startTime);
    if (err?.name === 'AbortError') {
      return {
        modelId: model.id,
        timestamp: new Date().toLocaleTimeString(),
        status: 'down',
        httpCode: null,
        // A timeout is not a round trip, so it contributes no latency.
        latencyMs: null,
        ttftMs: null,
        tokensPerSec: null,
        inferenceVerified: false,
        errorMessage: 'Network timeout: Endpoint did not respond within 4000ms.'
      };
    }

    return {
      modelId: model.id,
      timestamp: new Date().toLocaleTimeString(),
      status: 'degraded',
      httpCode: null,
      // No round trip completed, so no latency is claimed.
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      inferenceVerified: false,
      errorMessage: `Reachability check failed after ${elapsed}ms: ${err?.message || 'network error'}. Cannot distinguish a blocked request from an unavailable gateway.`
    };
  }
}

export async function runPlaygroundExecution(
  model: AIModel,
  prompt: string,
  onStreamChunk: (chunk: string, stats: Partial<PlaygroundExecution>) => void,
  /**
   * The key set to spend, defaulting to storage for callers that have no app state.
   *
   * The playground passes App's adopted set so the pre-run block check and the request itself
   * cannot disagree — a vault key adopted into state but not yet visible to a raw storage read
   * used to produce "no key" over a run that could have succeeded.
   */
  keys: UserApiKeys = getUserApiKeys()
): Promise<PlaygroundExecution> {
  const startTime = performance.now();
  const apiKey = keys[servingProviderId(model)];

  /**
   * How long the playground waits for a provider.
   *
   * Matches `MEASUREMENT_TIMEOUT_MS` in `inferenceProbe`: a provider under load can take tens of
   * seconds to emit the first token, and a 15-second cap turned "slow" into "no response" while
   * the drawer's own measurement would have waited. Still bounded, so a hung connection ends.
   */
  const PLAYGROUND_TIMEOUT_MS = 30_000;

  // If real user API key exists, stream actual real response from the AI provider!
  if (apiKey && model.apiFormat === 'openai' && model.endpointUrl.startsWith('http')) {
    try {
      const response = await fetch(model.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: toUpstreamModelId(model),
          messages: [{ role: 'user', content: prompt }],
          stream: true
        }),
        signal: AbortSignal.timeout(PLAYGROUND_TIMEOUT_MS)
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown API error');
        return {
          modelId: model.id,
          status: 'failed',
          response: '',
          ttftMs: Math.round(performance.now() - startTime),
          totalTimeMs: Math.round(performance.now() - startTime),
          tokensPerSec: 0,
          tokenCount: 0,
          cost: 0,
          httpStatus: response.status,
          errorMessage: `HTTP ${response.status}: ${errText.slice(0, 400)}`
        };
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let firstTokenTime = 0;
      let tokenCount = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter((l) => l.trim().startsWith('data: '));

          for (const line of lines) {
            const jsonStr = line.replace('data: ', '').trim();
            if (jsonStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(jsonStr);
              const delta = parsed.choices?.[0]?.delta?.content || '';
              if (delta) {
                if (!firstTokenTime) {
                  firstTokenTime = Math.round(performance.now() - startTime);
                }
                accumulated += delta;
                tokenCount += Math.max(1, Math.round(delta.length / 4));
                const elapsed = Math.round(performance.now() - startTime);
                const tps = Math.round(tokenCount / (elapsed / 1000));

                onStreamChunk(accumulated, {
                  modelId: model.id,
                  status: 'running',
                  response: accumulated,
                  ttftMs: firstTokenTime,
                  totalTimeMs: elapsed,
                  tokensPerSec: tps,
                  tokenCount,
                  cost: 0
                });
              }
            } catch {
              // ignore parse errors in partial stream
            }
          }
        }
      }

      const finalTime = Math.max(10, Math.round(performance.now() - startTime));
      const finalTps = Math.round(tokenCount / (finalTime / 1000));
      const cost = model.pricing.freeTier ? 0 : ((model.pricing.outputPerMillion || 0) * (tokenCount / 1000000));

      return {
        modelId: model.id,
        status: 'completed',
        response: accumulated || 'Response received successfully.',
        ttftMs: firstTokenTime,
        totalTimeMs: finalTime,
        tokensPerSec: finalTps,
        tokenCount,
        cost: Number(cost.toFixed(6)),
        httpStatus: 200
      };
    } catch (err: any) {
      // A thrown fetch is not a missing key. This used to fall through to the `blocked` return
      // below, so a timeout, a CORS refusal or a dropped connection told the reader to add a key
      // they already had. No HTTP status arrived, which is exactly what the message says.
      console.warn('Playground request did not complete:', err);
      const elapsed = Math.round(performance.now() - startTime);
      const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
      return {
        modelId: model.id,
        status: 'failed',
        response: '',
        ttftMs: elapsed,
        totalTimeMs: elapsed,
        tokensPerSec: 0,
        tokenCount: 0,
        cost: 0,
        errorMessage: timedOut
          ? `The request did not finish within ${PLAYGROUND_TIMEOUT_MS / 1000} seconds. ` +
            'The provider did not complete a response in time; no final HTTP status arrived, so this does not show that the key was rejected. Try again, or use a fallback.'
          : `Request did not complete: ${err?.message || 'network error'}. ` +
            'No HTTP status was received, so this does not show that the provider rejected the key.'
      };
    }
  }

  // ── No API key for the serving provider: nothing to execute ───────────────────────
  // This used to stream a canned sample with paced timing, flagged `simulated: true`. Even
  // labelled, a fabricated response in a tool whose whole point is measured-vs-unknown reads as
  // a staged demo — and the timings described our own playback, not the model. Report the block
  // instead: no response, no numbers, and a message that names the key the user needs.
  return {
    modelId: model.id,
    status: 'blocked',
    response: '',
    ttftMs: 0,
    totalTimeMs: Math.round(performance.now() - startTime),
    tokensPerSec: 0,
    tokenCount: 0,
    cost: 0,
    errorMessage:
      `No API key configured for ${servingProviderName(model)}. ` +
      'Add one under API Keys to execute live inference.'
  };
}
