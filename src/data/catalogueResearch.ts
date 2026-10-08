import type { ResearchDossier } from '../types/research';

/**
 * Research dossier — what was checked against published sources, and what it said.
 *
 * WRITTEN BY HAND (or by an agent doing real reading), NOT GENERATED. It is reviewed like source
 * because it is a claim about the world, not a reading of a file.
 *
 * `scripts/check-research.mjs` validates it: a `contradicted` verdict must cite at least one
 * vendor or registry source. A finding backed only by blogs, Reddit or YouTube is forced to
 * `unconfirmed`, because those are reports of a specification, not the specification.
 *
 * The entries below were researched on 2026-10-08. The Groq findings are the first real result of
 * this layer, and they are the ones the automated verifier could NOT have found: Groq publishes
 * no keyless registry, so its entries had no confident match and were never compared to anything.
 */
export const RESEARCH_DOSSIER: ResearchDossier = {
  scope:
    'Model and provider claims checked against published sources. Not every entry has been '
    + 'researched yet — see `catalogueSize` for the fraction covered. A model with no finding '
    + 'here has NOT been checked; absence is a gap, not a pass.',
  generatedAt: '2026-10-08T14:30:00.000Z',
  catalogueSize: 29,
  findings: [
    // ── The two dead Groq entries ───────────────────────────────────────────────────────────
    // These are the highest-value findings so far. Both are still advertised by the dashboard
    // with live-looking free-tier terms.
    {
      subject: 'model',
      id: 'groq-deepseek-r1-70b',
      field: 'availability',
      catalogueValue: 'listed as current, 100% Free',
      researchedValue: 'shut down 2025-10-02',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://console.groq.com/docs/deprecations',
          authority: 'vendor',
          title: 'Groq — Deprecations',
          readAt: '2026-10-08',
          quote: 'Shutdown 10/02/25 — deepseek-r1-distill-llama-70b. Replacements: '
               + 'llama-3.3-70b-versatile or openai/gpt-oss-120b.'
        }
      ],
      note:
        'Retired over a year before this dossier was written. The dashboard still lists it with '
        + 'free-tier terms. The catalogue id resolves to Groq\'s deepseek-r1-distill-llama-70b.'
    },
    {
      subject: 'model',
      id: 'groq-llama-3.3-70b',
      field: 'freeTierType',
      catalogueValue: '100% Free',
      researchedValue: 'Enterprise only — removed from the free and developer tiers on 2026-08-16',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://console.groq.com/docs/models',
          authority: 'vendor',
          title: 'Groq — Supported Models',
          readAt: '2026-10-08',
          quote: 'llama-3.3-70b-versatile — Enterprise — ContactSales — ContactSales — '
               + 'context 131,072.'
        },
        {
          url: 'https://console.groq.com/docs/deprecations',
          authority: 'vendor',
          title: 'Groq — Deprecations',
          readAt: '2026-10-08',
          quote: 'Shutdown 08/16/26 — llama-3.3-70b-versatile. Replacements: '
               + 'openai/gpt-oss-120b or qwen/qwen3.6-27b.'
        }
      ],
      note:
        'Two independent vendor pages agree. The model still exists, but only for Enterprise '
        + 'customers — so "100% Free" is wrong, and so is every free-tier figure beside it. '
        + 'The deprecation applies to free and developer tiers; committed-spend Enterprise '
        + 'contracts are unaffected.'
    },

    // ── A provider-level claim that overstates the limit 14x ────────────────────────────────
    {
      subject: 'provider',
      id: 'groq',
      field: 'freeTierSummary',
      catalogueValue: '100% Free Developer Tier (30 RPM / 14,400 Requests per day / 6,000–30,000 TPM)',
      researchedValue:
        'Chat models on the Free plan: 30 RPM, 1,000 RPD, 8K TPM. The 14,400 RPD figure belongs '
        + 'to the llama-prompt-guard-2 classifiers (a 22M/86M safety model), not to any chat model.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://console.groq.com/docs/rate-limits',
          authority: 'vendor',
          title: 'Groq — Rate Limits (Free Plan)',
          readAt: '2026-10-08',
          quote: 'openai/gpt-oss-120b: RPM 30, RPD 1K, TPM 8K. openai/gpt-oss-20b: 30 / 1K / 8K. '
               + 'qwen/qwen3.8-27b: 30 / 1K / 8K. '
               + 'meta-llama/llama-prompt-guard-2-22m: 30 / 14.4K / 15K.'
        }
      ],
      note:
        'The catalogue appears to have taken 14,400 from the row of a safety classifier and '
        + 'applied it to chat models. That is a 14x overstatement of the daily allowance, on the '
        + 'field the Free Quota tab is built on.'
    },

    // ── Context windows: one confirmed wider, one left as registry-only ─────────────────────
    {
      subject: 'model',
      id: 'llama-3.3-70b-nim',
      field: 'contextWindow',
      catalogueValue: '128000',
      researchedValue: '131072',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://console.groq.com/docs/models',
          authority: 'vendor',
          title: 'Groq — Supported Models',
          readAt: '2026-10-08',
          quote: 'llama-3.3-70b-versatile — context window (tokens) 131,072.'
        },
        {
          url: 'https://openrouter.ai/api/v1/models',
          authority: 'registry',
          title: 'OpenRouter registry',
          readAt: '2026-10-08',
          quote: 'meta-llama/llama-3.3-70b-instruct — context_length 131072.'
        }
      ],
      note:
        'A vendor page and a registry independently agree on 131,072, and the catalogue says '
        + '128,000. 128,000 is a common round-number transcription of 131,072 (2^17).'
    },
    {
      subject: 'model',
      id: 'minimax-m3',
      field: 'contextWindow',
      catalogueValue: '245000',
      researchedValue: '1048576',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://openrouter.ai/api/v1/models',
          authority: 'registry',
          title: 'OpenRouter registry',
          readAt: '2026-10-08',
          quote: 'minimax/minimax-m3 — context_length 1048576.'
        },
        {
          url: 'https://contextwindows.dev/models/minimax-m3:free',
          authority: 'secondary',
          title: 'contextwindows.dev',
          readAt: '2026-10-08',
          quote: 'MiniMax M3 has a context window of 1M tokens (1,048,576 tokens).'
        },
        {
          url: 'https://www.powertokens.ai/models/MiniMax-M3',
          authority: 'secondary',
          title: 'PowerTokens',
          readAt: '2026-10-08',
          quote: 'Features a 1M-token context window via MiniMax Sparse Attention (MSA).'
        }
      ],
      note:
        'The registry reading is authoritative for what OpenRouter serves; the two secondary '
        + 'sources agree with it. No vendor page was read, so treat the exact figure as strong '
        + 'but not vendor-confirmed. The catalogue under-reports by roughly 4x.'
    }
  ]
};
