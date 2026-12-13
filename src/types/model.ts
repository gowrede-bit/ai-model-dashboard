import type { ResearchSource } from './research';

/**
 * Where a claim came from.
 *
 * The catalogue has always been able to say *what* it knows and *how* it knows it — `priceSource`
 * separates a publisher's rate from a gateway's, `MetricSource` separates a measurement from an
 * unknown. What it could not say is **who says so**. `rateLimits` carried `{ rpm: 50, tpm: 160000 }`
 * with no indication that a human typed those figures after reading a vendor page, so a reader had
 * no way to check them and no way to tell a sourced figure from a guess.
 *
 * This is the same shape the research dossier uses, deliberately — `url`, `authority`, `readAt` —
 * because it is the same claim. `authority` is required for the reason `research.ts` gives: a
 * secondary report of a specification is not an observation of one, and treating it as
 * confirmation is how a fabrication acquires a citation.
 *
 * `readAt` is required too. A source without a date cannot be re-checked, and a rate limit with no
 * date is indistinguishable from one that was true two years ago.
 *
 * Absent means **nobody recorded a source** — which is not the same as "no source exists". The
 * UI must render that absence as an absence, never as confirmation.
 *
 * ## A gateway listing is `'registry'`, not a fourth authority
 *
 * A price read from an aggregator's model list (OpenRouter's `/api/v1/models`) is recorded with
 * `authority: 'registry'` and `Pricing.priceSource: 'gateway'`. The two fields answer different
 * questions: `authority` is *how much this source can prove* — three tiers, enforced by
 * `scripts/check-research.mjs`, which rejects anything else — while `priceSource` is *whose price
 * it is*. Adding a fourth authority for gateways would break the tier rule that stops a secondary
 * report from counting as confirmation; the publisher/gateway distinction already lives in the
 * field built for it, and `priceLabel` is where it reaches the reader.
 */
export type SourceRef = ResearchSource;

/**
 * The model-level fields that can carry a source.
 *
 * Every one of these is a hand-written claim with no machine-readable source of its own, which is
 * exactly why each needs to say where it came from. Fields that a probe measures (`latencyMs`,
 * `tokensPerSec`) are excluded — a measurement is its own provenance. Fields that are editorial
 * judgements (`bestFor`, `category`, `tags`) are excluded too: no source can exist for an opinion,
 * so inventing a slot for one would invite a citation that means nothing.
 */
export type ProvenancedField =
  | 'contextWindow'
  | 'maxOutputTokens'
  | 'parameterSize'
  | 'releaseDate'
  | 'modality'
  | 'knowledgeCutoff'
  | 'huggingFaceId'
  | 'description'
  | 'freeTierType';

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

/**
 * Lifecycle is a publisher fact, not a health observation.
 *
 * `HealthStatus` answers "what is happening to the gateway right now"; this answers "does the
 * publisher still serve this model at all". They were one field, which let a retired model be
 * ranked as if it were callable and let a retired model's `deprecated` status be counted as an
 * outage. The two questions now travel separately.
 *
 * `unverified` is deliberately a lifecycle value rather than a health one: a catalogue entry
 * whose facts were never checked is not "operational", and it is not retired either.
 */
export type ModelLifecycle = 'active' | 'preview' | 'deprecated' | 'retired' | 'unverified';

/** Who can call the model, when the publisher restricts it beyond the public API. */
export type ModelAvailability = 'public' | 'enterprise' | 'local';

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
  | 'ollama'
  // ── Added 2026-10-15 from the provider survey. Every id here was curl-probed on that date:
  // the model-list endpoint answered 200 (keyless), 401/403 (auth-gated) or 404 (ping-only).
  // The three hosts that did not resolve at all (api.kluster.ai, api.01.ai, Meta's retired
  // Llama API) are deliberately absent — a target that can never answer would occupy a probe
  // slot in every sweep forever, which is the failure §4 of the survey documents.
  | 'deepinfra'
  | 'huggingface'
  | 'novita'
  | 'jina'
  | 'modelscope'
  | 'featherless'
  | 'deepgram'
  | 'sambanova'
  | 'lmstudio'
  | 'fireworks'
  | 'cerebras'
  | 'siliconflow'
  | 'z_ai'
  | 'volcengine_ark'
  | 'tencent_hunyuan'
  | 'baidu_qianfan'
  | 'stability'
  | 'stepfun'
  | 'parasail'
  | 'replicate'
  | 'hyperbolic'
  | 'baichuan'
  | 'nebius'
  | 'cloudflare'
  | 'ibm'
  | 'oracle_oci'
  | 'google_vertex'
  | 'voyage'
  | 'elevenlabs'
  | 'assemblyai'
  | 'blackforestlabs';

