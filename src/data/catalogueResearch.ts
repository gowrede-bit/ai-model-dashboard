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
 *
 * Added 2026-10-27: two Anthropic provider entries, read from Anthropic's own rate-limit and
 * pricing pages. A fifth failure shape — not a dimension quoted as the whole (Groq/Cohere/
 * OpenRouter), not a dimension the vendor omits (DeepSeek/Perplexity/Google), not the wrong unit
 * (xAI), but the right dimensions from a tier scheme the vendor has RETIRED, published without
 * naming a tier. The same file, citing the same URL, is exact on two current Haiku rows and a
 * tenth of the vendor figure on the retired Haiku 3.5 row. The second entry is the dossier's first
 * provider free-tier claim that the vendor page SUPPORTS — the summary is verbatim correct and only
 * the coarse `freeTierStatus: 'none'` beside it is wrong — recorded because a dossier that only
 * ever reports contradictions is not being read carefully. Model coverage still has NOT moved: a
 * provider finding is not a model finding.
 *
 * Also 2026-10-27: the MiniMax provider entry, read from platform.minimax.io/docs/guides/
 * rate-limits — a sixth shape, and the first that is a magnitude error rather than a shape error.
 * Same two dimensions, same unit, same model, wrong on both by 10x (RPM) and 167x (TPM), with an
 * invented third dimension (requests per day) the vendor does not publish. It is also the only
 * curated row whose rate limits had NO cited source: the provider block omits `rateLimitsUrl`
 * because platform.minimaxi.com serves an empty SPA shell — true, but platform.minimax.io is the
 * same vendor and serves the full table. A dead host is not a dead document.
 *
 * Added 2026-10-29: the Cerebras provider entry, read from inference-docs.cerebras.ai/support/
 * rate-limits. A seventh shape, and the first that is not a wrong number at all: the catalogue
 * does not assert a false fact, it admits ignorance — `freeTierStatus: 'unknown'` with the summary
 * "Not established — no free-tier page was read for this provider". The vendor closes that gap in
 * as many words, including a dedicated FAQ line, "Is there a permanently free tier? No." So the
 * claim being contradicted is the ignorance, not a figure: 'unknown' is no longer the honest value,
 * 'trial' is. The same page also publishes the per-model table the provider block omits entirely
 * (it has no `rateLimits` field), so the numbers are recorded here as a gap being FILLED rather
 * than a correction — with the scope limit that the Free Trial rows cover only the two models in
 * Shared Inference, and that limits are enforced per ORGANIZATION, not per key.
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
    + 'the old denominator produced. '
    + 'Added 2026-10-28: FOUR Together AI entries — and the first time this dossier has moved MODEL '
    + 'coverage since it was created, from 4 of 50 to 6 of 50 (12%). Together was picked because it '
    + 'is one of the 41 catalogue models that publish rpm/tpm figures and had never been read. Two '
    + 'model findings and one provider finding are `contradicted`, and the failure shape is new in '
    + 'kind: the catalogue contradicts ITSELF. providersData.ts correctly records Together as '
    + 'freeTierStatus \'none\' with a verbatim quote, while both of its model cards advertise a "$5 '
    + 'Free Credit" and set pricing.freeTier true. Together\'s own credits page settles it — "does '
    + 'not currently offer free trials … minimum $15 credit purchase" — and shows where the error '
    + 'came from: $5 is the minimum SECOND purchase, so the card turns the price of paying into a '
    + 'gift. The fourth entry records the provider-level summary as `confirmed`, deliberately, so '
    + 'that "checked and right" stays distinguishable from "never checked". Rate limits repeat the '
    + 'DeepSeek/Perplexity shape with an extra twist: Together defers to a page for "model-specific '
    + 'rate limits" and that page publishes no RPM/TPM/RPD figure at all, so the cards\' 60 / '
    + '150,000 has no vendor counterpart to be right or wrong about and must be dropped rather than '
    + 'corrected. '
    + 'NOT covered, and not claimed: NVIDIA NIM\'s credits were attempted first and abandoned — '
    + 'build.nvidia.com and docs.api.nvidia.com both serve client-rendered shells with no vendor '
    + 'text to quote, and a finding may not rest on a secondary source. Still unresearched: rate '
    + 'limits and free-tier terms for the remaining ~39 providers, and the ~75 models with no '
    + 'published price anywhere. '
    + 'Added 2026-10-27: two Anthropic provider entries, read from Anthropic\'s own rate-limit and '
    + 'pricing pages — a fifth failure shape, where the dimensions and the unit are both right but '
    + 'the figures come from a tier scheme the vendor retired (numbered Tiers → Start/Build/Scale/'
    + 'Custom) and no row names a tier, so 100 RPM for Haiku 3.5 sits beside the vendor\'s 1,000. '
    + 'The free-tier entry is the first provider claim here that the vendor page SUPPORTS: the '
    + 'summary quotes the pricing FAQ correctly and only the `freeTierStatus: \'none\'` flag beside '
    + 'it is wrong. Coverage is unchanged — these are provider findings, not model findings. '
    + 'Also 2026-10-27: the MiniMax provider entry, read from platform.minimax.io/docs/guides/'
    + 'rate-limits — a sixth shape, a magnitude error rather than a shape error: same dimensions, '
    + 'same unit, same model, but rpm 20 against the vendor\'s 200 and tpm 60,000 against '
    + '10,000,000, plus an rpd figure for a dimension MiniMax does not publish. It is the only '
    + 'curated row whose rate limits had no cited source at all, because the provider block omits '
    + '`rateLimitsUrl` on the ground that platform.minimaxi.com renders no document body — true of '
    + 'that host, false of the vendor. The MiniMax free tier is NOT asserted either way: the '
    + 'vendor\'s pages imply one exists but publish no amount for text models. '
    + 'Added 2026-10-29: the Cerebras provider entry, read from inference-docs.cerebras.ai/support/'
    + 'rate-limits — a seventh shape, and the only one where the catalogue asserted no fact to be '
    + 'wrong about. It said `freeTierStatus: \'unknown\'` and that no free-tier page had been read; '
    + 'the vendor answers the question outright, so the ignorance is what is contradicted. Cerebras '
    + 'publishes a complete per-model Free Trial table (5 RPM, 30K uncached TPM, 90K total TPM, 1M '
    + 'TPH, 1M TPD on the two Shared Inference models) and states in its FAQ that there is NO '
    + 'permanently free tier — the trial is $5 of credits expiring after 30 days and requires a '
    + 'verified payment method, without which the API stays inactive. Coverage is unchanged: '
    + 'Cerebras has no curated model row, so this is a provider finding. ',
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
    },

    // ── Anthropic — a fifth shape: right dimensions, right unit, retired TIER scheme ──────────
    // Read 2026-10-27 from docs.claude.com/en/api/rate-limits, the URL the catalogue's own provider
    // entry already cites as `rateLimitsUrl`. Unlike xAI this is not a unit mismatch, and unlike
    // DeepSeek/Perplexity/Google the vendor does publish the exact dimensions the catalogue uses.
    // The figures are simply from the tier scheme Anthropic retired — and no row names a tier.
    {
      subject: 'provider',
      id: 'anthropic',
      field: 'rateLimits',
      catalogueValue:
        'Per-model rateLimits on the two Claude 3.5 rows, with no tier named on either: '
        + 'claude-3-5-sonnet rpm 50 / tpm 160,000; claude-3-5-haiku rpm 100 / tpm 200,000.',
      researchedValue:
        'Anthropic publishes one table per spend tier — Start / Build / Scale / Custom, plus an '
        + 'Evaluation tier for new organizations — and measures the Messages API in RPM, ITPM and '
        + 'OTPM. On the Start tier every current Claude row is 1,000 RPM, and the only 3.5-era row '
        + 'left is "Claude Haiku 3.5 (retired, except on Claude Models on Google Cloud (Google '
        + 'managed))" at 1,000 RPM / 100,000 ITPM / 20,000 OTPM. Claude 3.5 Sonnet appears in no '
        + 'table at all — the oldest Sonnet row is "Claude Sonnet 4.x", which is itself a combined '
        + 'bucket for Sonnet 4.6 and the deprecated 4.5. So the catalogue\'s 100 RPM for Haiku 3.5 '
        + 'is a tenth of the vendor\'s only published figure, and its 200,000 TPM matches neither '
        + 'the 100,000 ITPM nor the 20,000 OTPM printed beside it. The 50 RPM / 160,000 TPM pair for '
        + 'Sonnet 3.5 has no row to compare against, so it is unfalsifiable rather than wrong. '
        + 'Anthropic also states that limits are set at the ORGANIZATION level with optional tighter '
        + 'per-workspace limits, so an unqualified per-model rpm/tpm is incomplete whatever the '
        + 'numbers are.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.claude.com/en/api/rate-limits',
          authority: 'vendor',
          title: 'Anthropic — Rate limits',
          readAt: '2026-10-27',
          quote: 'The rate limits for the Messages API are measured in requests per minute (RPM), '
               + 'input tokens per minute (ITPM), and output tokens per minute (OTPM) for each model '
               + 'class. … Start tier: Claude Haiku 5.5 — 1,000 / 2,000,000 / 400,000; Claude Haiku '
               + '4.5 — 1,000 / 2,000,000 / 400,000; Claude Haiku 3.5 (retired, except on Claude '
               + 'Models on Google Cloud (Google managed)) — 1,000 / 100,000 / 20,000. … New '
               + 'organizations and organizations with limited usage history may start in the '
               + 'Evaluation tier, with limits below the standard limits shown on this page while '
               + 'account history is established. … Limits are set at the organization level.'
        }
      ],
      note:
        'A fifth failure shape, and the first one that is purely STALE rather than mis-shaped. '
        + 'Groq, Cohere and OpenRouter quoted one dimension of a multi-dimensional limit as the '
        + 'whole; DeepSeek, Perplexity and Google quoted a dimension the vendor never publishes; '
        + 'xAI used the right dimensions in the wrong unit. Anthropic uses the same three dimensions '
        + 'the catalogue does and publishes every one of them — but it renamed its tiers from '
        + 'numbered Tiers to Start/Build/Scale/Custom, and the new Start tier is far more generous '
        + 'than the old Tier 1. The two 3.5 rows were never revisited: 50 and 100 RPM read as '
        + 'Tier-1-era allowances, and neither row states a tier, so a reader cannot tell which '
        + 'scheme a figure came from. The sharpest part is that this is NOT a broken source — the '
        + 'catalogue already cites this exact URL as `rateLimitsUrl`, and its two current rows '
        + '(claude-haiku-4-5 and claude-haiku-5-5) carry rpm 1,000 / tpm 2,000,000 with the note '
        + '"Anthropic publishes output separately (400,000 OTPM)", which matches the vendor table '
        + 'exactly. So the same file, citing the same page, is right about two rows and a tenth of '
        + 'the vendor figure on a third. Also NOT contradicted and worth saying: the OTPM half is '
        + 'handled correctly wherever it is handled at all, and the 200,000 TPM on Haiku 3.5 is not '
        + 'a mislabelled ITPM either — the vendor says 100,000 — so it is a figure with no '
        + 'counterpart, not a misread one. Provider-level rate-limit findings have no maintainer '
        + 'action — the whitelist edits model blocks in modelsData.ts only, and "correct rpm/tpm" '
        + 'is not in it — so this is recorded for review rather than auto-applied. A human edit '
        + 'would also have to decide whether to keep rows for models Anthropic has retired.'
    },

    // ── Anthropic free tier — the one provider free-tier claim that SURVIVES the vendor page ──
    // Read 2026-10-27. Recorded because every other provider free-tier finding in this dossier is
    // a contradiction, and a dossier that only ever says "wrong" is not being read carefully.
    // The summary is verbatim correct; the STATUS FLAG beside it is not.
    {
      subject: 'provider',
      id: 'anthropic',
      field: 'freeTierStatus',
      catalogueValue:
        'freeTierStatus: \'none\', beside a freeTierSummary that says new users receive a small '
        + 'amount of free credits and that no dollar amount is published.',
      researchedValue:
        'Anthropic\'s pricing FAQ answers "Are there free tiers or trials?" with "New users receive '
        + 'a small amount of free credits to test the API. Contact sales for information about '
        + 'extended trials for enterprise evaluation." So credits demonstrably exist, which makes '
        + '\'none\' false. No dollar amount appears on the pricing page, so the summary\'s second '
        + 'half holds too — but the amount being unpublished is not the same as the tier being '
        + 'absent, and \'none\' states the stronger, wrong thing. The rate-limit page adds that new '
        + 'organizations may instead start in an "Evaluation" tier whose limits are lower than the '
        + 'standard table while account history is established — a restricted start, not a free one.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.claude.com/en/docs/about-claude/pricing',
          authority: 'vendor',
          title: 'Anthropic — Pricing (FAQ: "Are there free tiers or trials?")',
          readAt: '2026-10-27',
          quote: 'Are there free tiers or trials? New users receive a small amount of free credits '
               + 'to test the API. Contact sales for information about extended trials for '
               + 'enterprise evaluation.'
        },
        {
          url: 'https://docs.claude.com/en/api/rate-limits',
          authority: 'vendor',
          title: 'Anthropic — Rate limits (Evaluation tier)',
          readAt: '2026-10-27',
          quote: 'New organizations and organizations with limited usage history may start in the '
               + 'Evaluation tier, with limits below the standard limits shown on this page while '
               + 'account history is established.'
        }
      ],
      note:
        'A self-contradiction inside one provider block, and the mirror image of the Google '
        + 'finding. Google published three specific figures under "100% Free Forever" while its own '
        + 'cited page said the figures were not published; Anthropic publishes an accurate sentence '
        + 'about free credits and then flags the tier \'none\' two fields later. The summary is the '
        + 'more carefully written half — it quotes the vendor and correctly declines to invent a '
        + 'dollar amount, which is exactly the discipline this dossier exists to enforce — so what '
        + 'is wrong is the coarse flag a reader is more likely to filter on. \'none\' is not merely '
        + 'understated: it is the one value of the three that asserts absence, and absence is the '
        + 'thing the vendor denies. The honest value is probably \'unknown\' rather than '
        + '\'published\', because \'published\' implies published limits and Anthropic publishes a '
        + 'credit amount nowhere; that is a judgement call for a human, not something to guess, '
        + 'which is why this is recorded rather than changed. No maintainer action exists for a '
        + 'provider-level free-tier field.'
    },

    // ── MiniMax — a sixth shape: right dimensions, values off by an order of magnitude, and a
    // third dimension the vendor does not publish at all. Also: the provider block has NO
    // `rateLimitsUrl`, on the stated ground that the document "did not render a document body" —
    // which is true of platform.minimaxi.com, but a sibling docs host publishes the table openly.
    // Read 2026-10-27 from platform.minimax.io/docs/guides/rate-limits.
    {
      subject: 'provider',
      id: 'minimax',
      field: 'rateLimits',
      catalogueValue:
        'Per-model rateLimits with no cited source on the provider block (it carries no '
        + 'rateLimitsUrl): minimax-m3 rpm 20 / rpd 2,000 / tpm 60,000; minimax-text-01 rpm 10 / '
        + 'rpd 1,000 / tpm 100,000.',
      researchedValue:
        'MiniMax publishes one LLM row. The model cell reads "MiniMax-M3.1-Flash" and '
        + '"MiniMax-M3" on two lines — both models share the same allowance — against RPM 200 and '
        + 'TPM 10,000,000. The table has exactly three columns, Model / RPM / TPM, and therefore '
        + 'publishes NO requests-per-day dimension at all. So the catalogue\'s rpm 20 is a tenth of '
        + 'the vendor figure, its tpm 60,000 is 167x below the vendor\'s 10,000,000, and its rpd '
        + '2,000 has no vendor counterpart to be right or wrong about. minimax-text-01 does not '
        + 'appear in the table — the only LLM rows are M3.1-Flash and M3 — so that row\'s figures '
        + 'are unfalsifiable rather than wrong. MiniMax defines only two dimensions and says so: '
        + '"The rate limits for MiniMax\'s API are divided into two types: RPM and TPM", with TPM '
        + 'counting input + output together.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://platform.minimax.io/docs/guides/rate-limits',
          authority: 'vendor',
          title: 'MiniMax — Rate Limits (API docs)',
          readAt: '2026-10-27',
          quote: 'Rate limits — The rate limits applied to your account depend on the model and '
               + 'interface you use. … LLM: Model / RPM / TPM — MiniMax-M3.1-Flash, MiniMax-M3 — '
               + '200 — 10,000,000. … The rate limits for MiniMax\'s API are divided into two '
               + 'types: RPM and TPM. RPM (Requests Per Minute): The maximum number of requests '
               + 'that can be sent per minute. TPM (Tokens Per Minute): The maximum number of '
               + 'tokens (input + output) that can be processed per minute.'
        }
      ],
      note:
        'A sixth failure shape, and the first that is a magnitude error rather than a shape error. '
        + 'The catalogue uses the same two dimensions MiniMax publishes, in the same unit, on the '
        + 'same model — and is wrong on both by 10x and 167x respectively — then adds a third '
        + 'dimension (rpd) the vendor does not have, which is the DeepSeek/Perplexity/Google shape '
        + 'nested inside it. The TPM gap is the one that matters in practice: 60,000 versus '
        + '10,000,000 is the difference between a reader believing a single 32K-context request is '
        + 'near the minute ceiling and knowing that roughly 300 of them fit. This is also the only '
        + 'curated model row whose rate limits have NO cited source at all — the provider block '
        + 'deliberately omits `rateLimitsUrl`, with the comment "platform.minimaxi.com/document/'
        + 'rate-limit did not render a document body". That observation is correct — the URL '
        + 'returns a 6,475-byte SPA shell with no body — but the conclusion was too broad: '
        + 'platform.minimax.io is the same vendor\'s documentation host and serves the full table. '
        + 'A dead host is not a dead document. Worth a human edit to add `rateLimitsUrl: '
        + 'https://platform.minimax.io/docs/guides/rate-limits` and correct the two rows. NOT '
        + 'asserted either way: the free tier. The catalogue says freeTierStatus \'none\' and '
        + '"no published free signup credit or daily promotional tokens". The rate-limit page says '
        + 'Speech to Text "is available to paid accounts only and is not accessible on the free '
        + 'tier", and the pricing page prices video "beyond free quota" — both imply a free tier of '
        + 'some kind exists — but neither publishes an amount for text models, so the catalogue\'s '
        + 'claim about non-publication is not refuted and no figure can be substituted. Recorded as '
        + 'a lead, not a finding. No maintainer action exists for a provider-level field.'
    },

    // ── Together AI: a free trial that the vendor says does not exist ─────────────────────────
    // The catalogue contradicts ITSELF here, and the vendor settles which side is right. The
    // provider block already says "No free trial … minimum $15 credit purchase"; both of its
    // model cards say the opposite. Read from Together's own credits page, 2026-10-28.
    {
      subject: 'model',
      id: 'together-muse-glimmer-30b',
      field: 'freeTierType',
      catalogueValue: 'Free Trial Credits',
      researchedValue:
        'There is no free credit of any kind. Together states plainly that it offers no free '
        + 'trial and that platform access requires a minimum $15 purchase. The $5 figure the card '
        + 'quotes is the minimum for a SECOND and later top-up, not a signup grant — it is the '
        + 'floor on paying, not free money.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.together.ai/docs/billing-credits',
          authority: 'vendor',
          title: 'Together AI — Credits (billing docs)',
          readAt: '2026-10-28',
          quote: 'Together AI does not currently offer free trials. Access to the Together platform '
               + 'requires a minimum $15 credit purchase. … Together AI is fully prepaid. You need '
               + 'a positive credit balance to use the platform.'
        },
        {
          url: 'https://docs.together.ai/docs/billing-credits',
          authority: 'vendor',
          title: 'Together AI — Credits, "Buy credits"',
          readAt: '2026-10-28',
          quote: 'Enter an amount and confirm. The minimum is $15 for your organization\'s first '
               + 'purchase and $5 after that.'
        }
      ],
      note:
        'A seventh failure shape, and the first that is INTERNAL: the catalogue contradicts itself '
        + 'rather than the vendor. providersData.ts already records Together as freeTierStatus '
        + '"none" with the correct quote ("does not currently offer free trials … minimum $15 '
        + 'credit purchase"), while this model card — same provider, same docs — advertises a $5 '
        + 'free credit and sets pricing.freeTier true. The vendor page supports the provider block '
        + 'and refutes the card. The likely cause is a misreading of "$5 after that": that is the '
        + 'minimum second purchase, so the card turns the price of paying into a gift. Consequence '
        + 'for a reader: the card promises a free way to try the model that does not exist, and '
        + 'the first thing a new account hits is a $15 minimum. No maintainer action exists for '
        + 'freeTierType, so this stays review-only.'
    },
    {
      subject: 'model',
      id: 'together-llama-3.3-70b',
      field: 'freeTierType',
      catalogueValue: 'Free Trial Credits',
      researchedValue:
        'Same as the Muse Glimmer row: no free trial and no signup credit. Together requires a '
        + 'minimum $15 first purchase before the platform can be used at all; $5 is the minimum '
        + 'for later top-ups.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.together.ai/docs/billing-credits',
          authority: 'vendor',
          title: 'Together AI — Credits (billing docs)',
          readAt: '2026-10-28',
          quote: 'Together AI does not currently offer free trials. Access to the Together platform '
               + 'requires a minimum $15 credit purchase.'
        }
      ],
      note:
        'Recorded separately from the Muse Glimmer row because they are separate cards that each '
        + 'make the claim independently — fixing one would leave the other advertising a free '
        + 'trial. This row is additionally the model Together removed from serverless inference on '
        + '2026-10-22, so it is a retired model whose card still offers a free way to run it. The '
        + 'removal itself is already recorded on the card and is not re-asserted here.'
    },

    // ── Together AI: rate limits the vendor does not publish at all ───────────────────────────
    {
      subject: 'provider',
      id: 'together',
      field: 'rateLimits',
      catalogueValue:
        'Per-model rateLimits on both Together entries: rpm 60 / tpm 150,000 '
        + '(together-muse-glimmer-30b and together-llama-3.3-70b).',
      researchedValue:
        'Together publishes no RPM, TPM or RPD figure for serverless inference — not per model, '
        + 'not per account. Its rate-limit page describes limiting as demand-driven and '
        + 'best-effort, returning 429 or 503 under load, and offers provisioned throughput for '
        + 'guarantees. The serverless models page carries no rate-limit column at all and defers '
        + 'to that same page, which contains no numbers.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://docs.together.ai/docs/serverless/rate-limits',
          authority: 'vendor',
          title: 'Together AI — Rate limits',
          readAt: '2026-10-28',
          quote: 'In most cases, you can use Together AI serverless inference without encountering '
               + 'rate limits. Rate limiting may occasionally occur with high request volumes or '
               + 'large bursts of traffic. … When demand is high, Together may limit requests to '
               + 'maintain these performance goals. You may receive a 429 Too Many Requests or 503 '
               + 'Service Unavailable response.'
        },
        {
          url: 'https://docs.together.ai/docs/serverless/models',
          authority: 'vendor',
          title: 'Together AI — Serverless models',
          readAt: '2026-10-28',
          quote: 'For rate limits and pricing, see the Serverless overview. … For model-specific '
               + 'rate limits, see Rate limits.'
        }
      ],
      note:
        'The DeepSeek/Perplexity shape again — a dimension the vendor does not publish — but with '
        + 'a sharper edge: Together points AT a page for "model-specific rate limits" and that '
        + 'page publishes none. Both the models page and the rate-limit page were read in full and '
        + 'contain no RPM/TPM/RPD figure. Worded precisely: the catalogue\'s 60 / 150,000 is not '
        + 'arithmetically refuted by a different vendor number — there is no vendor number to '
        + 'refute it. What the vendor refutes is the PRESENTATION: it models limiting as dynamic '
        + 'and best-effort, while the cards state fixed published allowances. Unlike DeepSeek, '
        + 'where a documented concurrency figure could be substituted, nothing here can be '
        + 'substituted, so the honest fix is to drop the figures rather than replace them. This is '
        + 'a provider-level finding and therefore does not count toward model coverage.'
    },

    // ── The provider block that got it right ──────────────────────────────────────────────────
    {
      subject: 'provider',
      id: 'together',
      field: 'freeTierSummary',
      catalogueValue:
        'freeTierStatus "none": "No free trial: \'Together AI does not currently offer free '
        + 'trials. Access to the Together platform requires a minimum $15 credit purchase\' — $5 '
        + 'for subsequent top-ups."',
      researchedValue:
        'Correct, and verbatim. Together\'s credits page states both halves: no free trials, a '
        + '$15 minimum first purchase, and $5 as the minimum for later purchases. The provider '
        + 'block is the accurate reading; the two model cards are the error.',
      verdict: 'confirmed',
      sources: [
        {
          url: 'https://docs.together.ai/docs/billing-credits',
          authority: 'vendor',
          title: 'Together AI — Credits (billing docs)',
          readAt: '2026-10-28',
          quote: 'Together AI does not currently offer free trials. Access to the Together platform '
               + 'requires a minimum $15 credit purchase. … The minimum is $15 for your '
               + 'organization\'s first purchase and $5 after that.'
        }
      ],
      note:
        'Recorded deliberately as the counterweight to the two contradicted cards above: the same '
        + 'provider, read from the same page, checked and found right. A dossier that only ever '
        + 'files contradictions would imply every claim in the catalogue is wrong, which is not '
        + 'what the reading showed — here the provider-level summary is exact and the per-model '
        + 'copies of it are not. `confirmed` verdicts are ignored by the maintainer (it filters to '
        + '`contradicted`), so this adds no action; it exists so a reader can tell a checked-correct '
        + 'claim from an unchecked one.'
    },

    // ── Cerebras: the catalogue admitted it did not know, and the vendor answers ──────────────
    // Not a wrong figure — an 'unknown' that is no longer true. The page also carries the
    // per-model table the provider block omits, so this entry fills a gap as well as closing one.
    {
      subject: 'provider',
      id: 'cerebras',
      field: 'freeTierStatus',
      catalogueValue: 'Not established — no free-tier page was read for this provider.',
      researchedValue:
        'There is no permanently free tier. New accounts get $5 of free credits, granted only '
        + 'after a verified payment method is added, expiring 30 days after they are granted; '
        + 'without a payment method the Playground and API stay inactive. That Free Trial tier is '
        + 'capped per model — both models in Shared Inference (gpt-oss-120b and qwen-3.8-27b1) '
        + 'run 5 RPM, 30K uncached TPM, 90K total TPM, 1M TPH and 1M TPD — and a first credit '
        + 'purchase moves the account to the Developer tier, which drops the hourly and daily '
        + 'caps entirely. Rate limits are enforced per ORGANIZATION, not per key, and each model '
        + 'carries two independent token buckets: an uncached TPM limit and a total TPM limit set '
        + 'at 3x the uncached one, so cached tokens are free against the primary limit and a 429 '
        + 'names which bucket was exceeded.',
      verdict: 'contradicted',
      sources: [
        {
          url: 'https://inference-docs.cerebras.ai/support/rate-limits',
          authority: 'vendor',
          title: 'Cerebras Inference — Rate Limits (limits by tier, FAQ)',
          readAt: '2026-10-29',
          quote: 'Is there a permanently free tier? No. The Free Trial is time- and credit-bounded: '
               + '$5 in credits that expire 30 days after they are granted. Once your credits are '
               + 'used up or expire, you need to purchase credits (Pay as You Go) to keep using '
               + 'Shared Inference. Cerebras does not currently offer a no-cost tier that renews '
               + 'automatically or a per-model always-free allowance.'
        },
        {
          url: 'https://inference-docs.cerebras.ai/support/rate-limits',
          authority: 'vendor',
          title: 'Cerebras Inference — Free Trial tier table',
          readAt: '2026-10-29',
          quote: 'Free Trial — Model | RPM | Uncached TPM | Total TPM | TPH | TPD: '
               + 'gpt-oss-120b | 5 | 30K | 90K | 1M | 1M; qwen-3.8-27b1 | 5 | 30K | 90K | 1M | 1M. '
               + 'Rate limits apply at the organization level, not the user level, and vary based '
               + 'on the model.'
        }
      ],
      note:
        'A seventh failure shape, and the mildest: the catalogue did not get a number wrong, it '
        + 'said it did not know. `freeTierStatus: \'unknown\'` with "no free-tier page was read for '
        + 'this provider" was true when written (sourcesReadAt 2026-10-15) and is false now — the '
        + 'page exists, is server-rendered, and answers the question in a dedicated FAQ line. So '
        + 'the verdict is contradicted, but what is contradicted is the claim of ignorance: the '
        + 'honest value is \'trial\', not \'none\' and not \'unknown\'. Note the shape of that trial '
        + 'precisely, because "free trial" alone would overstate it — the credits are conditional '
        + 'on adding a verified payment method, and expire in 30 days. '
        + 'The provider block also publishes NO `rateLimits` field at all, so the table above is a '
        + 'gap being filled rather than a correction, which is why it is recorded under this field '
        + 'instead of a `rateLimits` finding that would have no catalogue claim to contradict. Two '
        + 'scope limits, stated so this is not read as wider than it is: the Free Trial figures '
        + 'cover only the two models Cerebras lists in Shared Inference on that page, and the '
        + 'Developer figures (1M uncached TPM / 3M total / 1K RPM for gpt-oss-120b; 150K / 750K / '
        + '300 RPM for qwen-3.8-27b1, the 750K being a temporary raise from 450K) are the paid '
        + 'tier, not a free allowance. Cerebras has no curated model row, so this is a provider '
        + 'finding and does not move model coverage.'
    }
  ]
};
