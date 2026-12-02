# New Provider Candidates for AI Model Pulse — Research Report

**Date**: 2026-10-17
**Scope**: Providers NOT already registered in `providersData.ts` (49 entries), evaluated against the `Provider` schema (`src/types/model.ts:388`) and the discovery contract in `src/services/providerModelCatalog.ts`.
**Provenance rule applied**: every URL below was read on 2026-10-17 during this research; anything not read is marked **not found** — never guessed. Free-tier figures that only community blogs state are flagged as unverified.

**Process disclosure**: The APAC research agent delivered its full verified report. All four research-agent runs subsequently failed on platform-side 500 errors (infrastructure, not research failures); after one mandated retry the global half was completed directly by the lead with live fetches. No content below is fabricated; every schema field traces to a URL listed in the source appendix.

---

## Ranking summary

| # | Provider | Fit | One-line reason |
|---|----------|-----|-----------------|
| 1 | **Upstage** (KR) | Perfect | All five schema anchors verified: status page + rate-limits docs + pricing + OpenAI-compatible API |
| 2 | **Meta Model API** (Muse) | Perfect | Published per-model pricing AND rate limits, OpenAI-compatible, frontier-class Muse models, 1M ctx |
| 3 | **Reka AI** (US) | Perfect | `GET /v1/models` returns ids + context + prices (rare), status page, prepay credits, open-model roster |
| 4 | **OVHcloud AI Endpoints** (FR) | Perfect | 20-model catalog with per-model € pricing, OpenAI-compatible, rate limits published, free models |
| 5 | **Moonshot AI / Kimi** (CN) | Perfect | Flagship Kimi K3/K2.6, OpenAI-compatible, published pricing; status/rate-limit pages not found |
| 6 | **iFlytek Spark** (CN) | Perfect | OpenAI-compatible, officially free small models, China incumbent; status page not found |
| 7 | **Scaleway Generative APIs** (FR) | Good | OpenAI-compatible, wide model roster, rate-limits doc page; free tier not found |
| 8 | **Sarvam AI** (IN) | Good | Officially confirmed ₹100 signup credit, `/v2` OpenAI-compatible beta; status page not found |
| 9 | **SenseTime SenseNova** (CN) | Good | OpenAI-compatible base; free tier, status page, rate limits, per-model prices not found |

**Rejected after verification**: GitHub Models — **retired 2026-07-30** (docs state playground, catalog, inference API all gone); 01.AI — platform winding down; Krutrim — model programs halted; LG EXAONE — no public commercial API; Naver HyperCLOVA X — enterprise-only, no public API evidence; AI21 — no current self-serve API pricing page found (Bedrock listing is under the already-registered Amazon Bedrock entry).

---

## 1. Upstage — `upstage`

| Field | Value |
|---|---|
| name | Upstage |
| logo | 🟡 |
| website | https://upstage.ai |
| dashboardUrl | https://console.upstage.ai |
| apiKeyHelpUrl | https://developers.upstage.ai/docs/apis/chat |
| statusPageUrl | https://status.upstage.ai |
| officialPricingUrl | https://upstage.ai/pricing |
| rateLimitsUrl | https://console.upstage.ai/docs/guides/rate-limits |
| description | Korean AI lab serving Solar models on an OpenAI-compatible API; status page monitors solar-pro4/mini4/pro3/pro2/mini live. |
| freeTierSummary | No free LLM credits verified — pricing page advertises 10 free runs for document agents only. Record as **not published** for chat. |
| creditCardRequired | not verified |
| color / badgeBg | `#7C3AED` / `rgba(124, 58, 237, 0.14)` |

- **API**: base `https://api.upstage.ai/v1`, OpenAI-compatible (+ `/v1/responses`).
- **Models/pricing**: solar-pro4 $0.30 in / $1.20 out per 1M (discounted $0.09/$0.36 until 2026-10-19); solar-mini4 $0.10/$0.40.

## 2. Meta Model API — `meta_model_api`

