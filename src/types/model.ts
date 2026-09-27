/**
 * What the provider says about cost.
 *
 * `Not published` is a real state, not a fallback: a provider's `/models` endpoint reports an id
 * and an owner and nothing about pricing, so a discovered model genuinely has no stated terms.
 * It must never be counted as free — see the free-tier filters in `ModelCatalog` and
 * `QuotaCalculator`.
 */
export type FreeTierType =
  | '100% Free'
  | 'Free Daily Quota'
  | 'Free Trial Credits'
  | 'Freemium / Paid'
  | 'Not published';

export type HealthStatus = 'operational' | 'degraded' | 'down' | 'rate_limited' | 'deprecated';

export type ProviderId = 
  | 'anthropic'
  | 'openai'
  | 'google'
  | 'nvidia_nim'
  | 'groq'
  | 'minimax'
  | 'openrouter'
  | 'deepseek'
  | 'mistral'
  | 'qwen'
  | 'xai'
  | 'microsoft'
  | 'cohere'
  | 'amazon'
  | 'together'
  | 'perplexity'
  | 'zhipu'
  | 'moonshot'
  | 'yi'
  | 'ollama';

export type ModelCategory = 'coding' | 'reasoning' | 'chat' | 'vision' | 'embedding' | 'audio' | 'search';

export interface RateLimits {
  rpm?: number; // requests per minute
  rpd?: number; // requests per day
  tpm?: number; // tokens per minute
  concurrent?: number;
  monthlyQuota?: string;
  notes?: string;
}

export interface Pricing {
  freeTier: boolean;
  freeTierDescription: string;
  inputPerMillion?: number; // USD per 1M input tokens
  outputPerMillion?: number; // USD per 1M output tokens
  creditsOnSignup?: string; // e.g. "1,000 free inference credits", "$5 free trial"
}

/**
 * How a displayed figure was obtained.
 *
 * The dashboard previously rendered vendor spec-sheet numbers, derived arithmetic
 * (`RTT × 0.72`), and hard-coded constants with exactly the same visual weight as live
 * measurements. Nothing in the UI distinguished an observation from an estimate, so every
 * figure carried false authority. Provenance is now explicit and travels with the value.
 */
export type MetricSource =
  | 'live' // observed by this client, this session
  | 'reference' // vendor-published spec sheet or benchmark
  | 'unavailable'; // cannot be known without an API key

export interface MetricValue {
  value: number | null;
  source: MetricSource;
}

export interface EndpointMetric {
  /** Measured client RTT to the provider gateway, in ms. null until a probe completes. */
  latencyMs: number | null;

  /**
   * Time to first token. Only a real inference call can produce this, so it stays null
   * unless the user supplied an API key and ran an actual request. It is never derived.
   */
  ttftMs: number | null;

  /** Throughput measured from a real stream. null until then. */
  tokensPerSec: number | null;

  lastChecked: string;
  /** Real RTT samples collected this session, oldest first. Empty until the first probe. */
  rttHistory: number[];
  /** True once at least one real probe has completed for this model. */
  probed: boolean;
  /**
   * HTTP status from the most recent CORS-readable probe, or null when the response was
   * opaque or the model has not been probed. A real status code is worth showing: it
   * separates "gateway healthy, auth required" (401) from "gateway broken" (5xx).
   */
  lastHttpCode: number | null;
  /** True when the last probe read a real HTTP status rather than only checking reachability. */
  statusVerified: boolean;

  /**
   * Why the last probe produced no reading, when it did not.
   *
   * A blank chart and a blank chart caused by a refused connection look identical otherwise, and
   * "the probe failed" is not actionable. Absent when the last probe succeeded.
   */
  lastProbeError?: string;

  /**
   * True when `status` came from the provider's official status feed rather than being inferred
   * from a gateway probe. Both are real observations — they are simply different instruments,
   * and the UI distinguishes them. Optional so catalogue entries need not restate it; absent
   * means false.
   */
  statusFromFeed?: boolean;

