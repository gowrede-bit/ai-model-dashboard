# AI Model Pulse — Competitive Roadmap

**Prepared:** 20 October 2026
**Status:** pre-publication
**Scope:** what to add, in what order, so ModelPulse can compete without trying to out-spend OpenRouter, Artificial Analysis or LMArena.

---

## 1. The short answer

Do **not** try to become a bigger model directory or a bigger benchmark leaderboard. Those categories are already won by products with more data, more traffic and network effects.

Own a narrower category instead:

> **Personal AI model observability.**
> Measure the models *you can actually call*, with *your keys*, from *your machine*, and turn those measurements into a routing decision.

Your existing strengths already point at this: the provenance contract, the local measurement service, the key vault, the fallback config generator, the free-tier calculator, and the assistant. No competitor combines those. OpenRouter measures *its* marketplace. Artificial Analysis measures *its* test rig. LMArena measures *its* voters. None of them can tell a developer "on your account, from your network, right now, this model is the safer choice."

The product sentence to build around:

> **"Your models. Your keys. Real numbers."**

Supporting line:

> "Measure real latency, throughput and cost across providers, see where every number came from, and get a drop-in fallback config before an outage costs you."

### The ten highest-leverage moves

| # | Move | Why it matters | Effort |
|---|---|---|---|
| 1 | Re-position the homepage around the personal-measurement wedge | The current headline is a philosophy, not a value proposition. A first-time visitor cannot tell what the product does for them. | S |
| 2 | Clean the catalogue and add lifecycle status (active / deprecated / retired, successor) | The live site currently ranks *deprecated* Claude 3.5 models at the top. That destroys credibility on first contact. | M |
| 3 | Add cited quality data (benchmarks) beside your measured data | You cannot compete on model choice with speed and price alone. Every competitor has quality. Cite sources; never invent a composite score. | M |
| 4 | Add watchlists and alerts (outage, price change, deprecation, free-tier change) | This is the retention loop. A dashboard people visit once is a content site; alerts make it a tool. | M |
| 5 | Persist uptime and price history, then publish provider scorecards | Converts live readings into a data asset and a reason to return. | M |
| 6 | Make every model and provider page indexable and shareable (SSG, clean URLs, sitemap, JSON-LD) | A 700-model SPA with query-string links is nearly invisible to search and social previews. Distribution is your biggest risk. | M |
| 7 | Ship a public read-only API + MCP server + `llms.txt` + embeddable badges | Developers and AI agents are the distribution channel of 2026. Badges create backlinks. | M |
| 8 | Launch an opt-in measurement network and an open daily dataset (CC-BY) | The only durable data moat: real readings from many regions and accounts. Open data earns citations and links. | L |
| 9 | Add Compare, Model Finder and Cost Planner 2.0 | High-intent tools, shareable output, and the pages people search for ("X vs Y", "cheapest model for coding"). | M |
| 10 | Finish the publication basics: domain, legal pages, email deliverability, analytics, error monitoring, backups | Publishing without these is a launch-day liability, not a feature gap. | S–M |

**S** ≈ 1–3 days, **M** ≈ 1–2 weeks, **L** ≈ 3–6 weeks for one developer.

---

## 2. What you already have that is genuinely hard to copy

Be honest with yourself about the strengths, because the roadmap should protect them.

1. **A provenance contract.** `live` / `reference` / `unavailable` is stricter than any competitor's labelling. "Every number here is measured, or explicitly unknown" is a real brand position.
2. **A local measurement service.** Real gateway RTT and real streaming TTFT from Node, not a CORS-limited browser guess. This is the technical core of the wedge.
3. **Bring-your-own-key measurement.** The only performance numbers that reflect the user's own account, region and rate tier.
4. **One model, many providers.** The family view with per-provider offers and a recommended offer is more useful than a flat model list.
5. **Operational output.** Six drop-in fallback config formats. Most competitors stop at "here is a chart".
6. **Free-tier intelligence.** Quotas, reset boundaries and a savings calculator, with an explicit statement that reset times are estimates.
7. **A site-aware assistant** that can filter the catalogue and open a model.
8. **A real account system** (email code, password, Google/GitHub/Microsoft OAuth, reset flow, SQLite, backups) already built.
9. **An unusually strong test suite** (1,136 tests) and an accessibility pass. That is rare for a pre-launch project.
10. **A changelog with evidence types.** Most catalogues have no history at all.

The strategic job is to make these visible and useful, not to bury them under a thousand unmeasured cards.

---

## 3. The competitor map

The market is four overlapping categories. You sit at the intersection, which is both the opportunity and the risk of being unclear.

| Category | Main players | What they win on | Where they are weak | How ModelPulse should respond |
|---|---|---|---|---|
| **Benchmarks / leaderboards** | Artificial Analysis, LMArena, PricePerToken, OrcaRouter, Vals AI | Quality signals, brand authority, citation volume, large eval datasets | Shared test rigs, not your account; opaque or single-number scores; little operational output | Do not out-benchmark them. **Cite them** as sources and beat them on "what does this mean for *my* stack?" |
| **Catalogues / price directories** | models.dev, PricePerToken, LLM API Cost, Token Compass | Breadth, SEO, freshness, free access | Static facts, no live measurement, no fallback, no alerts | Match table stakes (specs, price, lifecycle) and differentiate with measured data + routing. |
| **Gateways / routers** | OpenRouter, LiteLLM, Portkey, Helicone, Cloudflare AI Gateway, Vercel AI Gateway, LLM Gateway | Actual traffic, routing, observability, billing, enterprise trust | You must route through them; setup and lock-in; not a neutral comparison | **Partner, don't compete.** Generate configs *for* them; link to them; become the neutral measurement layer above them. |
| **Latency / uptime trackers** | llm-latency-tracker, status pages, Token Compass | Open data, regional probes, JSON/MCP access, p50/p95 | Thin UX, no model selection, no cost or fallback workflow | Beat them on workflow and presentation; match them on open data, API and MCP. |

### What each competitor does that you should copy

- **OpenRouter:** clean compare pages, real usage rankings, provider pages, public status, "models / providers / rankings" navigation.
- **Artificial Analysis:** quality-vs-price and quality-vs-speed charts, provider comparison, transparent methodology pages.
- **LMArena:** category-specific leaderboards (coding, vision, long context) and shareable result cards.
- **PricePerToken:** per-model pages with providers, uptime, benchmark table, cost-vs-quality chart, and "similar models".
- **models.dev:** an open, machine-readable dataset that other tools consume. This is how you get embedded in other products.
- **llm-latency-tracker:** daily open dataset, JSON API, MCP endpoint, regional p50/p95, DOI/Hugging Face/Kaggle mirrors.
- **LLM Gateway:** a transparent routing formula with price, uptime, throughput and latency weights. Your fallback ranking should explain its weights the same way.
- **Helicone / Portkey:** observability framing ("what is happening in production"), not just a catalog.

### What not to copy

- An opaque "intelligence index" that blends unrelated benchmarks into one number without showing the formula.
- Paid placement that changes ranking without disclosure.
- A generic AI news blog. It is commodity content and will not rank.
- A "chat with any model" product. You cannot win against ChatGPT/Poe on that surface.
- A full LLM proxy. It brings billing, abuse, uptime and security obligations that will consume the project.

---

## 4. Table stakes you are missing

These are not differentiators. They are the features a visitor will assume exist. Missing them makes the product feel incomplete before they ever reach your strengths.