export type ModelCategory = 'coding' | 'reasoning' | 'chat' | 'vision' | 'embedding' | 'audio' | 'search';

export interface RateLimits {
  rpm?: number; // requests per minute
  rpd?: number; // requests per day
  tpm?: number; // tokens per minute
  concurrent?: number;
  monthlyQuota?: string;
  notes?: string;
  /**
   * The page these figures were read from.
   *
   * Present even when there are no figures — a provider that publishes no rate limit is a fact
   * worth citing, and `rateLimitLabel` renders `Not published` for it. Without this the reader
   * cannot tell "the vendor publishes none" from "nobody looked".
   */
  source?: SourceRef;
}

/**
 * Who published a price.
 *
 * `publisher` — the model's own provider, as recorded in this catalogue's curated entries.
 * `gateway`   — the listing price on an aggregator we discovered the model through.
 * `reference` — a third-party catalogue's transcription of the vendor's published price
 *               (LiteLLM, read out of Jarvis's price ledger). A transcription, not the
 *               vendor's own endpoint and not our observation — real, cited, and dated, but
 *               one step removed from the source.
 *
 * These are not interchangeable. An aggregator sets its own margin and can price a model
 * differently from its publisher, so a gateway figure is not the vendor's own rate; and a
 * third-party transcription can lag or mistype a vendor's figure, so a reference figure is
 * not the vendor's own publication. Each renders through `priceLabel` with wording that says
 * which it is, so none of the three can read as another.
 */
export type PriceSource = 'publisher' | 'gateway' | 'reference';

