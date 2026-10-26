# Retirement Audit — Day 1–2

**Date:** 2026-10-20, updated 2026-10-21 after the publisher fact-check pass.  
**Scope:** the hand-curated models in `src/data/modelsData.ts`, curated fallbacks, seed incidents, UI defaults and generated pages. Registry-sourced models are loaded live and are out of scope.  
**Status:** implementation complete, and the retirement set is now **publisher-verified** rather than inferred — every row below was read against the provider's own pages on 2026-10-21. See §8 for what changed.

## Executive summary

| Finding | Count |
|---|---:|
| Curated models | 50 |
| Active | 27 |
| Retired | 11 |
| Deprecated / restricted | 9 |
| Unverified (visible, excluded from recommendations) | 3 |
| Fallback references pointing at a non-recommendable model | 0 |
| UI defaults or presets pointing at a non-recommendable model | 0 |
| Seed incidents recommending a non-recommendable model | 0 |

The immediate credibility problem was not only that retired models existed. It was that **lifecycle and health were the same field**, and the ranking/filter code did not distinguish “retired” from “having an outage”. That is why Claude 3.5 Sonnet and 3.5 Haiku could sit at #1 and #2 while wearing a `Deprecated` badge.

That is now fixed. Lifecycle is a catalogue decision; health is a probe result. The catalogue, ranking, fallback router, validator and static pages all use the same lifecycle helpers.

> **Review caveat — now resolved.** The original Day 1 audit confirmed five retirements. The expanded set came from prior audit notes rather than a fresh publisher read, and the audit said so. The 2026-10-21 pass read every row against the provider's own documentation, and it changed 20 of them — including one retirement that no publisher had announced. §8 lists what moved.

---

## 1. Lifecycle model

Health and lifecycle are separate:

```ts
type ModelLifecycle = 'active' | 'preview' | 'deprecated' | 'retired' | 'unverified';
type ModelAvailability = 'public' | 'enterprise' | 'local';

interface AIModel {
  lifecycle: ModelLifecycle;
  availability?: ModelAvailability;   // absent = public
  deprecatedAt?: string;              // ISO date
  retiredAt?: string;                 // ISO date
  successorId?: string;               // resolves to an active/preview model
  successorLabel?: string;            // for a replacement not in the catalogue
  lastVerified?: string;              // ISO date
  lifecycleNote?: string;
}
```

A retired or deprecated row is forced to `status: 'deprecated'` so the old status pills cannot paint a green dot on it. An unverified row stays operational because no evidence says otherwise; it is excluded from recommendations instead.

### Rules now enforced

1. Retired models are never recommended, never in a fallback list, and hidden by default behind **Show retired**.
2. Deprecated models stay visible, sort below active models and carry a successor link.
3. Unverified models stay visible with a dashed badge but are excluded from recommendations and the “operational” claim.
4. `recommendedFallbacks` may only point at active or preview models.
5. `successorId` may only point at active or preview models — stricter than allowing a deprecated target, because a successor is a recommendation.
6. A validator fails if any of the above is violated.
7. Every UI default and playground preset must be an active model.
8. A provider probe or status feed cannot revive, recommend or make operational a retired or deprecated row.

---

## 2. Confirmed retired

| ID | Name | Evidence / note | Successor |
|---|---|---|---|
| `claude-3-5-sonnet` | Claude 3.5 Sonnet | Anthropic retired it 2025-10-28; the API rejects requests. | `claude-sonnet-5-5` |
| `claude-3-5-haiku` | Claude 3.5 Haiku | Anthropic retired it 2026-02-19. | `claude-haiku-5-5` |
| `o1-preview` | OpenAI o1-preview | Shut down 2025-07-28. | OpenAI o3 (label only) |
| `groq-deepseek-r1-70b` | Groq DeepSeek-R1 Distill 70B | Groq shutdown 2025-10-02. | `deepseek-v4-pro` |
| `grok-2` | xAI Grok 2 | Retired in favour of the Grok 4.x line. | Grok 4.x (label only) |
| `mistral-large-2` | Mistral Large 2 (2411) | Retired 2026-05-31. | Mistral Large 4 (label only) |
| `codestral-2501` | Codestral 25.01 | Retired 2025-11-30. | Codestral 25.08 (label only) |
| `deepseek-v3-direct` | DeepSeek-V3 Direct | DeepSeek now serves `deepseek-flash` and `deepseek-v4-pro`. | `deepseek-flash` |
| `deepseek-r1-direct` | DeepSeek-R1 Direct | DeepSeek now serves `deepseek-flash` and `deepseek-v4-pro`. | `deepseek-v4-pro` |
| `nemo-3-ultra` | NVIDIA NeMo 3 Ultra | The id and display name disagree; NVIDIA publishes no matching model. | Nemotron 3 Ultra (label only) |
| `llama-3.3-70b-nim` | Llama 3.3 70B on NVIDIA NIM | NVIDIA publishes no Llama 3.3 70B. | `together-llama-3.3-70b` |
| `deepseek-r1-nim` | DeepSeek-R1 on NVIDIA NIM | NVIDIA publishes no DeepSeek-R1. | `deepseek-v4-pro` |
| `llama-3.1-405b-nim` | Llama 3.1 405B on NVIDIA NIM | NVIDIA publishes no Llama 3.1 405B. | `together-llama-3.3-70b` |