### 4.1 Publication basics

| Item | Current state | What to do |
|---|---|---|
| Domain and HTTPS | Not published | Pick a real domain, not a subdomain of a personal site. Add HSTS, canonical URLs, `og:url`. |
| Landing page | The app opens straight into a dense dashboard | Add a short landing layer at `/`: what it is, who it is for, one live proof, three CTAs (`Measure a model`, `See live status`, `Explore the catalogue`), and a sample screenshot. Keep the app at `/app` or below the landing. |
| Legal pages | None visible | Privacy policy, Terms, Cookie policy, Security page, Contact. The app asks for API keys and email addresses; this is not optional. |
| Email deliverability | SMTP code exists | Use a real sending domain. Add SPF, DKIM, DMARC. Test Gmail, Outlook, Yahoo. Transactional email for login codes must not land in spam. |
| Analytics | Commented out | Enable cookieless analytics (Plausible or Cloudflare). Add funnel events: first measurement, first fallback copy, first compare, first alert. |
| Error monitoring | None | Sentry or equivalent, with source maps. You need to know when a provider probe or the assistant breaks. |
| Uptime monitoring | None | Monitor the site and `/auth-api/health` from outside. Publish your own status page. |
| Backups | SQLite backups every 6h | Test a restore, not just a backup. Document the restore procedure. |
| SEO | No sitemap, no robots.txt, no canonical, no `og:url` | Generate `sitemap.xml`, `robots.txt`, canonical tags, per-page metadata, JSON-LD. |
| Social preview | One generic `og-image.png` | Generate per-model and per-provider OG images, or at least a dynamic title/description card. |
| 404 / 500 pages | SPA fallback only | Friendly pages that link back to the catalogue and status page. |
| Security headers | Unknown | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS. |
| Brand/trademark | "AI Model Pulse" | Search the name and domain before launch. A rename after launch costs more than a check now. |

### 4.2 Choice and comparison

Visitors expect to compare models before they trust a recommendation.

- **Compare page**: up to 4 models, side by side, covering specs, price, measured performance, sourced quality, provider offers, lifecycle risk, and free-tier terms.
- **Shareable comparison URLs** and an exportable image/PDF.
- **"Similar models" / "alternatives"** on every model page, with reasons (cheaper, faster, larger context, same family, same license).
- **Task-based leaderboards**: best coding model under $X, best long-context model, best free model, best low-latency model. Each must state its ranking formula and data sources.
- **Provider comparison**: price, measured latency, uptime, free tier, regions, compliance and model count.

### 4.3 Quality signal

Right now the catalogue can say how fast and how cheap a model is, but not how good it is. That is the single biggest functional gap against Artificial Analysis, LMArena and PricePerToken.

Do not invent scores. Add a `benchmarks` structure with explicit provenance:

```ts
interface BenchmarkScore {
  key: string;                 // 'swe-bench-verified', 'gpqa-diamond', 'lmarena-elo'
  label: string;               // 'SWE-bench Verified'
  score: number;
  unit: '%' | 'elo' | 'index';
  source: SourceRef;           // url, authority, readAt
  methodologyUrl?: string;
  category: 'coding' | 'reasoning' | 'math' | 'knowledge' | 'agentic' | 'vision' | 'multilingual';
}
```

Rules that protect the brand:

- Show the source and read date on every score.
- Never blend scores into one number unless the weights are public and the formula is on a methodology page.
- Do not copy a dataset you do not have a license for. LMArena publishes CC-BY-4.0 data; Artificial Analysis and others have their own terms. Cite and link; check before redistributing.
- Use percentiles within the catalogue ("top 10% on SWE-bench among models you can call") only when the sample is large enough, and say what the sample is.
- Add `quality per dollar` and `quality vs speed` scatter plots. These are the most shared charts in this market.

### 4.4 Reliability history

A live RTT number is a moment. Reliability is a history.

- Store every probe server-side (not only in a browser) and aggregate to 24h / 7d / 30d / 90d uptime.
- Publish p50 and p95 TTFT, throughput, error rate and sample count per provider and per model.
- Show incident timelines and recovery time, not just a current status dot.
- Separate **gateway reachability** from **model availability**. The current UI repeats the same gateway RTT on every model card, which looks like a per-model measurement but is not. Move gateway RTT to the provider header and keep per-model TTFT/throughput for real inference samples.
- Expand official status feeds beyond the current four providers. Where no feed exists, label the probe as a probe, not as an official status.
- Add regional breakdowns when you have enough samples (US, EU, India, etc.). This is where `llm-latency-tracker` is strong.

### 4.5 Price and lifecycle history

- Snapshot prices daily. Show a price-history chart and "changed 3 times in 90 days".
- Add lifecycle fields: `active`, `preview`, `deprecated`, `retired`, plus `deprecationDate` and `successorId`.
- Exclude deprecated and retired models from "Recommended" and from fallback suggestions, unless the user explicitly asks for legacy options.
- Publish a **deprecation radar**: what is retiring, when, and what to migrate to. This is high-value, low-competition content.
- Add an RSS/JSON changelog feed for price, model and incident changes.

### 4.6 Alerts and saved state

- **Watchlist**: models, providers and model families. Works anonymously in `localStorage`; syncs when signed in.
- **Alert types**: outage, degradation, price change, price drop, new model, deprecation, free-tier change, benchmark update.
- **Channels**: email digest first; Slack/Discord webhook next; SMS later.
- **Controls**: severity, quiet hours, per-model mute, unsubscribe, double opt-in.
- **Saved comparisons and saved playground runs**, shareable by link.

### 4.7 Export and sharing

- CSV/JSON export of the catalogue, a comparison, or your measurement history.
- Public read-only share links for a comparison or a measurement run.
- Embeddable SVG badges:
  - `/badge/provider/:id/uptime.svg`
  - `/badge/model/:id/price.svg`
  - `/badge/model/:id/status.svg`
- Every badge and share card links back to the canonical page.

---

## 5. Information to add to each model and provider

The catalogue is already rich. These are the fields that separate a spec sheet from a decision tool.

### 5.1 Model identity and lifecycle

| Field | Why |
|---|---|
| Canonical slug and aliases | Clean URLs, stable links, search. |
| Model family and variant | "Opus 5" vs "Opus 5 Fast" vs "Opus 5.5" is confusing; make the hierarchy explicit. |
| Release date | Already partly present. Show "released 4 months ago". |
| Lifecycle status | Active / preview / deprecated / retired. |
| Deprecation date and successor | The single most actionable fact for a developer. |
| License and weights availability | Open weights vs proprietary; commercial-use terms. |
| Parameter count and architecture | Useful for self-hosting and cost intuition. |
| Knowledge cutoff | Already partly present; show it consistently. |
| Official model card / docs / Hugging Face | Already partly present. |
| Per-provider API model id | Already present internally; expose it so users can copy it. |

### 5.2 Capabilities

| Field | Why |
|---|---|
| Input/output modalities | Text, image, audio, video, embeddings. |
| Tool/function calling | Production decision, not a nice-to-have. |
| Structured output / JSON mode | Very common selection criterion. |
| Reasoning mode and effort levels | Reasoning tokens change cost and latency dramatically. |
| Streaming | Required for TTFT comparison. |
| Prompt caching | Cache read/write pricing changes the real bill. |
| Batch API and discount | Often 50% cheaper; invisible in most comparisons. |
| Fine-tuning availability | Enterprise and niche use. |
| Max output tokens | Already partly present. |
| Context window | Already present. |
| Rate limits (RPM/RPD/TPM/concurrency) | Already present for curated entries; source every figure. |