export interface Pricing {
  freeTier: boolean;
  freeTierDescription: string;
  inputPerMillion?: number; // USD per 1M input tokens
  outputPerMillion?: number; // USD per 1M output tokens
  creditsOnSignup?: string; // e.g. "1,000 free inference credits", "$5 free trial"
  /**
   * Who published these figures.
   *
   * Required rather than optional so every producer has to state it — the same reasoning as
   * `Incident.source`. A default would silently mislabel whichever producer forgot.
   */
  priceSource: PriceSource;
  /**
   * The page the money figures and the free-tier terms were read from.
   *
   * Separate from `priceSource`, which says *who* published a price; this says *where* it was
   * read. A gateway price and a publisher price can be read from the same page, and a curator can
   * record a publisher's rate from a page that also lists a gateway's.
   */
  source?: SourceRef;
  /**
   * A published condition that changes the price, in words.
   *
   * Some publishers do not publish one rate. DeepSeek bills off-peak and peak hours at
   * different rates; Anthropic's Haiku 5.5 doubles above 100k input tokens. A single number
   * cannot express that, and picking one silently would be the estimate this project exists to
   * avoid — so the condition is written out and shown next to the rate.
   */
  condition?: string;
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

/**
 * One gateway round-trip reading.
 *
 * The series used to be `number[]` — values only. That was enough to draw a line and not enough to
 * say anything about it, and it caused three problems at once:
 *
 *   - **No time.** The chart mapped sample *index* to x, so three pings 200ms apart drew at exactly
 *     the same spacing as three sweeps 13s apart. The chart was 66× wrong about elapsed time and
 *     had no way to say so.
 *   - **No instrument.** A manual ping and a sweep reading are different observations of the same
 *     gateway, and merging them into one array meant the chart silently drew both as one series.
 *   - **Silent eviction.** The array was capped at 40 with `.slice(-40)`, so forty rapid clicks
 *     replaced ~8.8 minutes of sweep history with a few seconds of clicking, and nothing said so.
 *
 * `at` is this client's clock, not a server's — it orders and spaces the readings, which is what
 * the chart needs. It is not synchronised to anything and must never be compared across machines.
 */
export interface RttSample {
  /** Epoch milliseconds when the round trip completed. */
  at: number;
  /** The measured round trip, in ms. */
  value: number;
  /**
   * Which instrument produced it: the server's scheduled round, a live sweep, or a user pressing
   * Ping.
   *
   * The three are different measurements of the same gateway from different places — the machine
   * that hosts the site, the reader's browser, and a deliberate click — so they are kept
   * distinguishable and capped separately.
   */
  source: 'sweep' | 'manual' | 'server';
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
  /**
   * Real RTT samples collected this session, oldest first. Empty until the first probe.
   *
   * Capped **per source** — see `RTT_SWEEP_HISTORY_LIMIT` and `RTT_MANUAL_HISTORY_LIMIT` — so a
   * burst of manual pings cannot evict the sweep history it would otherwise overwrite.
   */
  rttHistory: RttSample[];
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

/**
 * The benchmarks this catalogue can record a score for.
 *
 * A closed union rather than free text, because a benchmark without a definition cannot be
 * displayed or compared: `BENCHMARKS` (in `data/benchmarksData.ts`) is the authority for what
 * each id means, and the two are type-bound so an id cannot appear in a score without a
 * definition, or a definition without being referenceable.
 */
export type BenchmarkId =
  | 'swe-bench-verified'
  | 'gpqa-diamond'
  | 'terminal-bench'
  | 'hle'
  | 'aime-2026';

/**
 * One published score for one model.
 *
 * `score` is a percentage as the benchmark's own leaderboard reports it. `source` is required
 * for the same reason every `SourceRef` is: a benchmark score typed from memory, a blog post or
 * a screenshot is a rumour, and the 2026-10-20 pass found the four comparison sites quoting
 * SWE-bench Verified figures that disagreed with each other by more than ten points. The
 * citation must point at the benchmark publisher's own leaderboard (`authority` 'vendor' for
 * the benchmark's own site, 'secondary' only ever as a lead — see `research.ts`).
 */
export interface BenchmarkScore {
  /** Percentage points, e.g. 77.2 means 77.2%. Must be finite and within [0, 100]. */
  score: number;
  source: SourceRef;
}

/**
 * Benchmark scores, keyed by benchmark id.
 *
 * Partial because a model that has scored on one benchmark and not another is the normal case,
 * and absent means **no score was recorded** — which the UI renders as an absence, never as a
 * zero. A zero is a score; an absence is not.
 */
export type BenchmarkScores = Partial<Record<BenchmarkId, BenchmarkScore>>;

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
  /**
   * Publisher lifecycle. Absent means "derive from `status`" for registry models; curated entries
   * are given an explicit value by `applyModelLifecycle`.
   */
  lifecycle?: ModelLifecycle;
  /** Public, enterprise-only or local. Absent means public. */
  availability?: ModelAvailability;
  /** ISO date the publisher announced the deprecation, when known. */
  deprecatedAt?: string;
  /** ISO date the publisher stopped serving the model, when known. */
  retiredAt?: string;
  /**
   * True when the publisher never offered this model at all.
   *
   * A different fact from a retirement. A retirement says "we served this and we stopped";
   * this says "we never served it, so there is no announcement and no migration — the
   * catalogue row was simply wrong about what the provider offers".
   */
  neverOffered?: boolean;
  /**
   * ISO date the publisher has said the model **will** stop being served.
   *
   * Distinct from `retiredAt`, which is a past fact: a model can be deprecated today and
   * scheduled for removal in six months, and the reader needs both dates. OpenAI's GPT-4o
   * series was deprecated on 2026-10-14 with removal announced for 2027-01-14 — a date that
   * had not arrived when the catalogue was checked, so it cannot be recorded as `retiredAt`.
   */
  retiresAt?: string;
  /**
   * The model a reader should migrate to. Must resolve to a model whose lifecycle is not
   * `retired`; `successorLabel` covers publishers whose replacement is not in this catalogue.
   */
  successorId?: string;
  successorLabel?: string;
  /** Last date this entry was checked against a publisher or registry source. */
  lastVerified?: string;
  /** A short explanation of the lifecycle state, shown beside the badge. */
  lifecycleNote?: string;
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