  /**
   * Samples from real inference calls this browser made with the user's key, oldest first.
   *
   * Absent until a request has actually run. A gateway probe can never populate this, which is
   * the point: it is the only per-model performance history the app can honestly claim.
   */
  inferenceSamples?: InferenceSample[];
}

export interface AIModel {
  id: string;
  name: string;
  shortName: string;
  providerId: ProviderId;
  /**
   * The provider whose **key and endpoint actually serve this model**, when that differs from
   * `providerId`.
   *
   * `providerId` answers "who made this model" — it drives the card badge, the official-links
   * block and the incidents feed. For the hand-curated catalogue the two questions have the same
   * answer, so this is absent.
   *
   * They diverge for anything loaded from OpenRouter's registry. That registry namespaces ids by
   * publisher (`openai/gpt-4o-mini`, `deepseek/deepseek-chat`), and we keep that publisher in
   * `providerId` because it is a real fact worth showing. But the listing is only callable at
   * OpenRouter's endpoint, with an OpenRouter key, under OpenRouter's id. Before this field
   * existed the app paired the *publisher's* key with the OpenRouter endpoint — so measuring an
   * `openai/...` listing sent the user's OpenAI key to `openrouter.ai` and failed every time,
   * with an error attributed to OpenAI. Key, endpoint and model-list URL are all chosen from
   * this field now; see `servingProviderId`.
   *
   * Absent means "same as `providerId`".
   */
  gatewayId?: ProviderId;
  providerName: string;
  providerBadgeColor: string;
  category: ModelCategory;
  categoryLabel: string;
  description: string;
  /**
   * Maximum context window in tokens, when the source publishes one.
   *
   * Optional because most providers' `/models` endpoints report only an id and an owner. Leaving
   * it absent and rendering "—" is the honest option; a placeholder number would be read as a
   * specification.
   */
  contextWindow?: number; // in tokens
  parameterSize?: string; // e.g. "70B", "671B MoE", "236B"
  freeTierType: FreeTierType;
  status: HealthStatus;
  statusMessage?: string;
  metrics: EndpointMetric;
  pricing: Pricing;
  rateLimits: RateLimits;
  bestFor: string[];
  recommendedFallbacks: string[]; // model IDs
  endpointUrl: string;
  /**
   * The provider's own model id, when it differs from ours.
   *
   * Our ids are internal and namespaced, and `toUpstreamModelId` strips that. Some providers need
   * a specific string that no transformation can derive — Anthropic, for example, wants a dated
   * or `-latest` alias rather than our short name. Setting this bypasses the transformation.
   */
  upstreamModelId?: string;
  apiFormat: 'openai' | 'anthropic' | 'google' | 'custom';
  tags: string[];
  openCodeCompatible: boolean;
  requiresCreditCard: boolean;
  releaseDate?: string;
  officialDocUrl?: string;

  // ── Facts sourced from the provider registry, present only when the registry reported them.
  // These replaced hand-written or invented stand-ins: `modality` in particular used to be
  // written into `parameterSize`, which is a different thing entirely.

  /** Modality string as published, e.g. "text->text" or "text+image->text". */
  modality?: string;
  /** Maximum output tokens the provider advertises for this model. */
  maxOutputTokens?: number;
  /** Training-data cutoff reported by the registry. */
  knowledgeCutoff?: string;
  /** Upstream Hugging Face repository id, when the registry reports one. */
  huggingFaceId?: string;
  /** Whether the provider states that requests to this model are moderated. */
  isModerated?: boolean;
}

export interface Provider {
  id: ProviderId;
  name: string;
  logo: string;
  website: string;
  dashboardUrl: string;
  apiKeyHelpUrl: string;
  statusPageUrl?: string;
  officialPricingUrl?: string;
  description: string;
  overallStatus: HealthStatus;
  freeTierSummary: string;
  creditCardRequired: boolean;
  color: string;
  badgeBg: string;
}