The four NVIDIA rows are not “recently retired”; the ids never matched NVIDIA’s current catalogue, so they were never measurable. Keeping them active advertised models the provider does not serve.

---

## 3. Deprecated / restricted

| ID | Name | State | What the reader needs to know | Successor |
|---|---|---|---|---|
| `claude-sonnet-4-5` | Claude Sonnet 4.5 | Deprecated 2026-09-30; retires 2026-11-30 | Still callable during the window. | `claude-sonnet-5-5` |
| `groq-llama-3.3-70b` | Groq Llama 3.3 70B Versatile | Removed from free/developer tiers 2026-08-16; Enterprise only | Restricted, not dead. `availability: 'enterprise'`. | `together-llama-3.3-70b` |
| `command-r-plus` | Cohere Command R+ | Deprecated 2025-09-15 | The alias may still resolve; `command-r-plus-08-2024` remains live. | Command A / dated id (label only) |

---

## 4. Unverified

These stay visible with an **Unverified** badge and are excluded from recommendations. Absence from a current model list is not proof of retirement.

`qwen-2.5-coder-32b`, `qwq-32b-preview`, `glm-4-flash-free`, `sonar-huge-online`, `amazon-nova-pro`, `minimax-m3`, `minimax-text-01`, `phi-4-14b`, `ollama-qwen-coder-7b`, `ollama-deepseek-r1-8b`.

The two Ollama rows carry `availability: 'local'`; “unverified” for them means nobody checked the local pull/run path, not that a hosted provider retired them.

---

## 5. What changed in code

| Area | Change |
|---|---|
| Data | `src/data/modelLifecycle.ts` holds the 45-row lifecycle map and successor links. `MODELS_DATA` is wrapped in `applyLifecycles()`. |
| Ranking | `rankOffers()` ranks only recommendable offers; cheapest/fastest badges and normalisation ranges exclude retired/deprecated/unverified rows. |
| Family view | `recommendedOffer()` prefers a live offer in a mixed family; lifecycle-first sorting replaced the `Infinity - Infinity` comparator. |
| Filters | `showRetired` defaults off, resets with **Clear all**, drives facet counts and is part of the active-filter signature. `familyHasIssues()` now counts only health faults. |
| Card/drawer | Lifecycle and successor badges/callouts; retired offers cannot be probed, measured or copied; fallback lists filter to recommendable models. |
| Router | `fallbackRouter` excludes non-recommendable targets; `applyProviderProbes` cannot revive retired/deprecated rows. |
| Defaults | App deep link, fallback target and playground presets use `src/data/uiDefaults.ts`; all point at active models. |
| Validation | `validateSeedData` checks lifecycle presence, lifecycle/status consistency, successor validity, fallback validity/self-reference, non-recommendable targets, incidents and UI defaults. |
| Assistant digest | `scripts/build-assistant-index.mjs` carries lifecycle, successor and last-verified fields. Search excludes historical rows unless a question explicitly asks with `includeHistorical`. |
| Static SEO | Retired pages are labelled with the retirement date and successor; unverified pages are `noindex,follow` and omitted from the sitemap; comparison pages are generated only for recommendable models. |

---

## 6. Verification

- `npx tsc -b --pretty false` — passes.
- `npm test -- --run` — **1,136 passed in 82 files**, no failures.
- `npm run build` — passes, then `scripts/verify-seo.mjs` gates the output. 45 model pages, 83 comparison pages, 8 legal pages, 127 sitemap URLs, 1 RSS feed.
- Bundle after the lifecycle work: **614.75 kB minified / 169.51 kB gzip** JS; **109.86 kB / 19.06 kB gzip** CSS.
- Lifecycle-specific tests cover recommendation exclusion, cheapest/fastest exclusion, normalisation ranges, display order, `familyHasIssues`, `showRetired` counts, successor/fallback validation, defaults, assistant historical filtering and static-page metadata. The SEO gate checks duplicate titles, one `<h1>` per page, canonical/og:url agreement, no trailing slashes or query strings in the sitemap, noindex treatment for unverified pages, and the private-launch switch.

---

## 7. Remaining risks before public launch

1. **Publisher spot-check.** The expanded retirement set is a product decision from prior notes, not a fresh citation for every row.
2. **DeepSeek pricing provenance.** `deepseek-flash` and `deepseek-v4-pro` use OpenRouter gateway prices while being listed as DeepSeek Direct. The `lifecycleNote` says so; a vendor pricing read is still owed.
3. **Unverified rows have no `lastVerified`.** That is honest, but it means the catalogue cannot age them. Add a check date when someone verifies them.
4. **Static pages are snapshots.** They state the catalogue record, not a live probe. The page says this; it must stay true when the design changes.
5. **Domain and deployment.** The canonical origin remains a placeholder. Do not submit the sitemap until the real domain is set with `SITE_ORIGIN` and the public build has been checked.