  /**
   * A **declared** statement of which model this listing actually is, independent of who serves it.
   *
   * The catalogue is now organised by model rather than by provider: one card per model, with the
   * providers that offer it listed inside. That requires answering "are these two listings the
   * same model?", and for most entries the answer is derivable — `groq-llama-3.3-70b` and
   * OpenRouter's `meta-llama/llama-3.3-70b-instruct` both normalise to `llama3370b`, because the
   * hosting prefix and the `instruct` suffix are not part of the model's identity.
   *
   * Some listings cannot be derived correctly, and this field is the escape hatch. Together's
   * `together-llama-3.3-70b` normalises to `togetherllama3370b` — the hosting slug is not one of
   * the prefixes `toUpstreamModelId` strips, so the derivation would strand it in a family of its
   * own next to the Llama 3.3 70B card it belongs to.
   *
   * Setting this makes the grouping **declared rather than inferred**, which is why it exists
   * instead of a looser heuristic: inferring that two differently-named listings are the same
   * weights is a guess, and a wrong guess silently compares two different models. See
   * `ModelFamily.groupedByInference` for how the UI discloses which of the two it is looking at.
   */
  familyId?: string;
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

  /**
   * Where each hand-written model-level claim came from.
   *
   * A map rather than one source per entry because these facts come from different places: a
   * context window is on the vendor's model page, a parameter count on Hugging Face, a release
   * date in the registry. Collapsing them into a single "source" would let one good citation
   * lend authority to nine unchecked neighbours.
   *
   * Absent for a field means nobody recorded a source for it. `verify-catalogue.mjs` reports that
   * count rather than treating it as a pass — the same rule `UNVERIFIED` follows.
   */
  provenance?: Partial<Record<ProvenancedField, SourceRef>>;