### 5.3 Commercial terms

| Field | Why |
|---|---|
| Input, output, cache read, cache write, batch prices | A single blended "$/1M" hides the real cost. |
| Tiered pricing (e.g. >200k input) | Already noted for some models; make it a structured field. |
| Free-tier type, quota, reset window, expiry | Already present but often unsourced. Add "last verified". |
| Credit card required | Already present for providers; surface on model cards. |
| Signup credits and startup programs | High-intent for indie developers. |
| Regions / data residency | Enterprise blocker. |
| Data retention and training-on-data policy | Increasingly a selection criterion. |
| Compliance: SOC 2, ISO 27001, HIPAA, GDPR | Enterprise blocker. |
| SLA and support tier | Reliability expectations. |
| Status page and official feed | Already partly present. |

### 5.4 Performance and quality

| Field | Why |
|---|---|
| Measured TTFT p50 / p95 | Real user experience. |
| Measured throughput p50 | Tokens per second, from real streams. |
| Gateway RTT p50 / p95 | Network path, clearly labelled provider-wide. |
| Uptime 24h / 7d / 30d / 90d | Reliability, not a moment. |
| Error rate and sample count | Prevents one bad sample from becoming a claim. |
| Region | If you collect it, show it. |
| Benchmark scores with source and date | Quality, honestly labelled. |
| Human preference Elo with source | A different signal from static benchmarks. |
| Community rating (verified usage) | Optional; only after moderation exists. |
| Price history | "Is this getting cheaper or more expensive?" |

### 5.5 Provider scorecard

Create a page per provider with:

- Model count and coverage.
- 90-day uptime and p95 latency.
- Incident count and median recovery time.
- Price changes in the last 90 days.
- Deprecation cadence (how often models retire).
- Free-tier generosity and card requirement.
- Status-feed availability and documentation quality.
- Regions, compliance and data policy.
- "Best for" summary generated from the data, with the factors shown.

This is a genuinely underserved page type. PricePerToken has provider pricing; nobody has a clear reliability-and-transparency scorecard with raw components.

---

## 6. Product features to add

Prioritised by the job they do, not by how impressive they sound.

### P0 — before publishing

| Feature | What it does | Notes |
|---|---|---|
| **Landing page + onboarding** | Explains the product in 10 seconds and gets a first measurement | Three-step strip: add a key → measure → route. Add "try a sample" mode with clearly labelled simulated data so the first screen is not a wall of em dashes. |
| **Demo mode** | Shows the product with sample measurements | Label every sample as simulated. This is the honest way to avoid an empty first impression. |
| **Compare page** | 2–4 models side by side | Specs, price, measured performance, sourced benchmarks, offers, lifecycle. |
| **Watchlist + email alerts** | Retention and utility | Reuse the existing account service and mailer. Start with a daily digest. |
| **Price/lifecycle history** | Turns the catalogue into a data asset | Daily snapshot script + diff + chart + alert. |
| **Public status page** | Shareable proof of reliability | 90-day bars, incidents, p95, sample counts. |
| **Search improvements** | Find models by alias, provider, capability, price | Add keyboard navigation, recent searches, "no results" suggestions. |
| **CSV/JSON export** | Trust and portability | Export the filtered catalogue and your own measurements. |
| **Data freshness badges** | Shows what is current | "Verified 3 days ago" / "Stale 120 days". Add a correction link. |

### P1 — first 30 days after publishing

| Feature | What it does | Notes |
|---|---|---|
| **Public API** | Makes the data consumable | Static JSON on a CDN for catalogue/status; versioned `/api/v1/*`; CORS `*`; ETag; no keys. |
| **MCP server** | Lets AI agents query the catalogue | Tools: `search_models`, `get_model`, `compare_models`, `get_status`, `recommend_fallback`, `estimate_cost`. This is a 2026 distribution channel. |
| **`llms.txt` + `ai.txt`** | Makes the site legible to agents | Curated links to model pages, methodology and API. |
| **Embeddable badges** | Backlinks and passive distribution | SVG, cached, with a link back. |
| **Provider scorecards** | Unique data page | See §5.5. |
| **Model Finder** | Converts intent into a shortlist | Inputs: task, budget, context, latency, modality, self-host, region. Output: 3 models with reasons and sources. |
| **Cost Planner 2.0** | High-intent calculator | Requests/day, input/output mix, cache hit rate, batch share, retries, growth; compare 4 models; free-tier exhaustion point; export. |
| **Open dataset + DOI** | Citations, credibility, backlinks | Daily aggregates, CC-BY-4.0, mirrored to Hugging Face/Kaggle, DOI via Zenodo. Publish a quarterly "State of AI API Reliability" report. |
| **Community measurements (opt-in)** | The long-term data moat | No prompts, no keys, coarse region, aggregate only above a minimum sample size. Show the user their percentile. |

### P2 — 60–90 days

| Feature | What it does | Notes |
|---|---|---|
| **CLI** | `npx modelpulse status`, `models --free`, `check ./src` | The `check` command scans a repo for model ids and warns about deprecation/price changes. |
| **GitHub Action** | Catches model deprecations in CI | Posts a PR comment with the replacement and a config diff. Strong developer wedge. |
| **Slack/Discord bot** | Alerts where teams work | `/modelpulse status`, watchlist subscriptions, incident notifications. |
| **AI Stack Audit** | Lead magnet and shareable report | Paste providers/models/volume → cost, risk, fallback plan, migration steps. |
| **Migration planner** | Turns deprecation into action | Generate a diff for common config formats (OpenAI SDK, LangChain, LiteLLM, env vars). |
| **Saved playground runs** | Shareable evidence | Store prompt, models, TTFT, throughput, cost; share link. No prompt content in public links by default. |
| **Blind comparison / vote** | A small quality signal of your own | Optional, moderation-heavy. Only add if you can prevent spam and gaming. |
| **Browser extension** | Status and price while browsing provider docs | Lower priority; only if the API and badges are stable. |
| **Team workspaces** | Shared watchlists and alert routing | Only after individual retention is proven. |

### Features that sound good but should wait

- Real-time collaborative browsing.
- A mobile app.
- A general chat product.
- Crypto payments.
- A job board.
- An AI news feed.
- A custom evaluation harness that runs arbitrary user prompts at scale (cost, abuse, moderation).

---

## 7. The three moats

Features can be copied. These are harder.

### Moat 1 — Provenance as a brand

Every competitor says "trusted data". Almost none can show, per field, whether a number was measured, published by a vendor, reported by a third party, or unknown. You already have the data model. Now make it visible everywhere:

- A provenance legend on every chart.
- A "source" link beside every sourced fact.
- A "last verified" date and a correction link.
- A public methodology page that explains what you measure, what you do not, and why.
- A CI gate that fails when sourced-field coverage or freshness drops below a threshold.

This is a cultural moat. A competitor can copy the labels, but not the discipline without changing how they publish.

### Moat 2 — Your-account, your-region measurements

Shared benchmarks cannot answer "how fast is this for me?" Build the product around that question:

- One-click "measure this model with my key" on every card.
- A personal performance page: your p50/p95 TTFT, throughput and cost by model and provider.
- "Your number vs the network" comparison, once the opt-in network exists.
- A measurement history that survives browsers via the account service.
- Clear privacy: keys never leave the machine; only measurements sync.

This is the thing OpenRouter, Artificial Analysis and LMArena structurally cannot do for a non-customer.

### Moat 3 — Operational output

A chart is information. A config is a decision. Keep extending the output side:

- Fallback configs for more formats (LangChain, LlamaIndex, Vercel AI SDK, LiteLLM, OpenRouter, Bedrock).
- Alert-to-action links: "OpenRouter is degraded → copy this fallback config".
- A migration plan when a model is deprecated.
- A cost-saving plan when a free tier is exhausted.
- A "safe default" recommendation per task, with the evidence attached.

The more your output lands in someone's repository, the harder you are to replace.

---

## 8. What the live site says in the first ten seconds

I opened the running build and reviewed the catalogue, fallback, quota and boot screens. The visual craft is high. The first impression has five problems worth fixing before launch.

1. **The hero is a principle, not a product.** "Every number here is measured, or explicitly unknown" is a great trust statement, but a new visitor still does not know what the site does. Pair it with a plain sentence: "Measure real latency and cost across AI providers, and get a fallback config when one fails."

2. **The first screen looks empty and self-critical.** It shows `0 real calls`, `ttft —`, `decode —`, and many em dashes. Honest, but it reads as "nothing works yet". Add a clearly labelled demo mode, or a sample measurement the visitor can inspect, so the first screen shows the product at its best without pretending the data is live.

3. **The example incident banner looks like a real outage.** It is labelled `EXAMPLE INCIDENT — NOT LIVE`, but it occupies the most alarming position on the page and uses the same red treatment as a real incident. Move examples into the docs or demo, or render them in a visibly different "sample" style.

4. **Deprecated models are ranked first.** In the running build, Claude 3.5 Sonnet and Claude 3.5 Haiku appear at the top of "Recommended & health" while carrying a `Deprecated` badge. A model-selection site that recommends retired models loses trust instantly. Exclude deprecated/retired models from recommendations, add a lifecycle filter, and refresh the curated entries that point at retired ids.

5. **Counts and numbers change without explanation.** The header showed 391 models / 18 gateways on first paint, then 762 / 24 after discovery. The same gateway RTT (1251 ms) appeared on every Anthropic card, because it is a provider-level measurement. Both are defensible internally, but they look like data errors. Add a loading state for discovery, keep the totals stable, and move gateway RTT to the provider header.

Two smaller observations:

- The density is appropriate for developers, but the secondary grey text is low contrast. Raise it slightly; the app already has a good accessibility baseline.
- The boot screen is well designed, but the app takes several seconds on a cold profile. Code-split the tabs and the assistant so the catalogue becomes interactive sooner. The production bundle is 551 kB minified / 152 kB gzip, which is acceptable but not small.

---

## 9. Content and SEO plan

SEO is how a pre-launch site with no audience gets discovered. A single-page app with query-string URLs will not do it.

### 9.1 Pages that must exist and be indexable

| Page type | Example | Why |
|---|---|---|
| Model page | `/models/claude-opus-5` | The core long-tail page: pricing, specs, measured performance, benchmarks, providers, alternatives, FAQ. |
| Provider page | `/providers/anthropic` | Reliability, pricing, models, free tier, regions, compliance. |
| Comparison page | `/compare/claude-opus-5-vs-gpt-5-6` | High-intent search; shareable. |
| Task page | `/best/coding-models-under-10-dollars` | "Best X for Y" searches; must show the ranking formula. |
| Free-tier index | `/free-ai-models` | High-volume query; your quota data is a real asset. |
| Deprecation radar | `/deprecations` | Low competition, high urgency, strong backlink potential. |
| Outage history | `/status`, `/incidents` | Proof of reliability; shareable during incidents. |
| Methodology | `/methodology` | Trust; required for citations. |
| Data sources and licenses | `/data-sources` | Trust and legal hygiene. |
| Glossary | `/glossary` | Long-tail and internal linking. |
| Reports | `/reports/state-of-ai-api-reliability-2026` | Data PR; citations and backlinks. |
| API docs | `/docs/api` | Developer adoption. |
| Changelog | `/changelog` (already exists as a tab) | Freshness signal; RSS. |

### 9.2 Technical SEO

- Clean, stable URLs. Add a router (`react-router` or `wouter`) or generate static pages from the same data.
- Prerender or SSG the model, provider, comparison and article pages. Social crawlers do not run JavaScript; Google does, but slower and less reliably.
- Per-page `<title>`, meta description, canonical, Open Graph and Twitter tags.
- JSON-LD: `SoftwareApplication`, `Dataset`, `FAQPage`, `BreadcrumbList`, `Product`/`Offer` where appropriate.
- `sitemap.xml` generated from the catalogue; `robots.txt` with the sitemap.
- Internal links: model ↔ provider ↔ family ↔ alternatives ↔ compare ↔ task pages.
- Avoid thin programmatic pages. Every page needs at least one unique data block: measured stats, price history, provider offers, or a sourced benchmark table.
- Canonicalize filter/search permutations so they do not compete with the clean pages.
- Add `hreflang` only if you localize; do not add empty locale variants.

### 9.3 Content engine

A weekly cadence is enough:

1. **Monday:** "This week in AI model prices" — changes, new models, deprecations. Auto-generated from snapshots, edited by hand.
2. **Wednesday:** a comparison or task page ("Cheapest model for coding agents", "Long-context models compared").
3. **Friday:** an outage/reliability note if there was one; otherwise a provider scorecard update.
4. **Monthly:** a data report with charts and a downloadable dataset.
5. **Quarterly:** "State of AI API Reliability" with a DOI and a press-friendly summary.

Distribute each piece to X, LinkedIn, relevant subreddits and newsletters. Do not automate posting; tailor the hook.

### 9.4 Open data as a distribution strategy

This is the most underused move available to you.

- Publish daily aggregates (uptime, p50/p95 TTFT, price snapshots) as JSON/CSV under CC-BY-4.0.
- Mirror to Hugging Face and Kaggle.
- Mint a DOI through Zenodo for the quarterly report.
- Add a "cite this data" block with a suggested citation.
- Ask university groups, newsletters and GitHub awesome-lists to use it.

`llm-latency-tracker` does exactly this and gets embedded in other tools. Your dataset can be richer because it includes price, free tiers and fallback recommendations, not only latency.

---

## 10. Trust, security and legal

You are asking people for API keys and email addresses. Trust is a feature.

### 10.1 Public trust pages

- **Methodology:** what is measured, how, from where, with what sample size; what is explicitly not measured.
- **Data sources and licenses:** every third-party source, its license, and the date last read.
- **Corrections policy:** how to report a wrong fact, expected response time, public correction log.
- **Changelog:** catalogue, price and incident history.
- **Security page:** how keys are handled, what leaves the browser, what is stored, how to report a vulnerability.
- **`security.txt`** and a responsible-disclosure address.
- **Status page:** your own uptime, because a reliability site must be reliable.
- **"How we make money":** affiliate and sponsorship disclosure in one place.

### 10.2 Security checklist

