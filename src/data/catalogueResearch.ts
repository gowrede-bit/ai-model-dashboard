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
 *
 * Added 2026-10-09: the Cohere provider entry, read from Cohere's own rate-limit page. Rate limits
 * and free-tier terms are the documented remaining gap — they are per-PROVIDER facts that no
 * registry publishes, so they can only ever be filled in from vendor documentation, by hand.
 *
 * Added 2026-10-10: the OpenRouter provider entry, read from OpenRouter's own limits page. Same
 * class of fact as Cohere's, and the same failure shape: the summary quotes one dimension of a
 * multi-dimensional limit as though it were the whole limit.
 *
 * Added 2026-10-11: the DeepSeek provider entry, read from DeepSeek's own Rate Limit and Pricing
 * pages. Same per-provider class of fact again, but a different failure shape: the catalogue
 * publishes RPM/RPD/TPM for two DeepSeek models, while DeepSeek documents per-account CONCURRENCY
 * and no request-rate figures at all.
 *
 * Added 2026-10-13: the Perplexity provider entry, read from Perplexity's own rate-limit page. The
 * DeepSeek shape again — the catalogue publishes a per-model RPM/TPM pair, and the vendor's page
 * states in as many words that there is no per-model requests-per-minute limit, expressing every
 * figure as organization-level QPS or query units per second instead.
 *
 * Added 2026-10-17: the Google AI Studio provider entry, read from Google's own rate-limit page.
 * The DeepSeek/Perplexity shape a third time, but with the sharpest internal contradiction yet: the
 * provider block's own `rateLimitsUrl` comment says the page is "authoritative for the *negative*",
 * and the very next field publishes three specific figures as though they were the page's.
 *
 * Added 2026-10-26: the xAI provider entry, read from xAI's own rate-limit page — a fourth shape:
 * the vendor DOES publish per-model figures, but in RPS and TPM, never RPM, and the model the
 * catalogue hangs them on (Grok-2) is no longer in the table. Also on 2026-10-26: `catalogueSize`
 * corrected 29 → 50, because the catalogue grew and a stale denominator flattered the coverage
 * figure (4 of 29 = 14% reported; 4 of 50 = 8% actual). Coverage went DOWN, which is the point.
 */