export interface Incident {
  id: string;
  title: string;
  providerId: ProviderId;
  affectedModelIds: string[];
  severity: 'critical' | 'major' | 'minor' | 'resolved';
  status: 'investigating' | 'identified' | 'monitoring' | 'resolved';
  startedAt: string;
  resolvedAt?: string;
  errorMessage: string;
  rootCause: string;
  workaroundSummary: string;
  recommendedFallbacks: string[];
  /**
   * Where this incident came from.
   *
   * The catalogue ships two hand-written example incidents so the banner has something to
   * render before the status feeds respond. They were previously rendered under a "Live
   * Provider Diagnostic Log" heading, which claimed a provenance they do not have. Required
   * rather than optional so every producer has to state its source.
   */
  source: 'live' | 'seed';
}

export interface ProbeResult {
  modelId: string;
  timestamp: string;
  status: HealthStatus;
  /** HTTP status when a real request was made. null for reachability-only probes. */
  httpCode: number | null;
  /**
   * Measured round-trip time in ms, or null when no round trip completed.
   *
   * As with `ProviderProbe`, a failed request has no round-trip time: reporting the elapsed
   * time to failure as a latency put fabricated points on the chart.
   */
  latencyMs: number | null;
  /** Only set when a real inference call was made. */
  ttftMs: number | null;
  /** Only set when a real stream was measured. */
  tokensPerSec: number | null;
  /** True when this probe made a real API call, false when it only checked reachability. */
  inferenceVerified: boolean;
  responseSnippet?: string;
  errorMessage?: string;
}

export interface PlayGroundMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * One measurement taken from a real inference call made with the user's own API key.
 *
 * This is the only per-model performance data the app can honestly produce: a gateway probe
 * cannot see time-to-first-token or decode speed, and no provider publishes them. Every field
 * here was observed during an actual request, except `outputTokens` when the provider returned no
 * usage block — which is why `tokensEstimated` exists.
 */
export interface InferenceSample {
  /** ISO timestamp of the call. */
  at: string;
  /** Time to the first streamed content token, ms. Measured, never derived. */
  ttftMs: number;
  /** Total wall-clock time for the request, ms. */
  totalMs: number;
  /** Output tokens the provider reported, or an estimate when it reported none. */
  outputTokens: number;
  /** True when `outputTokens` was estimated from content length rather than reported. */
  tokensEstimated: boolean;
  /**
   * Output tokens per second, over the decode window only:
   *
   *     tokensPerSec = outputTokens / (lastTokenMs − firstTokenMs)
   *
   * `null` when no decode window could be observed — see `decodeWindowMs`. A rate is not derived
   * from a window that does not exist, and a sample with a `null` rate still carries a real TTFT.
   */
  tokensPerSec: number | null;
  /**
   * The decode window: first content token to last content token, in ms. The denominator above.
   *
   * Deliberately **not** the whole request. `totalMs` is read after the response reader drains, so
   * it also contains the closing frame and the connection teardown, which are not generation time;
   * on a short completion that overhead is a large share of the total and drags the rate down.
   *
   * Zero means every token arrived in a single burst, so no rate exists to report. Absent on
   * samples recorded before this was tracked.
   */
  decodeWindowMs?: number;
  /** Cost in USD when it could be computed from published pricing, else null. */
  costUsd: number | null;
  /** The model this sample belongs to. */
  modelId: string;

  /**
   * The provider's own id for the model that was actually called.
   *
   * Our catalogue ids are internal labels, so this is the only record of what the provider was
   * asked for. It matters when a match came from the provider's list rather than from our own id.
   */
  upstreamModelId?: string;
}

export interface PlaygroundExecution {
  modelId: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  response: string;
  ttftMs: number;
  totalTimeMs: number;
  tokensPerSec: number;
  tokenCount: number;
  cost: number;
  /**
   * True when this output was generated locally rather than returned by the model.
   * Without an API key the playground streams a canned sample, and its timing figures
   * describe our own fake stream — not the provider — so they must not be presented
   * as a benchmark of the model.
   */
  simulated: boolean;
  errorMessage?: string;
  httpStatus?: number;
}