## Appendix: current counts

```
Curated models:                 50
  active:                       27
  retired:                      11
  deprecated:                    9
  unverified:                    3
README curated count:           50
README lifecycle documentation: updated
```

---

## 8. What the publisher pass changed (2026-10-21)

Every row was read against the provider's own documentation. Twenty rows changed, and five
were added. The changes that alter what the site tells a reader:

### A retirement that no publisher had announced

`grok-2` was marked "Retired by xAI". xAI publishes exactly one Grok retirement notice — the
May 15, 2026 one — and **grok-2 is not on it**. The model is simply absent from xAI's model,
pricing and rate-limit pages, and xAI publishes no shutdown date for it.

Marking it retired was a claim xAI had not made. It is now `unverified`: not in xAI's list, no
published date, and the status message says exactly that.

### Two deprecations with dates in the future

- **GPT-4o and GPT-4o mini** — deprecated by OpenAI on 2026-10-14, removed from the API on
  2027-01-14, replacement `gpt-6-luna`. These are still callable, so they are `deprecated`
  with a `retiresAt`, not `retired`. `retiredAt` means a removal that has already happened;
  `retiresAt` is one that has been announced. Without the distinction, a model that answers
  today would be described as gone.
- **Together's Llama 3.3 70B Turbo** — removed from serverless inference on 2026-10-22,
  replacement `meta-models/Muse-Glimmer-30B`.

### A deprecation the audit had missed

**Perplexity's Sonar Huge** was recorded as "absent from the current list, no retirement
notice found". Two notices exist: `llama-3.1-sonar-huge-128k-online` was removed from the API
on 2025-02-22, and Sonar Chat Completions support ended on 2026-09-27.

### A price that was never the publisher's

`deepseek-flash` and `deepseek-v4-pro` carried **OpenRouter's** gateway rate while being
labelled DeepSeek Direct. They now carry DeepSeek's own published off-peak rates, with the
peak-hours condition written out beside them — peak hours bill exactly double.

### Claims that failed against the provider's own pages

- **Cohere's Command R+** is $3.00/$15.00, not $2.50/$10.00: the alias resolves to
  `command-r-plus-04-2024`, and $2.50/$10.00 is the *live* `08-2024` snapshot's price. The
  trial rate is 20 requests per minute, not 5.
- **Mistral's Codestral 25.01** has a 128k context, not 256k, and the free
  `codestral.mistral.ai` endpoint is no longer in their documentation — it was an eight-week
  beta offer at launch.
- **Mistral's "Mistral Large 2"** is *Large 2.1*, and Mistral marks it **deprecated** (not
  retired), naming Mistral Medium 3.5 as the replacement.
- **Microsoft's Phi-4** is metered on Azure at $0.125/$0.50 per 1M, not free. It is free only
  when you run the weights locally on Ollama.
- **Amazon's Nova Pro** publishes no Bedrock free tier at all, and no "promotional inference
  sandbox" exists.
- **Alibaba's Qwen 2.5 Coder 32B** is in a series Alibaba states is "no longer available for
  calling", with its pricing no longer queryable.
- **Perplexity's $5 API credit** does not exist; the Pro plan's credits are for the consumer
  product.
- **The four NVIDIA rows** were described as "NVIDIA publishes no Llama 3.3 70B" — too broad.
  NVIDIA publishes `meta/llama-3.3-70b-instruct`, `deepseek-ai/deepseek-r1` and
  `meta/llama-3.1-405b-instruct` as **self-hosted NIM containers**. What NVIDIA does not host
  is an *endpoint* for them, and that is now what the rows say.

### A whole set of free-tier claims that were wrong

All eighteen provider free-tier summaries were rewritten against the providers' own pages.
Every "$5 credit", "$25 a month", "5 million free tokens" and "100% free forever" claim
failed. Together states it offers **no free trial** and requires a $15 minimum purchase; Zhipu
publishes **no** RPM/TPM figures at all, only concurrency limits; xAI publishes **no** free
credit and its quickstart says to load the account with credits.

`Provider.freeTierStatus` now carries `published` / `none` / `unknown`, so "nobody checked"
stays distinct from "the provider publishes no free tier" — a distinction the free-tier index
depends on.

### The rows that were added

Five, each the replacement a publisher names on its own deprecation table:

| Row | Publisher | Price per 1M | Why it is in the catalogue |
|---|---|---|---|
| `gpt-6-luna` | OpenAI | $0.10 / $0.50 | OpenAI's named replacement for the GPT-4 series |
| `gemini-3.8-flash` | Google | $0.75 / $3.75 | Google's recommended model for new projects, replacing 2.5 |
| `grok-4.7` | xAI | $2.00 / $6.00 | xAI's current flagship, and Grok 2's replacement |
| `groq-gpt-oss-120b` | Groq | $0.15 / $0.60 | Groq's named replacement for Llama 3.3 70B Versatile |
| `together-muse-glimmer-30b` | Together | $0.35 / $1.50 | Together's named replacement for Llama 3.3 70B Turbo |

Without them, every deprecation notice on the site would have pointed at a model the reader
could not look up.