- Keys never leave the user's machine except to the provider. The local service is loopback-only; confirm the deployed build refuses public `Host`/`Origin` on `/api/*` and `/auth-api/*` as the README claims.
- CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Rate limits on auth, assistant, reset and any public write endpoint.
- Session rotation, secure cookies, CSRF protection on state-changing routes.
- OAuth redirect URIs restricted to the production domain; Google/Microsoft app verification if required.
- Dependency audit and Dependabot/Renovate.
- No secrets in `dist/`, no `.env` or `.modelpulse-keys.json` in the deployed artifact.
- Backup restore test; document retention.
- Error monitoring with PII scrubbing.
- Assistant budget caps and prompt-injection boundaries. It must never spend unbounded credit or reveal keys.
- Public API is read-only and static where possible; dynamic endpoints need quotas and caching.

### 10.3 Legal checklist

- Privacy policy (what you collect, why, retention, export/delete, subprocessors).
- Terms of service (acceptable use, no warranty on measurements, limitation of liability).
- Cookie policy only if you use non-essential cookies; cookieless analytics avoids a banner.
- Data licenses and attribution for third-party benchmarks.
- Trademark policy for model and provider names; state that you are not affiliated.
- Disclaimer that measurements are observations, not guarantees, and that prices/terms can change.
- GDPR/CCPA request path (export and delete account data).
- Email opt-in and unsubscribe compliance.

---

## 11. Monetization (after retention, not before)

Do not put ads on the catalogue at launch. It contradicts the neutrality brand.

| Tier | Price | What it includes |
|---|---|---|
| **Free** | $0 | Catalogue, live status, compare, calculator, one watchlist, 7-day history, community data. |
| **Pro** | $9–12 / month | Unlimited watchlists, instant alerts, 1-year history, CSV/JSON export, API quota, private measurement history, saved comparisons. |
| **Team** | $49–99 / month | Shared watchlists, Slack/webhook alerts, SSO, audit log, longer retention, priority support. |

Additional revenue, in order of fit:

1. **Affiliate/referral links** to provider sign-ups and credits, clearly disclosed.
2. **Sponsored placements** that are visibly labelled and never change ranking.
3. **Commercial data/API license** for the open dataset and historical series.
4. **Consulting or migration services** only if you want a services business; it does not scale.

The free tier must remain genuinely useful. The paid tier sells *time* (history), *automation* (alerts/API) and *teams*, not access to the truth.

---

## 12. The 90-day plan

**Read this first.** The checkboxes below were written in October and were not maintained as the
product shipped. They are now marked against the code, checked on 2026-12-09: a box is ticked only
where the capability is reachable by a reader, not where a type, a plan page or a test fixture
exists. Items that are **decided against** are ticked too, with the reason — a plan that keeps
listing a thing the site has deliberately refused to build is a plan that cannot be finished.

Owner-blocked items stay unticked and say so.

### Weeks 1–2: make it publishable