  /**
   * Published benchmark scores for this model, when a citation was recorded.
   *
   * Model-level rather than offer-level by the same logic as `description`: a benchmark evaluates
   * the weights, and a gateway that happens not to quote a score does not change what the model
   * scored. A `ModelFamily` therefore reads the field from its `referenceOffer`.
   *
   * Deliberately empty on every curated entry as of 2026-10-20. The scores published by the
   * comparison sites contradict each other by more than ten points on SWE-bench Verified, so the
   * honest state is "none recorded" until each figure is read from the benchmark publisher's own
   * leaderboard with a date. Filling this is research work (`catalogueResearch.ts`), not coding.
   */
  benchmarks?: BenchmarkScores;
}

export interface Provider {
  id: ProviderId;
  name: string;
  logo: string;
  website: string;
  /**
   * The provider's developer console.
   *
   * Optional because the survey could only substantiate a console URL for a handful of the
   * providers it added: a `/models` probe returns a status code, not a link, and most vendors'
   * consoles are not linked from the page that was read. Absent means **nobody found the console**,
   * which is a different statement from "the provider has none" — the UI renders no link rather
   * than a guessed one.
   */
  dashboardUrl?: string;
  /** Where to obtain an API key. Absent for the same reason as `dashboardUrl`. */
  apiKeyHelpUrl?: string;
  statusPageUrl?: string;
  officialPricingUrl?: string;
  /**
   * The provider's own rate-limit documentation, when it publishes one.
   *
   * Separate from `officialPricingUrl` because the two are different pages and often disagree
   * about existence: Anthropic, Groq, Cohere, xAI, Azure, Alibaba and OpenRouter publish a full
   * per-model table, while Google's page says only "view your active rate limits in AI Studio"
   * and DeepSeek publishes concurrency rather than RPM/TPM. Absent therefore means **the vendor
   * publishes none that we could find** — which is the fact that makes `Not published` on a rate
   * limit a sourced statement rather than an admission.
   */
  rateLimitsUrl?: string;
  /**
   * The date the URLs above were last read, ISO.
   *
   * Provider pages move and are restructured: Mistral's and NVIDIA's rate-limit URLs both 404'd
   * during the 2026-10-10 pass. A link with no read date looks current for ever.
   */
  sourcesReadAt?: string;
  description: string;
  overallStatus: HealthStatus;
  freeTierSummary: string;
  /**
   * What the provider's own pages say about free access.
   *
   * Three states, because two of them are genuinely different facts and collapsing them is
   * how a catalogue ends up claiming a provider has no free tier when nobody looked:
   *
   *   - `published` — the provider publishes free access. `freeTierSummary` carries its terms.
   *   - `none`      — the provider publishes that there is no free access, or publishes terms
   *                   that make free use impossible (a minimum purchase, a paid-only tier).
   *   - `unknown`   — nobody read a free-tier page for this provider. This is **not** a claim
   *                   that it has no free tier; it is a claim that we do not know.
   *
   * A separate field rather than a keyword scan of `freeTierSummary`, because the summary is
   * prose written for a reader and its wording is not a data format.
   */
  freeTierStatus?: 'published' | 'none' | 'unknown';
  /**
   * Whether signing up requires a payment method.
   *
   * Optional because most vendors state this only inside their sign-up flow, which no probe and
   * few documentation pages reveal. `true` and `false` are both claims; absent means the claim was
   * never substantiated, and the UI says so rather than defaulting to "no card needed" — the
   * friendlier-sounding answer, and the one a default would silently pick.
   */
  creditCardRequired?: boolean;
  /**
   * What the provider's own pages say about CONSUMER subscriptions.
   *
   * The same three states as `freeTierStatus`, for the same reason: `unknown` means
   * nobody read the page, which is not a claim that no subscription exists.
   *
   * There is deliberately no price field. Reading two of these pages on 2026-11-05
   * returned ChatGPT Plus at "PEN 79.90 / month" and Claude Pro at "EUR 15 / month"
   * for the same nominal plan — both pages localise by the reader's region. A number
   * stored here would therefore be wrong for most readers of this site, and wrong in
   * a way nothing could detect, because the provider would still be publishing *a*
   * price. What is stable across regions is the existence of the tiers and the page
   * that states them, so those are what this record holds.
   */
  subscriptionStatus?: 'published' | 'none' | 'unknown';
  /** The tiers the provider names, in its own words. Never a price. */
  subscriptionSummary?: string;
  /**
   * The page the tiers were read from.
   *
   * Separate from `officialPricingUrl` because they are usually different documents:
   * the API price table and the consumer plan page are not the same page, and citing
   * the API table for a consumer claim would be a citation that does not support it.
   */
  subscriptionUrl?: string;
  /**
   * The date the subscription page was read.
   *
   * Deliberately NOT `sourcesReadAt`: that date belongs to the API price table and the
   * free-tier terms, which were read on a different day. Reusing it would date a claim
   * with the day a different claim was checked — the sort of quietly wrong citation that
   * is invisible because the field is populated.
   */
  subscriptionReadAt?: string;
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
  /**
   * A second, back-to-back request to the same gateway.
   *
   * The first request opens a connection; a client that keeps it open pays only the request.
   * Reporting both is what lets a reader compare this site with the latency they see in their
   * own application. Null when it was not measured.
   */
  warmLatencyMs?: number | null;
  /** Only set when a real inference call was made. */
  ttftMs: number | null;
  /** Only set when a real stream was measured. */
  tokensPerSec: number | null;
  /** True when this probe made a real API call, false when it only checked reachability. */
  inferenceVerified: boolean;
  responseSnippet?: string;
  errorMessage?: string;
}

// ── Model families: the catalogue's new unit ────────────────────────────────────────────
//
// The catalogue used to be a list of `AIModel`, which is really *(model × serving provider)* —
// one card per listing. Llama 3.3 70B therefore appeared three or four times, once per gateway,
// and the choice between those gateways — the actual decision the reader is making — was spread
// across cards that never referenced each other.
//
// A family inverts that: one card per **model**, with the providers as options inside it.
//
// The important caveat, and the reason `groupedByInference` exists: a family is an
// **organisational overlay, not a measurement**. Nothing about a family is observed. Two listings
// are grouped because their ids normalise to the same thing (or because a curator declared it),
// which is a claim about identity — so the UI states whether that claim was derived or declared,
// and the comparison table shows every provider's own upstream id rather than hiding them behind
// a single label.

/** One dimension an offer can be ranked on. */
export type OfferDimension = 'price' | 'rtt';

/**
 * How one provider's listing of a model compares to the others.
 *
 * Every field is either a value the source published or measured, or `null`. There is no
 * placeholder: a provider that publishes no price is *not* free, and one that has never been
 * probed has no round trip — so neither can be ranked on that dimension, and neither is silently
 * treated as the best.
 */
export interface OfferScore {
  /** The catalogue entry this score describes. */
  model: AIModel;
  /**
   * Published input + output cost per 1M tokens, or null when the source published neither.
   *
   * A sum rather than a pair so offers can be ordered; the table still shows the two figures
   * separately, because a model that is cheap to read and expensive to write is a different
   * proposition from one that is uniformly cheap.
   */
  pricePerMillion: number | null;
  /** Measured gateway round trip in ms, or null when no probe has completed. */
  rttMs: number | null;
  /** Position among the offers that published a price, 0 = cheapest. null when none was published. */
  priceIndex: number | null;
  /** Position among the offers with a measured round trip, 0 = fastest. null when unmeasured. */
  rttIndex: number | null;
  /** Composite, lower is better. null when the offer carries no comparable evidence at all. */
  score: number | null;
  /** Which dimensions fed `score` — always at least one when `score` is non-null. */
  basis: OfferDimension[];
  isRecommended: boolean;
  isCheapest: boolean;
  isFastest: boolean;
}

/**
 * The outcome of comparing a family's offers.
 *
 * `basis` is carried out of the ranking so the UI can state *why* a provider was recommended
 * instead of asserting it. "Cheapest of the four that publish a price" and "fastest of the two
 * actually measured" are different claims, and a recommendation that does not say which one it
 * is asking to be taken on faith.
 */
export interface OfferRanking {
  scores: OfferScore[];
  /** The provider to suggest, or null when no offer carried any comparable evidence. */
  recommended: AIModel | null;
  cheapest: AIModel | null;
  fastest: AIModel | null;
  /**
   * Which dimensions the comparison could use at all — the pool's coverage, not the winner's.
   *
   * Kept separate from `OfferScore.basis` because the useful disclosure is about the whole set:
   * "no provider has been measured yet, so this is ranked on price alone" is a statement about
   * the offers that exist, and it is what stops a recommendation from looking better-founded
   * than it is. Empty when `undecided`.
   */
  basis: OfferDimension[];
  /** How many offers published a price. */
  pricedCount: number;
  /** How many offers have a measured gateway round trip. */
  measuredCount: number;
  /** True when nothing could be compared — the UI must say so rather than pick arbitrarily. */
  undecided: boolean;
}

/**
 * One model, and every provider in the catalogue that offers it.
 *
 * Specification fields (context window, parameter size, description) are taken from
 * `referenceOffer`, because the providers that publish nothing would otherwise blank them out for
 * the whole family. `contextWindow` is the widest any provider advertises: it is a property of the
 * model, and a gateway that happens to advertise less does not shrink it.
 *
 * There is deliberately no `publisher` field. For a re-hosted open-weight model — Llama 3.3 70B
 * served by Groq, Together and NVIDIA — "who made it" is Meta, and none of those three entries
 * records that anywhere reliable. A field derived from whichever listing happened to be richest
 * would put a hosting company's name where a lab's belongs, so the card names the **recommended
 * provider** instead, which is a fact the ranking can actually support.
 */
export interface ModelFamily {
  /** Grouping key — normalised, provider-independent. */
  key: string;
  name: string;
  shortName: string;
  category: ModelCategory;
  categoryLabel: string;
  description: string;
  contextWindow?: number;
  parameterSize?: string;
  bestFor: string[];
  /** One entry per serving provider, ordered best-first by `ranking`. */
  offers: AIModel[];
  /**
   * The best-documented offer, which supplies the specification fields above.
   *
   * Chosen by how much a listing actually states — published pricing, a context window, a real
   * description — not by rank, so the family's own documentation does not depend on which gateway
   * happens to be fastest this minute.
   */
  referenceOffer: AIModel;
  /**
   * True when this group was formed by normalising ids rather than from declared `familyId`s.
   *
   * Disclosed in the UI. Grouping is inferred identity, and the reader is entitled to know that
   * the card is asserting two listings are the same model on the strength of their names.
   */
  groupedByInference: boolean;
  ranking: OfferRanking;
  /** Headline health: the recommended offer's, or the best available when undecided. */
  status: HealthStatus;
  /**
   * Best lifecycle among the offers. A family with one live provider and one retired listing is
   * active; a family whose every provider has retired is retired.
   */
  lifecycle: ModelLifecycle;
}

export interface PlayGroundMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * The rate-limit headroom of **the key that made the call**.
 *
 * This is not a property of the model. Two users with different keys get different numbers for the
 * same model, and one key can have headroom on one model and none on another when the provider
 * meters per model. It is produced only by a real call, because these arrive as response headers
 * — and a browser can read a header only if the provider exposes it via
 * `Access-Control-Expose-Headers`, which most do not. That is why the reading comes from the
 * measurement service rather than from a gateway probe.
 *
 * Absent means the provider published no rate-limit headers on that call, which is the common
 * case. **Absence does not mean unlimited** — it means not published, and the UI must say so
 * rather than render a full bar.
 */
export interface KeyRateLimit {
  /** Requests allowed in the current window, as the provider reported it. */
  limit: number;
  /** Requests left in the current window at the moment of the call. */
  remaining: number;
  /**
   * What `limit` and `remaining` count — present only when the provider's header name says so.
   *
   * Groq sends `x-ratelimit-limit-requests` and `x-ratelimit-limit-tokens`, so its readings can
   * say which budget they describe. OpenRouter sends a bare `x-ratelimit-limit`, which does not,
   * so its readings carry no scope rather than a guessed one.
   *
   * Deliberately not a *window*. Groq's docs say its `-requests` headers are per day while its own
   * 429 message says "requests per minute" — the two disagree, so no window is claimed.
   */
  scope?: 'requests' | 'tokens';
  /**
   * When the window resets, ISO. Null when the provider sent no reset header, or sent a value
   * that cannot be read unambiguously — a bare number under 1e9 is left null rather than guessed
   * between "epoch seconds" and "seconds from now".
   */
  resetAt: string | null;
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

