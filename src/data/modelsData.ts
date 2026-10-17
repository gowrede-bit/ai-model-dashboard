import type { AIModel } from '../types/model';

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

export const MODELS_DATA: AIModel[] = [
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
    recommendedFallbacks: ['nemo-3-ultra', 'gemini-2.5-flash', 'groq-llama-3.3-70b'],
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
    recommendedFallbacks: ['gemini-2.5-flash', 'groq-llama-3.3-70b'],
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
    description: '200K-context Opus generation of late 2025, still active at $5 / $25 per 1M. The API serves it under the dated id claude-opus-4-5-20251101.',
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
    description: '200K-context Haiku generation of October 2025 at $1 / $5 per 1M. Still active, but Anthropic may retire it from 2026-10-15.',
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
    description: 'OpenAI flagship model with native audio, vision, and text processing. High coding performance and structured output reliability.',
    contextWindow: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Global CDN active',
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
      freeTierDescription: 'Free tier on web chat. API is paid ($2.50 / $10.00 per 1M tokens).',
      inputPerMillion: 2.50,
      outputPerMillion: 10.00,
      creditsOnSignup: '$5 Free Trial Credit',
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 500,
      tpm: 300000
    },
    bestFor: ['General coding', 'Multimodal vision QA', 'Enterprise tools'],
    recommendedFallbacks: ['gemini-2.5-flash', 'llama-3.3-70b-nim', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'GPT-4o', 'Multimodal', '128k'],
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
    description: 'Ultra-cheap, high speed model outperforming GPT-3.5 Turbo across all benchmarks with 128k context.',
    contextWindow: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · High throughput',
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
      freeTierDescription: 'Ultra-low cost ($0.15 / $0.60 per 1M tokens).',
      inputPerMillion: 0.15,
      outputPerMillion: 0.60,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000
    },
    bestFor: ['Lightweight classification', 'Chatbots', 'Summarization'],
    recommendedFallbacks: ['gemini-2.5-flash', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'Mini', 'Cheap'],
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
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra', 'gemini-2.5-flash'],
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
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'gemini-2.5-flash'],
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
    recommendedFallbacks: ['groq-llama-3.3-70b', 'together-llama-3.3-70b'],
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
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'gemini-2.5-flash'],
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
    recommendedFallbacks: ['claude-3-5-sonnet', 'nemo-3-ultra'],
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
    description: 'Google’s first hybrid reasoning model: thinking budgets can be turned off for speed or on for depth, over a 1M-token context window with multimodal input. It replaces Gemini 2.0 Flash, which Google shut down on 2026-06-01.',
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
    recommendedFallbacks: ['groq-llama-3.3-70b', 'nemo-3-ultra'],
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
    description: 'Llama 3.3 70B served on Groq LPU hardware. Groq removed this model from its free and developer tiers on 2026-08-16; it remains available to Enterprise contracts only.',
    contextWindow: 131072,
    parameterSize: '70B',
    freeTierType: 'Freemium / Paid',
    status: 'deprecated',
    statusMessage: 'Removed from Groq free and developer tiers on 2026-08-16 — Enterprise contracts only.',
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
      freeTierDescription: 'No free tier — removed from Groq free and developer tiers on 2026-08-16.',
      inputPerMillion: 0.59,
      outputPerMillion: 0.79,
      priceSource: 'publisher'
    },
    // Groq publishes no rate limit for this model: it left the free and developer tiers on
    // 2026-08-16. The 14,400 RPD figure that used to sit here belongs to the
    // llama-prompt-guard-2 classifiers, not to any chat model.
    rateLimits: {},
    bestFor: ['Real-time code autocomplete', 'Instant answers', 'Interactive chat', 'Streaming CLI'],
    recommendedFallbacks: ['llama-3.3-70b-nim', 'gemini-2.5-flash'],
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
    recommendedFallbacks: ['nemo-3-ultra', 'gemini-2.5-flash'],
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
    description: 'The world’s highest benchmarked open coding model. Outperforms GPT-4o on HumanEval, MultiPL-E, and agentic benchmarks.',
    contextWindow: 131072,
    parameterSize: '32B',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · High coding precision',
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
      freeTierDescription: 'Free tier on OpenRouter & 1M free tokens on Alibaba DashScope.',
      inputPerMillion: 0.20,
      outputPerMillion: 0.60,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 30,
      rpd: 2000,
      tpm: 60000
    },
    bestFor: ['Autonomous agents', 'Python & Rust development', 'AST refactoring'],
    recommendedFallbacks: ['llama-3.3-70b-nim', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Qwen', 'Coder', 'Open Weight King', '128k'],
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
    description: 'Qwen’s dedicated reasoning engine competing with OpenAI o1. Explores deep tree search reasoning steps before replying.',
    contextWindow: 32768,
    parameterSize: '32B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Chain-of-thought enabled',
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
      freeTierDescription: 'Free credits on DashScope & HuggingFace inference.',
      inputPerMillion: 0.30,
      outputPerMillion: 0.90,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 20,
      tpm: 50000
    },
    bestFor: ['Mathematical Olympiad problems', 'Logic deduction', 'Complex algorithms'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra'],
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
    description: 'Mistral’s premier 22B coding model supporting 80+ programming languages with fill-in-the-middle (FIM) and 256k context.',
    contextWindow: 256000,
    parameterSize: '22B',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Dedicated code router',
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
      freeTierDescription: 'Free API key on codestral.mistral.ai for developers with daily rate limits.',
      inputPerMillion: 0.30,
      outputPerMillion: 0.90,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 30,
      rpd: 1000,
      tpm: 60000
    },
    bestFor: ['Fill-in-the-middle (FIM)', 'Inline IDE completion', 'Polyglot coding (80+ langs)'],
    recommendedFallbacks: ['qwen-2.5-coder-32b', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://codestral.mistral.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Mistral', 'Codestral', 'FIM', '256k'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'mistral-large-2',
    name: 'Mistral: Mistral Large 2 (123B)',
    shortName: 'Mistral Large 2',
    providerId: 'mistral',
    providerName: 'Mistral AI',
    providerBadgeColor: '#EF4444',
    category: 'reasoning',
    categoryLabel: 'Frontier Multilingual',
    description: 'Flagship 123B parameter model with top-tier reasoning, multilingual proficiency in 10+ languages, and 128k context.',
    contextWindow: 128000,
    parameterSize: '123B Dense',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Enterprise cluster',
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
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      tpm: 120000
    },
    bestFor: ['Complex business logic', 'Multilingual translation', 'System analysis'],
    recommendedFallbacks: ['claude-3-5-sonnet', 'nemo-3-ultra'],
    endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Mistral', 'Large 2', '123B'],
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
    recommendedFallbacks: ['groq-llama-3.3-70b', 'nemo-3-ultra', 'gemini-2.5-flash'],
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
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra'],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'R1', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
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
    description: 'xAI’s flagship frontier model with real-time knowledge synthesis, deep reasoning, and high coding capabilities.',
    contextWindow: 131072,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Low latency',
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
      freeTierDescription: '$25 monthly free credit during developer API public beta.',
      creditsOnSignup: '$25 / month free credits',
      inputPerMillion: 2.00,
      outputPerMillion: 10.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Real-time news & event reasoning', 'Coding', 'Unbiased answers'],
    recommendedFallbacks: ['claude-3-5-sonnet', 'gemini-2.5-flash'],
    endpointUrl: 'https://api.x.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['xAI', 'Grok-2', '$25 Free Credits', 'Real-time'],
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
    description: 'Tsinghua / Zhipu AI’s ultra-fast model offered on a free tier. 128k context window and high bilingual proficiency.',
    contextWindow: 128000,
    parameterSize: '30B MoE',
    freeTierType: '100% Free',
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
      freeTierDescription: '100% Free Forever via direct API. Zero balance required.',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      rpd: 100000,
      tpm: 120000
    },
    bestFor: ['Free continuous pipelines', 'Chatbots', 'Bilingual English/Chinese QA'],
    recommendedFallbacks: ['gemini-2.5-flash', 'groq-llama-3.3-70b'],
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
    description: 'Microsoft’s 14B parameter reasoning model trained on synthetic textbook data. Beats GPT-4-0613 on math and logic benchmarks.',
    contextWindow: 16384,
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
      freeTierDescription: '100% Free on Ollama & Azure Free Tier.',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher'
    },
    // Was `rpm: 999999` — a sentinel standing in for "unlimited". It rendered as a published
    // figure, so the reader saw a rate limit that no source states. Ollama is local software: the
    // limit is the machine, which is a note rather than a number.
    rateLimits: {
      notes: 'Runs locally — the only limit is your own hardware.'
    },
    bestFor: ['Edge devices', 'Math & logic queries', 'Local private execution'],
    recommendedFallbacks: ['qwen-2.5-coder-32b', 'groq-deepseek-r1-70b'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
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
    description: 'Powered by Llama 3.1 405B with real-time Google/Bing web search, live citations, and fact verification.',
    contextWindow: 127072,
    parameterSize: '405B + Search Index',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Live Web Grounding active',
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
      freeTierDescription: 'Paid search API ($5.00 / $5.00 per 1M tokens + $5/1k searches).',
      inputPerMillion: 5.00,
      outputPerMillion: 5.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 50,
      tpm: 100000
    },
    bestFor: ['Real-time documentation lookups', 'Live news retrieval', 'Verified citations'],
    recommendedFallbacks: ['gemini-2.5-flash'],
    endpointUrl: 'https://api.perplexity.ai/chat/completions',
    apiFormat: 'openai',
    tags: ['Perplexity', 'Sonar', 'Web Search', 'Live Citations'],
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
    description: 'Amazon’s most capable multimodal model for complex reasoning, document processing, and enterprise code.',
    contextWindow: 300000,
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
      freeTierDescription: 'AWS Free Tier credits applicable.',
      inputPerMillion: 0.80,
      outputPerMillion: 3.20,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      tpm: 120000
    },
    bestFor: ['Enterprise AWS workflows', 'Document processing', 'Multimodal analysis'],
    recommendedFallbacks: ['gemini-2.5-flash', 'claude-3-5-sonnet'],
    endpointUrl: 'https://bedrock-runtime.us-east-1.amazonaws.com',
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
      freeTierDescription: 'Free Trial API key for testing with 5 RPM and 1,000 calls/month.',
      inputPerMillion: 2.50,
      outputPerMillion: 10.00,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 5,
      rpd: 1000,
      tpm: 20000
    },
    bestFor: ['Retrieval Augmented Generation (RAG)', 'Citations', 'Multi-step tool calling'],
    recommendedFallbacks: ['gemini-2.5-flash', 'llama-3.3-70b-nim'],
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
    description: 'High-capability foundational model by MiniMax. Features powerful Chinese-English bilingual understanding, structured logic, and character roleplay.',
    // The OpenRouter registry publishes 1,048,576 for minimax/minimax-m3. The old 245,000
    // under-reported it by roughly 4x.
    contextWindow: 1048576,
    parameterSize: '230B-MoE',
    freeTierType: 'Free Daily Quota',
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
      freeTier: true,
      freeTierDescription: 'Free developer tier upon signup with daily promotional tokens & low entry barrier.',
      creditsOnSignup: 'Free developer test credits ($5 equivalent)',
      inputPerMillion: 0.20,
      outputPerMillion: 0.60,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 20,
      rpd: 2000,
      tpm: 60000
    },
    bestFor: ['Large context summarization', 'Multilingual translation', 'Character dialogue', 'Creative writing'],
    recommendedFallbacks: ['gemini-2.5-flash', 'groq-llama-3.3-70b'],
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
    description: 'Frontier 1 Million+ context window model designed for digesting massive codebases, entire books, and deep multi-document reasoning.',
    contextWindow: 1000000,
    parameterSize: '456B-MoE',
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
      freeTierDescription: 'Promotional free quota for developer testing.',
      inputPerMillion: 0.50,
      outputPerMillion: 1.50,
      priceSource: 'publisher'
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
    description: 'Together AI’s hardware-accelerated turbo inference for Llama 3.3 with 128k context.',
    contextWindow: 128000,
    parameterSize: '70B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Dedicated throughput',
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
      inputPerMillion: 0.88,
      outputPerMillion: 0.88,
      priceSource: 'publisher'
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Fast tool calling', 'Batch tasks', 'Streaming chat'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'llama-3.3-70b-nim'],
    endpointUrl: 'https://api.together.xyz/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Together', 'Turbo', 'Llama 3.3'],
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
    description: 'Runs directly on your Mac or GPU via Ollama. 100% private, zero internet required, zero downtime, infinite requests.',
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
    recommendedFallbacks: ['groq-llama-3.3-70b', 'qwen-2.5-coder-32b'],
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
    description: 'DeepSeek-R1 Distill 8B running locally on Mac Metal / CUDA. Instant private reasoning without sending code over the wire.',
    contextWindow: 32000,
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
      freeTierDescription: '100% Free Forever (Local hardware).',
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher'
    },
    // Same sentinel as the other two local entries; see the note above.
    rateLimits: {
      notes: 'Runs locally — the only limit is your own hardware.'
    },
    bestFor: ['Local mathematical thinking', 'Offline debugging', 'Privacy'],
    recommendedFallbacks: ['groq-deepseek-r1-70b'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Local', 'DeepSeek-R1', 'Private'],
    openCodeCompatible: true,
    requiresCreditCard: false
  }
];