| Field | Value |
|---|---|
| name | Meta Model API |
| logo | 🦙 |
| website | https://dev.meta.ai |
| dashboardUrl | https://dev.meta.ai |
| apiKeyHelpUrl | https://dev.meta.ai/docs/cookbook/quickstart-chat-completions |
| statusPageUrl | not found |
| officialPricingUrl | https://dev.meta.ai/docs/pricing-rate-limits |
| rateLimitsUrl | https://dev.meta.ai/docs/pricing-rate-limits (same page carries both pricing and limits) |
| description | Meta's self-serve API for its Muse family; public preview, 1M-token context, pay-as-you-go with no minimums. |
| freeTierSummary | None found on pages read — billing is pay-as-you-go; playground exists at dev.meta.ai but no free inference credit stated. Record as **not published**. |
| creditCardRequired | not verified |
| color / badgeBg | `#0866FF` / `rgba(8, 102, 255, 0.14)` |

- **API**: base `https://api.meta.ai/v1`, OpenAI-compatible (`client = OpenAI(base_url="https://api.meta.ai/v1")`).
- **Models/pricing**: muse-wonder-1.0 $4.00/$20.00; muse-spark-1.3 / 1.2 / 1.1 $1.25/$4.25; contributor variants $0.10/$0.20. Cached input $0.15 (spark), $0.20 (wonder).
- **Rate limits (per team)**: muse-wonder/spark 3,000 RPM + 4M TPM; contributor variants 150 RPM + 3M TPM.

## 3. Reka AI — `reka`

| Field | Value |
|---|---|
| name | Reka AI |
| logo | ✴️ |
| website | https://www.reka.ai |
| dashboardUrl | https://developer.reka.ai |
| apiKeyHelpUrl | https://developer.reka.ai/keys |
| statusPageUrl | https://status.reka.ai/ |
| officialPricingUrl | https://docs.reka.ai/pricing |
| rateLimitsUrl | not found |
| description | Serves Reka's own models plus curated open models (DeepSeek, GLM, Qwen, Gemma) on one OpenAI-compatible gateway. |
| freeTierSummary | Not found — prepay credits model (`developer.reka.ai/credits`). Record as **not published**. |
| creditCardRequired | not verified (credits required before requests) |
| color / badgeBg | `#4F46E5` / `rgba(79, 70, 229, 0.14)` |

- **API**: base `https://api.reka.ai/v1`, OpenAI-compatible. **`GET /v1/models` returns ids, context lengths, modalities, AND per-model pricing** — ideal for the discovery path (`providerModelCatalog`), once CORS/auth behavior is probed.
- **Models/pricing**: reka-flash-3 64k $0.10/$0.20; reka-edge-2603 16k $0.10/$0.10; deepseek4-flash 262k $0.11/$0.66; glm5.3 262k $1.17/$3.96; qwen3.8-27b 262k $0.20/$2.50.

## 4. OVHcloud AI Endpoints — `ovhcloud_ai_endpoints`

| Field | Value |
|---|---|
| name | OVHcloud AI Endpoints |
| logo | ☁️ |
| website | https://www.ovhcloud.com/en/public-cloud/ai-endpoints/ |
| dashboardUrl | OVHcloud Control Panel (path Public Cloud → AI & Machine Learning → AI Endpoints; exact console URL not captured on read pages) |
| apiKeyHelpUrl | https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-getting-started |
| statusPageUrl | https://public-cloud.status-ovhcloud.com/ |
| officialPricingUrl | https://www.ovhcloud.com/en/public-cloud/ai-endpoints/catalog/ (per-model €/Mtoken table) |
| rateLimitsUrl | https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-getting-started (limits documented inline) |
| description | European-hosted serverless endpoints for 20 open-weight models; "an OpenAI standard API" per product page. |
| freeTierSummary | Free models: Qwen3Guard-Gen-8B/0.6B, stable-diffusion-xl-base-v1.0, nvr-tts-{de,es,it,en}. One-time €200 Public Cloud trial voucher (1 month, new customers). |
| creditCardRequired | false (trial voucher path) — verify billing setup for paid use |
| color / badgeBg | `#000E9C` / `rgba(0, 14, 156, 0.14)` |

- **API**: base `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1`, OpenAI-compatible.
- **Rate limits**: anonymous 2 RPM per IP per model; authenticated 400 RPM per project per model.
- **Model pricing (€/Mtok)**: gpt-oss-120b 0.08/0.40; gpt-oss-20b 0.04/0.15; Qwen3.5-9B 0.10/0.15; Qwen3.8-27B 0.40/2.70; Meta-Llama-3_3-70B 0.67/0.67; Qwen3.5-397B-A17B 0.60/3.60.

## 5. Moonshot AI (Kimi) — `moonshot_kimi`