  /**
   * The calling key's remaining quota, when the provider published it on that call.
   *
   * Absent on every sample taken before this existed, and on every call where the provider sent
   * no rate-limit headers — which is most of them. See `KeyRateLimit`.
   */
  rateLimit?: KeyRateLimit;

  /**
   * Which instrument took this measurement.
   *
   * `local` is the reader's own click, taken in their browser with their key. `server` is the
   * scheduled measurement the box makes on its own, of a free-allowance model, and is therefore
   * the same measurement for every reader. Absent means `local` — every sample taken before the
   * server kept its own.
   *
   * They are kept apart on purpose: a server sample says nothing about the reader's key or
   * their connection, and a local sample says nothing about the machine that hosts the site.
   */
  source?: 'local' | 'server';
}

export interface PlaygroundExecution {
  modelId: string;
  /**
   * `blocked` means the run never left the browser: no API key is configured for the serving
   * provider, so there was nothing to call. It is deliberately distinct from `failed`, which
   * means an upstream was called and answered with an error.
   *
   * There is no `simulated` state. The playground used to stream a canned sample with paced
   * timing when no key was present; in a tool whose entire premise is measured-vs-unknown, a
   * fabricated response — even a labelled one — is worse than an honest block.
   */
  status: 'idle' | 'running' | 'completed' | 'failed' | 'blocked';
  response: string;
  ttftMs: number;
  totalTimeMs: number;
  tokensPerSec: number;
  tokenCount: number;
  cost: number;
  errorMessage?: string;
  httpStatus?: number;
}
