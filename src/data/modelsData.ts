import type { AIModel } from '../types/model';
// The assistant-index build imports these seed modules with Node's type stripping, which needs
// the explicit extension; Vite accepts it because `allowImportingTsExtensions` is on.
import { applyLifecycles } from './modelLifecycle.ts';
// Drafted rows for registry listings the curated catalogue does not cover. GENERATED — see
// `scripts/draft-catalogue-intake.mjs`. Appended below rather than edited in here, so the daily
// job can grow the catalogue without touching this file.
import { CATALOGUE_INTAKE } from './catalogueIntake.ts';

/**
 * The two Anthropic pages the Claude entries cite, declared once.
 *
 * These are facts about Anthropic, not about any one model, so repeating the same URL on fourteen
 * entries would create fourteen places for it to drift — the same reasoning that keeps a pricing
 * URL on the `Provider` and copies it onto models in `attachProviderSources`.
 *
 * `ANTHROPIC_MODELS_API` is the endpoint itself: it is where `max_input_tokens` was read for each
 * model, and a reader with a key can re-run it.
 */
const ANTHROPIC_MODELS_API = {
  url: 'https://api.anthropic.com/v1/models',
  authority: 'vendor' as const,
  title: 'Anthropic Models API — max_input_tokens',
  readAt: '2026-10-17'
};

const ANTHROPIC_RATE_LIMITS = {
  url: 'https://docs.claude.com/en/api/rate-limits',
  authority: 'vendor' as const,
  title: 'Anthropic — rate limits',
  readAt: '2026-10-17'
};