- [x] Rewrite the homepage around the wedge; add a landing layer and three CTAs. The landing is at `/`, the dashboard at `/app`, and the live proof is a real gateway probe rather than a static screenshot.
- [x] Add demo mode with clearly labelled sample data. One illustrative call, in a sealed surface: the numbers are constants, never written to the catalogue or to storage, and the panel says **SAMPLE** on every line.
- [x] Refresh the curated catalogue: lifecycle status is on every row, retired rows are out of the default view, and the deprecation radar prints **Not published** where the publisher names no successor. The one honest gap: 20 retired or deprecated rows carry no successor because no publisher notice names one, and the site says so rather than guessing.
- [x] Fix first-paint count jumps and provider-level RTT presentation. The boot frame waits for the catalogue, the rail says **catalogue still loading — these totals are not final yet**, and a provider's gateway RTT is shown once in the header rather than repeated on every card.
- [x] Add legal, methodology, data-sources, security and contact pages. Eight pages, one content module, so the crawler and the browser cannot be shown two different policies.
- [x] Add sitemap, robots, canonical, `og:url`, per-page metadata, JSON-LD. **379 URLs**, each with one `h1`, a title, a canonical and a description; `npm run verify:seo` refuses the build otherwise.
- [x] Enable analytics and error monitoring; add uptime monitoring. **Error reporting is live** (the site collects its own error reports) and **uptime is covered** by the hourly status task and the public status page. **Analytics is chosen — Cloudflare Web Analytics** (free, cookieless, aggregate-only; PR #160): injected at build time only when `CLOUDFLARE_ANALYTICS_TOKEN` is set and `SITE_ORIGIN` is the production domain, with the CSP allowing the beacon's host only then. Until both are true, no third-party request leaves the reader's browser — verified live on 2026-12-13.
- [ ] Set up the production domain, email domain, SPF/DKIM/DMARC. **Owner.** The domain does not resolve yet, and the build stays `noindex` until it does. **Email deliverability is done without a domain**: the sign-in code goes through Gmail SMTP (Gmail's own DKIM, gmail.com's SPF/DMARC), proven delivered on the box 2026-12-13; `npm run verify:mail` reports the transport as a fact. SPF/DKIM/DMARC for the site's own domain become relevant only once `aimodeldashboard.com` is registered
- [ ] Test signup, login, reset, OAuth and alert emails end to end. **Partly done.** Every flow is implemented and unit-tested, including the OAuth state signing and the "one code per address" rule; the end-to-end run needs the owner's live Google, GitHub and Microsoft credentials.
- [ ] Run a private beta with 20–50 developers; watch where they get stuck. **Owner.**

### Weeks 3–4: close the table-stakes gaps

- [x] Compare page (2–4 models) with shareable URLs. **217 comparison pages** are prerendered, and `/compare/<a>-vs-<b>` resolves for a reader who never runs JavaScript.
- [x] Watchlist and email alerts (outage, price change, deprecation). `/auth-api/alerts` subscribes, unsubscribes and caps the list; one digest goes out on a status change.
- [x] Daily price and lifecycle snapshots; history charts. The price index and the status history are recorded daily and drawn as sparklines and bars.
- [x] Public status page with 90-day bars. `server/statusPage.mjs` keeps **90 days**, one row per provider per day, and says what the readings are (one machine's view, not a verdict).
- [ ] Benchmark ingestion with source and date; quality-vs-price and quality-vs-speed charts. **Half done.** Every benchmark row carries its definition, its leaderboard URL and the date it was read, and the cards show the quality signal; there is no automated ingestion, so the catalogue is curated rather than harvested.
- [x] Data freshness badges and a correction link. The deck counts what was checked and how long ago, the model drawer carries the row's own date, and the contact page is the correction route.
- [x] CSV/JSON export. The data API exports price history, status history or the catalogue, as CSV or JSON, at ten exports a minute per key.
- [x] Code-split the app; test with 1,000+ models. The dashboard is its own chunk and the content pages are separate ones; the catalogue carries **971 models** in a reader's browser without keys and more with them.

### Month 2: build distribution

- [x] Public API v1 and MCP server. The **data API** ships (price history, status history, export). A hosted **MCP server is decided against**: the site's own API page says why — the data API and `llms.txt` give an agent the same two things without a second service to run and keep alive.
- [x] `llms.txt` and API docs. `llms.txt` ships with the site origin; the API page documents every endpoint, every limit and every error code, and is dated so a stale claim can be caught.
- [ ] Embeddable SVG badges. **Not built.** It is a distribution feature that only works once there is a public address to embed from, so it waits on the domain rather than pretending otherwise.
- [ ] Provider scorecards. **Not built.** Provider pages carry the facts today — model count, free tier, rate limits, status and the sources they came from — but there is no measured scorecard per provider.
- [x] Model Finder. The grid's **Find** button asks three questions — what the model is for, what matters most, any constraint — and narrows the catalogue to the answer. It recommends nothing: it filters, and the count it prints before you apply it is the same number the grid shows afterwards.
- [x] Cost Planner 2.0. The quota calculator ships, reading each provider's published limits and saying **not published** where the provider states none.
- [ ] Open dataset v1 + a quarterly report. **Decided against as stated:** the catalogue export is the catalogue this site publishes, with the fields it can stand behind; republishing the upstream registry wholesale is not this site's to give away.
- [ ] Launch: Show HN, Product Hunt, relevant subreddits, X/LinkedIn. Stagger the channels over two weeks so you can respond to each. **Owner**, and gated on the domain.
- [ ] Start the weekly price/reliability report. **Not built.** The changelog and the status history carry the facts a weekly report would be made of; the report itself is still to be written.

### Month 3: build the moat

- [ ] Opt-in community measurements with aggregation thresholds. **Not built.** The widget collects editorial votes, with one vote per account or signed anonymous cookie and aggregate totals only.
- [ ] CLI and GitHub Action. **Not built.** The data API is the thing they would wrap.
- [ ] Migration planner and AI Stack Audit. **Half done.** The audit report ships as a crawlable page with its own limits stated; a migration planner does not.
- [ ] Saved playground runs. **Half done.** Every measurement this browser makes is stored per model and survives a reload, with its timestamp and the quota left at the time of the call; there is no named run history and no comparison of two runs side by side.
- [ ] Slack/Discord alerts. **Not built.** It needs the owner's webhook and the owner's terms.
- [ ] Pro tier experiment with 20–30 users; measure willingness to pay. **Blocked on the owner's live Razorpay keys and KYC.** The portal runs in test mode only.
- [x] Scale SEO pages only where you have unique data. **379 URLs**, generated from the catalogue rather than from a template: model pages, comparison pages, provider profiles, five best lists, the deprecation radar, the free-tier index, the rate-limit index, the audit and the price index.
- [x] The models this site knows about and cannot call. **Decided 2026-12-10 and built the same day.** They stay out of the catalogue — a row this site cannot call cannot be measured, copied into a configuration or fallback-routed to — and they get their own index at `/known-models`: every rail, its count, the reason it is not callable, and a sample of its rows with the published price and the day it was read. An index, not a dump: the full table belongs to the catalogues that publish it. **2,890 models across 18 rails.**
- [x] Provider adapters for the callable-but-unbuilt rails. **Fireworks, done 2026-12-10**: its chat route was probed directly and found live, so its 382 rows moved out of the index and into the catalogue, measurable by a reader with a key. The probe also corrected two beliefs — Hyperbolic's inference endpoint is decommissioned (404), and Cerebras' price catalogue prices eight models its shared endpoint no longer serves. **Every remaining rail has been probed too (2026-12-10)**, and the index now states what each one actually is: Oracle and IBM speak their own request formats, Databricks and Snowflake serve from per-deployment and per-account endpoints, Cloudflare's route is account-scoped, GitHub's host answers every path with `OK`, Inference APIs answers 500, W&B's host does not resolve, and Baseten's catalogue rows are deployment names. **Vercel AI Gateway is the one worth doing next**: its model list is keyless and carries the gateway's own prices for 535 models — 329 of them language models — so it is a *price source*, not just a rail.

### 12.1 What is actually left

Seven things are unfinished, and they are not equally urgent:

1. **The domain.** Everything public waits on it: the launch, the badges, the analytics decision and the email domain.
2. **Analytics.** The only missing piece of the publication basics. It needs an owner's choice of a cookieless provider, not more engineering.
3. **The weekly report.** The data exists; the writing does not.
4. **Provider scorecards.** A measured, sourced summary per provider, which the provider pages are halfway to already.
5. **Saved runs, a CLI, a GitHub Action, and the community measurement network.** The moat work: months 2 and 3 in one list, and each one is a project of its own.
6. **The two open measurement gaps:** benchmark ingestion (curated today) and an end-to-end auth run with real credentials.
7. **Everything the owner holds:** live Razorpay keys and KYC, the webhook re-registration, the co-founder escalation route, the rclone client id, the 2,742-model decision (now decided — see Month 3), and the private beta.
8. **Provider adapters for the callable-but-unbuilt rails.** Fireworks is done — its route was probed and found live, and its 382 models are catalogue rows now. **Cerebras' route works too**, but its price catalogue prices models its shared endpoint has retired, so its catalogue rows have to come from its own list rather than from a transcription. **Vercel AI Gateway is next and it is the biggest prize**: its model list is keyless and carries the gateway's own prices, context windows and types for 535 models — 329 of them language models — so it would add a *price source* rather than just a rail. What is left after that is Baseten (a rail whose rows are deployment names) and Alibaba's other Qwen platforms (different endpoints from the DashScope rail the site already reads). The rest — Oracle, IBM, Databricks, Snowflake, Cloudflare, GitHub, Inference APIs, W&B — are not rails for this app at all, and the index now says exactly why.

### Success metrics for the first 90 days

| Area | Metric | Target |
|---|---|---|
| Activation | Visitors who run a measurement or copy a fallback in the first session | 15% |
| Retention | Week-4 return rate of signed-in users | 25% |
| Alerts | Watchlist subscribers who open at least one alert | 40% |
| SEO | Indexed model/provider pages | 80% of catalogue |
| Distribution | Referring domains | 50 |
| Data | Fields with a source and a read date | 90% of curated facts |
| Data | Freshness: curated facts verified in the last 90 days | 80% |
| Revenue | Pro conversions (if launched) | 2% of active users |

---

## 13. What not to build (yet)

- **A generic LLM gateway/proxy.** OpenRouter, LiteLLM, Portkey, Cloudflare and Vercel already own this. It brings billing, abuse, uptime and support burdens. Generate configs for them instead.
- **A general leaderboard/arena.** Artificial Analysis and LMArena have the network effects. Cite them; do not fight them.
- **A chat product.** You will not beat ChatGPT/Poe on model access or UX.
- **A news site.** Commodity, high cadence, low differentiation.
- **A mobile app.** The web app is the product; mobile can wait for retention proof.
- **Enterprise features** (SSO, audit logs, SLAs) before you have team demand.
- **An opaque composite score.** If you cannot show the formula and the raw components, do not publish the number.
- **Paid ranking without disclosure.** One undisclosed placement destroys the provenance brand.
- **Crypto/token mechanics.** It attracts the wrong audience and regulatory overhead.

---

## 14. Risks and mitigations

| Risk | Why it matters | Mitigation |
|---|---|---|
| **Scope creep** | A solo developer can build features forever and launch never. | Ship the P0 list, then a weekly cadence. Say no to everything in §13. |
| **Stale data** | A model site with retired models at the top is worse than no site. | Lifecycle fields, automated refresh, CI freshness gates, a public "last verified" date. |
| **Data licensing** | Benchmarks and prices have terms. | Cite and link; check licenses; publish only data you own or that is CC-BY; keep a source ledger. |
| **Alert fatigue** | Too many notifications and users mute everything. | Digest by default, severity levels, per-model mute, quiet hours, deduplication. |
| **Key security incident** | One leak ends the trust story. | Keys stay local; no server storage; session-only mode; security page; audit; bug bounty later. |
| **Assistant cost/abuse** | A public assistant can spend real money. | Per-IP/account limits, budget caps, caching, provider fallback, kill switch. |
| **SEO is slow** | Organic traffic can take 6–12 months. | Do not rely on SEO alone; ship API/MCP/badges, open data, communities, newsletters. |
| **Competitor response** | OpenRouter or Artificial Analysis can add a feature overnight. | Compete on trust, personal measurement and operational output, not on catalog size. |
| **Model churn** | New models every week; curation burns out. | Automate registry ingestion; curate only the top 50; let the long tail be registry-only and labelled. |
| **Solo burnout** | The project is already large. | Timebox; reuse the account service; buy instead of build (email, monitoring, analytics). |

---

## Appendix A — Homepage copy draft

**H1:** Measure the AI models you actually use.

**Sub:** ModelPulse runs real requests with your own keys, shows where every number came from, and gives you a drop-in fallback config when a provider fails.

**CTAs:** `Measure a model` · `See live status` · `Explore 700+ models`

**Trust strip:** No invented benchmarks · Every figure measured or sourced · Your keys stay on your machine

**Three steps:**

1. **Connect a key** — or try the demo with clearly labelled sample data.
2. **Measure** — real TTFT, throughput and cost from your machine and your account.
3. **Route** — compare offers and copy a fallback config in the format your stack uses.

**Proof block:** "18 providers · 700+ models · 6 config formats · every number labelled measured, sourced or unknown."

---

## Appendix B — Data schema sketch

```ts
type Lifecycle = 'preview' | 'active' | 'deprecated' | 'retired';

interface ModelLifecycle {
  status: Lifecycle;
  releaseDate?: string;
  deprecationDate?: string;
  retirementDate?: string;
  successorId?: string;
  source?: SourceRef;
}

interface BenchmarkScore {
  key: string;
  label: string;
  score: number;
  unit: '%' | 'elo' | 'index';
  category: 'coding' | 'reasoning' | 'math' | 'knowledge' | 'agentic' | 'vision' | 'multilingual';
  source: SourceRef;
  methodologyUrl?: string;
}

interface ProviderPolicy {
  regions?: string[];
  dataResidency?: string[];
  retention?: string;
  trainsOnData?: boolean | null;   // null = not published
  compliance?: Array<'soc2' | 'iso27001' | 'hipaa' | 'gdpr'>;
  sla?: string;
  source?: SourceRef;
}

interface PricePoint {
  at: string;                      // ISO date
  inputPerMillion?: number;
  outputPerMillion?: number;
  cacheReadPerMillion?: number;
  cacheWritePerMillion?: number;
  batchDiscount?: number;
  source: SourceRef;
}
```

---

## Appendix C — API and MCP surface

### Read-only HTTP API

```
GET /api/v1/models?provider=&free=&capability=&lifecycle=&sort=
GET /api/v1/models/:slug
GET /api/v1/models/:slug/history
GET /api/v1/providers
GET /api/v1/providers/:id
GET /api/v1/status
GET /api/v1/incidents
GET /api/v1/changelog
GET /api/v1/benchmarks
GET /api/v1/export/models.csv
```

Serve static JSON from a CDN where possible. Add `ETag`, `Cache-Control`, CORS `*`, and a versioned base path. Do not require a key for the public catalogue. Rate-limit only dynamic endpoints.

### MCP tools

| Tool | Input | Output |
|---|---|---|
| `search_models` | query, filters | matching models with price, context, status |
| `get_model` | slug or alias | full spec, offers, benchmarks, lifecycle, sources |
| `compare_models` | 2–4 slugs | side-by-side table and a short verdict |
| `get_status` | provider or model | current status, 90-day uptime, p95, incidents |
| `recommend_fallback` | model, constraints | ranked alternatives with reasons and config |
| `estimate_cost` | workload | monthly cost across models, free-tier exhaustion |
| `get_deprecations` | date window | retiring models and successors |

MCP is how agents will consume this data. Shipping it early is cheaper than shipping a mobile app and far more strategic.

---

## Appendix D — Sources and competitor links

Checked 20 October 2026:

- OpenRouter — https://openrouter.ai/models, https://openrouter.ai/compare, https://openrouter.ai/rankings
- Artificial Analysis — https://artificialanalysis.ai/
- LMArena — https://lmarena.ai/
- PricePerToken — https://pricepertoken.com/
- models.dev — https://models.dev/
- LLM API Cost — https://www.llmapicost.dev/
- LLM Gateway routing docs — https://docs.llmgateway.io/features/routing
- LLM Latency Tracker — https://github.com/mazamaka/llm-latency-tracker
- OrcaRouter leaderboard — https://www.orcarouter.ai/leaderboard
- LiteLLM — https://github.com/BerriAI/litellm
- Portkey — https://portkey.ai/
- Helicone — https://www.helicone.ai/
- Cloudflare AI Gateway — https://developers.cloudflare.com/ai-gateway/
- Vercel AI Gateway — https://vercel.com/ai-gateway

These are reference points, not endorsement. Verify current features and licensing before citing them on the public site.

---

## Appendix E — One-page launch checklist

*Updated 2026-10-21. The ticked items were done in the days leading up to the launch kit.*

**Product**

- [x] Demo mode with sample data, clearly labelled.
- [x] Landing page with a plain-language value proposition, three CTAs, a trust strip and a live product probe.
- [x] Timed first-visit handoff: a 12-second, pauseable, scroll-aware countdown on `/` animates into `/app`; returning visitors skip the landing; `/?intro=1` forces it back. **Verified in a real browser** — `npm run verify:landing`.
- [x] Compare page and shareable comparison URLs.
- [x] Watchlist and at least one alert channel — the alert channel existed (per-model subscriptions, a digest script, a button on every model) but there was nowhere to *see* what you followed. There is now a Watchlist tab: the models you follow, with the current price and lifecycle state of each, and a way to stop following one. The price is the point — a model that was cheap when you followed it and is expensive now is what you want to notice.
- [x] Status page with history — `/status` is generated by the server from a recorded history, one row per provider per day, written by a scheduled probe of the same gateways the browser measures. It says when recording started, it does not backfill, a day with no bar is a day nobody looked rather than a day the provider was down, and the local runtimes are kept apart from the providers. It found that the catalogue's Microsoft endpoint did not resolve at all.
- [x] Deprecated models excluded from recommendations.
- [x] All curated facts sourced or explicitly marked unknown — **the 2026-10-21 publisher pass corrected 20 of 50 rows**; see `RETIREMENT-AUDIT.md` and the README's catalogue section.
- [ ] Mobile layout and keyboard navigation checked.

**Content added 2026-10-21**

- [x] `/deprecations` — the deprecation radar: what is retiring, when, and the model the publisher names in its place. Rows the publisher never served are kept in a separate section.
- [x] `/free-tiers` — the free-tier index: every provider's published terms, the card requirement, and the date the page was read. "Not checked" stays distinct from "publishes none".
- [x] Provider alternatives — on every provider page, with the reason drawn from a published figure.
- [x] `/audit` — the October 2026 publisher pass, **published**. All 50 hand-curated rows read against the publishers' own documentation; twenty changed, five were added, and all 18 provider free-tier summaries were rewritten. Each finding states what the site said, what the publisher says, and how the wrong value got there. It is the proof of the site's central claim rather than an apology for it.
- [x] `/price-index` — the price index, published. A level (the median listed input price at the last reading, with the count it was taken over) and a movement ledger (114 dated changes across 52 models, each with the price before and after). Deliberately **not** a line drawn through history: the snapshot records changes rather than full daily copies, so a historical median would be a reconstruction with an unknowable basket — and the page says so rather than drawing one anyway.

**Technical**

- [x] `npm run lint && npm test && npm run build` green.
- [x] Bundle code-split — the playground, quota calculator, comparison table, assistant and detail drawer load when first opened, and the **dashboard itself is a separate chunk from the landing**. Main bundle 704 kB → 278 kB.
- [x] Sitemap, robots, canonical, OG tags, JSON-LD.
- [x] **Crawler policy for the 12s landing handoff — decided and implemented.** A crawler is not handed off: it stays on the landing, reads the same page a reader does, and the response headers point it at the canonical URL. A crawler that followed the redirect would land on `/app`, which is `noindex`, and index nothing. See `server/crawlerPolicy.mjs`.
- [x] Security headers and CSP. The inline returning-visitor guard is allowed by **hash**, computed from the built `index.html`. The `connect-src` allowlist is **generated** from the app's own endpoint tables and the build fails if it drifts.
- [x] The web fonts are **self-hosted**, which removed the last third-party request from page view and made the privacy page's claim literally true. It also took the font stylesheet off the critical path — it was 1,515 ms.
- [x] Rate limits on auth, assistant and public writes.
- [ ] No secrets in the deployed artifact — the check is in `LAUNCH-KIT.md` §6; it needs a real deployment to run against.
- [x] Error monitoring — self-hosted, scrubbed in the browser before the request leaves. Uptime monitoring still needs an external probe.
- [x] Backups and a **tested** restore — `npm run verify:restore` takes a backup, destroys the live database, restores it and checks every row. `npm run restore` is the tool, and it verifies the backup before touching anything, keeps the previous database aside, and removes the stale write-ahead log. The test found that backups were being taken on *every boot*, so fourteen restarts in an hour would have pushed out three days of history.
- [x] 404 page (`dist/404.html`, real 404 status from the standalone server, `noindex,follow`).
- [x] 500 page and a **tested** error path — `dist/500.html`, real 500 status, JSON for API callers, security headers on the error response, and a loopback-only fault-injection route so the path can be exercised. `npm run verify:error-page`.
- [x] An automated QA pass — `npm run qa` checks every route's real status, every generated page's metadata, every internal link, the build's outputs, the headers and the claims the new pages make.
- [x] Lighthouse baseline — `npm run verify:lighthouse` records scores and metrics for four pages in both profiles, and compares against the stored baseline. Accessibility 100 and SEO 100 on every page; desktop performance 90–98.
- [x] The catalogue at 1,000+ models — grouping 2,000 models takes 4 ms, a filter pass 0.1 ms, and the grid is scoped to 24 families whatever the catalogue holds.
- [x] Keyboard navigation — `npm run verify:keyboard` drives real Tab and Shift+Tab presses and checks the skip link, the focus ring, the tab order, the drawer's focus trap and where the focus goes when the drawer closes. It found that the model card was a `<div onClick>`, which no keyboard user could open; the name is a real button now.
- [x] Cross-browser — `npm run verify:cross-browser` checks that Safari fetched everything the page needs. It found two bugs Chrome could not: `upgrade-insecure-requests` broke every asset on a plain-HTTP origin (Safari does not exempt loopback; Chrome does), and the CSP allowed only the first inline script's hash.
- [x] Firefox — `npm run verify:firefox` drives Firefox 158 through geckodriver. The landing renders, the live proof answers 6/7 gateways, the handoff works and the dashboard renders. Its tap-target audit is what found the landing's 19px controls.
- [x] Mobile — `npm run verify:mobile` drives Chrome on a real Android phone over USB. It found the CSP gap that blocked MiniMax's status feed (`status.minimax.io` was missing while the *link target* `platform.minimaxi.com` was listed), and 56 tap targets that no keyboard or mouse test would have found.
- [ ] Mobile Safari. Safari on iOS has its own engine, its own viewport rules and its own touch handling; the iPhone check is not yet run.

**Trust and legal**

- [x] Privacy, Terms, Cookie (if needed), Security, Methodology, Data sources, Contact.
- [x] Correction policy and public changelog.
- [x] License and attribution for third-party data — the data-sources page now names each source, what it provides, the licence it is used under and what was changed. Epoch AI's benchmark data is CC-BY with attribution required, and the credit is given. `npm run verify:attribution` checks every link on the page in a real browser and distinguishes "reachable" from "refuses bots" from "dead" — and it found that the GPQA leaderboard citation pointed at a 404 for a different benchmark, and that the project repository link does not resolve because the repository is not public.
- [ ] OAuth apps configured for the production domain.
- [ ] Email authentication (SPF, DKIM, DMARC) and deliverability test.
- [x] Account export and delete — both are in the account menu. `npm run verify:privacy` signs up, exports and deletes through the real API, and checks that the session stops working afterwards. The export leaves out the password hash, the session tokens and the one-time codes, and says so in the file. The delete erases everything belonging to the account in one transaction.
- [x] The account menu is usable — its buttons no longer sit on top of each other and the panel no longer lets the dashboard's figures read through it. `npm run verify:account-menu` renders it in a real browser at four widths and measures what was drawn; it runs in CI, because a stylesheet defect is invisible to a unit test and every test in the repository was green while the menu was unusable.

**Distribution**

- [ ] Analytics events for activation, compare, fallback copy, alert signup. The site's position is no third-party scripts by default, so this needs a first-party, cookieless decision rather than a snippet.
- [ ] Waitlist or newsletter.
- [x] Launch posts drafted for Show HN, Product Hunt, X, LinkedIn and the subreddits — `LAUNCH-KIT.md` §3.
- [x] Public API/MCP/llms.txt or a dated plan for them — all three. `llms.txt` is generated from the site's own tables so it cannot go stale, and the documents carry the `Link: </llms.txt>; rel="describedby"` header the convention recommends. The API plan is published at `/api`, with dates, with what each phase would let a caller do, and with what will never be built and why — the second half being the part that saves every reader from asking.
- [x] One piece of original data ready to publish (price or reliability report) — two, in fact. `/audit` is the publisher pass in full: fifty rows read against the providers' own documentation, twenty changed, every finding with the before, the after and the mechanism. `/price-index` is the price ledger: the median listed input price at the last reading, and every recorded price movement with its date and the price before and after. Neither is backfilled, neither is extrapolated, and both are generated from files in the repository so they cannot drift from what was recorded.
- [x] A status feed that publishes **events** rather than readings — `/status/rss.xml`. One item per state change, not per six-hourly reading: a provider that answered every day for a month produces no items. It is served by the server from the same recorded history the page draws, and `npm run verify:status-feed` checks it over HTTP. Building it found a recorder fault — a probe that timed out was stored as `degraded`, so one machine losing its connection turned into fifty provider outages in the history. A timeout now records `unknown`, and `npm run repair:status` rewrites the days recorded before the fix.
- [x] A rollback plan and a named on-call window for launch day — `LAUNCH-KIT.md` §2 and §6.
- [x] The private beta kit — `BETA-KIT.md`.

---

*This document is a plan, not a commitment. Revisit it every two weeks and delete anything that no longer serves the wedge: measured, sourced, personal, operational.*