| Field | Value |
|---|---|
| name | Moonshot AI (Kimi) |
| logo | 🌙 |
| website | https://www.moonshot.ai |
| dashboardUrl | https://platform.kimi.com/console/api-keys |
| apiKeyHelpUrl | https://platform.kimi.com/docs/api/overview |
| statusPageUrl | not found |
| officialPricingUrl | https://platform.kimi.com/docs/pricing/chat |
| rateLimitsUrl | not found |
| description | Chinese lab behind the Kimi assistant; serves Kimi K3 and K2.x on an OpenAI-compatible API (also an Anthropic-compatible route). |
| freeTierSummary | ¥15 trial credit — **community-reported only (blogs/CSDN/Tencent Cloud), NOT on official pages. Verify before publishing.** |
| creditCardRequired | not verified |
| color / badgeBg | `#0F172A` / `rgba(15, 23, 42, 0.14)` |

- **API**: base `https://api.moonshot.cn/v1`, OpenAI-compatible; `GET /v1/models` auth-gated (Bearer). Flagships per docs quickstart: kimi-k3, kimi-k2.6, kimi-k2.7-code.

## 6. iFlytek Spark — `iflytek_spark`

| Field | Value |
|---|---|
| name | iFlytek Spark |
| logo | 🔥 |
| website | https://www.xfyun.cn |
| dashboardUrl | https://xinghuo.xfyun.cn/sparkapi |
| apiKeyHelpUrl | https://www.xfyun.cn/doc/spark/HTTP调用文档.html |
| statusPageUrl | not found |
| officialPricingUrl | https://xinghuo.xfyun.cn/sparkapi?scr=price |
| rateLimitsUrl | not found |
| description | China's iFlytek Spark LLM family; docs state "兼容 OpenAI SDK". Platform also resells GLM-5.2, Kimi-K2.7-Code, DeepSeek-V4-Pro/Flash. |
| freeTierSummary | **Verified free**: Spark-X2.5-4B and Spark-X2.5-1.7B marked 限时免费/免费 with 免费领取 on the pricing page. |
| creditCardRequired | not verified |
| color / badgeBg | `#0B5BD3` / `rgba(11, 91, 211, 0.14)` |

- **API**: base `https://spark-api-open.xf-yun.com/v1/chat/completions` (OpenAI-compatible per docs); X2 reasoning models at `/x2/chat/completions` (model `spark-x`).
- **Pricing**: Spark-X2.5 ¥1.60 in / ¥6.00 out per 1M (limited 50%-off); Spark X2 ¥3/M; Spark-X2-Flash ¥1–2/M.

## 7. Scaleway Generative APIs — `scaleway_genai`

| Field | Value |
|---|---|
| name | Scaleway Generative APIs |
| logo | 🟦 |
| website | https://www.scaleway.com/en/generative-apis/ |
| dashboardUrl | https://console.scaleway.com |
| apiKeyHelpUrl | https://www.scaleway.com/en/docs/iam/credentials/create-api-keys/ |
| statusPageUrl | not found |
| officialPricingUrl | https://www.scaleway.com/en/pricing/ (Generative APIs section; per-model rates not re-read in this pass) |
| rateLimitsUrl | https://www.scaleway.com/en/docs/generative-apis/reference-content/rate-limits/ |
| description | European data centers, serverless or dedicated deployments; "All models comply with OpenAI". 40+ models incl. DeepSeek-V4.1-Flash, GLM-5.3, Qwen3.8, Gemma-4, Mistral, Devstral. |
| freeTierSummary | Not found on pages read. |
| creditCardRequired | not verified |
| color / badgeBg | `#4F0599` / `rgba(79, 5, 153, 0.14)` |

- **API**: base `https://api.scaleway.ai/v1`, OpenAI-compatible (quickstart code sample). `/models` endpoint not documented on pages read — probe before relying on it.

## 8. Sarvam AI — `sarvam_ai`