export const CURATED_MODELS: AIModel[] = [
  // ==================== ANTHROPIC ====================
  //
  // The two Claude 3.5 entries are kept, not deleted, and marked `deprecated` because Anthropic
  // has **retired** them: `claude-3-5-sonnet-20241022` on 2025-10-28 and
  // `claude-3-5-haiku-20241022` on 2026-02-19, after which the API rejects requests. A catalogue
  // that silently drops them cannot explain why an integration broke, so the row stays and the
  // status says what happened. Source: docs.claude.com/en/docs/about-claude/model-deprecations.
  //
  // Everything below them is the line Anthropic actually serves today, read on 2026-10-17 from
  // two publisher sources:
  //
  //   - `https://api.anthropic.com/v1/models` — the authoritative callable list (14 ids), and the
  //     source of `contextWindow` and `maxOutputTokens` per model. Verified with the vault key:
  //     200 with `anthropic-version` + `x-api-key`, 400 without the version header.
  //   - `https://docs.claude.com/en/docs/about-claude/pricing` — per-token prices, which is why
  //     `priceSource` is `'publisher'` here and not a gateway pass-through.
  //
  // Ids are the family label (`claude-opus-4-5`) with the dated snapshot in `upstreamModelId`
  // (`claude-opus-4-5-20251101`), because that is what makes `canonicalModelKey` fold a curated
  // entry into the same family as the OpenRouter listing of the same model — one card, two offers.
  //
  // Claude Mythos 5.1 and 5 are `Active` in Anthropic's lifecycle table and priced, but absent
  // from the Models API, so they are **not** listed here: a card for a model the standard API key
  // cannot call would be a promise the catalogue cannot keep.
  {
    id: 'claude-3-5-sonnet',
    name: 'Anthropic: Claude 3.5 Sonnet (Latest)',
    shortName: 'Claude 3.5 Sonnet',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'The global standard in software engineering, complex architectural refactoring, tool use, and multimodal artifact generation.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'deprecated',
    statusMessage: 'Retired 2025-10-28 — the Anthropic API rejects requests to this model. Replacement: Claude Sonnet 5.5.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Free tier on claude.ai web. API is paid ($3 / $15 per 1M tokens) with $5 initial credits.',
      inputPerMillion: 3.00,
      outputPerMillion: 15.00,
      creditsOnSignup: '$5 Developer Credit',
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 50,
      tpm: 160000
    },
    bestFor: ['Full repo coding', 'Agentic tool use', 'Complex debugging', 'System architecture'],
    recommendedFallbacks: ['gemini-2.5-flash', 'together-muse-glimmer-30b'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    // Anthropic wants its own alias, not our short name — sending "claude-3-5-sonnet" is rejected.
    upstreamModelId: 'claude-3-5-sonnet-latest',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude 3.5', 'Industry Benchmark', '200k Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2024-10-22'
  },
  {
    id: 'claude-3-5-haiku',
    name: 'Anthropic: Claude 3.5 Haiku',
    shortName: 'Claude 3.5 Haiku',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'chat',
    categoryLabel: 'Ultra-Fast Lightweight',
    description: 'Blazingly fast, highly intelligent compact model matching the original Claude 3 Opus on many benchmarks at a fraction of the cost.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'deprecated',
    statusMessage: 'Retired 2026-02-19 — the Anthropic API rejects requests to this model. Replacement: Claude Haiku 4.5.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($0.80 / $4.00 per 1M tokens).',
      inputPerMillion: 0.80,
      outputPerMillion: 4.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 100,
      tpm: 200000
    },
    bestFor: ['Fast inline completions', 'Sub-second chat', 'High volume pipelines'],
    recommendedFallbacks: ['gemini-2.5-flash', 'together-muse-glimmer-30b'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-3-5-haiku-latest',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Haiku', 'Fast'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  {
    id: 'claude-opus-5-5',
    name: 'Anthropic: Claude Opus 5.5',
    shortName: 'Claude Opus 5.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Anthropic\u2019s recommended default for long-running agentic coding and knowledge work, with adaptive thinking always on, 1M context and 128K output.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($4 / $20 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 4.00,
      outputPerMillion: 20.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared with Claude Opus 5.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Long-running agents', 'Repo-scale coding', 'Knowledge work', 'Tool orchestration'],
    recommendedFallbacks: ['claude-sonnet-5-5', 'claude-haiku-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-opus-5-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Opus 5.5', '1M Context', 'Adaptive Thinking'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-09-22',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Anthropic: Claude Sonnet 5.5',
    shortName: 'Claude Sonnet 5.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'The speed/intelligence balance of the 5.5 line: 1M context, 128K output and adaptive thinking at $2 / $10 per 1M, half the price of Opus 5.5.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($2 / $10 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 2.00,
      outputPerMillion: 10.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared with Claude Sonnet 5.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['General coding', 'Agentic tool use', 'Long-context analysis', 'High-volume production'],
    recommendedFallbacks: ['claude-haiku-5-5', 'claude-opus-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-sonnet-5-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Sonnet 5.5', '1M Context', 'Best Value'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-09-28',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Anthropic: Claude Haiku 5.5',
    shortName: 'Claude Haiku 5.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'chat',
    categoryLabel: 'Ultra-Fast Lightweight',
    description: 'The smallest current model, built for high-volume, latency-sensitive work such as classification, extraction and routing. Priced by prompt length: $0.10 / $0.50 per 1M below 100k input tokens, $0.50 / $2.50 above — this card shows the lower tier.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API, tiered by prompt length ($0.10 / $0.50 per 1M up to 100k input tokens; $0.50 / $2.50 above).',
      inputPerMillion: 0.10,
      outputPerMillion: 0.50,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM).',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Classification', 'Extraction', 'Routing', 'Subagents'],
    recommendedFallbacks: ['claude-sonnet-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-haiku-5-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Haiku 5.5', '1M Context', 'Lowest Cost'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-10-07',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-fable-5-1',
    name: 'Anthropic: Claude Fable 5.1',
    shortName: 'Claude Fable 5.1',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'reasoning',
    categoryLabel: 'Chain-of-Thought Reasoning',
    description: 'Anthropic\u2019s top reasoning line, for demanding reasoning and long-horizon agentic work where Opus 5.5 at higher effort still falls short. Slowest and most expensive of the current four.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($10 / $50 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 10.00,
      outputPerMillion: 50.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 500000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (100,000 OTPM). Limits are shared with Claude Fable 5.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Hardest reasoning', 'Long-horizon agents', 'Deep research', 'Eval-stumping work'],
    recommendedFallbacks: ['claude-opus-5-5', 'claude-sonnet-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-fable-5-1',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Fable 5.1', '1M Context', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-09-01',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-opus-5',
    name: 'Anthropic: Claude Opus 5',
    shortName: 'Claude Opus 5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Opus generation of July 2026, superseded by Opus 5.5 and still callable at $5 / $25 per 1M — the previous frontier tier now priced above its successor.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($5 / $25 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 5.00,
      outputPerMillion: 25.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared with Claude Opus 5.5.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Agentic coding', 'Migration targets', 'Long context'],
    recommendedFallbacks: ['claude-opus-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-opus-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Opus 5', '1M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-07-24',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-sonnet-5',
    name: 'Anthropic: Claude Sonnet 5',
    shortName: 'Claude Sonnet 5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Mid-2026 Sonnet generation with 1M context at $2 / $10 per 1M, superseded by Sonnet 5.5 at the same price.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($2 / $10 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 2.00,
      outputPerMillion: 10.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared with Claude Sonnet 5.5.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['General coding', 'Long context', 'Cost-sensitive agents'],
    recommendedFallbacks: ['claude-sonnet-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-sonnet-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Sonnet 5', '1M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-06-30',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-fable-5',
    name: 'Anthropic: Claude Fable 5',
    shortName: 'Claude Fable 5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'reasoning',
    categoryLabel: 'Chain-of-Thought Reasoning',
    description: 'The first Fable release, superseded by Fable 5.1 at the same $10 / $50 per 1M. Anthropic\u2019s rate limits pool both Fable models.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($10 / $50 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 10.00,
      outputPerMillion: 50.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 500000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (100,000 OTPM). Limits are shared with Claude Fable 5.1.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Hard reasoning', 'Long-horizon agents', 'Deep research'],
    recommendedFallbacks: ['claude-fable-5-1'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-fable-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Fable 5', '1M Context', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-06-09',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-opus-4-8',
    name: 'Anthropic: Claude Opus 4.8',
    shortName: 'Claude Opus 4.8',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Opus generation of May 2026, superseded by Opus 5 in July 2026 and still priced at $5 / $25 per 1M.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($5 / $25 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 5.00,
      outputPerMillion: 25.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared across Opus 4.x.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Agentic coding', 'Long context'],
    recommendedFallbacks: ['claude-opus-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-opus-4-8',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Opus 4.8', '1M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-05-27',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-opus-4-7',
    name: 'Anthropic: Claude Opus 4.7',
    shortName: 'Claude Opus 4.7',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Opus generation of April 2026. From 4.7 onward Anthropic returns a 400 for non-default temperature, top_p and top_k, so sampling must be steered by prompting.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($5 / $25 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 5.00,
      outputPerMillion: 25.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared across Opus 4.x.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Agentic coding', 'Long context'],
    recommendedFallbacks: ['claude-opus-4-8'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-opus-4-7',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Opus 4.7', '1M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-04-16',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-sonnet-4-6',
    name: 'Anthropic: Claude Sonnet 4.6',
    shortName: 'Claude Sonnet 4.6',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Sonnet generation of February 2026 and the start of the 1M-context-at-standard-pricing era. $3 / $15 per 1M, superseded by Sonnet 5.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($3 / $15 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 3.00,
      outputPerMillion: 15.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared across Sonnet 4.x.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['General coding', 'Long context', 'Cost-sensitive agents'],
    recommendedFallbacks: ['claude-sonnet-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-sonnet-4-6',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Sonnet 4.6', '1M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-02-17',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-opus-4-6',
    name: 'Anthropic: Claude Opus 4.6',
    shortName: 'Claude Opus 4.6',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Opus generation of February 2026, 1M context at $5 / $25 per 1M. Eligible for retirement from 2027-02-05.',
    contextWindow: 1000000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($5 / $25 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 5.00,
      outputPerMillion: 25.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared across Opus 4.x.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Agentic coding', 'Long context'],
    recommendedFallbacks: ['claude-opus-4-7'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-opus-4-6',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Opus 4.6', '1M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-02-04',
    maxOutputTokens: 128000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 1000000' } }
  },
  {
    id: 'claude-opus-4-5',
    name: 'Anthropic: Claude Opus 4.5',
    shortName: 'Claude Opus 4.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description:
      '200K-context Opus generation of late 2025, still active at $5 / $25 per 1M. The API serves it under the dated id claude-opus-4-5-20251101, and Anthropic publishes a retirement floor of 2026-11-24.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($5 / $25 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 5.00,
      outputPerMillion: 25.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared across Opus 4.x.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Agentic coding', 'Long-running tasks'],
    recommendedFallbacks: ['claude-opus-4-6'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-opus-4-5-20251101',
    // Declared, because the derivation would key this entry on its dated snapshot id
    // (`claudeopus4520251101`) while OpenRouter lists the same weights as `claude-opus-4.5`
    // (`claudeopus45`) — one model, two cards. The 4.6+ entries need no such help: their ids carry
    // no date, so `canonicalModelKey` already folds them together.
    familyId: 'claude-opus-4-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Opus 4.5', '200K Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2025-11-24',
    maxOutputTokens: 64000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 200000' } }
  },
  {
    id: 'claude-haiku-4-5',
    name: 'Anthropic: Claude Haiku 4.5',
    shortName: 'Claude Haiku 4.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'chat',
    categoryLabel: 'Ultra-Fast Lightweight',
    description:
      '200K-context Haiku generation of October 2025 at $1 / $5 per 1M. Still active, and Anthropic publishes a retirement floor of 2026-10-15 — not a scheduled retirement date.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($1 / $5 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 1.00,
      outputPerMillion: 5.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM).',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Classification', 'Extraction', 'Subagents', 'High volume'],
    recommendedFallbacks: ['claude-haiku-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-haiku-4-5-20251001',
    familyId: 'claude-haiku-4-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Haiku 4.5', '200K Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2025-10-15',
    maxOutputTokens: 64000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 200000' } }
  },
  {
    id: 'claude-sonnet-4-5',
    name: 'Anthropic: Claude Sonnet 4.5',
    shortName: 'Claude Sonnet 4.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'Deprecated on 2026-09-30 and retired on 2026-11-30, after which the API rejects requests. Anthropic\u2019s stated replacement is Claude Sonnet 5.5.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'deprecated',
    statusMessage: 'Deprecated 2026-09-30 — retires 2026-11-30. Migrate to Claude Sonnet 5.5.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($3 / $15 per 1M tokens). Free access is on claude.ai, not through the API.',
      inputPerMillion: 3.00,
      outputPerMillion: 15.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000,
      notes: 'Start tier, input tokens per minute; Anthropic publishes output separately (400,000 OTPM). Limits are shared across Sonnet 4.x.',
      source: ANTHROPIC_RATE_LIMITS
    },
    bestFor: ['Legacy integrations', 'Migration planning'],
    recommendedFallbacks: ['claude-sonnet-5-5'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-sonnet-4-5-20250929',
    familyId: 'claude-sonnet-4-5',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude Sonnet 4.5', '200K Context', 'Deprecated'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2025-09-29',
    maxOutputTokens: 64000,
    provenance: { contextWindow: { ...ANTHROPIC_MODELS_API, quote: 'max_input_tokens: 200000' } }
  },

  // ==================== OPENAI ====================
  {
    id: 'gpt-4o',
    name: 'OpenAI: GPT-4o (Omni Frontier)',
    shortName: 'GPT-4o',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'coding',
    categoryLabel: 'Multimodal Flagship',
    description: 'OpenAI flagship model with native audio, vision, and text processing. Deprecated on 2026-10-14 and removed from the API on 2027-01-14; OpenAI names gpt-6-luna as the replacement.',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Deprecated by OpenAI on 2026-10-14 — removed from the API on 2027-01-14. Replacement: gpt-6-luna.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Free tier on web chat. The API is paid ($2.50 / $10.00 per 1M tokens). OpenAI publishes no signup-credit amount for the API.',
      inputPerMillion: 2.50,
      outputPerMillion: 10.00,
      priceSource: 'publisher',
      source: {
        url: 'https://developers.openai.com/api/docs/pricing',
        authority: 'vendor',
        title: 'OpenAI API pricing — gpt-4o',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 500,
      tpm: 300000
    },
    bestFor: ['General coding', 'Multimodal vision QA', 'Enterprise tools'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'GPT-4o', 'Multimodal', '128k', 'Deprecated'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'gpt-4o-mini',
    name: 'OpenAI: GPT-4o mini',
    shortName: 'GPT-4o mini',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'chat',
    categoryLabel: 'Cost-Efficient Omni',
    description: 'Ultra-cheap, high speed model with 128k context. Deprecated on 2026-10-14 and removed from the API on 2027-01-14; OpenAI names gpt-6-luna as the replacement.',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Deprecated by OpenAI on 2026-10-14 — removed from the API on 2027-01-14. Replacement: gpt-6-luna.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Ultra-low cost ($0.15 / $0.60 per 1M tokens). OpenAI publishes no signup-credit amount for the API.',
      inputPerMillion: 0.15,
      outputPerMillion: 0.60,
      priceSource: 'publisher',
      source: {
        url: 'https://developers.openai.com/api/docs/pricing',
        authority: 'vendor',
        title: 'OpenAI API pricing — gpt-4o-mini',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000
    },
    bestFor: ['Lightweight classification', 'Chatbots', 'Summarization'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'Mini', 'Cheap', 'Deprecated'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'o1-preview',
    name: 'OpenAI: o1 Reasoning (Frontier Math & Logic)',
    shortName: 'OpenAI o1',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'reasoning',
    categoryLabel: 'Deep Chain-of-Thought',
    description: 'Breakthrough reasoning model designed to spend more time thinking before answering. World champion math & competitive coding.',
    contextWindow: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Compute-heavy reasoning active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'High-tier pricing ($15.00 / $60.00 per 1M tokens).',
      inputPerMillion: 15.00,
      outputPerMillion: 60.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 20,
      tpm: 100000
    },
    bestFor: ['PhD-level science', 'Competitive programming', 'Complex algorithm design'],
    recommendedFallbacks: ['deepseek-v4-pro', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'o1', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== NVIDIA NIM ====================
  {
    id: 'nemo-3-ultra',
    name: 'NVIDIA NeMo 3 Ultra (Nemotron-4 340B / 70B)',
    shortName: 'NeMo 3 Ultra',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'reasoning',
    categoryLabel: 'Advanced Reasoning & Code',
    description: 'NVIDIA flagship frontier reasoning & synthetic data generation model. Optimized for CUDA architectures and complex logic.',
    contextWindow: 128000,
    parameterSize: 'Nemotron 70B / 340B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Hardware accelerated (NVIDIA H100 SXM5 cluster)',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '1,000 free inference credits on build.nvidia.com upon signing up (No credit card needed).',
      creditsOnSignup: '1,000 API Credits (~250,000 queries)',
      inputPerMillion: 0.60,
      outputPerMillion: 1.80,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 40,
      rpd: 5000,
      tpm: 120000
    },
    bestFor: ['Mathematical reasoning', 'Complex architecture design', 'Synthetic data generation', 'Enterprise coding'],
    recommendedFallbacks: ['deepseek-v4-pro', 'gemini-2.5-flash'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', 'Reasoning', 'H100 Powered', 'Free Credits'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2024-10-01'
  },
  {
    id: 'llama-3.3-70b-nim',
    name: 'NVIDIA NIM: Meta Llama 3.3 70B Instruct',
    shortName: 'Llama 3.3 70B NIM',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'coding',
    categoryLabel: 'General & Coding',
    description: 'Meta’s latest Llama 3.3 70B running on NVIDIA TensorRT-LLM engine. Unmatched instruction following, agentic tool use, and coding precision.',
    // Groq's own model page publishes 131,072 for llama-3.3-70b-versatile, and the OpenRouter
    // registry independently agrees. 128,000 was a round-number transcription of 2^17.
    contextWindow: 131072,
    parameterSize: '70B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · TensorRT-LLM optimized',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free credits on NVIDIA NIM portal. Replenished for active developers.',
      creditsOnSignup: '1,000 API Credits',
      inputPerMillion: 0.70,
      outputPerMillion: 0.90,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 40,
      rpd: 4000,
      tpm: 100000
    },
    bestFor: ['Fullstack coding', 'Agents & Tool calling', 'Code analysis', 'Fast responses'],
    recommendedFallbacks: ['together-muse-glimmer-30b'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', 'Llama 3.3', 'TensorRT', 'Recommended Drop-in'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'deepseek-r1-nim',
    name: 'NVIDIA NIM: DeepSeek-R1 (Enterprise Host)',
    shortName: 'DeepSeek-R1 (NIM)',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'reasoning',
    categoryLabel: 'Deep Reasoning (R1)',
    description: 'Full DeepSeek-R1 671B MoE reasoning model hosted on NVIDIA infrastructure with dedicated throughput.',
    contextWindow: 64000,
    parameterSize: '671B MoE',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '1,000 free credits on NVIDIA developer account.',
      inputPerMillion: 0.80,
      outputPerMillion: 2.40,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 15,
      rpd: 1000,
      tpm: 40000
    },
    bestFor: ['Complex math proof', 'Algorithmic code generation', 'Deep chain-of-thought'],
    recommendedFallbacks: ['deepseek-v4-pro', 'gemini-2.5-flash'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', 'DeepSeek-R1', 'Reasoning', 'Frontier'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'llama-3.1-405b-nim',
    name: 'NVIDIA NIM: Meta Llama 3.1 405B Instruct',
    shortName: 'Llama 3.1 405B (NIM)',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'reasoning',
    categoryLabel: '405B Frontier Giant',
    description: 'The largest open-weight model on earth running on 8x H100 clusters. Unmatched synthetic data and domain reasoning.',
    contextWindow: 128000,
    parameterSize: '405B Dense',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Multi-node NVLink cluster',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free credits on NVIDIA NIM.',
      inputPerMillion: 3.00,
      outputPerMillion: 3.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 10,
      rpd: 500,
      tpm: 60000
    },
    bestFor: ['Model distillation', 'Synthetic benchmark creation', 'Complex domain research'],
    recommendedFallbacks: ['claude-sonnet-5-5', 'gemini-2.5-flash'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', '405B', 'Meta'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== GOOGLE AI STUDIO ====================
  {
    id: 'gemini-2.5-flash',
    name: 'Google Gemini 2.5 Flash',
    shortName: 'Gemini 2.5 Flash',
    providerId: 'google',
    providerName: 'Google AI Studio',
    providerBadgeColor: '#3B82F6',
    category: 'coding',
    categoryLabel: 'Hybrid Reasoning & Multimodal',
    description:
      'Google’s first hybrid reasoning model: thinking budgets can be turned off for speed or on for depth, over a 1M-token context window with multimodal input. Google limits access to the 2.5 models to accounts that have used them before, and points new projects at Gemini 3.5 Flash-Lite or 3.8 Flash.',
    contextWindow: 1048576,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      // The free tier is genuinely free for both directions, but Google no longer publishes fixed
      // RPM/TPM/RPD figures — its rate-limits page points at AI Studio for your project's active
      // limits. So the numbers are left unstated rather than copied from the retired 2.0 entry.
      freeTierDescription: 'Free of charge on the free tier, both input and output. Google does not publish fixed RPM/TPM/RPD figures for this model — see AI Studio for your project’s active limits.',
      inputPerMillion: 0.30,
      outputPerMillion: 2.50,
      priceSource: 'publisher'
    },
    // Deliberately empty. Google publishes no fixed per-model free-tier table any more, and a
    // plausible-looking number here would be read as a specification. The UI renders "Not published".
    rateLimits: {
      notes: 'Not published as a fixed table — Google directs you to AI Studio for active limits'
    },
    bestFor: ['Fast coding assistance', 'Multimodal image/diagram parsing', 'Agent workflows', 'Hybrid reasoning'],
    recommendedFallbacks: ['claude-haiku-5-5', 'together-muse-glimmer-30b'],
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiFormat: 'openai',
    tags: ['Google', '1M Context', 'Hybrid Reasoning', 'Multimodal'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2025-06-17'
  },
  // Gemini 1.5 Pro was removed here.
  //
  // Google retired every 1.5 model: its API answers `models/gemini-1.5-pro is not found`, while the
  // card still advertised a 2,097,152-token context and a free daily quota. Deleted rather than
  // repointed, for the same reason as the OpenRouter entries above — a dead model is not a
  // different model, and silently redirecting it would misattribute whatever answered.
  //
  // Note the failure looked different from the Gemini 2.0 case: there, the resolver had a model
  // list to compare against and said "not among the models this provider lists". Here it produced
  // a raw provider 404, because `PROVIDER_MODELS_URLS.google` does not work (see that map).

  // ==================== GROQ CLOUD ====================
  {
    id: 'groq-llama-3.3-70b',
    name: 'Groq: Meta Llama 3.3 70B Versatile',
    shortName: 'Llama 3.3 70B (Groq)',
    providerId: 'groq',
    providerName: 'GroqCloud',
    providerBadgeColor: '#F97316',
    category: 'coding',
    categoryLabel: 'Lightning Fast Coding',
    description: 'Llama 3.3 70B served on Groq LPU hardware. Groq ended free and developer-tier access on 2026-08-16; enterprise contracts are unaffected, and Groq publishes no per-token price for it.',
    contextWindow: 131072,
    maxOutputTokens: 32768,
    parameterSize: '70B',
    freeTierType: 'Freemium / Paid',
    status: 'deprecated',
    statusMessage:
      'Removed from Groq free and developer tiers on 2026-08-16 — Enterprise contracts only. Groq names openai/gpt-oss-120b and qwen/qwen3.6-27b as the replacements.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'No free tier — Groq ended free and developer-tier access on 2026-08-16. Groq publishes no per-token rate for this model; it lists the price as “Contact Sales”.',
      priceSource: 'publisher',
      source: {
        url: 'https://console.groq.com/docs/models',
        authority: 'vendor',
        title: 'Groq — Supported models (llama-3.3-70b-versatile)',
        readAt: '2026-10-21'
      }
    },
    // Groq publishes no rate limit for this model: it left the free and developer tiers on
    // 2026-08-16. The 14,400 RPD figure that used to sit here belongs to the
    // llama-prompt-guard-2 classifiers, not to any chat model.
    rateLimits: {},
    bestFor: ['Real-time code autocomplete', 'Instant answers', 'Interactive chat', 'Streaming CLI'],
    recommendedFallbacks: ['together-muse-glimmer-30b', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Groq LPU', 'Deprecated', 'Enterprise Only'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'groq-deepseek-r1-70b',
    // Declared, not derived: this is the Llama-70B distillation of R1, and Groq's own id for it
    // does not reduce to the same string as OpenRouter's `deepseek/deepseek-r1-distill-llama-70b`
    // without help. Left to the derivation it would sit in a family of its own beside the full
    // DeepSeek-R1 — and it must never be merged *with* that, which is why this names the distill
    // rather than R1 itself.
    familyId: 'deepseek-r1-distill-llama-70b',
    name: 'Groq: DeepSeek-R1 Distill Llama 70B',
    shortName: 'DeepSeek-R1 Distill (Groq)',
    providerId: 'groq',
    providerName: 'GroqCloud',
    providerBadgeColor: '#F97316',
    category: 'reasoning',
    categoryLabel: 'Fast Reasoning (R1)',
    description: 'Distilled DeepSeek-R1 reasoning engine that ran on Groq LPUs. Groq shut this model down on 2025-10-02.',
    contextWindow: 128000,
    parameterSize: '70B Distill',
    freeTierType: 'Not published',
    status: 'deprecated',
    statusMessage: 'Shut down by Groq on 2025-10-02 — no longer served. Replacements: llama-3.3-70b-versatile or openai/gpt-oss-120b.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'No longer available — Groq shut this model down on 2025-10-02.',
      inputPerMillion: 0.75,
      outputPerMillion: 0.99,
      priceSource: 'publisher'
    },
    // No current limit to publish: the model was shut down on 2025-10-02.
    rateLimits: {},
    bestFor: ['Fast code reasoning', 'Bug root-cause analysis', 'Logic puzzles', 'Architectural breakdown'],
    recommendedFallbacks: ['gemini-2.5-flash'],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Groq', 'DeepSeek-R1', 'CoT Reasoning', 'Instant Stream'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== ALIBABA CLOUD (QWEN) ====================
  {
    id: 'qwen-2.5-coder-32b',
    name: 'Alibaba: Qwen 2.5 Coder 32B Instruct',
    shortName: 'Qwen 2.5 Coder 32B',
    providerId: 'qwen',
    providerName: 'Alibaba Cloud (Qwen)',
    providerBadgeColor: '#6366F1',
    category: 'coding',
    categoryLabel: 'Open Source Coding King',
    description:
      'Qwen’s 2.5-series coding model, published with a 128K context window. Alibaba states that models in the Qwen2.5 series are no longer available for calling.',
    contextWindow: 131072,
    parameterSize: '32B',
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage:
      'Deprecated by Alibaba — the Qwen2.5 series is no longer available for calling on Model Studio, and its pricing can no longer be queried.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'Alibaba publishes no price for this model — deprecated models’ pricing can no longer be queried on Model Studio.',
      priceSource: 'publisher',
      source: {
        url: 'https://www.alibabacloud.com/help/en/model-studio/model-pricing',
        authority: 'vendor',
        title: 'Alibaba Model Studio — model inference pricing',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 30,
      rpd: 2000,
      tpm: 60000
    },
    bestFor: ['Autonomous agents', 'Python & Rust development', 'AST refactoring'],
    recommendedFallbacks: ['deepseek-v4-pro', 'gemini-2.5-flash'],
    endpointUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Qwen', 'Coder', 'Open Weight', '128k', 'Deprecated'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'qwq-32b-preview',
    name: 'Alibaba: QwQ 32B Preview (Reasoning)',
    shortName: 'QwQ 32B Reasoning',
    providerId: 'qwen',
    providerName: 'Alibaba Cloud (Qwen)',
    providerBadgeColor: '#6366F1',
    category: 'reasoning',
    categoryLabel: 'Open Reasoning Model',
    description:
      'Qwen’s dedicated reasoning engine. It is not listed in Alibaba Model Studio’s current model list or pricing table.',
    contextWindow: 32768,
    parameterSize: '32B',
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage:
      'Not listed in Alibaba Model Studio’s current model list or pricing table (checked 2026-10-21). No deprecation notice for qwq-32b has been published.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Alibaba publishes no price for qwq-32b — it has no row in the current pricing table.',
      priceSource: 'publisher',
      source: {
        url: 'https://www.alibabacloud.com/help/en/model-studio/text-generation-model',
        authority: 'vendor',
        title: 'Alibaba Model Studio — text generation models',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 20,
      tpm: 50000
    },
    bestFor: ['Mathematical Olympiad problems', 'Logic deduction', 'Complex algorithms'],
    recommendedFallbacks: ['deepseek-v4-pro', 'gemini-2.5-flash'],
    endpointUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Qwen', 'QwQ', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== MISTRAL AI ====================
  {
    id: 'codestral-2501',
    name: 'Mistral: Codestral 25.01 (Latest)',
    shortName: 'Codestral 25.01',
    providerId: 'mistral',
    providerName: 'Mistral AI',
    providerBadgeColor: '#EF4444',
    category: 'coding',
    categoryLabel: 'Specialized Code & FIM',
    description: 'Mistral’s 22B coding model supporting 80+ programming languages with fill-in-the-middle (FIM) and a 128k context. Retired on 2025-11-30; requests to its identifiers now fail with a 404.',
    contextWindow: 128000,
    parameterSize: '22B',
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage: 'Retired by Mistral on 2025-11-30. Replacement: Codestral 25.08.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'The free codestral.mistral.ai endpoint was an eight-week beta offer at launch and is no longer documented by Mistral. The published rate is $0.30 in / $0.90 out per 1M.',
      inputPerMillion: 0.30,
      outputPerMillion: 0.90,
      priceSource: 'publisher',
      source: {
        url: 'https://docs.mistral.ai/models/codestral-25-01',
        authority: 'vendor',
        title: 'Mistral — Codestral 25.01',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 30,
      rpd: 1000,
      tpm: 60000
    },
    bestFor: ['Fill-in-the-middle (FIM)', 'Inline IDE completion', 'Polyglot coding (80+ langs)'],
    recommendedFallbacks: ['deepseek-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Mistral', 'Codestral', 'FIM', '128k', 'Retired'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'mistral-large-2',
    name: 'Mistral: Mistral Large 2.1 (123B)',
    shortName: 'Mistral Large 2.1',
    providerId: 'mistral',
    providerName: 'Mistral AI',
    providerBadgeColor: '#EF4444',
    category: 'reasoning',
    categoryLabel: 'Frontier Multilingual',
    description: '123B parameter model with multilingual proficiency in 10+ languages and a 128k context. Mistral marks it deprecated and names Mistral Medium 3.5 as the replacement.',
    contextWindow: 128000,
    parameterSize: '123B Dense',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage:
      'Deprecated by Mistral on 2026-02-27 — Mistral also lists a 2026-05-31 retirement date. Replacement: Mistral Medium 3.5.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($2.00 / $6.00 per 1M tokens).',
      inputPerMillion: 2.00,
      outputPerMillion: 6.00,
      priceSource: 'publisher',
      source: {
        url: 'https://docs.mistral.ai/models/mistral-large-2-1-24-11',
        authority: 'vendor',
        title: 'Mistral — Mistral Large 2.1',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 60,
      tpm: 120000
    },
    bestFor: ['Complex business logic', 'Multilingual translation', 'System analysis'],
    recommendedFallbacks: ['claude-sonnet-5-5', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Mistral', 'Large 2.1', '123B', 'Deprecated'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== DEEPSEEK DIRECT ====================
  {
    id: 'deepseek-v3-direct',
    name: 'DeepSeek-V3 (Direct API)',
    shortName: 'DeepSeek-V3',
    providerId: 'deepseek',
    providerName: 'DeepSeek Direct',
    providerBadgeColor: '#06B6D4',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Chat',
    description: 'DeepSeek’s 671B parameter MoE architecture. World-class code generation at 1/10th the price of proprietary models.',
    contextWindow: 64000,
    parameterSize: '671B MoE (37B active)',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '5 Million free tokens upon sign-up on platform.deepseek.com.',
      creditsOnSignup: '5,000,000 Free Tokens',
      inputPerMillion: 0.14,
      outputPerMillion: 0.28,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      rpd: 10000,
      tpm: 120000
    },
    bestFor: ['High volume coding', 'Architecture review', 'TypeScript & Python dev'],
    recommendedFallbacks: ['together-muse-glimmer-30b', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'V3', '5M Free Tokens', 'Ultra Cheap'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'deepseek-r1-direct',
    name: 'DeepSeek-R1 (671B MoE Direct)',
    shortName: 'DeepSeek-R1 Direct',
    providerId: 'deepseek',
    providerName: 'DeepSeek Direct',
    providerBadgeColor: '#06B6D4',
    category: 'reasoning',
    categoryLabel: 'Open Reasoning Frontier',
    description: 'Full 671B MoE reasoning model matching OpenAI o1 on AIME, MATH-500, and Codeforces.',
    contextWindow: 64000,
    parameterSize: '671B MoE',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '5M Free tokens grant.',
      inputPerMillion: 0.55,
      outputPerMillion: 2.19,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 30,
      tpm: 60000
    },
    bestFor: ['Deep mathematical reasoning', 'Formal logic verification', 'Hard algorithms'],
    recommendedFallbacks: ['deepseek-v4-pro', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'R1', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== DEEPSEEK CURRENT LINE ====================
  //
  // The two V3/R1 rows above are kept as retired history. These are the models DeepSeek actually
  // serves now, added so the retired rows have a migration target inside the catalogue instead of
  // a dead-end link.
  //
  // The prices are DeepSeek's own, read from its Models & Pricing page on 2026-10-21 — not the
  // OpenRouter gateway listing this file used to carry. That distinction matters: an aggregator
  // sets its own rate, and quoting it as the vendor's price is exactly the conflation
  // `priceSource` exists to prevent.
  //
  // DeepSeek bills two rates. The figures below are the off-peak rates, which apply to all hours
  // outside 01:00–04:00 and 06:00–10:00 UTC on weekdays; the peak rates are exactly double, and
  // `pricing.condition` says so rather than leaving a reader to assume one rate applies always.
  {
    id: 'deepseek-flash',
    name: 'DeepSeek: DeepSeek Flash',
    shortName: 'DeepSeek Flash',
    providerId: 'deepseek',
    providerName: 'DeepSeek Direct',
    providerBadgeColor: '#06B6D4',
    category: 'coding',
    categoryLabel: 'Fast Coding & Chat',
    description:
      'DeepSeek’s current low-cost model, replacing the retired V3 API. DeepSeek serves it as DeepSeek-V4.1-Flash-1017; the legacy names deepseek-v4-flash and deepseek-v4-flash-vision-exp are accepted but their models are retired and billed at this rate.',
    contextWindow: 1048576,
    maxOutputTokens: 384000,
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'No free tier is published for the DeepSeek API — the platform bills against a topped-up balance.',
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
      priceSource: 'publisher',
      condition:
        'Off-peak rate, per DeepSeek’s Models & Pricing page. Peak hours (01:00–04:00 and 06:00–10:00 UTC, Monday to Friday) bill $0.30 in / $1.20 out per 1M. A cache hit is $0.003 off-peak, $0.006 at peak.',
      source: {
        url: 'https://api-docs.deepseek.com/quick_start/pricing',
        authority: 'vendor',
        title: 'DeepSeek — Models & Pricing',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      notes: 'DeepSeek documents account-level concurrency, not RPM/TPM: 2,500 concurrent requests for deepseek-flash.',
      source: {
        url: 'https://api-docs.deepseek.com/quick_start/rate_limit',
        authority: 'vendor',
        title: 'DeepSeek — Rate Limit & Isolation',
        readAt: '2026-10-11'
      }
    },
    bestFor: ['High-volume coding', 'Low-cost chat', 'Replacing DeepSeek V3'],
    recommendedFallbacks: [],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    upstreamModelId: 'deepseek-flash',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'Flash', 'Current', 'Publisher price'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    provenance: {
      contextWindow: {
        url: 'https://api-docs.deepseek.com/quick_start/pricing',
        authority: 'vendor',
        title: 'DeepSeek — Models & Pricing (context length 1M)',
        readAt: '2026-10-21'
      }
    }
  },
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek: DeepSeek V4 Pro',
    shortName: 'DeepSeek V4 Pro',
    providerId: 'deepseek',
    providerName: 'DeepSeek Direct',
    providerBadgeColor: '#06B6D4',
    category: 'reasoning',
    categoryLabel: 'Reasoning & Coding',
    description:
      'DeepSeek’s current flagship reasoning model, replacing the retired R1 API. DeepSeek serves it as DeepSeek-V4-Pro-0813, with a 1M context and a 384K maximum output.',
    contextWindow: 1048576,
    maxOutputTokens: 384000,
    parameterSize: '1.6T MoE (49B active)',
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'No free tier is published for the DeepSeek API — the platform bills against a topped-up balance.',
      inputPerMillion: 0.66,
      outputPerMillion: 1.98,
      priceSource: 'publisher',
      condition:
        'Off-peak rate, per DeepSeek’s Models & Pricing page. Peak hours (01:00–04:00 and 06:00–10:00 UTC, Monday to Friday) bill $1.32 in / $3.96 out per 1M. A cache hit is $0.022 off-peak, $0.044 at peak.',
      source: {
        url: 'https://api-docs.deepseek.com/quick_start/pricing',
        authority: 'vendor',
        title: 'DeepSeek — Models & Pricing',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      notes: 'DeepSeek documents account-level concurrency, not RPM/TPM: 500 concurrent requests for deepseek-v4-pro.',
      source: {
        url: 'https://api-docs.deepseek.com/quick_start/rate_limit',
        authority: 'vendor',
        title: 'DeepSeek — Rate Limit & Isolation',
        readAt: '2026-10-11'
      }
    },
    bestFor: ['Deep reasoning', 'Agentic coding', 'Replacing DeepSeek R1'],
    recommendedFallbacks: [],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    upstreamModelId: 'deepseek-v4-pro',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'V4 Pro', 'Reasoning', 'Publisher price'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    provenance: {
      contextWindow: {
        url: 'https://api-docs.deepseek.com/quick_start/pricing',
        authority: 'vendor',
        title: 'DeepSeek — Models & Pricing (context length 1M)',
        readAt: '2026-10-21'
      },
      parameterSize: {
        url: 'https://openrouter.ai/api/v1/models',
        authority: 'registry',
        title: 'OpenRouter registry — deepseek-v4-pro',
        readAt: '2026-10-17'
      }
    }
  },

  // ==================== XAI (GROK) ====================
  {
    id: 'grok-2',
    name: 'xAI: Grok-2 (State of the Art)',
    shortName: 'Grok-2',
    providerId: 'xai',
    providerName: 'xAI (Grok)',
    providerBadgeColor: '#A855F7',
    category: 'reasoning',
    categoryLabel: 'Frontier Multimodal & Real-time',
    description:
      'xAI’s earlier flagship model. It is not listed on xAI’s current model, pricing or rate-limit pages, and xAI publishes no shutdown date for it — its one published Grok retirement notice, 2026-05-15, does not name grok-2.',
    contextWindow: 131072,
    parameterSize: 'Proprietary',
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage:
      'Not listed in xAI’s current model, pricing or rate-limit pages (checked 2026-10-21). xAI publishes no shutdown date for grok-2. The current lineup is Grok 4.x.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'xAI publishes no free credit for the API — its quickstart says to load the account with credits. No per-token rate is published for grok-2 either.',
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Real-time news & event reasoning', 'Coding', 'Unbiased answers'],
    recommendedFallbacks: ['claude-sonnet-5-5', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.x.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['xAI', 'Grok-2', 'Real-time'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== ZHIPU AI (GLM) ====================
  {
    id: 'glm-4-flash-free',
    name: 'Zhipu AI: GLM-4-Flash (100% Free Forever)',
    shortName: 'GLM-4-Flash',
    providerId: 'zhipu',
    providerName: 'Zhipu AI (GLM)',
    providerBadgeColor: '#38BDF8',
    category: 'chat',
    categoryLabel: 'Infinite Free Fast Chat',
    description:
      'Zhipu AI’s ultra-fast model, published free. 128k context, 16k maximum output, and high bilingual proficiency.',
    contextWindow: 128000,
    maxOutputTokens: 16384,
    parameterSize: '30B MoE',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage:
      'Published and free: Zhipu lists GLM-4-Flash-250414 at 128K context with a free input and output price.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription:
        'Free on input and output, per Zhipu’s published pricing table. Cache storage is free for a limited time; cache hits are not supported.',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher',
      source: {
        url: 'https://docs.bigmodel.cn/cn/guide/start/pricing.md',
        authority: 'vendor',
        title: 'Zhipu — 模型定价 (Model pricing)',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      notes:
        'Zhipu publishes concurrency limits by model and user tier, visible in the console — it publishes no fixed RPM or TPM figures.',
      source: {
        url: 'https://docs.bigmodel.cn/cn/api/rate-limit.md',
        authority: 'vendor',
        title: 'Zhipu — Rate limit',
        readAt: '2026-10-21'
      }
    },
    bestFor: ['Free continuous pipelines', 'Chatbots', 'Bilingual English/Chinese QA'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    apiFormat: 'openai',
    tags: ['Zhipu', 'GLM-4', '100% Free Forever', 'Fast'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== MICROSOFT AI ====================
  {
    id: 'phi-4-14b',
    name: 'Microsoft: Phi-4 (14B Reasoning)',
    shortName: 'Phi-4 (14B)',
    providerId: 'microsoft',
    providerName: 'Microsoft Azure AI',
    providerBadgeColor: '#0284C7',
    category: 'reasoning',
    categoryLabel: 'Small Language Model King',
    description:
      'Microsoft’s 14B parameter reasoning model trained on synthetic textbook data. Listed in the Microsoft Foundry catalogue as Phi-4 version 8, with a 16,384-token input limit.',
    contextWindow: 16384,
    maxOutputTokens: 16384,
    parameterSize: '14B Dense',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · High efficiency',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription:
        'Free to run locally on Ollama as phi4:14b. On Microsoft Foundry it is metered at $0.125 in / $0.50 out per 1M — Azure publishes no free meter for it.',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher',
      condition:
        'The $0 rate is the local Ollama run, which Microsoft publishes at 16K context. The metered Microsoft Foundry rate for the same weights is $0.125 in / $0.50 out per 1M.',
      source: {
        url: 'https://ollama.com/library/phi4',
        authority: 'vendor',
        title: 'Ollama library — phi4 (16K context, free local run)',
        readAt: '2026-10-21'
      }
    },
    // Was `rpm: 999999` — a sentinel standing in for "unlimited". It rendered as a published
    // figure, so the reader saw a rate limit that no source states. Ollama is local software: the
    // limit is the machine, which is a note rather than a number.
    rateLimits: {
      notes: 'Runs locally — the only limit is your own hardware.'
    },
    bestFor: ['Edge devices', 'Math & logic queries', 'Local private execution'],
    recommendedFallbacks: ['deepseek-flash', 'deepseek-v4-pro'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    upstreamModelId: 'phi4:14b',
    apiFormat: 'openai',
    tags: ['Microsoft', 'Phi-4', 'Reasoning', 'Local / Free'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== PERPLEXITY AI ====================
  {
    id: 'sonar-huge-online',
    name: 'Perplexity: Sonar Huge (Live Web Grounded)',
    shortName: 'Sonar Huge',
    providerId: 'perplexity',
    providerName: 'Perplexity AI',
    providerBadgeColor: '#22D3EE',
    category: 'search',
    categoryLabel: 'Online Web Search & Citations',
    description:
      'Search-grounded model with live citations. Perplexity removed llama-3.1-sonar-huge-128k-online from the API on 2025-02-22, and Sonar Chat Completions support ended on 2026-09-27; the Agent API presets replace it.',
    contextWindow: 127072,
    parameterSize: '405B + Search Index',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage:
      'Removed from Perplexity’s API on 2025-02-22; Sonar Chat Completions support ended 2026-09-27. Replacement: the Agent API presets.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'Perplexity publishes no price for sonar-huge. The Search API is priced at $5.00 per 1,000 requests ($1.00 with Fast Search).',
      priceSource: 'publisher',
      source: {
        url: 'https://docs.perplexity.ai/docs/agent-api/models',
        authority: 'vendor',
        title: 'Perplexity — Agent API models',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 50,
      tpm: 100000
    },
    bestFor: ['Real-time documentation lookups', 'Live news retrieval', 'Verified citations'],
    recommendedFallbacks: ['gemini-2.5-flash'],
    endpointUrl: 'https://api.perplexity.ai/chat/completions',
    apiFormat: 'openai',
    tags: ['Perplexity', 'Sonar', 'Web Search', 'Live Citations', 'Deprecated'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== AMAZON BEDROCK (NOVA) ====================
  {
    id: 'amazon-nova-pro',
    name: 'Amazon Bedrock: Nova Pro',
    shortName: 'Nova Pro',
    providerId: 'amazon',
    providerName: 'Amazon Bedrock (Nova)',
    providerBadgeColor: '#F59E0B',
    category: 'reasoning',
    categoryLabel: 'Enterprise Multimodal',
    description:
      'Amazon’s most capable multimodal model for complex reasoning, document processing, and enterprise code. AWS publishes it as Active with a 300K context window and a 10K maximum output.',
    contextWindow: 300000,
    maxOutputTokens: 10000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · AWS Global Infrastructure',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'Metered on Amazon Bedrock. AWS publishes no free tier or credit grant for Bedrock inference, and the rate varies by region.',
      inputPerMillion: 0.80,
      outputPerMillion: 3.20,
      priceSource: 'publisher',
      condition:
        'us-east-1 Standard tier. Priority is +75% and Flex or Batch are −50%. Other regions differ — eu-central-1 lists $1.28 in per 1M.',
      source: {
        url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-pro.html',
        authority: 'vendor',
        title: 'Amazon Bedrock — Nova Pro model card',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 60,
      tpm: 120000
    },
    bestFor: ['Enterprise AWS workflows', 'Document processing', 'Multimodal analysis'],
    recommendedFallbacks: ['gemini-2.5-flash', 'claude-sonnet-5-5'],
    endpointUrl: 'https://bedrock-runtime.us-east-1.amazonaws.com',
    upstreamModelId: 'amazon.nova-pro-v1:0',
    apiFormat: 'custom',
    tags: ['Amazon', 'Nova Pro', 'AWS', '300k Context'],
    openCodeCompatible: false,
    requiresCreditCard: true
  },

  // ==================== COHERE ====================
  {
    id: 'command-r-plus',
    name: 'Cohere: Command R+ (RAG Master)',
    shortName: 'Command R+',
    providerId: 'cohere',
    providerName: 'Cohere',
    providerBadgeColor: '#14B8A6',
    category: 'coding',
    categoryLabel: 'Enterprise RAG & Tool Use',
    description: 'Purpose-built for enterprise Retrieval-Augmented Generation (RAG) with built-in citation grounding and multi-step tool use.',
    contextWindow: 128000,
    parameterSize: '104B',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Low hallucination index',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription:
        'Free Trial API key with 1,000 calls per month. The alias resolves to command-r-plus-04-2024, which Cohere prices at $3.00 / $15.00 per 1M; the live command-r-plus-08-2024 is $2.50 / $10.00.',
      inputPerMillion: 3.00,
      outputPerMillion: 15.00,
      priceSource: 'publisher',
      source: {
        url: 'https://cohere.com/pricing',
        authority: 'vendor',
        title: 'Cohere — pricing (legacy Command R+ models)',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 20,
      rpd: 1000,
      notes: 'Trial keys are limited to 20 requests per minute on Command R+ and 1,000 API calls a month.'
    },
    bestFor: ['Retrieval Augmented Generation (RAG)', 'Citations', 'Multi-step tool calling'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://api.cohere.com/v2/chat',
    apiFormat: 'custom',
    tags: ['Cohere', 'Command R+', 'RAG', 'Enterprise'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== MINIMAX ====================
  {
    id: 'minimax-m3',
    name: 'MiniMax M3 (Abab 6.5s Series)',
    shortName: 'MiniMax M3',
    providerId: 'minimax',
    providerName: 'MiniMax',
    providerBadgeColor: '#EC4899',
    category: 'reasoning',
    categoryLabel: 'Reasoning & Multilingual',
    description:
      'High-capability foundational model by MiniMax with a 1M context, powerful Chinese-English bilingual understanding, structured logic, and character roleplay.',
    contextWindow: 1048576,
    parameterSize: '230B-MoE',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Fast international CDN endpoints',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'MiniMax publishes no free credit or free language-model tier — the platform bills against purchased credits or an M Plan subscription.',
      inputPerMillion: 0.30,
      outputPerMillion: 1.20,
      priceSource: 'publisher',
      condition:
        'Standard tier for requests of 512k input tokens or fewer, which MiniMax lists as a permanent 50% reduction from $0.60 / $2.40. Above 512k input tokens the rate is $0.60 in / $2.40 out per 1M. Priority processing is 1.5×.',
      source: {
        url: 'https://platform.minimax.io/docs/pricing',
        authority: 'vendor',
        title: 'MiniMax — API pricing',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 20,
      rpd: 2000,
      tpm: 60000
    },
    bestFor: ['Large context summarization', 'Multilingual translation', 'Character dialogue', 'Creative writing'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    // The old `api.minimax.chat/v1/text/chatcompletion_v2` path is not OpenAI-compatible: it
    // answers a rejected key with HTTP 200 and an error object in the body, and does not allow
    // browser calls. The international endpoint below is OpenAI-shaped and sends CORS headers.
    endpointUrl: 'https://api.minimaxi.com/v1/chat/completions',
    upstreamModelId: 'MiniMax-M3',
    apiFormat: 'openai',
    tags: ['MiniMax', '245k Context', 'Bilingual', 'MoE'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'minimax-text-01',
    name: 'MiniMax Text-01 (1M Context)',
    shortName: 'MiniMax Text-01',
    providerId: 'minimax',
    providerName: 'MiniMax',
    providerBadgeColor: '#EC4899',
    category: 'reasoning',
    categoryLabel: 'Ultra Long Context',
    description:
      'Long-context model designed for digesting massive codebases, entire books, and deep multi-document reasoning. It is absent from MiniMax’s current language-model list and pricing tables.',
    contextWindow: 1000000,
    parameterSize: '456B-MoE',
    freeTierType: 'Not published',
    status: 'operational',
    statusMessage:
      'Absent from MiniMax’s current model list and pricing tables (checked 2026-10-21). No retirement notice has been published.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'MiniMax publishes no price for Text-01 — it is absent from both pricing tables.',
      priceSource: 'publisher',
      source: {
        url: 'https://platform.minimax.io/docs/guides/models-intro',
        authority: 'vendor',
        title: 'MiniMax — language models (current list)',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 10,
      rpd: 1000,
      tpm: 100000
    },
    bestFor: ['Full repo analysis', 'Long documents', 'Legal & Financial analysis'],
    recommendedFallbacks: ['gemini-2.5-flash'],
    // See the note on minimax-m3: the old China-domain path is not OpenAI-compatible.
    endpointUrl: 'https://api.minimaxi.com/v1/chat/completions',
    upstreamModelId: 'MiniMax-Text-01',
    apiFormat: 'openai',
    tags: ['MiniMax', '1M Context', 'Needle in Haystack'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== OPENROUTER ====================
  // Deliberately no hand-curated OpenRouter entries.
  //
  // There used to be three, each pinned to a `:free` variant (deepseek-r1, qwen-2.5-coder-32b,
  // llama-3.3-70b). OpenRouter retired all three, so the cards returned 404 while still advertising
  // "100% Free" — and the `:free` suffix they carried made `isAlreadyCovered` treat the live paid
  // listings as already covered, hiding those too. One stale entry, two wrong outcomes.
  //
  // Not replaced with the paid slugs, because the comment on the original read: "the `:free`
  // variant is the whole point of this entry — the base id would bill the account." Repointing at
  // the base id would silently start charging, which is the exact thing that comment guarded.
  //
  // OpenRouter's registry is the right source instead: it loads the current free models
  // automatically with real pricing and capability flags, and it cannot go stale.

  // ==================== CURRENT REPLACEMENTS ====================
  //
  // A deprecation notice is only half a fact. The other half is where the reader should go, and
  // "the publisher names this model" is a checkable claim — every row below is the replacement a
  // publisher names on its own deprecation or model-list page, read on 2026-10-21.
  //
  // They are here because the catalogue has to be able to answer "what do I use instead?" with a
  // link rather than a sentence. Each row's price, context window and free tier come from the
  // same publisher page that names it, so a reader who follows the successor link sees the same
  // figures this site quotes.
  {
    id: 'gpt-6-luna',
    name: 'OpenAI: GPT-6 Luna',
    shortName: 'GPT-6 Luna',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'chat',
    categoryLabel: 'Cost-Efficient Frontier',
    description:
      'OpenAI’s most efficient model for focused, high-volume tasks, and the replacement OpenAI names for the deprecated GPT-4o and GPT-4o mini. 1.05M context, 128K maximum output.',
    contextWindow: 1050000,
    maxOutputTokens: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Current OpenAI efficient model',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'Paid API ($0.10 / $0.50 per 1M tokens). OpenAI publishes no signup-credit amount for the API.',
      inputPerMillion: 0.10,
      outputPerMillion: 0.50,
      priceSource: 'publisher',
      condition:
        'Standard tier. Prompts over 272K input tokens are priced at 2× the input rate and 1.5× the output rate. Batch and Flex are 50% of Standard; Fast mode is 2×.',
      source: {
        url: 'https://developers.openai.com/api/docs/models/gpt-6-luna',
        authority: 'vendor',
        title: 'OpenAI — GPT-6 Luna',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 5000,
      tpm: 2000000,
      notes: 'Build tier. OpenAI publishes per-tier RPM and TPM for gpt-6-luna: Build 5,000 / 2,000,000; Launch 10,000 / 10,000,000; Grow 30,000 / 180,000,000.'
    },
    bestFor: ['High-volume classification', 'Chatbots', 'Cost-sensitive reasoning'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    upstreamModelId: 'gpt-6-luna',
    apiFormat: 'openai',
    tags: ['OpenAI', 'GPT-6', 'Efficient', '1.05M Context'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Google Gemini 3.8 Flash',
    shortName: 'Gemini 3.8 Flash',
    providerId: 'google',
    providerName: 'Google AI Studio',
    providerBadgeColor: '#3B82F6',
    category: 'coding',
    categoryLabel: 'Long-Horizon Agents & Coding',
    description:
      'Google’s most intelligent Flash model, engineered for long-horizon software engineering and autonomous agents. 1.05M input tokens, 65,536 output, free on the free tier.',
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Current Google Flash flagship',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription:
        'Free of charge on the free tier for both input and output. Google publishes no fixed RPM/TPM/RPD table — AI Studio shows your project’s active limits.',
      inputPerMillion: 0.75,
      outputPerMillion: 3.75,
      priceSource: 'publisher',
      condition:
        'Standard tier through 2026-12-31; the rate rises to $1.50 / $7.50 from 2027-01-01. Batch and Flex are 50% of Standard; Priority is 2×.',
      source: {
        url: 'https://ai.google.dev/gemini-api/docs/pricing',
        authority: 'vendor',
        title: 'Google — Gemini Developer API pricing',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      notes:
        'Not published as a fixed table — Google directs you to AI Studio for the active limits on your project.'
    },
    bestFor: ['Long-horizon coding', 'Multimodal agents', 'Document processing'],
    recommendedFallbacks: ['gpt-6-luna', 'deepseek-v4-pro'],
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    upstreamModelId: 'gemini-3.8-flash',
    apiFormat: 'openai',
    tags: ['Google', 'Flash', '1M Context', 'Free Tier'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2026-09-02'
  },
  {
    id: 'grok-4.7',
    name: 'xAI: Grok 4.7',
    shortName: 'Grok 4.7',
    providerId: 'xai',
    providerName: 'xAI (Grok)',
    providerBadgeColor: '#A855F7',
    category: 'reasoning',
    categoryLabel: 'Frontier Coding & Knowledge Work',
    description:
      'xAI’s current flagship for coding, agentic tasks and knowledge work, with a 500K context window and text and image inputs. xAI names it the model to use for everything else.',
    contextWindow: 500000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Current xAI flagship',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription:
        'Paid API. xAI publishes no free credit — its quickstart says to load the account with credits.',
      inputPerMillion: 2.00,
      outputPerMillion: 6.00,
      priceSource: 'publisher',
      condition:
        'For prompts under 200K tokens. At 200K or more the rate is $4.00 in / $12.00 out per 1M. A cache hit is $0.50 in / $1.00 out.',
      source: {
        url: 'https://docs.x.ai/developers/pricing',
        authority: 'vendor',
        title: 'xAI — API pricing',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Agentic coding', 'Real-time knowledge work', 'Multimodal reasoning'],
    recommendedFallbacks: ['gpt-6-luna', 'gemini-3.8-flash'],
    endpointUrl: 'https://api.x.ai/v1/chat/completions',
    upstreamModelId: 'grok-4.7',
    apiFormat: 'openai',
    tags: ['xAI', 'Grok 4.7', '500k Context', 'Frontier'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'groq-gpt-oss-120b',
    name: 'Groq: GPT-OSS 120B',
    shortName: 'GPT-OSS 120B (Groq)',
    providerId: 'groq',
    providerName: 'GroqCloud',
    providerBadgeColor: '#F97316',
    category: 'coding',
    categoryLabel: 'Fast Open-Weight Coding',
    description:
      'OpenAI’s flagship open-weight model on Groq LPU hardware at roughly 500 tokens per second. Groq names it the replacement for the Llama 3.3 70B it retired from its free and developer tiers.',
    contextWindow: 131072,
    maxOutputTokens: 65536,
    parameterSize: '120B',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Groq featured model',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription:
        'On Groq’s free plan: 30 requests per minute, 1,000 requests per day, 8,000 tokens per minute and 200,000 tokens per day.',
      inputPerMillion: 0.15,
      outputPerMillion: 0.60,
      priceSource: 'publisher',
      source: {
        url: 'https://console.groq.com/docs/models',
        authority: 'vendor',
        title: 'Groq — Supported models (openai/gpt-oss-120b)',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 1000,
      tpm: 250000,
      notes: 'Developer plan: 1,000 RPM and 250K TPM. Groq also publishes a separate free-plan limit set.'
    },
    bestFor: ['Fast tool calling', 'Streaming code completion', 'Browser and code execution'],
    recommendedFallbacks: ['gpt-6-luna', 'gemini-3.8-flash'],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    upstreamModelId: 'openai/gpt-oss-120b',
    apiFormat: 'openai',
    tags: ['Groq', 'GPT-OSS', 'Open Weight', 'Free Tier'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'together-muse-glimmer-30b',
    name: 'Together: Meta Muse Glimmer 30B',
    shortName: 'Muse Glimmer 30B (Together)',
    providerId: 'together',
    providerName: 'Together AI',
    providerBadgeColor: '#8B5CF6',
    category: 'coding',
    categoryLabel: 'High Speed Cloud',
    description:
      'Meta’s Muse Glimmer 30B on Together serverless inference, with a 131K context. Together names it the replacement for the Llama 3.3 70B Turbo it removes on 2026-10-22.',
    contextWindow: 131072,
    parameterSize: '30B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Together’s named Llama 3.3 replacement',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '$5 Free credit for developer testing on api.together.ai.',
      creditsOnSignup: '$5 Free Credit',
      inputPerMillion: 0.35,
      outputPerMillion: 1.50,
      priceSource: 'publisher',
      source: {
        url: 'https://docs.together.ai/docs/serverless/models',
        authority: 'vendor',
        title: 'Together AI — Serverless models (meta-models/Muse-Glimmer-30B)',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Fast tool calling', 'Batch tasks', 'Streaming chat'],
    recommendedFallbacks: ['gpt-6-luna', 'gemini-3.8-flash'],
    endpointUrl: 'https://api.together.xyz/v1/chat/completions',
    upstreamModelId: 'meta-models/Muse-Glimmer-30B',
    apiFormat: 'openai',
    tags: ['Together', 'Muse Glimmer', 'Open Weight', '131k'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== TOGETHER AI ====================
  {
    id: 'together-llama-3.3-70b',
    // Declared, not derived: `together-` is not one of the hosting prefixes `toUpstreamModelId`
    // strips, so this entry would otherwise normalise to `togetherllama3370b` and stand as its own
    // card beside the Llama 3.3 70B one it belongs to. The model is the same Meta weights, served
    // from a different gateway — which is precisely the choice the family view exists to expose.
    familyId: 'llama-3.3-70b',
    name: 'Together: Meta Llama 3.3 70B Turbo',
    shortName: 'Llama 3.3 Turbo (Together)',
    providerId: 'together',
    providerName: 'Together AI',
    providerBadgeColor: '#8B5CF6',
    category: 'coding',
    categoryLabel: 'High Speed Cloud',
    description:
      'Together AI’s hardware-accelerated turbo inference for Llama 3.3, with a 131k context. Together removed it from serverless inference on 2026-10-22 and names meta-models/Muse-Glimmer-30B as the replacement.',
    contextWindow: 131072,
    parameterSize: '70B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage:
      'Removed from Together serverless inference on 2026-10-22. Replacement: meta-models/Muse-Glimmer-30B. Still available as a dedicated endpoint.',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '$5 Free credit for developer testing on api.together.ai.',
      creditsOnSignup: '$5 Free Credit',
      inputPerMillion: 1.04,
      outputPerMillion: 1.04,
      priceSource: 'publisher',
      source: {
        url: 'https://docs.together.ai/docs/serverless/models',
        authority: 'vendor',
        title: 'Together AI — Serverless models (Llama 3.3 70B Instruct Turbo)',
        readAt: '2026-10-21'
      }
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Fast tool calling', 'Batch tasks', 'Streaming chat'],
    recommendedFallbacks: ['gemini-2.5-flash', 'deepseek-v4-pro'],
    endpointUrl: 'https://api.together.xyz/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Together', 'Turbo', 'Llama 3.3', 'Serverless removal'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== LOCAL OLLAMA ====================
  {
    id: 'ollama-qwen-coder-7b',
    name: 'Ollama: Qwen 2.5 Coder 7B (Local Offline)',
    shortName: 'Qwen 2.5 Coder (Local)',
    providerId: 'ollama',
    providerName: 'Local Ollama / vLLM',
    providerBadgeColor: '#10B981',
    category: 'coding',
    categoryLabel: 'Local Offline Coding',
    description:
      'Runs directly on your Mac or GPU via Ollama. Published in the Ollama library as qwen2.5-coder:7b with a 32K context window. 100% private, zero internet required, zero downtime, infinite requests.',
    contextWindow: 32000,
    parameterSize: '7B Quantized (Q4_K_M)',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · Local Machine (localhost:11434)',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free Forever. Runs on your hardware without subscriptions or cloud fees.',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher'
    },
    // Was `rpm/rpd/tpm: 999999`. The note beside them was already right, but the numbers won:
    // `rateLimitLabel` renders figures when they exist, so the card showed "999999 RPM" instead of
    // the sentence. A sentinel is a fabricated measurement — the honest form of "no limit" is to
    // publish no figure and say why.
    rateLimits: {
      notes: 'No rate limits. Bound only by your local CPU/GPU.'
    },
    bestFor: ['Offline airplane coding', 'Sensitive private enterprise repos', 'Infinite local scripting'],
    recommendedFallbacks: ['together-muse-glimmer-30b', 'deepseek-flash'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Local', 'Ollama', 'Private', 'Offline', '100% Free Forever'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'ollama-deepseek-r1-8b',
    name: 'Ollama: DeepSeek-R1 Distill 8B (Local)',
    shortName: 'DeepSeek-R1 8B (Local)',
    providerId: 'ollama',
    providerName: 'Local Ollama / vLLM',
    providerBadgeColor: '#10B981',
    category: 'reasoning',
    categoryLabel: 'Local Offline Reasoning',
    description:
      'DeepSeek-R1 Distill 8B running locally on Mac Metal / CUDA. Published in the Ollama library as deepseek-r1:8b with a 128K context window. Instant private reasoning without sending code over the wire.',
    contextWindow: 131072,
    parameterSize: '8B Q4_K_M',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · Local GPU/NPU',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free Forever (Local hardware) — Ollama lists local runs on its Free $0 plan.',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher',
      source: {
        url: 'https://ollama.com/library/deepseek-r1',
        authority: 'vendor',
        title: 'Ollama library — deepseek-r1:8b (128K context)',
        readAt: '2026-10-21'
      }
    },
    // Same sentinel as the other two local entries; see the note above.
    rateLimits: {
      notes: 'Runs locally — the only limit is your own hardware.'
    },
    bestFor: ['Local mathematical thinking', 'Offline debugging', 'Privacy'],
    recommendedFallbacks: ['deepseek-v4-pro'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Local', 'DeepSeek-R1', 'Private'],
    openCodeCompatible: true,
    requiresCreditCard: false
  }
];

/**
 * The catalogue as the rest of the app sees it: every curated row has a lifecycle, and retired
 * or deprecated rows carry `status: 'deprecated'` so no status pill can call them operational.
 *
 * The generated intake rows are appended AFTER the curated ones. They are `unverified` rows
 * drafted from registry listings (see `catalogueIntake.ts`), so a model the hand-curated
 * catalogue has not reached yet still reaches the built pages and the assistant index. A curated
 * row always wins the family grouping, because `dedupeOffers` prefers the better-documented
 * offer and a curated row documents more than a registry draft.
 */
export const MODELS_DATA: AIModel[] = applyLifecycles([
  ...CURATED_MODELS,
  ...CATALOGUE_INTAKE.rows.map((row) => row.model)
]);