export const RESEARCH_DOSSIER: ResearchDossier = {
  scope:
    'Model and provider claims checked against published sources. Not every entry has been '
    + 'researched yet — see `catalogueSize` for the fraction covered. A model with no finding '
    + 'here has NOT been checked; absence is a gap, not a pass. '
    + 'The first six findings below were re-verified against the same vendor pages on 2026-10-09 '
    + 'and the catalogue was corrected in the same pass; each note records what changed. '
    + 'Added 2026-10-10: the OpenRouter provider entry, read from OpenRouter\'s own limits page. '
    + 'Added 2026-10-11: the DeepSeek provider entry, read from DeepSeek\'s own Rate Limit and '
    + 'Pricing pages — DeepSeek documents concurrency, not RPM/TPM, so the catalogue\'s per-minute '
    + 'figures for its two models have no vendor counterpart. '
    + 'Added 2026-10-13: the Perplexity provider entry, read from Perplexity\'s own rate-limit page '
    + '— it states there is no per-model requests-per-minute limit, so the catalogue\'s per-model '
    + 'rpm/tpm pair for sonar-huge-online has no vendor counterpart either. '
    + 'Added 2026-10-17: the Google AI Studio provider entry, read from Google\'s own rate-limit '
    + 'page — it publishes no per-model free-tier figures at all and defers to AI Studio, so the '
    + 'catalogue\'s "15 RPM / 1,000,000 TPM / 1,500 RPD" has no vendor source to check it against. '
    + 'Added 2026-10-26: the xAI provider entry, read from xAI\'s own rate-limit page — the vendor '
    + 'publishes RPS and TPM per model and never RPM, and the Grok-2 row the catalogue attaches them '
    + 'to is no longer listed upstream. '
    + 'Model coverage has NOT moved — a provider finding is not a model finding. `catalogueSize` was '
    + 'corrected 29 → 50 on 2026-10-26 (the catalogue grew); coverage is 4 of 50 = 8%, not the 14% '
    + 'the old denominator produced. ',
  generatedAt: '2026-10-08T14:30:00.000Z',
  catalogueSize: 50,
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
        + 'free-tier terms. The catalogue id resolves to Groq\'s deepseek-r1-distill-llama-70b. '
        + 'FIXED 2026-10-09: the entry is now marked deprecated, carries the shutdown date as its '
        + 'status message, and publishes no free-tier or rate-limit figures.'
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
        +         'The deprecation applies to free and developer tiers; committed-spend Enterprise '
        + 'contracts are unaffected. '
        + 'FIXED 2026-10-09: freeTierType is now Freemium / Paid, status is deprecated, and the '
        + 'context window was corrected to 131,072 on the same pass.'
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
        + 'field the Free Quota tab is built on. '
        + 'FIXED 2026-10-09: the provider summary now reads 30 RPM / 1,000 RPD / 8,000 TPM, and '
        + 'the two Groq model entries no longer publish the 14,400 figure.'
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
        + '128,000. 128,000 is a common round-number transcription of 131,072 (2^17). '
        + 'FIXED 2026-10-09: contextWindow is now 131,072.'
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
        +         'sources agree with it. No vendor page was read, so treat the exact figure as strong '
        + 'but not vendor-confirmed. The catalogue under-reports by roughly 4x. '
        + 'FIXED 2026-10-09: contextWindow is now 1,048,576, taken from the registry reading.'
    },

    // ── Provider rate limits / free tier — the gap no registry covers ───────────────────────
    // Read 2026-10-09 from Cohere's own rate-limit page. This is the per-provider class of fact
    // the verifier structurally cannot reach: no registry publishes rate limits, so the field
    // has no machine-readable source at all. It has to be read from vendor documentation.
    {
      subject: 'provider',
      id: 'cohere',
      field: 'freeTierSummary',
      catalogueValue:
        'Free Trial key with 1000 calls/month and 5 RPM for non-production developer prototyping.',
      researchedValue:
        'Trial keys are limited to 1,000 API calls a month — that part matches. But the trial '
        + 'Chat limit is 20 requests/min (Command R, Command R+, Command R7B, Command A), not '
        + '5 RPM. The 5-per-minute figure belongs to non-chat endpoints: Embed (Images) 5 inputs '
        + '/ min, EmbedJob 5 req / min, Audio Transcriptions 5 req / min.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.cohere.com/docs/rate-limits',
          authority: 'vendor',
          title: 'Cohere — Different Types of API Keys and Rate Limits',
          readAt: '2026-10-09',
          quote: 'Trial keys (and prod keys on newer Chat model variants) are limited to 1,000 '
               + 'API calls a month. … Command R+ 20 req / min … Command R 20 req / min … '
               + 'Audio Transcriptions 5 req / min … Embed (Images) 5 inputs / min … '
               + 'EmbedJob 5 req / min.'
        }
      ],
      note:
        'Same failure shape as the Groq finding — an endpoint-specific figure lifted onto chat — '
        + 'but this one errs the other way: the catalogue tells developers they may make 5 '
        + 'requests a minute when the trial Chat limit is 20, so it under-states the allowance by '
        + '4x. The monthly cap is correct. The maintainer has no action for a provider-level '
        +         'free-tier field (its whitelist edits model blocks in modelsData.ts only), so this '
        + 'finding is recorded for review rather than auto-applied. '
        + 'FIXED 2026-10-09: the provider summary now reads 1,000 calls/month with 20 req/min for '
        + 'trial Chat models, and names the endpoints the 5-per-minute figure actually covers.'
    },

    // ── OpenRouter — the same class of fact, and the same failure shape ──────────────────────
    // Read 2026-10-10 from OpenRouter's own limits page. OpenRouter's documentation is the only
    // authority for OpenRouter's limits: it is a registry for what OTHER services serve, but no
    // registry publishes OpenRouter's own free-model caps.
    {
      subject: 'provider',
      id: 'openrouter',
      field: 'freeTierSummary',
      catalogueValue:
        'Dedicated `:free` models (DeepSeek-R1, Llama 3.3, Qwen 2.5 Coder) at 20 RPM with zero '
        + 'balance.',
      researchedValue:
        'The 20 requests/min figure is correct, but it is only one of two limits. OpenRouter also '
        + 'caps free-model requests per DAY, and the daily ceiling is the one that actually binds: '
        + '50 requests/day while an account has purchased fewer than 10 credits (all time), rising '
        + 'to 1,000/day once it has purchased at least 10 (granted from 9 credits, to absorb '
        + 'rounding and top-up fees). The summary names no daily cap, so it reads as 20 requests/min '
        + 'without end. "Zero balance" is also the boundary rather than a safe state: a NEGATIVE '
        + 'credit balance returns 402 even for free models.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://openrouter.ai/docs/api-reference/limits',
          authority: 'vendor',
          title: 'OpenRouter — Limits: Credit Limits and Rate Limits',
          readAt: '2026-10-10',
          quote: 'If you\'re using a free model variant (with an ID ending in `:free`), the '
               + 'following limits apply: Credits purchased (all time) / Requests per minute / '
               + 'Requests per day — Less than 10: 20 / 50 · At least 10: 20 / 1000. … If your '
               + 'account has a negative credit balance, you may see `402` errors, including for '
               + 'free models.'
        }
      ],
      note:
        'Same failure shape as the Groq and Cohere findings — one dimension of a '
        + 'multi-dimensional limit published as though it were the whole limit — but here the '
        + 'direction is over-generous rather than restrictive: the per-minute figure is accurate, '
        + 'and the omitted per-day ceiling is the one that stops you. A reader who takes 20 '
        + 'requests/min as the whole allowance has no reason to expect a wall at 50 requests. '
        + 'Provider-level free-tier fields have no maintainer action (the whitelist edits model '
        + 'blocks in modelsData.ts only), so this is recorded for review rather than auto-applied. '
        + 'One separate inconsistency, verifiable in this repo rather than at the source: the three '
        + 'models named in the summary are no longer curated free listings — the catalogue '
        + 'changelog for 2026-10-09 records openrouter-deepseek-r1-free, '
        + 'openrouter-llama-3.3-70b-free and openrouter-qwen-coder-free as removed.'
    },

    // ── DeepSeek — the catalogue publishes a limit the vendor does not ──────────────────────
    // Read 2026-10-11 from DeepSeek's own Rate Limit and Pricing pages. DeepSeek documents its
    // account-level limit as CONCURRENCY (simultaneous in-flight requests), not requests per
    // minute — a different unit from every other provider summary, and one the catalogue's own
    // DeepSeek model entries do not use.
    {
      subject: 'provider',
      id: 'deepseek',
      field: 'rateLimits',
      catalogueValue:
        'Per-model RPM / RPD / TPM: deepseek-v3-direct 60 / 10,000 / 120,000; '
        + 'deepseek-r1-direct 30 / (none) / 60,000.',
      researchedValue:
        'DeepSeek publishes no RPM, RPD or TPM figure for its API. Its own "Rate Limit & '
        + 'Isolation" page defines the account-level limit as CONCURRENCY — simultaneous in-flight '
        + 'requests — of 2,500 for deepseek-flash and 500 for deepseek-v4-pro, returning HTTP 429 '
        + 'once the concurrency limit is exceeded. Concurrency is counted per account, regardless '
        + 'of which API key is used.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://api-docs.deepseek.com/quick_start/rate_limit',
          authority: 'vendor',
          title: 'DeepSeek — Rate Limit & Isolation',
          readAt: '2026-10-11',
          quote: 'For each account, the concurrency limits for different DeepSeek API models are '
               + 'shown in the table below. … deepseek-flash 2500 · deepseek-v4-pro 500 … when the '
               + 'concurrency limit is exceeded, you will receive an HTTP 429 error code.'
        },
        {
          url: 'https://api-docs.deepseek.com/quick_start/pricing',
          authority: 'vendor',
          title: 'DeepSeek — Models & Pricing',
          readAt: '2026-10-11',
          quote: 'Concurrency Limit: deepseek-flash 2500 · deepseek-v4-pro 500. … the corresponding '
               + 'fees will be directly deducted from your topped-up balance or granted balance.'
        }
      ],
      note:
        'A different failure shape from the Groq, Cohere and OpenRouter findings. Those quoted one '
        + 'dimension of a multi-dimensional limit as though it were the whole limit; this one '
        + 'quotes a dimension the vendor does not publish at all. DeepSeek\'s documented constraint '
        + 'is a count of simultaneous connections, and it differs 5x between its two models (2,500 '
        + 'vs 500), while the catalogue publishes per-minute / per-day / per-token request counts '
        + 'that appear on no DeepSeek page. The provider entry in providersData.ts already carries '
        + 'a comment saying DeepSeek "publishes per-account *concurrency*, not RPM/TPM" — so the '
        + 'two model entries\' rpm/rpd/tpm figures contradict the catalogue\'s own note. A reader '
        + 'budgeting against "60 RPM" is budgeting against a limit the provider never published, '
        + 'while the one that will actually return 429 (500 concurrent) is invisible. '
        + 'Separately, the free-tier claim ("5 Million free tokens for all new developer accounts") '
        + 'is NOT confirmed by the vendor: the pricing page refers to a "granted balance" but '
        + 'publishes no amount, so the 5-million figure has no vendor source. Recorded, not '
        + 'asserted — it was not separately re-verified.'
    },

    // ── Perplexity — the DeepSeek shape again: a limit the vendor does not publish ───────────
    // Read 2026-10-13 from Perplexity's own rate-limit page. The page is the one the catalogue's
    // own provider entry already cites as `rateLimitsUrl`, and that entry carries an honest
    // comment — "Publishes QPS per usage tier, not RPM/TPM". The per-MODEL entry does not: it
    // still publishes rpm/tpm. So here the model block contradicts the catalogue's own note.
    {
      subject: 'provider',
      id: 'perplexity',
      field: 'rateLimits',
      catalogueValue:
        'Per-model rateLimits on the curated Perplexity model sonar-huge-online: '
        + 'rpm 50, tpm 100,000.',
      researchedValue:
        'Perplexity publishes no per-model RPM or TPM figure. Its rate-limit page states outright '
        + 'that there is "no separate per-model requests-per-minute limit", and expresses every '
        + 'limit as an organization-level QPS allowance by tier — Tier 0 1 QPS, Tier 1 3 QPS, Tier 2 '
        + '8 QPS, Tier 3 17 QPS, Tier 4 and Tier 5 33 QPS — on a rolling one-second window shared '
        + 'across models and API keys. The Search API has its own limit that is "independent of your '
        + 'usage tier": 50 QUERY UNITS per second, with 50 query units of burst — query units, not '
        + 'requests, and per second, not per minute. The only tier ladder the page publishes is a '
        + 'spend ladder: Tier 0 is "$0 / New accounts, limited access", rising to Tier 5 at '
        + '"$5,000+", and "Tiers are based on cumulative purchases across your account lifetime, not '
        + 'current balance."',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.perplexity.ai/docs/admin/rate-limits-usage-tiers',
          authority: 'vendor',
          title: 'Perplexity — Rate Limits & Usage Tiers',
          readAt: '2026-10-13',
          quote: 'The standard Agent API request-count limit applies per API organization. Requests '
               + 'to the Responses API share this limit across models and API keys in the '
               + 'organization. There is no separate per-model requests-per-minute limit. … Tier / '
               + 'QPS (Queries per Second): Tier 0 1 QPS … Tier 5 33 QPS. … POST /search — 50 query '
               + 'units per second, burst capacity 50 query units. … Tiers are based on cumulative '
               + 'purchases across your account lifetime, not current balance.'
        }
      ],
      note:
        'The same failure shape as the DeepSeek finding: not a dimension quoted as the whole '
        + 'limit, but a dimension the vendor does not publish at all. Perplexity\'s documented unit '
        + 'is queries per second, per ORGANIZATION, and its page says a per-model per-minute limit '
        + 'does not exist; the catalogue nonetheless publishes rpm 50 / tpm 100,000 against a '
        + 'single model. The provider block in providersData.ts already says so in a comment '
        + '("Publishes QPS per usage tier, not RPM/TPM"), so the model block contradicts the '
        + 'catalogue\'s own note — the same internal inconsistency the DeepSeek finding records. '
        + 'A hypothesis a human should check rather than a claim: the Search API\'s "50 query units '
        + 'per second" is the only 50 on the page, and it is tempting to read the catalogue\'s '
        + '"rpm 50" as that figure re-expressed as 50 requests per minute — one second mistaken for '
        + 'one minute, and query units for requests. Nothing in the catalogue says this, so it is '
        + 'recorded as a lead, not asserted. Provider-level rate-limit findings have no maintainer '
        + 'action (the whitelist edits model blocks in modelsData.ts only). The separate '
        + 'free-tier claim on this provider ("$5 free credit for Perplexity Pro subscribers each '
        + 'month") was NOT re-verified in this pass and is not asserted either way.'
    },

    // ── Google AI Studio — the same shape again, and the sharpest self-contradiction ─────────
    // Read 2026-10-17. Google's rate-limit page defines RPM/TPM/RPD, then declines to publish any
    // per-model figure: "Rate limits depend on a variety of factors (such as your usage tier) and
    // can be viewed in Google AI Studio." The catalogue's own `rateLimitsUrl` comment (line ~29 of
    // providersData.ts) says exactly this — and then `freeTierSummary` three lines later publishes
    // three specific numbers under "100% Free Forever".
    {
      subject: 'provider',
      id: 'google',
      field: 'freeTierSummary',
      catalogueValue:
        '15 RPM, 1,000,000 TPM, and 1,500 Requests/Day 100% Free Forever (No credit card needed).',
      researchedValue:
        'Google publishes no per-model free-tier RPM/TPM/RPD figures in its documentation. Its '
        + 'rate-limit page defines the three dimensions, then states that limits "depend on a variety '
        + 'of factors (such as your usage tier) and can be viewed in Google AI Studio", and that '
        + '"Specified rate limits are not guaranteed and actual capacity may vary." The page also '
        + 'states limits are "applied per project, not per API key", that RPD quotas reset at '
        + 'midnight Pacific time, and that the Free tier qualifies via an "Active project or free '
        + 'trial" with no billing account required — which is the one part of the catalogue claim the '
        + 'page does support.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://ai.google.dev/gemini-api/docs/rate-limits',
          authority: 'vendor',
          title: 'Google — Gemini API Rate limits',
          readAt: '2026-10-17',
          quote: 'Rate limits depend on a variety of factors (such as your usage tier) and can be '
               + 'viewed in Google AI Studio. As your tier and account status change over time, your '
               + 'rate limits will automatically update. … Specified rate limits are not guaranteed '
               + 'and actual capacity may vary. … Rate limits are applied per project, not per API '
               + 'key. Requests per day (RPD) quotas reset at midnight Pacific time. … Usage tier / '
               + 'Qualification: Free — Active project or free trial. Tier 1 — Set up and link an '
               + 'active billing account.'
        }
      ],
      note:
        'The DeepSeek and Perplexity shape a third time — a dimension the vendor does not publish — '
        + 'but here the contradiction is internal to the catalogue rather than only against the '
        + 'vendor. `providersData.ts` cites this exact URL as `rateLimitsUrl` and annotates it '
        + '"authoritative for the *negative*: … the figures are only visible per-project in AI '
        + 'Studio", then the next field publishes 15 RPM / 1,000,000 TPM / 1,500 RPD as though the '
        + 'page had said so. What is contradicted is the claim to publication, and the word '
        + '"Forever": Google calls the tier Free and qualifies it by an active project, but states '
        + 'outright that the limits are not guaranteed and update automatically as tier and account '
        + 'status change. What is NOT contradicted is the "No credit card needed" half — the page '
        + 'puts Free at "Active project or free trial" with no billing account, so that part holds. '
        + 'The three figures themselves were not disproven and may be correct for a particular '
        + 'model in a particular project; no Google page can confirm or refute them, which is the '
        + 'point. Recorded as a lead, not a claim: the trio looks like a blend of two different '
        + 'models\' rows (Flash-Lite-class RPM with a Pro-class TPM), and a human with an AI Studio '
        + 'account could settle it in a minute. Provider-level free-tier fields have no maintainer '
        + 'action — the whitelist edits model blocks in modelsData.ts only — so this is recorded for '
        + 'review rather than auto-applied.'
    },

    // ── xAI — a fourth shape: the right dimension, the wrong unit, and a row the vendor dropped ──
    // Read 2026-10-26 from docs.x.ai/developers/rate-limits, the URL the catalogue's own provider
    // entry already cites as `rateLimitsUrl`. Unlike DeepSeek/Perplexity/Google, xAI DOES publish
    // per-model figures — so this is not "the vendor publishes nothing". It is "the vendor publishes
    // RPS and TPM, never RPM", plus a model row that no longer exists upstream.
    {
      subject: 'provider',
      id: 'xai',
      field: 'rateLimits',
      catalogueValue:
        'Per-model rateLimits on the curated Grok-2 row: rpm 60, tpm 150,000.',
      researchedValue:
        'xAI publishes no RPM figure on any page. Its rate-limit page states every limit as RPS and '
        + 'TPM per model across five spend tiers, and gives the minute relationship only as prose: '
        + '"Your per-second limit is derived from your per-minute request budget (RPM / 48, with a '
        + 'minimum of 2)". Grok-2 does not appear in the table at all — the page lists grok-4.7, '
        + 'grok-4.6, grok-4.5, grok-4.3, the two grok-4.20-0309 variants, grok-4.20-multi-agent-0309, '
        + 'grok-build-0.1, six grok-imagine image/video models and the voice/audio endpoints. For the '
        + 'models it does list, the Tier 0 allowance is far wider than 60 RPM: grok-4.7 is 150 RPS / '
        + '50M TPM at $0 spend, rising to 500 RPS / 100M TPM at Tier 4. Limits are per TEAM, not per '
        + 'API key ("Every xAI API team has per-model rate limits … These limits scale with your '
        + 'team\'s tier"). Tiers are cumulative spend since 2026-01-01, never downgrade, and run '
        + '$0 / $50 / $250 / $1,000 / $5,000 with Enterprise on request.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.x.ai/developers/rate-limits',
          authority: 'vendor',
          title: 'xAI — Rate Limits',
          readAt: '2026-10-26',
          quote: 'Every xAI API team has per-model rate limits … These limits scale with your team\'s '
               + 'tier. … Your per-second limit is derived from your per-minute request budget '
               + '(RPM / 48, with a minimum of 2): you cannot spend a full minute\'s requests in a '
               + 'single second, which protects the API from sudden bursts. … grok-4.7 — RPS '
               + '150/172/208/312/500, TPM 50M/53M/60M/74M/100M. … Tier 0 $0 (default), Tier 1 $50, '
               + 'Tier 2 $250, Tier 3 $1,000, Tier 4 $5,000.'
        }
      ],
      note:
        'A fourth failure shape, and the mildest of the four. Groq, Cohere and OpenRouter quoted one '
        + 'dimension of a multi-dimensional limit as the whole; DeepSeek, Perplexity and Google quoted '
        + 'a dimension the vendor does not publish at all. xAI publishes the same two dimensions the '
        + 'catalogue does — but in RPS, and the catalogue files it as RPM. Two things follow. First, '
        + 'the unit is not merely mislabelled: 60 RPM is 1 RPS by xAI\'s own formula, while the '
        + 'vendor\'s actual Tier 0 floor for a current model is 150 RPS, so a reader budgeting on the '
        + 'catalogue figure is budgeting roughly 150x low on the rate dimension. Second, the row it '
        + 'is attached to is retired upstream — the catalogue\'s own provider description already '
        + 'says xAI "no longer lists" Grok-2 and has published no shutdown date, so a per-model limit '
        + 'for it cannot be sourced from the current page at all, and the 150,000 TPM figure is '
        + 'unfalsifiable rather than wrong. NOT contradicted, and worth saying because the other six '
        + 'provider findings do contradict theirs: the `freeTierSummary` holds. The vendor does '
        + 'publish no free credits, and the $0/$50/$250/$1,000/$5,000 ladder the summary quotes is '
        + 'verbatim correct; the page adds only that the spend is cumulative since 2026-01-01 and that '
        + 'tiers never downgrade. Provider-level rate-limit findings have no maintainer action — the '
        + 'whitelist edits model blocks in modelsData.ts only — so this is recorded for review.'
    }
  ]
};