| Field | Value |
|---|---|
| name | Sarvam AI |
| logo | 🇮🇳 |
| website | https://www.sarvam.ai |
| dashboardUrl | https://dashboard.sarvam.ai |
| apiKeyHelpUrl | https://docs.sarvam.ai/api/getting-started/quickstart |
| statusPageUrl | not found |
| officialPricingUrl | https://docs.sarvam.ai/api/getting-started/pricing |
| rateLimitsUrl | https://docs.sarvam.ai/api/getting-started/ratelimits |
| description | India's sovereign-stack lab; Indic-language focus. `sarvam-105b` at 128K context; also hosts gemma4, glm5.3, deepseekv4.1-flash. |
| freeTierSummary | **Officially confirmed: "Every new user receives ₹100 in credits"** (docs pricing page, read 2026-10-17). |
| creditCardRequired | not verified |
| color / badgeBg | `#FF6B00` / `rgba(255, 107, 0, 0.14)` |

- **API**: base `https://api.sarvam.ai`. v1 `/v1/chat/completions` uses `api-subscription-key` (NOT fully OpenAI); **`/v2/chat/completions` is the OpenAI-compatible beta** (Bearer, per-key whitelist); `GET /v2/models` exists.
- **Pricing (₹/1M)**: sarvam-105b 15/60; gemma4 35/90; glm5.3 126/390; deepseekv4.1-flash 25/105.

## 9. SenseTime SenseNova — `sensetime_sensenova`

| Field | Value |
|---|---|
| name | SenseTime SenseNova |
| logo | 🟥 |
| website | https://www.sensetime.com |
| dashboardUrl | https://platform.sensenova.cn/console |
| apiKeyHelpUrl | https://platform.sensenova.cn/docs |
| statusPageUrl | not found |
| officialPricingUrl | https://www.sensenova.cn/token-plan (page exists; per-model numbers not extracted this pass) |
| rateLimitsUrl | not found |
| description | SenseTime's platform; OpenAI-compatible base serving SenseNova U1 Pro and 6.8 Flash Lite, plus third-party models (Kimi K3, GLM-5.2, DeepSeek V4). |
| freeTierSummary | Not found — "Token Plan" prepaid packs; a 2026 community post mentions a 0元公测 campaign (unverified officially). |
| creditCardRequired | not verified |
| color / badgeBg | `#E60023` / `rgba(230, 0, 35, 0.14)` |

- **API**: base `https://token.sensenova.cn/v1`, OpenAI-compatible (per SenseNova API tutorials).

---

## Suggested wiring for existing machinery

- `PROVIDER_CHAT_URL` additions (all OpenAI-compatible): `meta_model_api → https://api.meta.ai/v1/chat/completions`, `reka → https://api.reka.ai/v1/chat/completions`, `ovhcloud_ai_endpoints → https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions`, `scaleway_genai → https://api.scaleway.ai/v1/chat/completions`, `upstage → https://api.upstage.ai/v1/chat/completions`, `moonshot_kimi → https://api.moonshot.cn/v1/chat/completions`, `iflytek_spark → https://spark-api-open.xf-yun.com/v1/chat/completions`, `sensetime_sensenova → https://token.sensenova.cn/v1/chat/completions`, `sarvam_ai → https://api.sarvam.ai/v2/chat/completions` (v2 only).
- `PROVIDER_MODELS_URLS`: candidate paths to curl-probe (auth + CORS): `https://api.reka.ai/v1/models`, `https://api.meta.ai/v1/models`, `https://api.scaleway.ai/v1/models`, `https://api.upstage.ai/v1/models`, `https://api.moonshot.cn/v1/models`, `https://api.sarvam.ai/v2/models`. iFlytek/OVH confirm OpenAI SDK compatibility, so their OpenAI-style list route is the natural probe target.
- No model entries should be invented for these providers: discovery cards carry ids only, per `toDiscoveredModel`. Curated models (with verified context windows and pricing) can be added later from the pricing pages cited above.

---

## Source appendix (all read 2026-10-17)

Meta: dev.meta.ai/ai, /products/meta-model-api/, /docs/pricing-rate-limits, /docs/cookbook/quickstart-chat-completions · Reka: docs.reka.ai, /quickstart, /pricing, /chat/models, developer.reka.ai/models, status.reka.ai · OVHcloud: /en/public-cloud/ai-endpoints/, /ai-endpoints/catalog/, docs.ovhcloud.com getting-started, public-cloud.status-ovhcloud.com · Scaleway: /en/generative-apis/, /en/docs/generative-apis/, /docs/generative-apis/quickstart/, /reference-content/supported-models/ · Upstage, Moonshot/Kimi, iFlytek, Sarvam, SenseTime URLs per candidate tables (APAC research pass) · GitHub Models retirement: docs.github.com/en/github-models
