# AI Model Pulse

A client-side dashboard for tracking AI model and provider health, free-tier quotas, and
drop-in fallback routing. The landing page at `/` explains the product; the dashboard is at
`/app`.

There is no backend for the figures. Every metric is either read from the hand-written
catalogue in `src/data/` or measured in the browser at runtime, and the UI is built to keep that
distinction visible — see [Metric provenance](#metric-provenance).

There *is* an optional backend for **accounts**: a self-hosted service that signs readers in with
an emailed code and keeps their measurements. It stores no metrics of its own and is not required
for anything except following one reader's readings to another machine — see
[Accounts](#accounts).

There is also a **site-aware assistant** — the Ask button in the header — that answers questions
about the catalogue, researches the web when the catalogue is not enough, and can open the model it
recommends in the reader's preview drawer. It runs on the same provider keys as the measurement
service and logs only aggregates — see [The site assistant](#the-site-assistant).

A persistent **AI Model Pulse community decision** asks readers to choose the next
editorial topic, content format or low-risk product priority. It never asks
them to validate a fact, price, security property, legal statement or safety
claim. One account or signed anonymous cookie receives one vote per decision;
the public response contains aggregates only. The widget and its voting API
run on the Node-server origin behind the tunnel; the static SITE-02 fallback
does not serve them — see
[Community decision widget](COMMUNITY-DECISION.md).

The widget is live on the box's public route
(`https://sapthagiri.tail8fb3df.ts.net`, Tailscale Funnel → `127.0.0.1:4173`) as of
2026-11-27, and one vote has been recorded and refused a second time from the same signed
anonymous cookie — an **operator acceptance test, not reader traffic**, disclosed in
[`COMMUNITY-DECISION.md`](COMMUNITY-DECISION.md). The custom-domain route
(`aimodeldashboard.com`) is still not built: the domain is unregistered.

There is also **provider-outage alerting** via paid subscription — Razorpay-backed billing with
daily status-change digests sent to people who follow a provider's models — see
[Paid subscriptions](#paid-subscriptions-razorpay).

Every model card states a price or says it has none, and the card names where the figure came
from: the provider's own endpoint, a third-party catalogue's transcription, or a gateway's
listing. Those are not equally good evidence, so they do not look the same. A model no source
prices reads **Not published** — never a guess, a range, or a sibling's price. See
[Prices](#prices).

## Running it

```bash
npm install
npm run dev      # dev server with HMR, measurement service included
npm run build    # tsc -b && vite build && prerender + verify:deploy-origin
npm run preview  # serve the production build (no measurement service)
npm run serve    # serve dist + the measurement service on one origin
npm run serve:public   # same, but bound to all network interfaces (0.0.0.0) — for a machine that IS the server
npm start        # build, then serve
npm run lint     # oxlint
npm run test     # vitest, then the CLI's node:test suite
npm run test:cli # the CLI and shared stack engine only
npm run build:cli-catalogue  # refresh the snapshot the published CLI carries
npm run send:stack-alerts    # deliver stack alerts to Slack/Discord/webhooks
npm run verify:mail          # send one test email through the configured SMTP server
npm run verify:oauth-config  # print the localhost OAuth redirect URIs and env names
npm run verify:auth-e2e      # drive signup, reset, trial, stack publish and delete over HTTP
npm run verify:uptime        # check /healthz and the public API from outside the process
npm run report:weekly        # generate the weekly price/reliability report
npm run report:quarterly     # the same, over a 90-day window, for the quarterly report
npm run export:open-data     # build the DOI / Hugging Face / Kaggle upload bundle
npm run verify:deploy-origin   # refuses a build whose origin is the placeholder, localhost or plain HTTP

# Price collection — the four steps the daily chain runs, one at a time
npm run snapshot:provider-prices   # DeepInfra, Novita, HF → src/data/providerPriceSnapshot.ts
npm run fetch:reference-prices     # LiteLLM + models.dev → src/data/referencePriceSnapshot.ts
npm run build:price-index          # registry snapshot → the /price-index projection
npm run build:site02-fallback      # committed evidence → the separate dist-site02 static artifact
npm run verify:site02-fallback     # verify the five static files (add --remote for a published check)
npm run decision -- list            # owner-local community decision administration
sh scripts/price-chain.sh          # all four steps, then commit + push (macOS; refuses a shut lid)
```

Set `SITE_ORIGIN=https://<your-domain>` before building for production, with the registered domain in place of `<your-domain>` (the intended one is `aimodeldashboard.com`, which does not resolve yet). That is the domain the site is published under, and the one every canonical, sitemap URL and RSS link must name — the box's Tailscale name (`sapthagiri.tail8fb3df.ts.net`) is the private route *in*, never the canonical origin. A deploy gate refuses any build whose origin is the placeholder (`https://modelpulse.invalid`), localhost, plain HTTP, or that mixes hosts across sitemap/landing/llms.txt/robots.txt.

`npm run dev` and `npm run serve` both expose the [local measurement service](#the-local-measurement-service),
including the machine key vault — so one key set is shared by every browser on this machine.
`npm run preview` does not — it is Vite's static preview, so the app falls back to probing from the
browser and to storing keys in this browser alone. Everything still renders; it just observes less.

The catalogue's bulk rows are served as a **generated file** — `public/catalogue.json`, written by
`npm run build:catalogue` and copied into `dist/` by the build. A server that does not have it
still runs the app, but lists only the models the browser can reach: a few hundred instead of
~1,240. The page says so directly under the count rather than letting the number read as a
catalogue that lost models, so if you see that notice, run the build in the tree the server is
actually serving.

## What's in it

`/` is a landing page built around one claim — your models, your keys, real numbers — with a
live gateway probe, three routes into the product, and a plain-language explanation of how
measurement works. It does not start the dashboard's sweep. A first visit gets a 12-second,
pauseable, scroll-aware countdown and then animates into `/app`; a returning browser skips the
landing entirely. `/?intro=1` forces the landing back; its countdown starts immediately like any
first visit, and scrolling pauses it. For a Lighthouse run or screenshot that must not navigate
mid-audit, add `hold=1` (`/?intro=1&hold=1`) to hold the countdown.

`/app` is the dashboard. Its tabs are driven from state in `src/App.tsx`:

| Tab | What it does |
|---|---|
| **Model Catalog** | Grid and table views over the catalogue. Filter by provider, free tier, capability and health; sort by recommended/health, measured throughput, gateway RTT or context window. The **Find** button opens a guided path for a reader who does not yet know which facet they want: what the model is for, what matters most, any constraint. It recommends nothing — it narrows the catalogue, and the count it prints before you apply it is the same number the grid shows afterwards. |
| **Outage & Fallback Router** | Ranks healthy replacements for a degraded model and generates drop-in configs in 7 formats (OpenAI, Cursor, Continue, Cline, Python, cURL, LiteLLM). |
| **Multi-Model Playground** | Runs one prompt across up to 4 models side-by-side and compares TTFT, throughput and cost. Real measurements need an API key for each provider; without one the tile reports the block and calls nobody — it never fabricates a response. |
| **Free Quota & Savings Calculator** | Rate-limit reset windows and a token-workload savings estimate. |
| **Compare** | Side-by-side comparison of up to four models, with a shareable `/compare/<a>-vs-<b>` page. |
| **Fastest** | The models with the best observed speed and health, measured from this machine. |
| **Changelog** | Catalogue additions, removals and specification changes. |
| **Stack** | Save the models you ship on, see lifecycle and provider risk, declare monthly token volumes for a cost estimate, publish a shareable `/s/<slug>` page, and connect Slack/webhook alerts. |

### The stack, the CLI and the public page

A **stack** is the set of models that depend on each other, not another name for a watchlist. It is
stored against an optional account (`/auth-api/stacks`), rendered by the same shared report engine
as the terminal and the public page, and it is the unit the paid plan sells more of: free keeps one
stack of five models; Pro and the 14-day trial keep five of fifty, with Slack and webhook alerts.

```bash
npx modelpulse check .              # scan a repo for catalogue model ids
npx modelpulse check . --fail-on retired   # CI gate
npx modelpulse check . --live               # add the site's current provider status
npx modelpulse push . --token <session-or-api-key> --public   # save it and get a /s/<slug> page
npx modelpulse info gpt-4o
npx modelpulse fallback claude-3-5-sonnet
npx modelpulse find --task coding --budget 2   # shortlist by published facts
npx modelpulse cost gpt-4o --requests 10000 --input 500 --output 300
npx modelpulse audit .              # risk plus a migration plan
npx modelpulse mcp                  # MCP stdio server for agent hosts
```

The CLI is free, stateless and offline: it reads a dated snapshot that ships with the binary. It is
the acquisition wedge, not a replacement for the paid product — continuous history, alert delivery
and team-visible pages are what Pro adds. `.github/actions/modelpulse-check/action.yml` wraps the
same command as a composite action that writes the Markdown report to the job summary and can fail
a pull request at a chosen risk level.

A published stack is a server-rendered page at `/s/<slug>`, with `.json` beside it and a badge at
`/s/<slug>/badge.svg`. `/stacks` lists the stacks their owners have published; private stacks are
not listed.

The versioned public API is `/api/v1` — `models`, `models/:id`, `providers`, `providers/:id`,
`status`, `price-index`, `compare`, `fallback` and `community/:modelId`. It needs no key, sends
CORS `*`, and answers conditional requests with ETag/304. `/scorecards` is the human page for the same provider
components. Embeddable badges live at `/badge/model/<id>.svg` and `/badge/provider/<id>.svg`, and
the high-intent tools at `/find` (Model Finder) and `/cost` (Cost Planner) share their logic with
the CLI so a page and a terminal cannot disagree.

Saved playground runs live at `/r/<slug>`; the public page shows the measured numbers and never the
prompt. Opt-in community measurements arrive at `/measurements-api/sample` — no prompt, no key, no
account, no IP — and are published at `/api/v1/community/<modelId>` only once 20 samples exist.
A private stack has no slug to find. The open-data routes (`/data/catalogue.json`,
`/data/status.json?days=30`, `/data/price-index.json`, `/data/stacks.json`) expose the same figures
with attribution and CORS, and first-party analytics lives at `/events-api/event` — no cookie, no
IP, no identifier beyond a tab-scoped random id, dropped under Do Not Track.

Three crawlable pages answer the questions that come up when a provider changes something:

| Path | What it is |
|---|---|
| `/deprecations` | The **deprecation radar** — every deprecated and retired row, ordered by the date the change happens, with the model the publisher names in its place. Rows the publisher never served are in their own section, because that is not a deprecation and there is no migration to plan. |
| `/free-tiers` | The **free-tier index** — every provider's published free-tier terms, the credit-card requirement, and the date the page was read. Providers nobody has checked are listed apart from providers that publish no free tier: "we do not know" and "they say there is none" are different answers. |
| `/known-models` | The **known-but-not-callable index** — the models the price catalogues publish for hosts this site cannot reach, each rail with its count and its reason, and a sample of its rows with the published price and the day it was read. An index, not a dump: the full table belongs to the catalogues that publish it. |

Provider profiles carry an **Alternatives** block: other providers serving the same work, where
the reason is always a published figure — a price, a context window, a free tier, or the same
weights on a different gateway. Never a quality claim, because the catalogue holds no benchmark
that would justify one.

## Architecture

```
src/
  types/model.ts          Domain types, incl. the MetricSource provenance contract
  data/                   Hand-written catalogue: models, providers, incidents
  data/validateSeedData   Dev-only referential integrity check (runs on boot in dev)
  services/
    apiProber             Registry fetch, key store, serving-provider resolution, probing, playground
    providerStatusService Official status feeds, gateway RTT measurement (browser path)
    timing                The clock's own measured resolution; the floor under every reading
    fallbackRouter        Fallback ranking and config generation
    metricSelectors       Resolves each metric to { value, source }
    sparklineScale        Pure sparkline scaling maths (zero-anchored domain, shared card axis)
    applyProbe            Pure merge of probe results into model state
    inferenceProbe        Real per-model measurement using the user's own API key (browser path)
    localMeasureService   Client for the local measurement service; degrades to null when absent
  components/             UI. MetricValue renders a value with its provenance.
  components/CommunityDecisionWidget
                           Persistent AI Model Pulse topic/format vote; public totals only
  hooks/useAuth           Binds the shared account snapshot to React
  hooks/useFocusTrap      Modal focus containment and restore
  styles/tokens.css       Design tokens
  styles/base.css         What every document needs: reset, focus ring, a11y helpers, buttons
  styles/dashboard.css    The dashboard's own 200 kB, imported by App.tsx only
  styles/fonts.css        The self-hosted @font-face rules (generated)

server/                   Local measurement service. Plain .mjs — no build step.
  httpUtils.mjs           The HTTP primitives every route surface shares: one JSON writer,
                          compression, the content-type table, the local-host guards
  api.mjs                 HTTP surface: /api/health, /api/keys, /api/telemetry, /api/measure
  gatewayProbe.mjs        Server-side gateway probing (no CORS, real status codes)
  inferenceMeasure.mjs    Server-side real streaming measurement + upstream id resolution
  providerKeys.mjs        Where keys come from: the request, then .env
  securityHeaders.mjs     The CSP and the headers around it
  crawlerPolicy.mjs       Who is a crawler, and what it is given instead of a redirect
  errorLog.mjs            The self-hosted error log, and the scrub that keeps keys out of it
  errorRoutes.mjs         /error-api/* — same-origin, rate limited, bounded payloads
  cloud/                  Optional account service — SQLite, no build step
    index.mjs             Boots the DB, the mailer and the routes; takes the backups
    store.mjs             Accounts, one-time codes, sessions, per-account state
    routes.mjs            HTTP surface under /auth-api/*
    mailer.mjs            Real email via SMTP, or printed to the terminal
    index.d.mts           Types so vite.config.ts can import it
  communityDecision/      One active low-risk decision; one append-only vote per voter
    store.mjs             SQLite decisions, keyed votes and append-only evidence
    routes.mjs            Public /community-api/* and owner-only administration
  index.mjs               Standalone server: dist + /api + /auth-api + /community-api on one origin
```

Dashboard view state lives in `App.tsx`. Path routing for `/models/<id>`,
`/compare/<a>-vs-<b>`, the legal pages, `/providers/<slug>` and `/best/<slug>` is shared by the
prerenderer and the app through `pageSlugs`, `directoryPages` and `routeResolution`; the
landing/dashboard split is in `siteRoutes` and `main.tsx`. Unknown paths resolve to a real 404
document, not a silently opened catalogue. There is no state library.

### What each document downloads

The landing is the first thing a stranger sees, and it used to download the entire dashboard to
show it. The split is now by route and by use:

| Document | Loads |
|---|---|
| `/` (landing) | The base CSS (33 kB), the landing CSS, one 278 kB JS chunk |
| `/app` (dashboard) | The base CSS, the dashboard's 113 kB CSS, the 178 kB dashboard chunk, and each panel's chunk when it is first opened |
| `/providers/*`, `/best/*`, `/deprecations`, `/free-tiers` | The base CSS and one small page chunk |

The content pages are prerendered into their HTML, so the React version only has to make them
*interactive* — the text is already on screen while the chunk arrives. The dashboard has no
such fallback, so it keeps the static boot frame until it can replace it.

The CSS is split the same way: `styles/base.css` holds what every document needs, and
`styles/dashboard.css` holds the catalogue grid, the rail and the drawer — rules only the
dashboard uses.

## Metric provenance

This is the central design decision, so it's worth stating plainly.

The dashboard previously displayed vendor spec-sheet numbers, derived arithmetic
(`RTT × 0.72` presented as "TTFT") and hand-written constants with the same visual weight as
live measurements. Nothing distinguished an observation from an estimate.

An intermediate revision kept hand-written "reference" ballparks alongside measurements. That
was still a half-measure: the figures were never sourced from vendor documentation, so showing
them — even labelled `est.` — implied a provenance that did not exist. They have been removed.

`EndpointMetric` now records only what was actually observed:

```ts
latencyMs: number | null          // measured client RTT to the provider gateway; null until probed
ttftMs: number | null             // ONLY ever set by a real inference call
tokensPerSec: number | null       // measured from a real stream
lastChecked: string
rttHistory: number[]              // real RTT samples; drives the sparkline
probed: boolean                   // false = nothing observed yet
lastHttpCode: number | null       // real HTTP status, or null when the response was opaque
statusVerified: boolean           // true only when lastHttpCode was genuinely read
```

`MetricSource` is `'live' | 'unavailable'` — there is no third state. `MetricValue` renders a
measured reading in full colour and an unmeasurable metric as an em dash with a tooltip.
Sorting and fallback scoring read through `metricSelectors`, so they rank on the same values
the UI shows.

Consequences worth knowing:

- **TTFT is never derived.** It requires a real inference call. Without an API key it renders
  `—`, not a plausible number.
- **RTT is a gateway measurement, not a model measurement.** Probes target
  `PROVIDER_PING_TARGETS[providerId]`, so every model on a provider shares the same latency
  series and the same sparkline. The UI labels it "Gateway RTT" for that reason.
- **The probe always hits the API host that serves the models — never the provider's status
  page.** A status page is a different server: Cloudflare-fronted, edge-cached, serving a
  static JSON file rather than the models. OpenAI and Anthropic were measured at their status
  pages until 2026-12-14, while every other provider was measured at its API host, and the
  published Anthropic figure came out **34% below** what a typical network sees on
  `api.anthropic.com` (6 ms from ten countries against a 213 ms median on the API). The error
  was not noise — it was a different machine, and a reader comparing the site with their own
  API call was comparing two different servers. The status feeds are still read, and they are
  still the right source for **incidents**; `shared/providerPingTargets.test.mjs` fails the
  build if a ping target ever points at a `status.` host again.
- **A failed probe contributes no latency sample.** `ProviderProbe.latencyMs` is `null` whenever
  no round trip completed, and the merge skips nulls. Previously a timeout was reported as a tidy
  `4000ms` and a refused connection as `25ms` — neither is a round-trip time, and both were being
  appended to the sparkline history, so an unreachable gateway drew fast-looking points on its
  chart. The current reading goes to `—`; real history is preserved.
- **A probe timeout is not an outage.** `down` is reserved for a gateway that actually answered
  with a 5xx — the one verdict that is evidence rather than absence of evidence. A gateway that
  produced no answer within the window reports `degraded` and names the reason. The server-side
  probe also retries a timeout once before reporting anything, because gateways are variable:
  Qwen's answered in 2.8s on one sweep and exceeded the window on the next, and the first
  version of the server probe put a red "Critical Upstream Outage" banner on a gateway that was
  serving traffic.
- **There are two round trips, and the site says which is which.** The first request opens the
  connection and pays for DNS, TCP and TLS; the repeat goes over the connection that is already
  open and is the request time an application in steady state sees. Measured on this machine,
  that gap was **480ms → 198ms** for OpenAI, **1525ms → 119ms** for Anthropic and **2555ms → 316ms**
  for Qwen, so publishing only the first made every provider look far slower than it is. The
  browser sweep labels its figure "first request" and lets the reader take the repeat on demand
  (the repeat is the same kind of request, and the first response is read to the end so the
  connection can actually carry it). The server collector takes both every round, stores them side
  by side (`latency_ms`, `warm_latency_ms`), and the status bars and provider scorecards publish
  the **repeat**, labelled with its basis — never a percentile that blends the two.
- **Nothing is floored by a guess.** The sweep used to report `12ms` for anything faster and the
  model probe `15ms`, which did not make a reading more honest, it made a real 4ms request look
  like 12ms. The floor is now the **clock's own measured resolution** (`src/services/timing.ts`),
  so a reading is never reported below what the clock can resolve and never above it.
- **"Slow" is judged against the reader's own history.** A fixed 1200ms threshold says a gateway
  in Frankfurt is broken when its normal path there is 300ms, and says a gateway in São Paulo is
  fine when 600ms is three times its normal. After eight readings in this browser, a gateway is
  judged against the reader's own p90 for it. Until then the old constant stands in.
- **The scorecards carry their vantage.** One collector, one network, six-hourly — and what they
  are *not* comparable with: a lab benchmark from another continent, or the latency a reader sees
  from their own machine. The vantage travels with the numbers, because a p50 printed without it
  reads like a population median.
- **Gateways are swept one at a time, and each reading is published the moment it lands.** One sweep
  fired immediately on load, then `TELEMETRY_SWEEP_IDLE_MS` (1s) of rest before the next. The
  cadence is therefore `sweepDuration + 1s`, and the header reports the measured figure rather than
  a configured one. An earlier round-robin probed a single provider per 2.5s, which across 18
  providers meant a 45-second sweep and roughly 90 seconds before any one gateway held the two
  samples a sparkline needs to draw a line — every card sat on "awaiting probe" long enough to read
  as a broken chart rather than an empty one.
- **The sweep duration is the floor, so the delivery is what got optimised.** Measured over the 18
  catalogue gateways, a healthy sweep is **12.25s** (12,110ms of round trips; slowest Amazon 2798ms
  and Qwen 2626ms; two fail fast). Because the scheduler computes `remaining = interval - elapsed`
  clamped at zero, the old 20s interval was spending 7.75s of every cycle idle — only ~1.6× off the
  hard floor, so shortening it bought 39% and no more. The larger win was not waiting for the *last*
  gateway to show the *first*: `/api/telemetry` streams one NDJSON line per gateway (opt in with
  `Accept: application/x-ndjson`), so a gateway that answered in ~130ms is on screen in ~130ms
  instead of 12s later. Same probes, same order, same numbers — earlier delivery.
- **The grid order is frozen while a sweep runs.** Readings arrive one at a time and the default sort
  is by measured RTT, so without this the cards reshuffle continuously for the 12s a sweep takes.
  A filter or sort change made by the reader still applies immediately; only the churn from readings
  landing is held back, and the order re-sorts once when the sweep ends.
- **The sweep is sequential, and that is the whole point.** The obvious fix for the slow sweep was
  to fire every gateway at once, which finished in under a second — but it measured the wrong
  thing. Concurrent requests contend for one outbound path, so each round trip is dominated by
  queueing rather than by the gateway, and every gateway waits in the same queue. Measured over 15
  gateways, four rounds each, on the same code path:

  | in flight | spread between fastest and slowest | the slow gateway (truly ~2.8s) |
  |---|---|---|
  | 1 | 3122ms | 2825ms |
  | 2 | 415ms | 443ms |
  | 3 | 357ms | 390ms |
  | 15 | 355ms | 390ms |

  **Two in flight is already enough to destroy it.** A gateway that genuinely took 2.8 seconds was
  being published as 390ms, and because every gateway was queued behind the same bottleneck they
  all reported roughly the same number — which is exactly why every provider's chart looked
  identical. Probing one at a time is what makes the readings real. The cost is honest: a sweep of
  ~20 gateways takes ~12s instead of ~0.4s, which fits inside the interval.
- **Sweeps cannot overlap.** A `setInterval` would fire again on schedule whether or not the
  previous sweep had finished, and with a gateway that times out adding up to 16s (8s ceiling,
  retried once) two sweeps could overlap — reintroducing the concurrency above. The loop chains a
  timeout instead, so a long sweep shortens the gap rather than stacking on the next one.
  `TELEMETRY_TIMEOUT_MS` in `localMeasureService` is correspondingly 60s: at 15s the client would
  abandon a sequential sweep mid-flight and fall back to the browser, which would run a second one.
- **Reachability is not health.** Gateway probes fall back to `mode: 'no-cors'`, so the response
  is opaque and no HTTP status is readable. A resolved fetch means the gateway answered, not
  that the model is serving traffic.
- **A 401 means the gateway is healthy.** `healthFromHttpStatus` maps 429 to `rate_limited`,
  5xx to `down`, and everything else — including 401/403 — to `operational`, because an
  unauthenticated probe being refused is evidence that the API is up.
- **Four providers have a real status feed** — OpenAI, Anthropic, Cohere and MiniMax, listed in
  `STATUSPAGE_FEEDS`. Everything else is RTT-inferred. GitHub's feed used to be mapped onto the
  `microsoft` provider, which reported GitHub/Copilot health as Azure AI health; that mapping was
  removed rather than kept as a plausible-looking signal. Verified dead ends: groq, together and
  perplexity redirect to HTML pages, mistral/x.ai/openrouter return 403, and deepseek 404s.
- **A feed-reported status is a distinct instrument from a probe.** `metrics.statusFromFeed`
  records it, and the header's "Operational (observed)" counts a model only when it has been
  probed *or* reported by a feed, the report is operational, no provider offering it has a health
  fault, and its lifecycle is active or preview. An unprobed model is merely assumed operational,
  and the fallback router now scores observed models above assumed ones. The same predicate backs
  the "Only operational" rail row, so its count and the header cannot disagree.
- **Registry-sourced models carry only published facts.** The OpenRouter listing supplies pricing,
  context length, modality, capabilities (`supported_parameters`), a creation timestamp, knowledge
  cutoff, max output and a moderation flag, so those are read straight from the API. It publishes
  **no rate limits and no parameter count**, so `rateLimits` is empty and `parameterSize` is left
  unset rather than filled in. `modality` is its own field now — it used to be written into
  `parameterSize`, which is a different fact entirely.
- **A missing rate limit reads "Not published", never "Unlimited".** Those are different claims,
  and the old UI asserted the stronger one whenever the number was absent.
- **A price says who published it.** `Pricing.priceSource` is `publisher`, `gateway` or
  `reference`, and `priceLabel` qualifies the last two inline — `$0.15 in / $0.6 out per 1M
  (gateway listing)` and `$0.28 in / $0.42 out per 1M (litellm listing)`. An aggregator sets its
  own margin, so its listing is not the vendor's rate; a catalogue is a third party transcribing
  one, so its figure is not the vendor speaking either. All three used to render with identical
  wording, which let a gateway price read as the publisher's published one. The
  field is **required rather than optional** so every producer has to state it — the same reasoning
  as `Incident.source`; a default would silently mislabel whichever producer forgot. Nothing
  published still reads `Not published`: with no figure there is nothing to qualify, and
  `Not published (gateway listing)` would imply a price exists and merely came from elsewhere.
  Qualifying inside the one formatter means the card, the drawer and the comparison list cannot
  disagree about what the number means. See [Prices](#prices) for the three stores behind them.
- **Who published a model and who serves it are two different questions.** `providerId` is the
  publisher — what the card badge names and what the official-links block points at. `gatewayId`
  is the provider that actually answers a call. They are the same for the hand-curated catalogue
  and different for everything from OpenRouter's registry, which namespaces ids by publisher
  (`openai/gpt-4o-mini`, `deepseek/deepseek-chat`) while being callable only at OpenRouter's
  endpoint, with an OpenRouter key, under OpenRouter's id. Conflating the two meant measuring an
  `openai/…` listing sent **your OpenAI key to `openrouter.ai`** — a call that cannot succeed, and
  a credential handed to a host it does not belong to — and then reported the resulting error as
  though it came from OpenAI. `servingProviderId` now decides the key, the endpoint and the
  model-list URL together, and the detail view says which key a measurement needs whenever the two
  differ. Measured effect: with **only an OpenRouter key** stored, the header offers 123
  measurable models; with **only an OpenAI key**, it offers 3 — the real OpenAI entries, and
  nothing that is merely badged OpenAI.
- **The sparkline is zero-anchored.** The y-axis starts at 0 and rounds up to the next 250ms
  step, rather than stretching to the window's own min/max. Window-relative scaling made a 20ms
  jitter and an 1100ms outage render identically, which is worse than no chart at all.
- **Every catalogue card shares one y-axis.** Zero-anchoring is only half the contract: a
  per-series domain still rounds each chart to *its own* peak, so every card fills roughly the
  same fraction of its box and the ordering inverts. Measured against a realistic catalogue, a
  gateway peaking at 500ms drew at y=7.3 while one peaking at 2532ms drew at y=8.8 — *below* it,
  the opposite of what "a line near the top is a slow gateway" promises. `sharedDomainMax`
  computes a single axis for the grid from the median gateway peak × `OUTLIER_MULTIPLE`, so
  vertical position means magnitude again. The multiple is what stops one 20× outlier from
  squashing every other card flat: past the cap a value clamps to the top edge, which reads
  correctly as "far slower than everything else", and the numeric readout and the accessible
  label still state the true figure. Series are deduplicated by provider first (they are the same
  probe series), and the axis is computed over the whole catalogue rather than the filtered view,
  so it does not shift under the reader when a filter changes.
- **The playground refuses without a key.** It names the missing provider key and calls nobody.
  It used to stream a canned sample flagged `simulated: true`, but even labelled, a fabricated
  response in a tool whose point is measured-vs-unknown reads as a staged demo — and the timings
  described the playback, not the model.

## The local measurement service

Everything above describes what a *browser* is permitted to observe, which is not the same as what
is observable. Two failure modes came out of that gap, and both rendered as an empty chart:

- **A gateway that does not send CORS headers cannot be read.** The probe falls back to an opaque
  `no-cors` ping, which cannot see a status code at all — so a gateway answering `500` and a
  gateway answering `200` look identical, and a gateway that refuses the opaque request outright
  produces no reading at all.
- **A page can be prevented from making the request in the first place.** Inside an embedded
  webview, behind an extension, or under a restrictive CSP, every outbound probe fails at once.
  Every card then reads "Degraded" with an empty chart — indistinguishable from a real global
  outage, and the single most misleading state this app could be in.

`server/` is the same two measurements run in Node instead. There is no origin, so there is no
CORS; the process is the user's own machine, so if `curl` reaches a gateway, the probe does too.
Nothing about the honesty contract changes: a failed request still reports `latencyMs: null`, and
`statusVerified` is still only true when a real status code was read.

| Route | What it does |
|---|---|
| `GET /api/health` | Reports whether the service is up, and the *names* of providers holding a key in the machine vault or in `.env` |
| `GET /api/keys` | Returns the machine key vault, plus `exists` so a client can tell "never written" from "deliberately emptied" |
| `GET /api/keys/revision` | A fingerprint of the vault, so an already-open page can notice a change without moving the keys |
| `PUT /api/keys` | Replaces the vault with the key set the "API Keys & Config" panel just saved |
| `POST /api/telemetry` | Sweeps every gateway server-side and returns real round trips and real status codes |
| `GET /api/telemetry/history` | The round trips the server has already measured, for the chart. **Public**: no keys, no credit, no side effect |
| `GET /api/inference/history` | The generations the server has already measured — time-to-first-token and tokens per second, plus why the last attempt did not produce one. **Public** |
| `GET /api/status?days=30` | The provider uptime history the status page draws, as JSON. **Public** |
| `POST /api/measure` | Runs a real streaming inference call and returns the sample |

The client tries the service first and falls back to the in-browser path on any failure, so the
app is unchanged when the service is not running. The header states which path is in use — it is
the difference between a gateway being unreadable and a gateway being down.

### Keys

Three sources, in priority order:

1. **The key the browser sent with the request.** It already lives in `localStorage` and is
   already sent straight to the provider, so routing it through `127.0.0.1` adds no exposure. The
   existing "API Keys & Config" panel keeps working unchanged.
2. **The machine key vault** — `.modelpulse-keys.json` at the repo root, written by
   `server/keyVault.mjs`. This is what makes a key typed in one browser present in *every* browser
   on the same machine: the vault is the one key store all of them already share. `GET /api/keys`
   hands it back, so opening the app in a fresh browser shows the keys rather than an empty form.
   A key the panel saves is written here; a key the panel deletes is removed here. **Plaintext,
   mode `0600`, gitignored.**
3. **A `.env` file** next to `package.json` — see `.env.example`. Hand-configured and static, so
   it is the last resort rather than the first. Only the provider *names* that hold a key are sent
   to the page; the key never is.

`.env` and `.modelpulse-keys.json` are both gitignored.

The vault is the trade the feature requires, and it is worth naming: a shared store has to live
somewhere both browsers can reach, and on a single machine that is a file. It is therefore readable
by any process running as your user — more exposure than `localStorage`, which at least required
code running in that one browser. The panel's **Session only** mode writes no file at all and never
reads the vault, which is the option for a machine you do not fully trust.

`MODELPULSE_VAULT_DIR` moves the file, which is how the tests point it at a temporary directory
instead of overwriting the developer's real keys.

**Once it exists, the vault is the source of truth.** A browser seeds it only when it has never been
written — the upgrade path for keys entered before the vault existed, and it runs exactly once.
After that the vault wins, *including when it is empty*. That asymmetry is deliberate: merging every
browser's copy back in looks generous, but it makes deleting a key impossible to finish. Remove a
key in Chrome and Firefox — still holding its old copy, or opening tomorrow — pushes it straight
back, and the user watches a key they deleted reappear. `GET /api/keys` reports `exists` precisely
so the client can tell "never written" from "deliberately emptied"; without it, an empty vault looks
like a fresh install and gets seeded from whatever a stale browser still remembers.

**An open page updates itself.** `watchMachineKeys` covers two gaps, because one channel cannot:
`storage` events cross tabs of the same browser for free, and `GET /api/keys/revision` is polled
every 5s for *other* browsers, which share no event channel at all. Only the fingerprint crosses the
wire on a poll; the key set is fetched when, and only when, it moved. Polling pauses while the page
is hidden and checks immediately when it becomes visible again. Saving a key in one browser and
switching to an already-open window therefore shows it with no reload — and deleting one removes it
there too.

### Why this is not an open local API

A local server that spends API credit on request is worth being careful with. Browsers let any
page POST to `127.0.0.1` unless something stops it, so three things do:

- **A request addressed to anything but loopback is refused.** This is the guard that survives
  deployment, and it was added after the other two turned out not to cover it. `Host` must be
  `localhost`, `127.0.0.1` or `::1` — a browser cannot forge it, and a request to a published
  hostname carries that hostname whatever a proxy forwards. Measured before the fix: the production
  server answered `Host: my-modelpulse.example.com` with the whole vault, because a same-origin
  `GET` sends no `Origin` at all and the guard below read that as "local".
- **No CORS headers are ever sent.** A cross-origin `application/json` POST triggers a preflight,
  and without `Access-Control-Allow-Origin` the browser refuses to send the real request. This is
  also what keeps `GET /api/keys` private: another origin may *send* the request, but it cannot
  read the response, and `PUT` is preflighted and refused outright. Verified — a request carrying
  `Origin: https://evil.example.com` gets a `403` and a body containing no key.
- **A non-local `Origin` is rejected outright**, which covers the simple-request cases a preflight
  would not. It is checked *in addition to* the host guard, not instead of it: one asks where the
  request was addressed, the other who sent it.

The server also binds to `127.0.0.1` only, so it is not reachable from the network.

**What publishing does.** The vault is a feature of *one machine*, and it stays that way. A deployed
copy has no `.modelpulse-keys.json` (it is gitignored), and every `/api/*` route refuses a public
`Host`, so `detectLocalService` reports the service absent and the app falls back to browser-only
storage: each visitor pastes their own key, it lives in their own browser, and nobody sees anybody
else's. Publishing with `server/` therefore does **not** give other users the shared-key feature —
which is the correct outcome, since the alternative is serving one visitor's credentials to the
next. A public deployment needs no keys of its own and should not have any.

### What it unlocks

- **Gateway RTT populates on every provider**, including the four whose gateways the browser
  cannot read at all.
- **NVIDIA NIM becomes measurable.** It sends no `Access-Control-Allow-Origin` on either the
  preflight or the response, so a browser cannot read its reply whatever key you hold. That is a
  property of the endpoint, not of the key — and it does not apply to Node.

## Accounts

An optional self-hosted account service, so a reader's measurements survive the browser that
produced them. Everything a reader measures costs API credit, and losing that history to a cleared
cache is the one data loss this app is not willing to excuse.

**One machine runs everything.** `npm run serve` already serves `dist/`, `/api/*` and
`/auth-api/*` on a single origin — the account service is not a second process to manage, and the
page needs no CORS exception to talk to it. Storage is SQLite in `server/data/modelpulse.db`, in
WAL mode with `synchronous = FULL`, so a committed sign-up is on disk before the response goes out.
Backups are taken every six hours and once more on `SIGINT`/`SIGTERM`, keeping the last 14.

```bash
npm run build && npm run serve:public   # HOST=0.0.0.0 — for the machine that IS the server
```

The measurement API is **not** widened by that: `hostIsLocal` in `server/api.mjs` still refuses
every `/api/*` route whose `Host` is not loopback, so a remote visitor gets the app and the account
service and nothing else. The key vault and the routes that spend credit stay on this machine.

### Sign-in flow

1. **Email** → a six-digit code is issued (10 minutes, one use, five wrong guesses, one code per
   minute per address, six per hour per address).
2. **Verify**. An existing account is signed in immediately. A new address returns a signup ticket,
   because an account created without a password could never use the password form again.
3. **Choose a password**, and the account exists.

A **Password** tab signs a returning reader in with the password alone, and handles
forgotten passwords through a reset code of the same shape.

The dialog never states whether an address is registered: "wrong email or password" is the answer
for both, and a new address is only revealed as new *after* the code proves the reader can read its
mail.

### Continue with Google

Optional, and off unless `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. When they are, the
dialog grows a Google button above the email tabs, and the email paths stay as the fallback.

Setup is one manual step, because Google requires every client to be registered:

1. `console.cloud.google.com` → **APIs & Services → Credentials → Create credentials → OAuth client
   ID → Web application**. (In the newer console the clients live under **Google Auth Platform →
   Clients** instead — same client, different shelf.)
2. Authorized redirect URI: `http://localhost:4173/auth-api/google/callback`
3. Copy the client id and secret into `.env`
4. **Audience → Test users**: add every address that needs to sign in while the consent screen is
   in *Testing*. Without this Google answers "access blocked", which is the most common reason this
   flow looks broken.

**The client type matters, and the id tells you the project.** A *Web application* client can
accept an `https://` callback; a *Desktop app* client cannot — Google refuses every redirect URI
that is not `http://localhost`, so an https URI added to a desktop client changes nothing and the
fix is a new web client. Read the **Application type** on the client page. And the client id
starts with the **project number**, which is how you find the client again in a console that holds
several projects.

To put a client on a machine without typing it: `node scripts/set-google-oauth-client.mjs --json
<client_secret.json> [--redirect <uri>]` writes the id, the secret and the callback into the
machine's `.env` (with a `.env.bak`), prints the id masked and the secret's length, and never
prints the secret. Restart the site afterwards — it reads `.env` at boot.

**The client id names the project it belongs to.** A Google client id starts with the project
number (`347936230089-…apps.googleusercontent.com` → project **347936230089**), and the client id
is public — it is in every consent URL. When the console shows *no OAuth clients*, the project
that is open is usually not the one that owns the client, or the account signed in is not the one
that created it. Switch to the project whose **number** is the one in the client id, or sign in as
the account that owns it. The sign-in dialog names that project number for the same reason.

What the server does with the round trip: it signs a `state` with the same pepper the codes use and
verifies it on return, exchanges the code at Google's token endpoint, then **verifies the ID
token** — signature against Google's published keys, `aud` against our client id, `iss` against
Google, expiry, and `email_verified`. Nothing the browser claims about identity is trusted; the
browser only ever carries an opaque code, and the session comes back in the URL **fragment**, which
is never sent to a server or a proxy.

The account is keyed on the email, so a reader who signed up with a code and later uses Google with
the same address lands on the same account. Google-created accounts have **no password** and say so
(`hasPassword: false`): an account that a password form could enter without ever having set one
would be a hole, not a convenience.

**Google allows a plain-`http` redirect only for `localhost`.** So it works on this machine, on a
phone through `adb reverse`, and on a published HTTPS domain once that domain is added to the same
client — but not over a plain-HTTP LAN address such as `192.168.31.39:4173`.

### Continue with GitHub

Also optional, also off unless both halves are set, and it can be enabled independently of Google.
The dialog draws whichever buttons the server reports it can actually complete.

Setup, again one manual step:

1. `github.com/settings/developers` → **OAuth Apps → New OAuth App**
2. Homepage URL `http://localhost:4173`, **Authorization callback URL**
   `http://localhost:4173/auth-api/github/callback`
3. Copy the **Client ID**, generate a **Client secret**, put both in `.env`

GitHub has **no signed ID token**, so the flow differs from Google in one important way: the access
token is exchanged server-side, and identity is then whatever **GitHub's own API** answers for that
token (`/user`, then `/user/emails`). The address comes from the emails list filtered to
`primary && verified` — `/user`'s `email` field is null for anyone keeping their address private,
and it is not guaranteed verified, so trusting it would let someone claim a mailbox they do not own.
Scope is the minimum: `read:user user:email`.

GitHub permits a plain-`http` callback on **any** host, so unlike Google this one also works over a
LAN address such as `192.168.31.39:4173`.

Both providers share one handshake (`server/cloud/oauthState.mjs` for the signed `state`,
`/auth-api/<provider>/{start,callback}` for the routes), so adding a third is one module and one
entry in the provider map.

### Continue with Microsoft

Optional, independent of the other two. Setup is a little longer than GitHub's because Azure wants
an app registration rather than a single page:

1. `portal.azure.com` → **Microsoft Entra ID → App registrations → New registration**
2. Supported account types: **Accounts in any organizational directory and personal Microsoft
   accounts** (this is what makes `common` work for outlook.com addresses too)
3. **Redirect URI**, platform **Web**: `http://localhost:4173/auth-api/microsoft/callback` —
   and add a second one, `http://127.0.0.1:4173/auth-api/microsoft/callback`. The redirect URI
   follows the origin the browser actually used (`server/cloud/microsoft.mjs`), and Entra refuses
   a reply address it does not know (`AADSTS50011`), so every origin the site is opened on has to
   be registered. When the domain exists, add `https://<your-domain>/auth-api/microsoft/callback`.
4. **Certificates & secrets → New client secret** → copy the secret's **value**, not its id.
   A portal-created secret expires (two years at most); the expiry is on the secrets page, and a
   new secret means a new value in `.env` and a server restart.
5. Put the Application (client) ID and the secret in `.env`
6. Restart the server and check it took: `curl -s http://localhost:4173/auth-api/health` must show
   `"microsoft": true` — that is the same flag the sign-in dialog uses to show the button

Two differences from Google worth knowing, because both are in the code:

- **The issuer is not a constant.** Microsoft's is
  `https://login.microsoftonline.com/<tenant-id>/v2.0`, where the tenant belongs to the account —
  so the check is a pattern over that shape rather than one fixed string.
- **There is no `email_verified` claim.** What Microsoft can send is **`xms_edov`**, "email domain
  owner verified". When that is explicitly `false`, the tenant issuing the token does not own the
  domain in the address — and accepting it would let any tenant administrator create a user whose
  address is `someone@gmail.com` and sign into that person's account here. So `xms_edov === false`
  is a refusal.

`MICROSOFT_TENANT` defaults to `common`; set it to `consumers`, `organizations` or a tenant id to
narrow who can sign in at all.

### Configuration

`.env` is read at boot (Vite's `loadEnv` picks it up for the dev server; `loadDotEnv` does the same
for `npm run serve`). See `.env.example` for the full list.

| Variable | Default | What it does |
|---|---|---|
| `PORT` | `4173` | Port the app and the account service share |
| `HOST` | `127.0.0.1` | Bind address. `0.0.0.0` is what a machine that serves others needs |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | — | Real email. Without these, codes are printed to the server terminal and appended to `server/data/outbox.log`, and the sign-in dialog says so instead of claiming an email was sent |
| `SMTP_URL` | — | Alternative to the five above, for a provider that hands out one |
| `AUTH_ALLOWED_ORIGINS` | — | Comma-separated extra origins that may call the account API. Only needed when the site and the account service are on different hostnames |
| `AUTH_DB` | `server/data/modelpulse.db` | Database file |
| `AUTH_DEV_ECHO` | `auto` | `auto` returns the code in the response **only** to a loopback caller with no mail configured, so the server's own machine can complete a sign-in with no setup. `1` always, `0` never |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | — | Turns on **Continue with Google**. Both are required; either alone leaves the button hidden |
| `GOOGLE_REDIRECT_URI` | `http://localhost:4173/auth-api/google/callback` | Must match the URI registered on the OAuth client exactly |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | — | Turns on **Continue with GitHub**, independently of Google |
| `GITHUB_REDIRECT_URI` | `http://localhost:4173/auth-api/github/callback` | Must match the OAuth App's callback URL exactly |
| `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET` | — | Turns on **Continue with Microsoft** |
| `MICROSOFT_TENANT` | `common` | `common`, `consumers`, `organizations`, or a tenant id |
| `MICROSOFT_REDIRECT_URI` | `http://localhost:4173/auth-api/microsoft/callback` | Must match the redirect URI on the app registration |
| `SITE_NAME` | `AI Model Pulse` | Name on the envelope |

### Deploying on a separate hostname

The token is a bearer token in `localStorage`, deliberately: a cookie would work on one origin but
`SameSite=None; Secure` fails across a plain-HTTP service, and a session that silently never sends
its credential is harder to debug than one that visibly works.

Two conditions follow, and neither can be fixed in code:

- **The service must be HTTPS.** An HTTPS site cannot call an HTTP endpoint — the browser blocks it
  as mixed content. Put a TLS terminator in front of it (Caddy, nginx, a tunnel) and set
  `AUTH_ALLOWED_ORIGINS` to the site's origin.
- **The published host must be the same machine** or a proxy in front of it, because
  `hostIsLocal` is what keeps the key vault local.

With no account service running, the app is unchanged: the header shows a Sign in button, the
dialog reports that the service cannot be reached, and measurements stay in the browser exactly as
they do today.

### What is stored

| Kept on the account | Never stored |
|---|---|
| email, password hash (`scrypt`), display name | **API keys** — they stay in browser storage or this machine's local vault |
| one-time codes, sessions, synced documents | anything the app has not measured |
| measurements, preferences, profile | |

`user_kv` accepts exactly three keys — `profile`, `preferences`, `measurements` — as an allow-list,
so no route exists for putting a provider key in the database. Passwords are hashed with `scrypt`,
codes are stored salted-hashed and single-use, and sessions are opaque 32-byte tokens of which only
the SHA-256 hash is written to disk.

## Paid subscriptions (Razorpay)

Paid subscriptions unlock saved stacks beyond the free ceiling, Slack/webhook alert delivery,
programmatic data access, CSV/JSON exports, and one year of status history. The free tier remains
fully functional; paying is about continuity and automation, not about hiding the first answer.
A new account can start a **14-day Pro trial with no card**, once.

### Pricing

| Plan | Price | What it adds |
|---|---|---|
| Free | ₹0 | Read the catalogue, status page and price index. One saved stack of five models. Email alerts for models you follow. |
| Pro | ₹299/month or ₹2,990/year | Everything in Free, plus five saved stacks of 50 models with public `/s/<slug>` pages, Slack and webhook alert channels, programmatic data access, CSV/JSON exports, unlimited watched models, and up to a year of status history as it accrues. |

### How it works

Payments go through **Razorpay** (UPI, cards, net banking — invite-free in India). When a user
subscribes, the server creates a Razorpay order, the reader completes payment in a checkout
modal, and Razorpay's webhook confirms the payment and activates their subscription.

1. Reader clicks **Upgrade to Pro** on `/billing`.
2. The server creates a Razorpay order and returns the order ID, amount and key ID.
3. The Razorpay checkout modal opens; the reader pays.
4. Razorpay calls `/auth-api/billing/webhook`, which verifies the signature and updates
   `user_subscriptions` to `pro`.
5. The digest cron (six-hourly) sends provider-outage digests to subscribers.
6. A separate `npm run send:stack-alerts` run delivers stack risk to Slack/Discord/webhooks, with
   one message per changed risk signature rather than one per cron tick.

**Two callers reach the webhook route, and each carries its own proof.** The browser calls it
straight after checkout, with the checkout handler's signature over `order_id|payment_id` — so
the subscription appears without waiting for a round trip. Razorpay's own server calls it
too, with **no session, no cookie and no Origin**, signing the **raw body** under the webhook
secret and sending the result in `X-Razorpay-Signature`. That second caller is the one that
matters when a payment succeeds and the reader's browser never comes back — which is exactly
the case where the reader has paid and must not be left on the free plan.

So the route is **public**, and it authenticates itself cryptographically rather than by a
session. An unsigned or wrongly-signed delivery activates nothing, and the comparison is in
constant time.

### Environment variables

| Variable | Required | What it does |
|---|---|---|
| `RAZORPAY_KEY_ID` | Yes | Your Razorpay key ID (`rzp_test_...` or `rzp_live_...`) |
| `RAZORPAY_KEY_SECRET` | Yes | Your Razorpay key secret |
| `RAZORPAY_WEBHOOK_SECRET` | Yes | The secret Razorpay signs webhook deliveries with. `enable` generates one and sends it with the registration, so it is ours and never has to be read back out of the dashboard |

Without `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, checkout returns `501 billing_not_configured`
and paid features stay disabled. The free plan is untouched by this: it stays fully functional, and
nothing has been charged.

### Switching it on

One command, and the secrets never touch a terminal, a log or a shell's history:

```bash
# Put the keys into the machine's .env, register the webhook, and verify the result.
npm run billing:enable -- --keys /path/to/keys.env --webhook-url https://your-site.example.com/auth-api/billing/webhook

# Then restart the server, so it reads the new .env, and check it took.
npm run billing:check
```

The keys file holds one `KEY=value` per line, or a JSON object with the same names:

```
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...      # optional
```

**What `enable` does**, in order: it asks Razorpay whether the key pair works (a read-only
`GET /v1/orders?count=1`, so the check costs nothing and charges nothing); it registers the
`payment.authorized` webhook with a signing secret it generated itself; it writes the three
values into the `.env`, keeping every other line exactly as it was and keeping a backup; and it
prints the verdict. **Nothing is printed but the length of each secret and the last four
characters of the key id.**

**The events are sent as an object, not an array.** Razorpay's webhook API takes
`{"payment.authorized": true}`. An array is refused with the API's own *"the json request could
not be decoded"*, and a two-element array as *"Invalid event name/names: 1"* — neither of which
says the array is the problem. Both were measured against the live API.

**What it refuses to do.** A key pair Razorpay rejects stops the command before anything is
written, so a half-enabled portal is not a state the machine can reach. A webhook that cannot
be registered stops it for the same reason — **and so does a webhook that came back subscribed to
nothing.** That last one matters: a webhook with no events subscribed is *accepted*, comes back
`active: true`, and never fires — so a portal can look switched on while taking money and never
telling the server. The registration therefore checks what Razorpay says the webhook is
subscribed to, and refuses anything that would not fire.

**The webhook has to point at an address Razorpay can reach.** That is the site's own public
address plus `/auth-api/billing/webhook` — the address readers use, not a private one. The
command takes it explicitly for exactly that reason: when the site moves to its own domain, the
webhook is re-registered with the same command and the new address.

**Do not put test keys on a public deployment.** A test checkout looks real, grants Pro for free,
and makes the site claim a payment system it does not have. Test keys are for the test suite.

## The site assistant

The **Ask** button in the header opens an assistant that answers questions about the catalogue,
researches the web when the catalogue is not enough, and can drive the reader's preview. It is the
one surface on the site that talks back, so it inherits every rule the catalogue enforces about
honesty — and adds a few of its own.

### What it can see

The browser sends a **site context** with every question (`src/services/siteContext.ts`): the
active tab, the search box contents, the active filters, the model currently open in the preview
drawer (with its live measurements), and the session's measurement count. The server keeps no
session and no view state — that object *is* its awareness, so "this model" resolves to the same
card the reader is looking at, and a question about price or latency is answered with the figures
actually on screen, measured or published as labelled.

### How it answers

```
browser                            server (this machine)
  │  POST /assistant-api/chat        │
  │  { message, history, siteContext│
  │ ────────────────────────────────►│  tool loop: search_catalogue → answer
  │◄──── SSE stream, as it types ────│            ↘ web_search / fetch_url when it must research
  │  events: text, action, sources   │            ↘ show_model / open_tab / set_search / clear_filters
  │  then on 'end': the action runs  │
```

The loop runs on the same provider keys the measurement service uses — no new credentials. With no
key at all, `/assistant-api/chat` answers 503 with that explanation and the panel says so. The
provider is chosen in a declared order (see `.env.example`: Groq first, because on 2026-10-18 it
was the only machine key that could actually complete a call); `ASSISTANT_PROVIDER` and
`ASSISTANT_MODEL` override it.

The model can only obtain a number through a tool result — a catalogue row, a search page, a
fetched URL — or from the site context. It cannot recall a price from memory and assert it. The
prompt (`server/assistant/prompt.mjs`) makes measured / published / gateway-listing figures
distinct, requires "not published" when a field is null, and requires a URL for any web claim.
The catalogue digest it searches is generated from the same `src/data` files the app ships:

```bash
npm run build:assistant-index   # → server/data/assistant-catalogue.json (prints its entry count)
npm start                       # builds the app, then the digest, then serves
```

### What it can look up

The catalogue answers "what does it cost today?". A second server-side tool, **`evidence_graph`**,
answers "what happened?" for one model or one gateway. It is a *read*: the four stores the machine
already writes — the price ledger, the gateway round trips, the daily status snapshots and the
measured generations — are assembled into one graph, and nothing is collected or estimated to fill
it.

```
evidence_graph({ modelId: "gpt-4o", days: 30 })
{
  model:    { id, providerId, gatewayId, lifecycle, priceSource, sources },
  listings: [ { gatewayId, upstreamModelId,
                price: { input, output, priceSource, sourceUrl, readAt } } ],
  priceHistory: { days, firstDay, lastDay, gaps, current, lowest, highest, moves } | null,
  latency:      { count, latestMs, p50, p95, oldestAt, newestAt, series } | null,
  statuses:     [ { gatewayId, day, status, latencyMs, httpCode } ],
  inferences:   [ { modelId, at, ttftMs, totalMs, outputTokens, tokensPerSec } ]
}
```

The rules are the catalogue's rules applied to time:

- **One listing per door.** A model sold by its publisher and again through a gateway has two
  listings with their own price, source URL and read date. The graph never averages them into one
  price; the difference is the fact a buyer needs.
- **An absent fact is `null`, never a zero.** No ledger history is `priceHistory: null`; no round
  trips is `latency: null`; no measured generation is `inferences: []`. A timeout produced no
  reading and contributes nothing — it is not a fast reply and it is not an outage.
- **Every fact carries its date and its source.** A price point names the day; a listing names the
  URL it was read from; a latency point names its instant; a status names its day.
- **The window is bounded** (1–90 days, default 30), and the payload keeps the newest points, so
  one question cannot drag a year of history into a prompt.
- **No forecast.** The graph reports what was recorded. If the record is empty the assistant is
  told to say "not recorded", not to reason about why it might have been.

The assembly lives in `server/evidenceGraph.mjs` (pure; every store is injected) and the
model-facing boundary in `server/assistant/evidenceTool.mjs` (clamps the window, returns
`evidence_unavailable` rather than inventing a catalogue). `server/cloud/index.mjs` injects the
history readers from the same database the rest of the machine writes;
`server/ledgerPrice.mjs` supplies the price history. The digest now carries exact `providerId`,
`gatewayId` and `upstreamModelId` fields, because the stores are keyed by id and a brand name is
not an id.

**The tool returns a summary, and says so.** The graph itself keeps forty latency points and
fourteen status days; the tool keeps the newest few of each — three doors, five price moves, four
latency points, four status days, two generations — and returns the counts beside them. That is
not decoration: the provider's request budget leaves about four thousand characters for tool
results once the prompt and the tool declarations have been sent, and a result larger than that
is **clipped**. Measured live, a clipped result made the model call `evidence_graph` four times
for the same subject, each time asking again, until the tool-round cap ended the answer
mid-sentence. The summary says what it is, so the model can answer from it or ask for fewer
days.

The graph's catalogue is the digest **plus the page's provider-catalogue rows**
(`public/catalogue.json`), deduplicated by id, so an id the page shows can be looked up even when
the search index does not hold it. Search stays narrow on purpose — it recommends — while the graph
resolves the subject the reader is actually looking at.

The prompt's own catalogue count is read from the digest for the same reason: it used to say
"514 entries: 45 hand-curated" long after the digest held 594 entries and 125 curated rows, so the
assistant described a catalogue smaller than the one its tool searched. `buildSystemPrompt` now
takes the digest's `counts`; a prompt count cannot drift from the tool again.

A provider can also refuse **inside a successful response**. Groq validates the tool call the model
writes against the declared schema and, when it does not match, closes a `200` stream with one
`data: {"error": …}` frame. A reader that looks only for `choices` sees an empty stream — the turn
ends with no answer. `openAiChat` now raises that frame as a refusal, and the route explains it, so
the panel says the model wrote a malformed tool call instead of showing silence.

### Driving the page

Four actions, a closed whitelist declared once in `server/assistant/actions.mjs` and mirrored in
`src/services/assistantActions.ts` (with a parity test that imports both). `show_model` opens the
preview drawer, `open_tab` / `set_search` / `clear_filters` move the view to match the answer.
Actions execute **when the answer finishes streaming**, never mid-sentence, and an action the
whitelist refuses is dropped — an LLM's output is untrusted input, exactly like a request body.
Nothing navigates a window; web sources arrive as links the reader chooses.

The dock is styled as an instrument rather than a chat app — the catalogue's own design contract
applied to a conversation: flat blocks with a role gutter instead of bubbles, every machine part
monospaced, and a header line naming the exact brain answering (`model groq/qwen/qwen3.8-27b ·
web duckduckgo (keyless)`). Its first look is a capabilities manifest — a `--help` screen listing
what it can call (`search_catalogue`, `web_search`, `fetch_url`, `show_model`, …) and the one rule
it works under — because that is the register this audience reads and the whole vocabulary in one
glance. While an answer is being assembled the panel names what it is doing (`Searching the
catalogue…`), and inside the answer, model ids, prices and token counts render as mono accent
chips: `131k`, `$0.20/$0.40`, `llama-3.3-70b-instruct` — syntax highlighting for domain facts. Under each answer sits its provenance line: the tool trace in call
order (`search_catalogue → show_model`), the turn's tokens (`4.4k in · 340 out`, summed across
every round of the loop) and its wall-clock seconds — all reported by the stream or measured in
the tab, none of it estimated. Web sources are numbered refs, and the composer states the
keyboard convention once (`⏎ send · ⇧⏎ newline`).

Two entry points into the dock: the header's **Ask** button, and a **Sparkles button beside Close
in the preview drawer**, which prefills "Is <model> the right choice for my use case?" — the
assistant already knows which model is open, so the question is drafted for editing rather than
fired on the reader's behalf. While a drawer is open the panel docks immediately to its left
(`.mp-shell:has(.mp-drawer) .mp-assistant { right: var(--drawer-width) }`, measured at zero
overlap), so neither surface covers the other; on a phone the drawer is full-width and the panel
rides above it as before.

### What it learns

Every question is logged to the accounts' own SQLite database (`server/data/modelpulse.db`, so one
file to back up), classified into a topic by a deterministic keyword map, and matched against the
catalogue's model ids. Catalogue searches from the header's search box are logged too, debounced.
The **API exposes aggregates only** — topic counts, model counts, daily volumes, rendered as the
panel's "What people ask" strip. No question text, no answer text, and nothing tied to a person
leaves the database; the IP is stored as a salted hash for rate limiting only. Raw rows are
readable by the operator with any SQLite client, because it is the operator's own machine.

Both limits refuse-and-explain rather than fail silently: 20 questions per hour per connection, and
a global 500 per day (`ASSISTANT_DAILY_LIMIT`), because every question spends provider credit.

## Measuring with your own keys

The **primary performance chart is real per-model data**, measured by making an actual streaming
inference call with your own key. Nothing on it is derived:

| Metric | How it is obtained |
|---|---|
| **TTFT** | wall-clock time from the request to the first streamed content token |
| **Decode speed** | output tokens ÷ (time of last content token − time of first content token) |
| **Output tokens** | the provider's own `usage` report, or an estimate explicitly flagged as one |
| **Cost** | reported tokens × the published price; `null` when either is missing |

**The decode window, not the whole request.** Decode speed is measured over the window between the
first and last content token, and `totalMs` is deliberately not the denominator. The total is read
after the response reader drains, so it also contains the closing frame and the connection
teardown — and providers commonly hold the connection open after the last token while the usage
frame is assembled. Measured against a stream that closes 400ms after the last token, the whole
request understated the rate by **3.4×** (10.7 t/s instead of 36 t/s). The window is recorded on
each sample as `decodeWindowMs`, so the figure can always be checked against its own denominator.

**A rate with no window behind it is reported as `null`, not as a number.** Some providers do not
stream token by token: the whole completion arrives in one chunk, so first and last token are the
same instant and there is no window. `tokensPerSec` is then `null` — the sample is still kept,
because its TTFT is a real observation, but the throughput chart skips it rather than plotting a
zero. A 1ms guard would have produced a spectacular fake rate instead, which on a zero-anchored
chart flattens every real point to the floor.

A call that fails produces **no sample at all**, so a failure can never appear on the chart as a
reading. Use **"Measure this model"** in the detail view, or **"Measure N with your keys"** in the
header to run every keyed model. That loop is sequential on purpose — these are free tiers, and
parallel calls trip rate limits.

### Model ids are resolved from the provider, not assumed

The catalogue's ids are **internal labels, not provider model ids**. `groq-llama-3.3-70b` is not a
Groq id and `deepseek-v3-direct` is not a DeepSeek one — sending them straight through returns
"model not found" for almost every model.

So before measuring, the app fetches the provider's own `/models` list **with your key** and matches
against it (`modelIdResolver`). Matching is deliberately strict: an exact id, or a containment that
is **unique**. When several ids match it refuses and shows you the real ones rather than picking
one — a wrong match would report a *different* model's numbers as this model's, which is worse than
failing.

The list fetched is the **serving** provider's, not the publisher's. OpenAI's list could never
contain `openai/gpt-4o-mini` — that is OpenRouter's id for the model — so a registry listing has to
be resolved in OpenRouter's id space, which is also the only place its derived id means anything.

Consequences:

- **The first measurement per provider costs one extra request** — the model list — cached for the
  session.
- **Some catalogue entries cannot be resolved.** NVIDIA publishes no `llama-3.3-70b`, `deepseek-r1`
  or `llama-3.1-405b` at all, so those entries point at models that do not exist. The error names
  the real list instead of inventing an id.
- **`upstreamModelId` on a catalogue entry overrides everything** — the escape hatch for anything
  the matcher gets wrong. It is set explicitly for Anthropic (`claude-3-5-sonnet-latest`),
  MiniMax and the three OpenRouter `:free` entries.

### Measurements persist; gateway RTT is kept on the server

Real measurements are written to `localStorage` under `modelpulse_inference_samples` and restored
during the initial render, so they survive a reload. They are the only expensive data the app
produces — every one spends API credit — and they used to live in React state alone, which meant a
reload wiped them and the TTFT and decode-speed charts went blank again, indistinguishable from the
measurements never having worked. The header shows how many readings are held.

Gateway RTT is free to recollect and is measured live on every load, so it is **not** written to
`localStorage`. It is, however, kept on the **server**, which probes the same gateways on a
schedule for the status page:

- Every round the server probes, one row per gateway that completed a round trip is appended to
  `gateway_rtt_samples` — append-only, aged out after 30 days, and never rewritten.
- The table is seeded from the daily status snapshots on first boot, so the days the machine had
  already measured are on the chart rather than starting at zero.
- `GET /api/telemetry/history` serves it (public, read-only, no keys), and the page loads it on
  boot before its own live sweep starts.

So the chart opens on the server's record plus this session's live readings, instead of on the one
point the browser had just measured. The two are kept as separate sources (`server` and `sweep`)
with separate caps, because they are measurements from different places — the machine that hosts
the site and the reader's browser — and the caption says so.

A probe that never completed a round trip contributes no sample: the time taken to fail is not a
round trip, and storing it would put a fake low-latency point on every chart.

### Time to first token and tokens per second need a real call

A gateway probe can see whether an endpoint answers and how long the answer took. It cannot see
**time-to-first-token** or **tokens per second**: those are properties of a *generation*, and the
only way to observe one is to make one — a real streaming call.

So there are two kinds of measurement, and they are kept apart:

| | Who took it | Where it is kept | What it costs |
|---|---|---|---|
| **Local** | the reader, pressing "Measure this model", with their own key | the browser (`localStorage`) | one call on their plan |
| **Server** | the box, on a schedule, of a free-allowance model | the database (`inference_samples`), beside the accounts | one call inside the provider's free allowance |

The server's recorder is **off unless it is asked for**: `INFERENCE_RECORD=1` turns it on, and
`INFERENCE_RECORD_INTERVAL_MS` sets the cadence (30 minutes by default). It only calls models the
catalogue itself records as free to call (`100% Free`, `Free Daily Quota` — see
`scripts/build-inference-targets.mjs`), plus the OpenRouter listings whose own registry entry
publishes a price of zero. A model whose price is merely unpublished is not free, and a model on
trial credits is a finite resource, so neither is in the list.

When a provider refuses a call for want of allowance (`429`), the recorder leaves that model
alone for an hour. That is the $0 guarantee: the request that exceeds a free allowance is
refused, and the next one would be the first that could be billed, so the recorder stops at the
refusal rather than after it.

A failed call produces **no sample** — there is no first token to record — and the reason is
reported by `GET /api/inference/history` under `outcomes`, so an empty chart has a stated reason
rather than a silence.

**And the measurement asks for a hundred numbers.** The prompt used to ask for the numbers 1 to
20 — about sixty tokens — and almost every provider delivered that in a **single chunk**. The
decode window (first content token to last) was then under 200 ms, which is the floor below which
a tokens-per-second figure is refused, so the speed column was empty for almost every model: not
because the measurement failed, but because there was no window to divide by. The prompt now asks
for a hundred numbers (~200 tokens) and the budget is 256, on the browser path and the server's
alike, so the two instruments still measure the same way. A provider that still delivers the whole
answer in one chunk reports no speed, and that is the truth: the stream really did arrive
buffered.

**The budget parameter's name is the provider's to decide.** The measurement sends
`max_tokens`, which most OpenAI-compatible providers expect. The recent OpenAI models reject
that name outright — *"Unsupported parameter: 'max_tokens' is not supported with this model. Use
'max_completion_tokens' instead"* — and a measurement that cannot be sent cannot be taken. So
both instruments try the other name when the provider names it: the rejected request generated
nothing and cost nothing, and the retry is one round trip. The failure is only retried when the
provider's own words point at the parameter name; a refused key is still a refused key.

**Where the measurements are shown.** A generation is measured **per provider** — a Groq round
trip is not an OpenRouter one — so a measurement belongs to the listing that produced it:

- the drawer's providers table says which listing has been measured and what it measured;
- when the listing on screen has none but a sibling does, the drawer says so and switches to it;
- a card whose recommended listing has no measurement shows the sibling's figure with the
  provider named, rather than an empty metric that reads as "never measured".

**And the empty chart says why, and where the readings that do exist are.** "no measurements
yet" on its own reads two ways — *this listing was not measured*, or *nothing anywhere was
measured* — and on a listing the server's zero-cost schedule never calls, **both are true**. A
reader who cannot tell them apart leaves with the wrong idea, so the drawer distinguishes them:

- a **metered** listing: the server's schedule does not call it, because measuring it would spend
  money and this site does not spend money on measurements;
- a **free-allowance** listing: the schedule does call it, and it has no reading yet.

It then names the listings the server *did* measure, with each one's own newest figures — time to
first token and decode speed — and links `/status#instrumentation`, where every reading is
published with the instrument that took it and what the provider said when it refused. Another
listing's numbers are never drawn on this listing's chart: this is a pointer, not a substitute.

The drawer also **opens on the series the listing actually has readings for** — the generation
latency when there is one, the gateway probe when there is not — so the panel leads with the data
rather than with an empty series, and it follows the listing when the reader switches provider.

**The catalogue carries what the site measures, and the readings are joined by listing.** Two
listings the server had measured had no catalogue row, so their readings were published on the
status page and could not be attached to a card. Two rules caused it:

- the intake preferred the **paid** listing of a family, while the site measures the listing the
  registry publishes at zero cost — so the row named a listing nobody called, and carried no
  readings. The row now names the listing the site calls, and "free" is the registry's own figure
  (both prices zero) rather than the `:free` suffix, which is only a naming convention;
- a listing had to be **news** (released within the recency window) to enter. The window decides
  what enters as news; a listing the site measures for nothing is not news, it is ours, and its
  readings have nowhere to live without a row. So a listing published at zero cost is admitted
  however old the model is.

The join itself is by the **upstream listing id**, because the two naming conventions cannot
agree and deliberately do not: a catalogue id is a page slug, so it cannot carry OpenRouter's
`:free` suffix (a colon in a slug is a different page), and the server names the listing it called
with that suffix. The sample and the row both carry the id the provider itself uses, and that is
the only join that cannot copy one listing's numbers onto another.

**And the site publishes what it cannot measure.** The status page carries a section —
`/status#instrumentation` — that lists each instrument, what it measures, how much it has
measured, and, for every target the schedule calls, **the provider's own words** from the last
attempt. A card with no number on it is one row in that table, and the three public endpoints
the section names return the same numbers it renders:

```
GET /api/telemetry/history?hours=168&limit=40   # gateway round trips
GET /api/inference/history?hours=168&limit=30    # real generations, and the outcomes
GET /api/status?days=30                          # provider uptime, the table behind the bars
```

It is the part of the site a technical reader checks first, and it is the reason the empty
cards are readable rather than mysterious.

Clearing site data removes the measurements, and the browser's copy of the keys — but **not the
machine key vault**, which is a file rather than site data, and **not the server's gateway
history**, which is in the database beside the accounts. Keys are not lost to a browser reset
while the local service is running.

### What a developer feels: the provider-level real-call figures

The gateway round trip is a **front-door** measurement: how long the provider's door took to
answer. It is not what a caller feels, because a call is not a door. The site's own inference
samples say how much more there is — measured over the week of 2026-12-08, paired against the
same days' request time, a real call's time to first token ran a **median 392 ms** above it, and
the request time understated what the caller feels by **82%** on Groq and **469%** on Google.

So the provider-level figures publish the **real call**, not the ping — and the pages publish the
comparison **live**, per provider, over the same window, rather than quoting that study: the
site's own **first** request to the same provider (the one that opened the connection, like the
call did) against the call's median time to first token. Both numbers are first requests, so the
difference between them is the part a developer waits for that answering the door does not cover.
A number that can be checked is worth more than a number that was true once.

| | Where it is published | What it is |
|---|---|---|
| **Provider scorecards** | `/scorecards`, `/scorecards.json` | a `callLatency` figure beside the request time, and a second table that names the models each figure covers |
| **Status page** | `/status#call-latency` | the same figures, with the models and what the calls cost |
| **Public API** | `/api/v1/providers`, `/api/v1/providers/:id`, `/api/v1/status` | `callLatency` on every provider, and a `callLatency` block on `/api/v1/status` |
| **Open data** | `/data/status.json`, `/data/call-latency.json` | the same, under CC BY 4.0 |

Every one of them says `basis: 'real_calls'`, carries the **model list** the figure covers, and
carries the **cost** of the calls that produced it. The rules:

- **A provider with no real calls gets no figure.** Not a zero, and never the request time
  wearing a different label — the two measure different things, and substituting one for the
  other is the mistake the whole page exists to avoid.
- **An aggregate needs three calls.** With one sample a "median" is that sample, and with two it
  is whichever of the two is lower. Below three, the aggregate is absent and the per-model
  figures stand on their own.
- **The model list is not decoration.** A provider's time to first token is a spread across its
  models, and a median without the models it covers is the same mistake as a request time
  without the server it hit.
- **The cost is what the site's own calls spent.** A call made on a provider's free allowance
  costs nothing and is recorded with no cost at all, so the sum is the cash that left the
  account — not the list price of tokens nobody paid for. The store keeps the two apart with a
  `paid` column, and the rows recorded before that column existed are free calls, so they read
  as costing nothing too.
- **The comparison with the front door is live, like for like, and named.** The `request` block
  beside each figure is the site's own **first** request to that provider over the same window,
  with `basis: 'first_request'` — the request that opened the connection, like the call did. The
  difference between the two is what a developer waits for that answering the door does not
  cover. There is no comparison without both sides: a provider with no request readings, or with
  too few calls for an aggregate, has none.
- **The keyless surfaces are one build behind.** Today's calls are the live half of the product,
  so the API and the open data publish the previous build; the pages publish what they have.

**The paid set, and the budget that bounds it.** The free allowances do not cover the providers
a reader asks about, so there is a second list — the paid one — written by
`scripts/build-inference-targets.mjs` into `server/data/inference-targets-paid.json`. A paid call
is money, so it is bounded twice over:

- **six calls per provider per day**, rotated so the provider's figure is not one model's number
  for ever. Six is a call every four hours — polite — and it is what makes the figure *appear*:
  a provider-level figure needs three calls before it is published at all, so at two a day the
  first one took a day and a half to appear, and at six three of them land in the first day;
- **fifty cents a day across every paid call the site makes**, and a paid call whose estimate
  would take the day past that ceiling is not made at all. The day's spend is the real brake: at
  the catalogue's prices the whole schedule spends a fraction of a cent a day, so the ceiling is
  there for the day something goes wrong, not for the day everything goes right.

Both ceilings are measured from the **recorded samples**, not from a counter in memory: a
counter would forget on a restart, and a restart is exactly when a ceiling has to hold. A
provider with no figure because the budget is spent says so — the outcome is `skipped` with the
reason, not a silence.

The paid set asks for **the same prompt and the same token budget** as the free set, because the
two instruments have to measure the same way — a paid provider's time to first token that is not
comparable with a free one's would make the comparison the whole point worthless. The money is
bounded by the ceilings above instead, which is the control that can be measured.

## The notes surface

`/notes` is where a GROW-01 publication lands on this site, and `/notes/rss.xml` is its feed.

A note is a **file** under `server/data/growth-notes/`, written by the publication runtime on the
same machine and read by the server on every request. Three things follow, and all three are the
point:

- **A withdrawal is instant.** Removing the file removes the note from the page and the feed on
  the next request: no rebuild, no cache to expire.
- **There is no public write endpoint.** The notes can only be written from this machine. A
  published endpoint would be a spam target; a directory is not.
- **The site never composes a note of its own.** It renders the file.

Every note carries the source it was read from, the digest of the source bytes and the claim ids
it is bound to, so a reader can check the wording against the measurement. A note without a source
is refused by the publisher, and the page shows the claims beside the prose.

The JSON behind it is at `/growth-api/notes`.

## Price history

The registry snapshot records **today's** price and then only the values that moved, and it says
so in its own header: history begins at the first run and cannot be backfilled. It is 18 days deep,
which is fine for "what changed recently" and useless for "what did this cost in March".

The assistant repo holds the rest — a price ledger of **3,219,862 dated readings** across **544
providers** and 20,523 model identities, back to **2021-11-20** and current to 2026-11-01, one row
per model per day per source, rebuilt from the catalogues' own public git histories (LiteLLM's
pricing file, models.dev's per-provider TOML) and from the Internet Archive — both the providers'
own pricing pages and, since 2026-11-01, the Archive's captures of **OpenRouter's own models API**
(one plain-JSON capture per day since 2023-07-26, 213 of 216 read, 73,635 readings). The site
server runs on the same machine, so it reads it with `node:sqlite`, opened **read-only** — a page
request cannot damage it, and no network is involved.

```
GET /api/price-history                                coverage across the catalogue
GET /api/price-history/<catalogue-id>?days=N          one model's dated readings
```

**The database has to be pointed at.** The default is the development layout (a sibling
`my assistant/jarvis/data/price_history.db`). On the server the two repos are not siblings —
the site is `C:\modelpulse` and the ledger is `C:\jarv\jarvis\data\price_history.db` — so
`LEDGER_DB` is set in `scripts/serve-site.ps1`. If the file is missing the routes answer `503`
with `ledger_unavailable` and the rest of the site is untouched: no chart is drawn from an
empty series.

These routes answer on the **published hostname**. They are deliberately *not* under the local-only
`/api/*` guard in `api.mjs`: that namespace holds the key vault and spends the machine's API
credit, and price history is the opposite — public data the site exists to publish.

### How much history a model page actually shows

Of the 514 catalogue models, **496 (96.5%) resolve to a ledger identity**. Measured on
2026-11-01, after the OpenRouter archive backfill: **111** carry at least a year of history,
**292** at least 90 days, **472** at least 30 days, and **24** have fewer than 30 — and every
matched model now has more than one reading. Before the archive, those bands were 106 / 267 /
325 / 171.

The 18 that do not resolve, and the short tail, were audited rather than assumed. The site's
catalogue includes gateway entries whose ids name the *serving* provider (`groq-llama-3.3-70b`,
`together-llama-3.3-70b`, `llama-3.3-70b-nim`, `deepseek-r1-direct`, `glm-4-flash-free`). The
ledger holds the *model's* list price, not that gateway's, and the two are different numbers —
so matching them would publish one provider's price under another's name. They show "the ledger
holds no history for this model" instead. The short tail is mostly listings younger than they
look: `openai/gpt-4o:batch` first appeared 2026-09-18 but inherits the base model's 2023 release
date, and LiteLLM dropped every `:batch` key on 2026-10-09. None of it is withheld work.

### The price index reads the ledger too

`scripts/build-price-index.mjs` opens the ledger **read-only** and attaches `index.ledger`:
five years of recorded moves, each naming the catalogue that recorded it, plus the totals
behind them. It is a **separate block** on the price page and is never merged into the
registry figures above it — "the median moved 4%" computed from 430 listings this site
watched is a different measurement from one computed over 3.1 million catalogue rows and 479
providers, and collapsing the two would hide which one a reader is looking at.

The build stays optional by design. On a machine without the ledger — CI, a fresh clone, a
contributor's laptop — the block is simply absent and the page keeps its registry-only
figures; the build does not fail and no number is invented. On the server `LEDGER_DB` is set
in `deploy.bat` (for the build) and `scripts/serve-site.ps1` (for the API), so the deployed
page carries both.

Operating the server is scripted too, because both operations have a trap:

- `scripts/restart-site.bat` restarts the supervisor through WMI. A `Start-Process` child of an
  SSH session dies with the session, so the site would come up and then vanish. The server reads
  `.env` once at boot, which is why a restart — not just a reload — is what picks up new
  credentials. It stops the `ModelPulseSite` scheduled task **as a task** first: that task is a
  boot trigger that runs the same supervisor, and its restart policy is 999 attempts a minute
  apart, so killing its process used to make the scheduler bring it back into a fight for port
  4173 (237,430 `EADDRINUSE` lines in the site's log in one hour on 2026-12-08).
- `scripts/serve-site.ps1` is the supervisor, and it is a **singleton**: if the port is already
  served, it says so in the log and exits 0 rather than restarting a server that cannot bind.
  A clean exit is not a failure, so nothing resurrects it, and the log stays a record of the site
  rather than of two copies of it arguing. The log is also trimmed on start — it reached 117MB
  of crash noise before that.
- `scripts/start-tunnel.bat <token>` installs a Cloudflare Tunnel as a Windows service, so the
  public route comes up on boot without a login and without opening a port.

`DEPLOY-WINDOWS.md` has the full sequence, including the one-variable launch flip
(`set MODELPULSE_NOINDEX=false && deploy.bat`).

### What the response refuses to claim

| | |
|---|---|
| **Provenance** | Every figure is a third-party catalogue transcription — LiteLLM, models.dev, OpenRouter, the Internet Archive — never the publisher's own rate. The source that won each day is named on the point |
| **One reading per day** | Up to five catalogues hold the same day and disagree. The point is picked by a declared order (`SOURCE_PRIORITY`, LiteLLM first, since it is the catalogue `fetch:reference-prices` already consumes) |
| **A gap stays a gap** | A day with no reading is absent from `series`, and `gaps` names every unobserved day inside the span. The chart breaks there rather than drawing across it |
| **One price, no side named** | Some archived pages publish a single figure and never say which side of the call it prices. It arrives as `usage` with `input`/`output` null — never split into two to fill a row |
| **Unknown is not empty** | A model the ledger does not know is a 404 with a reason, not a 200 with an empty series that renders as a broken chart |
| **The window is anchored to the last reading** | `days=N` counts back from the model's *own* most recent reading, not from today. Anchoring to today would make the window measure the collector's uptime: a ledger not collected for a week would answer `days=30` with 23 days of data while holding 30. It returns exactly N days |
| **No writes** | The database opens `readOnly` and day bounds are clamped to 730 |

### Wiring, and why the identity map is generated

Which ledger identity holds a given catalogue id is a data-identity decision, and those live in the
assistant repo next to their tests. Re-implementing them in JavaScript is how a matcher drifts and
quietly stops matching, so the mapping is **generated**, not duplicated:

```bash
# in the assistant repo — writes src/data/ledgerCanonicalMap.json into this one
python tools/price_history.py          # or: the price_site_map tool
```

The map is a maintainer artefact (191 KB, never imported by the bundle). Re-run it after the
catalogue is rebuilt and after any change to the ledger's identity rules — a stale map is the one
way this wiring can be quietly wrong.

Two new modules (`server/ledgerPrice.mjs`, `server/ledgerRoutes.mjs`) and their tests, one client
service, one panel and one stylesheet. The registry snapshot's 392 KB stays out of the bundle
exactly as before; the ledger is never copied into it, and the price-index page reads its depth
live rather than baking a number in that a day's readings would make stale.

### Keys you need

Keys are stored on **this machine** when the local measurement service is running — in
`.modelpulse-keys.json`, so every browser on it shares one key set — and in this browser alone
(`localStorage`, or `sessionStorage` in **Session only** mode) when it is not. Calls go straight to
the provider, or through the local service when it is running. Add keys under **API Keys &
Config**. Free-tier terms differ per provider; the table below notes what each one publishes.

Saved keys are **not write-only**: each row shows a masked preview (`gsk_ab…6789`) so you can tell
which key is which, with per-key **reveal**, **copy** and **remove** controls, plus *Reveal all*
and *Copy all as JSON* for backing up or moving to **another machine** — the vault is per-machine,
so a second laptop still needs the JSON (or its own `.env`).

| Key | Provider | Free tier | Makes measurable |
|---|---|---|---|
| `groq` | [GroqCloud](https://console.groq.com/keys) | free plan for chat models | `groq-llama-3.3-70b` — **deprecated, Enterprise only**; `groq-deepseek-r1-70b` — **retired** |
| `google` | [Google AI Studio](https://aistudio.google.com/app/apikey) | free, no card | `gemini-2.0-flash-free`, `gemini-2.0-flash-thinking`, `gemini-1.5-pro-free` |
| `openrouter` | [OpenRouter](https://openrouter.ai/settings/keys) | free `:free` models | the live registry (up to 120 models) |
| `nvidia_nim` | [NVIDIA NIM](https://build.nvidia.com/settings/api-keys) | 1,000 credits | `llama-3.3-70b-nim`, `llama-3.1-405b-nim`, `nemo-3-ultra`, `deepseek-r1-nim` |
| `deepseek` | [DeepSeek](https://platform.deepseek.com/api_keys) | 5M tokens | `deepseek-v3-direct`, `deepseek-r1-direct` |
| `zhipu` | [Zhipu AI](https://open.bigmodel.cn/usercenter/apikeys) | GLM-4-Flash free | `glm-4-flash-free` |
| `qwen` | [Alibaba DashScope](https://dashscope.console.aliyun.com/apiKey) | 1M tokens | `qwen-2.5-coder-32b`, `qwq-32b-preview` |
| `mistral` | [Mistral AI](https://console.mistral.ai/api-keys) | free experimentation tier | `mistral-large-2`, `codestral-2501` |
| `together` | [Together AI](https://api.together.ai/settings/api-keys) | $5 credit | `together-llama-3.3-70b` |
| `minimax` | [MiniMax](https://platform.minimaxi.com/user-center/basic-information/interface-key) | free test credits | `minimax-m3`, `minimax-text-01` |
| `xai` | [xAI](https://console.x.ai) | $25/mo during beta | `grok-2` |
| `perplexity` | [Perplexity](https://www.perplexity.ai/settings/api) | $5/mo for Pro | `sonar-huge-online` |
| `openai` | [OpenAI](https://platform.openai.com/api-keys) | $5 trial | `gpt-4o`, `gpt-4o-mini`, `o1-preview` |
| `anthropic` | [Anthropic](https://console.anthropic.com/settings/keys) | $5 trial | `claude-3-5-sonnet`, `claude-3-5-haiku` |
| `microsoft` | [GitHub Models](https://github.com/settings/tokens) | varies | `phi-4-14b` |

**A card's badge names the publisher, but the key it needs belongs to whoever serves it.** The
`openrouter` row is the one that catches people out: the live registry lists models by their
publisher, so a card badged *OpenAI* or *DeepSeek* that came from the registry is still served by
OpenRouter and still needs the `openrouter` key — not the OpenAI or DeepSeek one. The detail view
states this next to the measure button whenever the two differ. Adding a publisher key will not
make its registry listings measurable, and the app no longer pretends otherwise.

One key per provider is enough. **Without any key the chart stays empty and explains why — it
never shows a placeholder line.**

**Not measurable from the browser, whatever key you hold:**

- **`nvidia_nim`** — verified to send **no `Access-Control-Allow-Origin`** on either the preflight
  or the response, so a browser cannot read its reply at all. That is the endpoint, not your key.
  It *is* measurable through the [local measurement service](#the-local-measurement-service),
  because Node has no origin to be refused.

**Not measurable at all, with or without the service:**
- **`cohere`** — Cohere's v2 chat API is not OpenAI-compatible, so the app would be guessing at the
  request shape. It reports "unsupported" rather than attempting a call.
- **`amazon`** (Bedrock) — needs AWS SigV4 request signing, which a single API key cannot do.
- **`ollama`** — runs locally and needs no key.

### Browser-callability, verified live

Every endpoint was checked with an `OPTIONS` preflight and a real `POST` carrying an `Origin`
header, because CORS — not the key — is what usually breaks a browser-side integration. All of
these return CORS headers and can be called directly from the page:

| Provider | `Access-Control-Allow-Origin` | Auth-error shape |
|---|---|---|
| groq | `*` | 401 |
| google | echoes origin | 400 (unknown model) |
| openrouter | `*` | 401 |
| deepseek | echoes origin | 401 |
| zhipu | echoes origin | 401 |
| qwen | echoes origin | 401 |
| mistral | `*` | 401 |
| together | `*` | 401 |
| minimax | echoes origin | 401 |
| xai | `*` | 400 |
| perplexity | `*` | 401 |
| openai | echoes origin | 401 |
| anthropic | `*`, requires `anthropic-dangerous-direct-browser-access` | 401 |
| **nvidia_nim** | **none** | — |

Two catalogue corrections came out of this audit:

- **`minimax`** was pointed at `api.minimax.chat/v1/text/chatcompletion_v2`, which is not
  OpenAI-compatible — it answers a rejected key with **HTTP 200** and an error object in the body,
  so a status-code check alone saw success. It now uses
  `api.minimaxi.com/v1/chat/completions`, which is OpenAI-shaped and CORS-enabled. The probe also
  now detects a JSON error body returned with `200` and reports the provider's own message.
- **NVIDIA NIM**'s `/v1/chat/completions` 404s for an unknown model id but is otherwise a correct,
  OpenAI-shaped endpoint. The CORS block above is what makes it unusable here.

## Catalogue coverage

Five sources are merged on load:

| Source | Count | Where the data comes from |
|---|---|---|
| Curated entries | 50 | hand-written in `src/data/modelsData.ts`, lifecycle decisions in `src/data/modelLifecycle.ts` |
| Catalogue rows | 1,269 listings / 774 models | `scripts/draft-catalogue-bulk.mjs`, from the snapshots below — served as `public/catalogue.json` |
| OpenRouter registry | ~464 | its public `/models` endpoint |
| NVIDIA NIM | 82 | baked ids in `src/data/providerModelIds.ts` |
| Provider discovery | varies | each keyed provider's own `/models` endpoint |

**956 models and 1,653 provider listings on a cold start** (measured on the live site on
2026-12-07), up from 154 models and 605 a year earlier. Only the curated 50 and NVIDIA's 82 are
fixed numbers — the registry, the catalogue rows and the discovery rows move as providers add and
retire models, so the total drifts and should be read as the sum of the rows above rather than a
constant. The counts the reader sees are assembled in the open; [the boot screen waits for
that](#the-catalogue-assembles-in-the-open-and-the-boot-screen-waits-for-it).

### The catalogue rows, and where their facts come from

The catalogue's bulk rows are drafted from the project's own cited snapshots — every fact names
the source that published it and the day it was read, and a field nobody published is named in
the row's `missing` list and left out:

| Source | What it contributes | Distinct models |
|---|---|---|
| the OpenRouter registry snapshot | the gateway's own listing price, context window, max output, modality, release date, description, moderation and reasoning | 457 |
| the provider price snapshot | DeepInfra's, Novita's and the Hugging Face router's **own** prices — plus the context window, maximum output, description, modalities and release date each of them publishes | 640 |
| the reference price snapshot | LiteLLM's and models.dev's transcriptions of vendor-published prices, and the context window **713 of 1,009 entries now carry** | 844 |

The union of the two gateway-owned sources is **1,019 models**; the union with the third is
**1,632**. The rows are written to `public/catalogue.json` — 2.7MB of JSON, **113KB compressed** —
and fetched during boot rather than bundled, because that is an absurd thing to put inside the
JavaScript the reader downloads for the app itself. `npm run build:catalogue` regenerates the file
from the committed snapshots, so it is derived data and is not committed.

### The ceiling, stated plainly

**752 models exist on the rails this app can call**, and 956 is the catalogue's union of them with
the registry. Another **2,890** exist on rails ModelPulse knows but cannot call — and they are
indexed, on their own page: **`/known-models`**.

The page names every rail, how many models the price catalogue publishes for it, the reason it
is not callable, and a sample of its rows with the published price and the day it was read. It
is an **index**, not a copy of somebody else's price table: the full table belongs to the
catalogues that publish it, and they are cited by name.

| Rail | Distinct models | Why it is not a row |
|---|---|---|
| Amazon Bedrock | 1,113 | the ids are region-qualified (`us.anthropic.claude…`), so a lookup would be a coincidence |
| Microsoft Azure | 473 | the ids are deployment names (`gpt-4o-deployment-42`), not model ids |
| Replicate | 324 | its chat route exists (it answers 401), but it serves model *versions*, not models |
| Google Vertex | 217 | the publisher's own endpoint, region-qualified like Bedrock |
| Perplexity | 107 | its catalogue route answers 404 and its chat surface is its own shape |
| Vercel AI Gateway | 103 | the chat route is live and its model list is **keyless with the gateway’s own prices** — but the price catalogue’s rows for it are fifty models the gateway no longer lists, plus ten embedding and four evaluation endpoints. The next pass reads Vercel’s own list: **329 language models at the gateway’s own prices** |
| Databricks | 99 | per-deployment endpoints (`/serving-endpoints/<deployment>`) — no single route to call, no single list to read |
| GitHub Copilot | 58 | the host answers every path with a plain `OK`, so no chat route can be confirmed there |
| Oracle OCI | 50 | the route answers 401 in Oracle’s own request format, which this app does not speak |
| Cloudflare Workers AI | 41 | account-scoped — the route lives under `/accounts/<account-id>/` |
| Inference APIs | 40 | the route answers 500 to a request this site cannot shape correctly |
| Baseten | 39 | the chat route is live, but the catalogue’s rows are deployment names, and the model list needs a key |
| Weights & Biases | 34 | the host the catalogue names does not resolve |
| IBM watsonx | 31 | the route is live but speaks IBM’s own request format |
| Snowflake | 46 | per-account endpoints; the catalogue’s host does not resolve |
| Alibaba Qwen platforms | 81 | Model Studio and Qwen Cloud — different endpoints from the DashScope rail this site reads |
| Hyperbolic | 26 | its inference endpoint answers 404: *"This inference endpoint has been decommissioned and is no longer available"* |
| Cerebras | 8 | the chat route is live, but the price catalogue prices eight models its shared endpoint no longer serves — its catalogue is two models today |

They are real models with real published prices, and they are **not** in the catalogue because a
row ModelPulse cannot call cannot be measured, copied into a configuration, or fallback-routed to
— the three things this site exists to do. Adding them to the catalogue would make the site a
price directory, which is a different product. The index adds them without that lie: every row
on it is a price a catalogue published, on a day the catalogue was read, and nothing on it is a
measurement, a status or a recommendation.

**And one rail joined the catalogue instead of the index.** Fireworks' chat route was probed on
2026-12-10 and found live — it answers 404 with *"Model not found, inaccessible, and/or not
deployed"*, which is a route that parsed the request and then complained about the model. Its
382 rows are catalogue rows now, measurable by a reader with a Fireworks key. The old README
claimed the rail had "no OpenAI-compatible chat route this app speaks"; that was wrong, and the
probe is what found it.

**Every other rail was probed the same way, and the reason on the page is now a fact rather than
a guess.** Two of them turned out to be routes this app cannot speak — Oracle's and IBM's own
request formats — one is decommissioned, one answers 500, one answers a plain `OK` to every
path, two are per-account or per-deployment hosts with no shared endpoint, and one does not
resolve at all. **Vercel AI Gateway is the find**: its chat route is live *and* its model list is
keyless, carrying **535 models with the gateway's own prices, context windows and types** —
329 of them language models. Its rows are not taken from the price catalogue's transcription,
because half of that transcription is stale and ten of its entries are embedding endpoints; the
next pass reads Vercel's own list and publishes the 329 language models at the gateway's own
prices.

The builder that produces the index is `npm run build:known-models`, and the rows it publishes
come from `src/data/knownModelSnapshot.ts` — which the daily price fetch now writes, instead of
throwing those rows away.

### The rows are known and measured like the old ones

A catalogue row whose card reads **"Operational · reported by the official status feed"** used to
be counted in **Status unknown** — the rail disagreeing with the card in the same screenshot. The
cause was the lifecycle gate in `familyIsOperational`: it demanded `active` or `preview`, so a row
whose *facts* were unverified could not be counted as operational even when its status had been
observed. `unverified` is a statement about the facts; it is not a veto on an observation, and
**only the publisher can retire a model**. The publisher's verdict — retired or deprecated — still
wins, and nothing else does.

Two more changes follow from the same principle:

- **A listing a gateway or provider published on its own endpoint today is a current choice on
  that rail** — the same evidence the live discovery reads, and the same lifecycle the live row
  for that listing carries. The committed intake rows and the catalogue rows say `active` now, with
  the reading's date as `lastVerified`. The third-party catalogue rows stay `unverified`: nobody
  read that rail's own list.
- **The server's verdict reaches the browser.** The site probes ~47 gateways every six hours from
  the box, where no CORS header can hide a response. A reader's browser cannot always do that, so
  the models on a blocked gateway sat in **Status unknown** while the site had measured them.
  `/api/telemetry/history` now publishes the latest recorded state per gateway, and the browser
  applies it — naming the server and the day, so it is never read as the reader's own live probe.
  A gateway that did not answer contributes nothing: a timeout is not evidence of an outage.

**Measured on the live site on 2026-12-07, after the change: 956 models = 952 operational + 2 with
a fault + 2 never observed.** Before it: 295 / 2 / 660.

### The rail's numbers add up, or say why they cannot

**Every number in the filter rail is the number of models the reader would see if they clicked
it.** That is the only convention a reader can check, and it is now tested rather than assumed.

Two sections are **exclusive** — a model is in exactly one category, and in exactly one status
bucket — so their chips sum to their total by construction:

| Section | Live on 2026-12-08 |
|---|---|
| Capability | 955 = 22 coding + 43 reasoning + 756 fast chat + 103 vision + 30 embeddings + 1 search |
| Status | 955 = 951 operational + 2 with a fault + 2 never observed |

The Capability section used to list three chips while the catalogue held six categories, so
**136 models were in no row at all** and could not be reached from the rail. Every category the
catalogue holds now gets a chip, and a category it does not hold gets none — a row of zeros reads
like a broken count.

Two sections **cannot** sum, and now say so in a line under the heading rather than leaving the
reader to think the arithmetic is broken:

- **Provider** — a model served by two gateways is counted on both, so the gateway counts overlap.
- **Free tier** — the free tiers are a *subset* of all tiers: a model can be free on one gateway
  and paid on another.

And the **"All free (excl. paid)"** chip is now the *union* of the free tiers, counted the way
the filter counts it. It used to add the tier counts together, which counted a model twice when
it was free on two gateways and swept in the models whose tier is **Not published** — so the chip
said 48 while the click produced 28.

### The catalogue assembles in the open, and the boot screen waits for it

The catalogue is not one list; it is five lists merged in a fixed order, and the merge happens
while the reader is watching. Measured on the live site on 2026-12-07, from mount:

| Moment | Catalogue | What landed |
|---|---|---|
| +0.0s | 104 models | the committed catalogue (curated rows and the generated intake) |
| +2.0s | 803 models | the catalogue rows from `catalogue.json` |
| +5.5s | **956 models** (1,653 listings) | the OpenRouter registry merge and the per-gateway provider discovery |

**The first number a reader sees is the final number.** The boot screen's own lines are the
catalogue, the registry and the discovery, so it waits for them: `BOOT_TIMEOUT_MS` is 5000ms,
inside the 2–5s boot budget, and the screen ends the moment the catalogue is synced. When the
provider lists are slow enough that the ceiling arrives first, the rail says **"catalogue still
loading — these totals are not final yet"** rather than presenting a provisional number as
settled. The telemetry
sweep is *not* waited for; it is ~12s of real round trips and it says so on the screen.

If a provider's list is slow or blocked, the boot ends anyway and the rail carries **"catalogue
still loading — these totals are not final yet"** rather than presenting provisional numbers as
settled.

The registry read **revalidates** rather than trusting the browser's copy. OpenRouter answers
`/api/v1/models` with `Cache-Control: public, max-age=120, stale-while-revalidate=3600`, so a
browser could reuse its copy for an hour — which made the catalogue's *size* depend on the
browser's cache state (one reader saw the registry as it stood when they last loaded the page,
another saw it as it stands now) and let a withdrawn listing sit in the catalogue. `cache:
'no-cache'` asks for a fresh copy and still accepts a `304`; the body is 84KB compressed.

### Lifecycle is separate from health

A model can be healthy and retired at the same time. The catalogue therefore carries a lifecycle
(`active`, `preview`, `deprecated`, `retired`, `unverified`) beside the probe-derived status. Of
the 50 curated entries, **27 are active, 11 retired, 9 deprecated and 3 unverified**.

- Retired rows are hidden by default behind **Show retired**, and are still reachable at their
  canonical `/models/<id>` page with a successor link.
- Retired, deprecated and unverified rows are excluded from the recommended offer, cheapest and
  fastest badges, fallback suggestions, incident fallbacks and UI defaults. A probe cannot revive
  them: `applyProviderProbes` refuses to write an operational status onto a non-recommendable row.
- Unverified rows stay visible with a dashed badge, because absence of evidence is not evidence of
  retirement. Their static pages are `noindex,follow`; retired and deprecated pages stay
  indexable because "what happened to X" is a real query.
- A family with one live provider and one retired listing is still live; the ranking chooses the
  live offer. The retired offer is visible in the drawer and labelled, but cannot be measured or
  copied into a configuration.
- Every non-unverified row carries `lastVerified`. The drawer and the static model page show that
  date; after 90 days it is called out as stale. Unverified rows have no date by definition and the
  UI says so rather than implying a check that never happened.
- `retiresAt` is a **future** removal date the publisher announced, which is a different fact
  from `retiredAt` (a removal that has already happened). OpenAI deprecated the GPT-4 series on
  2026-10-14 with removal announced for 2027-01-14, so those rows are `deprecated` with a
  `retiresAt` — still callable, and not to be started.
- `neverOffered` marks a row the publisher never served at all. That is not a deprecation, and
  the deprecation radar keeps the two apart in separate sections.

### The catalogue is checked against publishers, not typed from memory

`scripts/verify-catalogue.mjs` compares every curated row against independent sources and
reports four verdicts: confirmed, differs, reference, unverified. It writes
`.workbuddy-ai/verification/verify-<date>.md`.

The **2026-10-21 publisher pass** read all 50 rows against each provider's own documentation
and changed 20 of them. The corrections that mattered:

- **DeepSeek Direct's prices were OpenRouter's.** They are now DeepSeek's own published
  off-peak rates, with the peak-hours condition written out beside them. The `Pricing.condition`
  field exists for exactly this: some publishers do not publish one rate.
- **GPT-4o and GPT-4o mini were deprecated on 2026-10-14**, removed 2027-01-14, replaced by
  `gpt-6-luna`.
- **Together removes Llama 3.3 70B Turbo from serverless inference on 2026-10-22**, replaced by
  `meta-models/Muse-Glimmer-30B`.
- **grok-2 was not retired by xAI.** xAI publishes one Grok retirement notice, dated
  2026-05-15, and it does not name grok-2. The row is now `unverified`: not in xAI's model
  list, no published date, no claim that it was switched off.
- **All 18 provider free-tier summaries were wrong or unsupported.** Every "$5 credit", "$25 a
  month", "5 million free tokens" and "100% free forever" claim failed against the provider's own
  pages. Together states it offers *no* free trial and requires a $15 minimum purchase.
  `Provider.freeTierStatus` now carries `published` / `none` / `unknown`, so "nobody checked"
  stays distinct from "the provider says there is none".
- Five rows were **added**: the replacements each publisher names on its own deprecation table
  — `gpt-6-luna`, `gemini-3.8-flash`, `grok-4.7`, `groq-gpt-oss-120b`,
  `together-muse-glimmer-30b`.

The rule the pass follows: a provider that publishes no figure is reported as *publishes no
figure*, never as *has no free tier*. Those are different claims, and only the second one is an
accusation.

### Vendor research is quoted, not recalled

The registry publishes an id, a price and a context window, and often nothing else. The intake
rows in `src/data/catalogueIntake.ts` therefore name their unknowns in `missing[]` instead of
filling them with plausible numbers. `scripts/research-catalogue-intake.mjs` is the step that
tries to establish some of those unknowns from the publisher's own pages.

It reads the publisher's own model page by a direct URL template (every candidate the profile
names, since a guessed URL can legitimately be a 404), then the publisher's Hugging Face card,
then the vendor's published rate-limit and price pages, then any generic vendor page, and only
then a search result from the vendor's own domain. Each page is fetched as text, and an extractor
is asked for strict JSON with one rule that matters: every fact must carry a verbatim quote. The
script then checks that the quote is a contiguous substring of the fetched page, that the value
appears in that quote, and that the quote carries the field's own label. A number without its
heading — a `65,536` that could be an output cap or a context window — is rejected. So is a quote
that only names a sibling model. Rejections stay in the dossier with their reason, because a
clean-looking dossier is not the same thing as an honest one.

Twenty rules keep the dossier honest when the extractor is inconsistent:

- **The plan is longer than the page budget.** The budget is four fetched pages per model, but a
  plan can hold more candidates than that. A candidate that cannot be read (a 404, a
  client-rendered app shell) consumes no part of the budget, because the next candidate is only
  tried after the failure is known; a plan truncated at the budget would never reach it. The
  model's own page and every spelling of it come first, so a generic vendor page that succeeds
  cannot crowd out the page about the model itself. Four, not three: a publisher's documentation
  often lives on the page *behind* the rate-limit and price pages in the plan — DeepSeek's API
  docs home names the snapshot in prose ("It is now served by DeepSeek-V4.1-Flash-1017"), and with
  three pages the plan never reached it, so the model kept a gap a fourth page could close. The
  run's own deadline is the real bound on the work.
- **A page that could not be read is recorded, not hidden.** Each failed URL and the fetch
  library's own reason are stored in `failedPages`. A reader can see what was ruled out, the next
  run can tell "no page exists" from "the tooling cannot render this page", and a failure never
  becomes a console line that disappears with the terminal.

- **A refresh cannot erase what an earlier reading verified.** The extractor is not
  deterministic: the same page can yield fewer facts on a second pass. The fresh reading wins
  per field, and a field it did not reproduce keeps the earlier fact, whose quote and page hash
  are still on disk. The same holds for vendor tiers and price conditions. A reading that
  verified nothing new leaves the record's date alone, so the next daily pass retries it.
- **A quote may be rebuilt from the page, never invented.** When an extractor returns the first
  and last cells of a table passage and drops a heading in between, the script anchors the
  opening and closing words in the fetched text and stores the real passage between them. The
  stored quote is still an exact substring of the page; nothing is synthesised.
- **A family name may stand in for the model name only when it is unambiguous.** "Ling-3.2-flash"
  is the same model as the registry's "Ling 3.2 Flash (free)", so punctuation and the offer
  marker are ignored when comparing names. The catalogue's display name prefixes the publisher
  ("Anthropic: Claude Fable 5.2") while the publisher's table names only the model; both are
  compared, and the prefix is a colon followed by a space, so "KT: Mi:dm K 3.0 Pro" keeps the
  colon that belongs to the model's own name. A page that says only "Beam is a sparse
  mixture-of-experts model" is accepted for the Beam model card only because no other catalogue
  model carries the family name "beam"; a quote that says only "Claude" is not, because many do.
- **A table's own columns can be read.** When the quoted passage holds the header row and this
  model's row, the columns are read from the page: "5m writes" is a cache write, "Hits and
  refreshes" is a cache read, "Input (uncached)" is the ordinary input price, "Maximum input
  tokens per minute (ITPM)" is the input-token rate. That recovers a column the extractor
  skipped and corrects one filed under the wrong column — including a rate-limit table whose
  "5m writes" and "1h writes" rates arrived swapped. The header is the run of label cells that
  heads the table, and it may be several rows above this one: OpenAI's pricing page prints the
  header, then one model's row, then this model's row, and the walk back over the rows in
  between recognises each row's name cell by the numbers that follow it. The header's cells and
  the row's cells are then paired **by position** — the last N header cells with the N cells of
  this model's row — because that is how the page printed them. A column may hold words instead
  of a price (Z.ai's "Cached Input Storage" column says "Limited-time Free"), and such a column
  simply has no price. Only the trailing labels are paired with the trailing numbers, and the
  row has to be complete: the numbers must reach the end of the quoted row and each value
  column must be one the script understands, or nothing is read at all. A quote that stops in
  the middle of a row holds the row's *first* numbers under the *last* headings (Z.ai's
  "… | $0.37 | $0.075 | Cached Input Storage | Output" would have filed $0.075 as the output
  price), so it is refused rather than guessed. Two columns may hold the same field — a
  five-minute and a one-hour cache write are both writes — and each keeps its own label;
  neither can overwrite the other. A price table's columns are different prices, so each
  becomes its own entry; a rate-limit table's columns are dimensions of the same tier, so they
  belong to one entry.
- **The page's own numbers find the row.** A pricing page prints the same model in several
  tables — OpenAI prints Standard, Batch, Fast and Ultrafast — and only the numbers say which
  table an entry is about. The quoted passage's own trailing prices are matched against a
  candidate row's leading prices, so the row is found even when the extractor misread the
  numbers: one reading returned $200 and $1,000 for a row the page prints as $2.00 and $10.00,
  and the page's numbers still found the Standard row. The extractor's numbers are a
  cross-check, never the authority; two rows that agree equally are ambiguous, and then nothing
  is returned — a wrong row is worse than no row.
- **A price group is part of the price.** "Cached input" is printed under Standard, Batch, Fast
  and Ultrafast, so the label alone does not say which group's number it is. The group's own
  heading — the line the publisher printed above that table — travels with the label
  ("Standard · Cached input"), and both words are in the quote, so a reader can check the label
  without trusting the script. The heading is read from the page, not from the extractor: the
  quote itself carries it. Two entries that share a label and state different rates leave the
  reader no way to tell them apart, so neither is published. The same number under two different
  groups is two prices, not one price stated twice, so the de-duplication compares prices within
  one passage only.
- **A quote already on disk is enough to finish the job.** The column reading needs only the
  quote, not the page, so a column the extractor skipped is recovered on the next merge without
  reading the page again, and a rate the page contradicts is corrected from the words the
  publisher printed.
- **One page may serve more than one role.** KT's own model page publishes the model's
  parameters *and* its prices, so the profile names that page as a docs page and as a pricing
  page: the page is fetched once and carries both kinds, instead of being fetched twice or
  having one of its claims refused. The stored source records every kind it serves, and the
  offline validator checks them against the same rule — a price may only be read from a page
  that is a pricing page, a rate limit only from a rate-limit page, and a page that claims a
  kind it does not carry fails the check.
- **A publisher writes its labels in its own language.** KT's page says "컨텍스트 길이" (context
  length), "파라미터" (parameters), "출시일" (release date), "입력 단가 /1M" (input price per
  1M) and "캐시 읽기/1M" / "캐시 쓰기/1M" (cache read / cache write). The label vocabulary
  understands that wording, and a date printed in ISO form ("출시일2026-10-29") is read as
  stated. The label is still required: a number under someone else's heading is refused in any
  language, and the stored condition is the page's own words, never a translation.
- **A table that puts the models in columns is read by position.** DeepSeek's pricing page
  prints one column per model — "| MODEL | deepseek-flash (1) | deepseek-v4-pro" — and names
  the snapshot in a separate row ("MODEL VERSION | DeepSeek-V4.1-Flash-1017"). The anchor must
  be a row that says it names models ("MODEL", "MODEL VERSION"), the model must be the FIRST
  column after that label unless the label says "version", and there must be at least two model
  columns — one model's column is an ordinary table, and reading it as a table of models would
  lend a model's row to a sibling. The values are read from the right, because a row with fewer
  cells than the table has columns is a row whose cells span two of them. A line that does not
  start with "|" continues the cell above, so a label printed on two lines ("1M INPUT TOKENS" +
  "(CACHE HIT)") is one label. A row that names a limit is a limit, not a price, and a limit
  row is never read as one. The quote keeps the page's line breaks, because the lines are what
  say which cells belong to which row — a reader checks the same thing, and so does the offline
  validator, which reads the stored quote back as the table it came from. A passage longer than
  the 600-character limit is not quoted at all, so that price stays a gap.
- **A cell that prints the price on sale is read by arithmetic.** Ling's page prints "¥2.00
  ¥0.50" — the list price and the price on sale — and the publisher's own sentence says which is
  which: "Ling-3.1-flash 75% off …". The percentage is taken from the sentence next to THIS
  model, not a sibling's, and the pair is confirmed by arithmetic (¥2.00 with 75% off is ¥0.50)
  before either figure is filed. Both figures are kept, each labelled with the page's own words
  ("Input Price · 75% off", "Input Price · original"), and the sentence travels with the entry as
  `discount`, so a reader can check the pair instead of trusting the script. A page's reprint of
  the publisher's table — a "Third-Party Platforms" section — is skipped by its own heading, and
  a sentence that merely mentions a platform is not a heading.
- **A page that gives each version its own section is quoted from that section.** Google's model
  page prints a heading per version ("## gemini-omni-1.2-flash"), and the same sentence appears
  under every version on the page. A quote that does not name the model is widened to the
  section heading above it that does — so a page can be this model's documentation when the
  page's own section names this model, and a fact is never taken from the section above a
  different version.
- **A busy publisher is worth another try.** A 5xx, a 429 or a network error is the publisher
  saying "not now": Motif's model card answered 503 and Nex's page answered 502 on days both
  were perfectly readable. The fetch and the extraction are each tried three times, with a short
  wait between tries, inside the run's budget. A 404 is not retried — that page does not exist —
  and a page that keeps failing is still recorded as a failure, so the gap stays honest.
- **A page that names the model in its own text may be that model's documentation.** The
  documentation link is only ever a URL that was actually fetched, and the quote that proves it
  comes from the page itself. Four places on a publisher's page can name the model, and they are
  tried in the order a reader would prefer: the page's title ("Claude Fable 5.2 - Claude Platform
  Docs"), a section heading (Google gives "gemini-omni-1.2-flash" and "gemini-omni-1.1-flash" a
  section each on one page), the publisher's own model card, and finally the page's own text — a
  documentation page that lists this model in its body is this model's documentation, because the
  publisher put the model on the page. A generic index ("Models — Anthropic") is refused unless
  the page's body names this model.
- **The publisher's own model card may stand as the documentation.** A Hugging Face card on the
  publisher's own organisation is the publisher's own page for that model, so it can be the
  model's documentation when no documentation page could be read. The card must name the model
  twice over: its repository name and its title. "Motif-3" answers for "Motif 3"; "Motif-3-mini"
  is a different model, and a card that only *contains* the model's name is a card for a sibling.
- **The documentation page is chosen by rank, not by fetch order.** A page whose title names the
  model is the publisher's page for this one model and comes first; the publisher's own model
  card comes next; a page that names the model only in a heading or in its text comes last. The
  rank makes the choice the same on every run, instead of whichever page happened to be fetched
  first.
- **A sibling version is not this model.** The family word may stand in for the model's name when
  only one catalogue row carries that family — but not when the quote's own version is a
  different one. "Nex-N2.5" does not name "Nex-N2.6" even though both carry the family word
  "Nex", and a page that only prints the older release cannot become the newer one's
  documentation.
- **A quote has to be long enough to check.** The stored quote is 20 to 600 characters: shorter
  than that and a reader cannot tell which sentence was meant, longer than that and it is a
  passage rather than a quote. A name the page prints on its own ("Nex-N2.6" as a heading) is
  therefore not the quote; the sentence around it is.
- **A quote written without spaces is still rebuilt from the page.** A Chinese, Japanese or Korean
  passage has no word boundaries, so its opening and closing characters anchor the search instead
  of its first and last words, and the stored quote is still the page's own text between two
  anchors — nothing is synthesised. A table's delimiter is not part of the anchor either: the
  page prints the row's own "|" where the extractor wrote one, and the line break beside it puts
  another "|" next to it.

```bash
GEMINI_API_KEY=… node scripts/research-catalogue-intake.mjs --max=6 --pages=4
node scripts/check-intake-research.mjs
```

The validator applies the same column rules offline: a stored rate that disagrees with the page's
own column, a price the page's columns do not state for that row, or a quote that stops in the
middle of its table row fails the check rather than reaching a reader.

Research writes `src/data/catalogueIntakeResearch.ts`: the pages read, their SHA-256 and size,
the exact quote for each fact, the day it was read, the fields still unknown, and every rejected
candidate. The static model page renders that block with the quote and a link to the source, so
a reader can click through and find the sentence for themselves.

The daily pass picks its work by what is still missing: rows with no record first, then records
that are still missing something (offered again after seven days rather than the full
30-day refresh clock), then stale records. Vendor pages publish prices and limits often enough
that a gap left behind on Monday should not wait until the next month to be tried again.

**Where the dossier stands on 2026-11-19:** 52 records for 52 intake rows — 44 `researched`,
6 `partial`, 2 `not-found` (Baidu's own pages and its Hugging Face card are unreachable from
here, so those two rows carry no evidence and say so). 64 verified facts and 92 vendor prices
from 126 fetched pages, plus 6 rate-limit tiers. The fields still missing are
`knowledgeCutoff` (46 rows), `vendorRateLimits` (50), `vendorPricing` (39), `parameterSize` (36),
`huggingFaceId` (29) and `officialDocUrl` (9). Most of those are publishers who publish
nothing about them: a knowledge cutoff that no page states stays a gap, because a gap is the
truthful answer and a plausible number is not. The nine rows without a documentation link are
the nine whose publishers do not name them anywhere that can be read — four OpenAI `-pro`
variants whose model pages 404 and whose pricing page does not name them, Baidu's two
unreachable rows, Tencent's `hy4` (the pricing table is rendered client-side), Z.ai's
`GLM-5.3-FlashX Legal` (no page states it) and Unbiased's `Pareto Latest` (the family name
belongs to three rows, so no one of them may answer for it).

What it will not do:

- **It never overwrites a registry value.** A fact is applied only to a field the registry left
  empty, and only when the field describes the model itself — context window, max output,
  modality, parameter count, knowledge cutoff, release date, Hugging Face id, official docs.
- **It never puts a vendor's direct rate limit or price on a gateway row.** Anthropic's own
  `$8 / MTok` is Anthropic's price for Anthropic's API; the row is an OpenRouter listing with
  OpenRouter's price and OpenRouter's limits. Vendor figures live in the dossier under a heading
  that says they are the publisher's direct API. Where a page publishes several tiers or price
  conditions, each is stored separately with the heading it was quoted from; an unlabelled
  figure among several is dropped rather than assigned to a guessed tier. A cache write or a
  cache hit is stored as a cache rate, never as the model's input or output price, and a price
  condition is kept only when its heading appears in the quote that carries the numbers. The
  condition also says which kind of cache rate it is: "Cached input" is a read and "5m writes"
  is a write, so a rate filed under the wrong one is moved to the kind the page names. A rate
  limit is read the same way: the page's column says whether a number is requests per minute,
  input tokens per minute or output tokens per minute.
- **It never invents an answer for an unreachable page.** A vendor whose pages time out or cannot
  be found is recorded as `not-found` with the gap named. Without `GEMINI_API_KEY` the script
  reads nothing and re-applies the research already on disk, so rebuilding the intake does not
  erase citations.
- **It judges a page by the URL it finally came from.** A vendor domain that redirects elsewhere
  does not lend the destination its authority: source authority and kind are recomputed from the
  final response URL, so a page that leaves the publisher's domain is secondary and can never
  produce an applied fact. When nothing redirected, the kind the planner stated is kept — a
  pricing page is still the pricing page the publisher put there.
- **It only trusts a domain it has verified.** Each vendor profile names the publisher's own
  domains and, where the publisher has one, its Hugging Face organisation. A publisher with no
  profile is not researched from a guessed site: it is recorded as `not-found` until a human adds
  the domain. KT's profile was added only after its own Token Factory, documentation, blog and
  enterprise pages had been read.

The intake and the research are generated files; promoting a model to a hand-checked row in
`modelsData.ts` is still a source edit and still a PR.

A publisher's direct price is rendered in the currency the page published and per 1M tokens. A
dollar sign the page never printed would be a claim the page does not support, and "8" without
a unit is not a price.

- **OpenRouter** is the registry merge. `MAX_LIVE_MODELS` was 120, which silently withheld roughly
  340 listings with no indication anything had been dropped. Measured: 500 cards cost ~110ms to
  render, so the ceiling now takes the whole registry.
- **NVIDIA NIM** sends no CORS headers, so a browser can never read its list. The ids are baked in
  from its public endpoint, and the local measurement service is what calls the models.
- **Discovery** runs for every provider holding a key. It is deduped by **upstream id scoped to the
  serving provider**: `meta-llama/llama-3.1-405b-instruct` on OpenRouter and
  `meta/llama-3.1-405b-instruct` on NVIDIA are the same weights reached two different ways —
  different keys, endpoints and terms — so both are kept. This app is about choosing where to send
  a request, and collapsing them would hide a real choice.
- Discovered models carry **only** what their endpoint publishes. Most publish an id and an owner
  and nothing more, so context window, price and free-tier terms are left unstated and render as
  `—` or `Not published`. `contextWindow` became optional for exactly this reason, and
  `FreeTierType` gained `Not published`, which the free-tier filters treat as *not free*.
  **Price is the exception, and only because it is sourced elsewhere**: a discovered model's card
  reads the three [price stores](#prices) by exact id, and takes the best of them — the provider's
  own listing, then a catalogue transcription, then a gateway listing. Everything still comes from
  a named source with a read date; nothing is inferred from the model's name or family.

## Prices

A price here is never "the price of this model". It is a claim with an author: **this source, on
this day, published this number for this model on this rail.** Three kinds of source exist and the
card says which one it used, because they are not equally good evidence.

| Kind | Read from | Renders as |
|---|---|---|
| **The provider's own listing** | that provider's keyless `/models` endpoint — DeepInfra, Novita, the Hugging Face router | `$0.27 in · $0.85 out per 1M` |
| **A catalogue transcription** | LiteLLM or models.dev | `$0.28 in · $0.42 out per 1M (litellm listing)` |
| **A gateway listing** | OpenRouter's catalogue, for a model reachable only through a gateway | `$0.30 in · $0.90 out per 1M (gateway listing)` |

The qualifier is the whole point. LiteLLM and models.dev are third parties quoting a vendor, so
"Anthropic charges $3" and "LiteLLM says Anthropic charges $3" are different claims — only the
first is the vendor speaking. A gateway's listing is different again: it is what *that gateway*
charges to re-serve the weights, not the publisher's rate for them.

```ts
export type PriceSource = 'publisher' | 'gateway' | 'reference';
```

`Pricing.priceSource` is required, so a price cannot exist without saying which kind it is.
`priceLabel()` is the only place the qualifier is formatted — one function, so a figure cannot
read as the vendor's on one screen and as a transcription on another.

### The three stores

`src/data/providerPriceSnapshot.ts` — the prices DeepInfra, Novita and the Hugging Face router
publish on their own keyless `/models` endpoints, which are the same endpoints the app discovers
models from. Each unit was verified against that vendor's own pricing page before a single number
was recorded: DeepInfra's `metadata.pricing` and Novita's `price_per_m_decimal` are already per
1M; the HF router's `providers[].pricing` is a pass-through of the underlying provider's rate and
is labelled as that provider's price, not HF's.

`src/data/referencePriceSnapshot.ts` — LiteLLM's and models.dev's catalogues, normalised to USD
per 1M. LiteLLM is the wider catalogue and is imported first; models.dev fills only what it lacks.
LiteLLM publishes **per-token** floats and is scaled by 1,000,000 with six decimal places of
rounding (unrounded, `0.0000016 × 1e6` evaluates to `1.5999999999999999` and the card would show a
price the catalogue never published); models.dev publishes per-1M already.

`src/data/registrySnapshot.ts` — OpenRouter's listing, which also feeds the [price
index](#the-price-index--price-index). It is the gateway case in the table above.

Two producers can fill the reference store: `import-reference-prices.mjs` reads Jarvis's local
ledger (history included) and `fetch-reference-prices.mjs` fetches both catalogues from their
public sources. Both write through `scripts/lib/referenceSnapshot.mjs`, so a figure cannot be
recorded one way on one machine and another way on another. The daily chain uses the fetch
producer everywhere, because a machine reading the ledger and a machine fetching the catalogues
produce different orderings and would rewrite each other's file.

### What a card shows, and what it refuses to show

Precedence is: the provider's own listing, then a transcription, then a gateway listing. The
first is the vendor speaking; the others are someone quoting, and they say so.

A model that no source prices says **Not published**, and the card links to the provider's own
page. It never borrows a sibling's price, never shows a range, and never estimates. That rule is
the reason the next section exists.

### What is not covered, and how that was established

Roughly 75 models in the catalogue have no published price anywhere — 71 of NVIDIA's 85 NIM
models, four Google preview models (`antigravity-*`, `aqa`), and a tail at Groq. Their cards read
"Not published" and that is the correct end state, not an unfinished one.

This was established rather than assumed. NVIDIA's `/v1/models` publishes an id and an owner and
nothing else; its API catalogue documents no prices; 71 of its 85 models have no page on
`build.nvidia.com` at all. The 14 that do have pages show **partner prices** — DeepInfra,
OpenRouter, Together, Vultr — under a "Serverless (per 1M tokens)" heading. Scraping those onto an
NVIDIA card would attach DeepInfra's price to NVIDIA's rail, which is precisely the error this
project exists to prevent. Those partner prices are already recorded under the partners' own ids
where the partner lists the model.

The rest of the search is on the record too: both third-party catalogues, the web archive, and the
rendered pages (a headless browser was used, then removed). When a source starts publishing a
figure, the daily chain picks it up on its next run — matching is by exact id, so nothing needs
changing.

### How it is collected

Four steps, in order: the registry snapshot, the three provider endpoints, the two reference
catalogues, then the price-index projection. All keyless, none spends API credit.

```bash
sh scripts/price-chain.sh            # macOS and Linux
powershell -File scripts\price-chain.ps1   # Windows
```

Each chain pulls first, then collects, then commits **only the three data files**, and only when
something moved. It runs in two places:

- **An always-on Windows machine** — a Task Scheduler job at 09:00 running as SYSTEM, so it works
  with nobody logged in and after a reboot. This is the primary.
- **The owner's Mac** — a LaunchAgent at 09:00. macOS runs a missed calendar job on the next wake,
  so opening the lid collects whatever moved while it was shut. The chain checks
  `AppleClamshellState` first and exits immediately if the lid is closed, because macOS can also
  fire a calendar job during a maintenance dark wake and a laptop must not collect inside a bag.

`.github/workflows/price-collection.yml` still exists but is manual (`workflow_dispatch`): two
schedulers would commit the same readings twice. Use it to catch up after a gap or on a day the
Windows machine is down.

### The uptime watchdog

The site is watched from **two places**, because one of them is not reliable on its own.

| | What it does | Why |
|---|---|---|
| **GitHub Actions** (`.github/workflows/watchdog.yml`) | Checks the route that serves the site today, opens a `watchdog`-labelled issue when it fails, and closes the issue itself when the site returns | A durable record, with the evidence, that anyone can read months later |
| **The owner's Mac** (`scripts/install-uptime-watchdog-agent.sh`) | Checks the same route every five minutes and sends a macOS notification when the answer **changes** | **GitHub's `schedule` trigger is best-effort.** It was measured running every **eight to twelve hours**, not twice an hour, so the one check that runs outside the box could not be relied on to say the box had gone |

That is not hypothetical. The box went offline on 2026-12-05 at 06:36 UTC and the site stopped
answering; nothing ran between the previous scheduled check and a manual dispatch hours later, so
the outage was noticed by a person rather than by a check.

```bash
bash scripts/install-uptime-watchdog-agent.sh
```

The Mac's agent follows the owner's own rule for this machine — **nothing runs with the lid
shut** — and it checks `AppleClamshellState` rather than trusting sleep. It notifies only on a
**change**, so a site that is down says so once rather than every five minutes for as long as
it stays down. It leaves a durable record in `~/.local/state/modelpulse/uptime-watchdog.json`:
whether the site was reachable, when it was last checked, and **since when**. It only *reads*
the public route — it never touches this repository and never writes to the site.

The route it checks is `/healthz`, the site's own public liveness route: it answers 200 only
when the server is up **and** its price and status indexes are fresh. A 503 is a failure worth
reporting too, because a site that is up but stale is not a working site.

### Why "nothing to commit" is meaningful

Three things used to rewrite every store on every run, so the chain committed daily even when no
price had moved — which made a commit worthless as a signal:

- A generation timestamp in each committed file. It is not read by the app; it now lives in the
  local mirrors only, and the file's git history says when it was written.
- The providers' `/models` endpoints return their catalogue **in a different order on each call**,
  so unsorted objects rewrote whole files. Keys are sorted now.
- The per-source `readAt` carried a full timestamp; the committed file keeps the day.

Two consecutive runs now produce byte-identical files. A commit means a price moved, a model was
listed or delisted, or a source changed its terms — nothing else.

## Adding a model or provider

Add entries to `src/data/modelsData.ts` / `providersData.ts`. New models start unprobed:

```ts
metrics: {
  latencyMs: null,
  ttftMs: null,
  tokensPerSec: null,
  lastChecked: 'Not probed',
  rttHistory: [],
  probed: false,
  lastHttpCode: null,
  statusVerified: false
}
```

`validateSeedData()` runs on boot in dev and warns about dangling fallback ids, unknown provider
references, duplicate ids, incidents pointing at missing models, missing lifecycle decisions,
malformed or missing last-checked dates, successors that are not recommendable, and UI defaults
that point at a retired model. Watch the console — these failures are invisible to the type
checker because every id is a `string`.

## Static pages and launch

`npm run build` writes one real HTML document per curated model, per generated comparison, per
provider with curated rows, per ranked list and per legal page, plus a `404.html`, then runs
`scripts/verify-seo.mjs` as a gate. The verifier fails the build on a missing canonical, a
duplicate title, a second `<h1>`, a trailing slash or query string in the sitemap, an unverified
page that is still indexable, or a relative social image.

- **Canonical paths have no trailing slash.** `/models/<id>`, `/compare/<a>-vs-<b>` and
  `/privacy`; the standalone server 301s the slash spelling to the canonical one. If the static
  host serves directory indexes, configure it to resolve `/models/<id>` from
  `dist/models/<id>/index.html` without adding a slash.
- **Provider pages are generated only where there is a curated row.** `/providers/<slug>` shows
  the provider's free-tier terms, pricing and status links, current models and historical
  entries. It does not claim live uptime; the dashboard probes gateways in the browser.
- **Best lists name their formula.** `/best/<slug>` pages rank only active or preview rows on a
  single published dimension — input price, output price, context window or free-tier type. They
  do not invent a quality score, and a missing figure is excluded rather than estimated.
- **Unknown paths are a real 404.** The standalone server returns `dist/404.html` with a 404
  status and `noindex,follow` for any path that is not a generated document or `/app`. Static
  hosts should use the same `404.html` convention.
- **A server error is a real 500.** The server's error path returns `dist/500.html` with a 500
  status for a browser, and JSON for an API caller. The page says "something broke on our
  side", which is a different failure from a missing page: a 404 means the address is wrong,
  while a 500 means the site failed.
- **`/deprecations` — the deprecation radar.** Every deprecated and retired row, ordered by
  the date the change happens, with the model the publisher names in its place. Rows the
  publisher announced without a schedule sort last and say so; rows the publisher **never
  served** are in their own section, because that is not a deprecation and there is no
  migration to plan.
- **`/free-tiers` — the free-tier index.** Every provider's published free-tier terms, with
  the credit-card requirement and the date the page was read. Providers nobody has checked are
  listed separately from providers that publish no free tier, because "we do not know" and
  "they say there is none" are different answers.
- **Provider pages carry alternatives.** Other providers serving the same work, where the
  reason is always a published figure — a price, a context window, a free tier, or the same
  weights on a different gateway. Never a quality claim: the catalogue holds no benchmark
  that would justify one.
- **Indexing follows lifecycle.** Active, preview, deprecated and retired model pages are
  indexable. Retired pages carry the retirement date and successor. Unverified pages are
  `noindex,follow` and omitted from the sitemap. Comparison pages are generated only for
  recommendable models.
- **The landing owns `/`; the dashboard is a tool.** `/app` is `noindex,follow` and is
  disallowed in `robots.txt`. Old `/?tab=…` addresses 301 to the equivalent `/app?tab=…`.
- **Filters and query views are not content.** `robots.txt` disallows `/*?`; the canonical tag on
  the landing points at `/`.

Two environment variables control the launch:

```bash
SITE_ORIGIN=https://<your-domain> npm run build   # canonicals, sitemap, RSS
SITE_NOINDEX=true npm run build                         # private launch: every page noindex
```

`SITE_NOINDEX=true` also writes `Disallow: /` to `robots.txt`. The public launch is the same build
without that variable.

**The default origin is `https://modelpulse.invalid`**, which RFC 2606 reserves: it can never be
registered, never resolved, and never bought — by anyone, including us. It used to default to
`https://modelpulse.ai`, which is a real domain belonging to somebody else, and a build that
forgot to set `SITE_ORIGIN` would have put that stranger's host into every canonical, every
sitemap entry and every `llms.txt` link while passing every test the site runs — because the
tests compare the documents against the same wrong origin.

`npm run verify:deploy-origin` is the gate that catches it. It reads the built sitemap, the
landing page, `llms.txt` and `robots.txt`, and refuses a build whose origin is the placeholder,
the local server, or plain HTTP — and refuses a build that mixes hosts across those files. It
belongs in the deploy script, before the files are copied.

```bash
npm run build && npm run verify:deploy-origin   # "the build addresses one host throughout"
```

## How the server writes a response

Every route surface on this server writes its answers through the primitives in
`server/httpUtils.mjs`. There is one writer per kind of body, and the reason for having one
rather than three is the failure mode: a helper copied into a module looks identical to the
original, works identically in a test, and drifts the moment one of them changes.

### One JSON writer

`sendJson(res, status, payload, headers)` is the **only** way a JSON response is written. It
sets the content type, sets `content-length` so keep-alive connections behave, and compresses
the body when the reader can read it back.

Three modules used to carry their own copy of this helper — the account service, the community
decision routes and the assistant routes — so the compression never reached them and there
were four definitions of the same thing. They are gone. The three now import the shared one,
which means every JSON route is compressed and there is one place to change.

### Compression

`compressBody` compresses when three things are true: the content type is text-like
(`COMPRESSIBLE_TYPES`), the body is at least 1 kB (`COMPRESSION_MIN_BYTES` — below that,
compressing costs more than it saves), and the reader sent `Accept-Encoding: gzip`. It returns
the compressed bytes or `null`, never the original, so a caller cannot send a body whose length
does not match its `content-length`.

The types in the list are the ones the site actually serves: HTML, CSS, JavaScript, JSON, XML,
RSS, Atom, SVG and plain text. **RSS and Atom were missing**, and the omission was worth 21 kB
per request — the changelog feed went out as 23 KB when it could have been 2.4 KB, and the
sitemap as 23 KB when it could have been 1.4 KB. A feed is read far more often than it
changes, so this is the case compression exists for.

Compression is applied **per response**, not per file on disk. The generated routes — the
status page, the note pages, the notes feed — are the largest documents the site serves, and
they are not files, so they cannot be compressed ahead of time. `sendDocument` and `sendHtml`
in `server/index.mjs` are the generated-page equivalents of `sendFile` and `sendJson`: they
compress, set `content-encoding` and `vary: Accept-Encoding`, and set the length of the bytes
they actually send.

### Content types

`contentTypeFor(path)` names the type of a served file from its extension, with one exception:
the feeds under `/rss/` are `application/rss+xml`, because the feed's own type is the one
thing that says what it is, and the sitemap is plain `application/xml`.

Before the table was complete, `.xml` and `.md` were missing — so the sitemap and the
changelog feed went out as `application/octet-stream`. That tells a crawler to **download**
them rather than read them, and it is the kind of wrongness that no test catches and no human
notices until a feed subscription silently stops updating.

The rule lives in `httpUtils.mjs` and takes the path *inside* the build, so it can be tested
without a build. CI runs the tests before the build.

### The `vary` header

A response can vary for more than one reason — the CORS routes vary on `Origin`, and a
compressed response varies on `Accept-Encoding` — and `writeHead` **replaces** a header set
earlier with `setHeader` rather than merging it. Node was checked rather than assumed: a
`setHeader('vary', 'Origin')` followed by a `writeHead` that names `vary` sends the
`writeHead` value and drops the `Origin`.

So the reasons are joined by hand, in `mergeVary`. Without it, compressing a CORS route's
answer would leave the route saying it varies only on the encoding — and a cache in front of
the server would then be free to hand one origin's answer to another. `vary: Origin,
Accept-Encoding` is what goes out.

## Security headers

`server/securityHeaders.mjs` sends a Content-Security-Policy plus `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, COOP and CORP on every
response — including the 404 and the 500. HSTS is sent **only** over HTTPS, because pinning a
plain-HTTP development origin would be actively harmful.

Two decisions in the policy are worth knowing about.

**The inline script is allowed by hash, not by `'unsafe-inline'`.** `index.html` carries one
small inline script — the guard that sends a returning visitor to `/app` before the bundle
loads. The build hashes its exact bytes and writes the result to `dist/csp.json`; the server
reads that at startup. A hash of the wrong thing fails safe: the guard stops running and the
reader sees the landing, which is a much smaller problem than a policy that lets any inline
script run.

**`connect-src` is generated, not typed.** The allowlist is derived by
`scripts/generate-csp-origins.mjs` from the same tables the app fetches from — the provider
ping targets, the model-list endpoints, the status feeds and the curated model endpoints — so
a provider added to the catalogue is covered automatically.
`server/securityHeaders.test.mjs` fails the build if the two ever disagree, and
`npm run build` runs the generator in `--check` mode.

The reason this is derived rather than written out is that a too-narrow `connect-src` does not
fail loudly. It leaves one provider's row reading "no measurement" while every other row looks
fine — a wrong measurement presented exactly like a right one, which is the failure this whole
project exists to prevent.

One trap worth recording: **a host-source is written bare.** `'https://api.openai.com'` is a
CSP *keyword* position; the browser rejects it as an invalid source and ignores it, so that
origin becomes unreachable with no visible symptom. Only keywords — `'self'`, `'none'`,
`'unsafe-inline'` — take quotes.

Two more traps, both found by running the site in Safari rather than in Chrome:

**`upgrade-insecure-requests` is only sent over HTTPS.** The directive upgrades every
`http://` subresource to `https://`. Chrome exempts loopback addresses from the upgrade;
**Safari does not**. So on a plain-HTTP local server, Safari rewrote
`http://127.0.0.1:4173/assets/index.js` to `https://127.0.0.1:4173/assets/index.js`, the
fetch failed against the HTTP-only server, and the page sat on its boot frame forever —
with no console error and nothing in the error log. Chrome rendered the same build
perfectly, which is exactly why it survived. Over HTTPS the directive is right, so it is
sent there and only there.

**Every inline script is allowed, not just the first.** The build hashes each inline script
in `dist/index.html` and writes the list to `dist/csp.json`; the server used to read
`scriptHashes[0]`, which allowed exactly one inline script and silently blocked every other
one. With one inline script — the returning-visitor guard — that is invisible. The moment a
second one appeared, it would be blocked by a policy that still looked correct, and the only
symptom would be that the second script quietly did nothing.

### The status page and its history

`/status` is generated by the **server**, not baked into the build, because its content is a
measurement that changes every six hours — a prerendered copy would be as stale as the last
deploy, which is the opposite of what a status page is for. The prerenderer writes a static
copy too, for a host with no server behind it, and both come from the same store.

The history is **recorded, not assembled**. The server probes each provider's API host — one
host at a time, the same rule the live sweep follows — and writes one row per provider per
day. A day measured eight times is still one bar, and the last measurement is the one worth
showing.

The rules the page obeys, which `server/statusPage.test.mjs` checks:

- **A day with no bar was not measured.** It is not a day the provider was down, and it is
  not counted against the provider.
- **The page says when recording started**, and the history is not backfilled. A status page
  that shows a smooth ninety-day history on the morning it launched is showing a picture.
- **"No answer" is not "down."** A gateway that did not reply is recorded as not having
  replied; only one that answered with a server error is recorded as down.
- **The local runtimes are not providers.** Ollama and LM Studio are software on the
  reader's own machine, so their state is a fact about that machine, and they get their own
  section.

The two things this found:

- The catalogue probed `models.inference.ai.azure.com` for Microsoft, and **that hostname does
  not resolve at all** — every reading for Azure was "the host could not be found" dressed up
  as a degraded provider. It now probes `api.cognitive.microsoft.com`, which answers
  `200 Service Operational`.
- The ping-target table is now **one file** (`shared/providerPingTargets.mjs`), because the
  browser measures the gateways live and the server measures them for the history, and two
  lists would mean the page reported on providers the dashboard never checked.

### The web fonts are self-hosted

Inter and JetBrains Mono are served from `/fonts/`, fetched at build time by
`scripts/fetch-web-fonts.mjs`. Both are SIL Open Font License, and both licence texts travel
with the files in `public/fonts/`.

Three things came out of it. The **paint** got faster — the Google Fonts stylesheet was the
last third-party request on the critical path, and Lighthouse measured it at 1,515 ms, longer
than every asset this site serves combined. The **privacy claim** became literally true: a font
request to `fonts.gstatic.com` reveals the reader's IP, browser and current page to a company
the site has no relationship with, so "no third-party request on page view" was a promise
rather than a fact. And the **policy** got narrower — `style-src` and `font-src` no longer need
a third-party origin.

## The data this site produces

Three surfaces carry data that no other site has, because it was measured here rather than
copied from a publisher. Each is generated from a file in this repository, so none of them can
drift from what was recorded.

### The price index — `/price-index`

`src/data/registrySnapshot.ts` is the OpenRouter model listing, read by a maintainer script,
plus every field that has changed since. It is **452 KB**, so it never enters the browser
bundle: `npm run build:price-index` projects the numbers the page needs into
`src/data/priceIndexData.ts` (8 KB), computed by `src/services/priceIndex.ts` — the same
function the tests exercise.

The other two price stores are described under [Prices](#prices):
`providerPriceSnapshot.ts` (116 KB, the three providers' own endpoints) and
`referencePriceSnapshot.ts` (212 KB, LiteLLM and models.dev). Both do enter the bundle, because a
discovered model's card reads them at render time; the registry snapshot does not, because the
page only needs its projection.

The page is a **level and a movement ledger**, and deliberately not a line drawn through
history:

- **The level** — the median listed input price at the last reading, taken over the models
  that carry a positive price. The count is on the page, so a reader can see how thin the
  basket is. Zero-price listings are counted separately: a `$0` listing is a different offer,
  not a cheap price, and folding it in would drag the median toward zero without any model
  becoming cheaper.
- **The movements** — every recorded change, with the date, the price before and the price
  after. Each one is a fact: the script read this on the ninth and that on the eleventh.

**Why there is no line.** The snapshot stores one reading per model and then records only the
values that moved. It never keeps a full copy of the catalogue per day. A historical median
would have to be reconstructed backwards from today’s prices, and the reconstruction cannot
know which models were listed on the earlier day — a model added last week would appear in
the first reading’s basket at its price today. That is an inference dressed as a measurement,
so the page does not draw one.

**Why the median and not the average.** One model moving from $0.002 to $0.09 is a four-figure
percentage change and almost nothing in dollars. An average would answer “what happened to the
expensive models” and call it the market.

**What it is not.** These are one gateway’s listing prices, not the publishers’ rates for the
same weights. The two differ for every model a gateway re-hosts, and the page says so on
every view of it.

### SITE-02 — the static, read-only fallback

`npm run build:site02-fallback` builds a **separate** fallback artifact in `dist-site02`. It does
not run `npm run build`, Vite, the React application or the Node server. The output is exactly five
files:

| File | Contract |
|---|---|
| `index.html` | The complete root document, with inline CSS and no client-side code |
| `404.html` | The document served for every route other than `/` |
| `robots.txt` | `User-agent: *` / `Disallow: /` |
| `_headers` | `noindex`, a script-free CSP, HSTS, `nosniff`, frame and permissions protections |
| `manifest.json` | An audit record of the source dates and row evidence, not an installable app manifest |

The canonical URL remains the production domain's `https://<your-domain>/price-index` (today's
intended host is `aimodeldashboard.com/price-index`), and both documents carry
`noindex`. The fallback is deliberately outside the main application’s route space: `/` is public;
application-style paths return 404.

The page contains catalogue and price evidence only. It does not turn a static artifact into a
claim about live provider conditions, request timing, transfer speed, movement series, reader
identity, conversational features, an application interface or an internal health route.

#### Source-date semantics

The dates in this artifact belong to different readings and are never collapsed into one “last
updated” value:

| Date | What it dates | What it does **not** date |
|---|---|---|
| `model.lastVerified` | The last recorded check of that catalogue row | The price source, the intake generation, or the artifact build |
| `pricing.source.readAt` | The day that price page was read | The whole catalogue or every field on the row |
| `CATALOGUE_CHECK.checkedAt` | The catalogue maintenance pass | Any individual row that has no `lastVerified` |
| `CATALOGUE_INTAKE.generatedAt` and a row’s `seenAt` | The intake generation and that registry reading | A publisher fact or a row-level verification |
| `priceIndexData.json.generatedAt` | The committed price projection | The ledger’s last observation |
| `priceIndexData.json.ledger.asOf` | The ledger’s last observation | The price projection’s build date |
| Registry `at`, provider `readAt`, reference `sourceDay` | Their own snapshot readings | One another’s dates |
| `artifactBuiltAt` | Only when this static artifact was assembled | Any source’s freshness |
| `sourceRevision` / `sourceFingerprint` | The committed revision and the exact source-evidence digest | A source-reading date |

A row with no `lastVerified` remains **Unverified — No recorded check**, even when the catalogue
maintenance pass or its intake has a recent timestamp. A missing price remains **Not published**,
never `$0`; an actually published zero remains zero because it is an evidenced offer. Every priced
row must carry both an HTTPS source URL and that source’s read date, or the build fails.

The generator reads `MODELS_DATA` after `attachProviderSources(MODELS_DATA, PROVIDERS)`, then reads
the committed `CATALOGUE_CHECK`, `CATALOGUE_INTAKE`, `src/data/priceIndexData.json` (including its
ledger block), registry snapshot, provider price snapshot and reference price snapshot. It does
not rebuild the price index and does not fetch a live source. It publishes row-level prices only:
an aggregate median without its own basket source and read date is omitted.

The build refuses a dirty worktree. `SITE02_ALLOW_DIRTY=1` is available only for a local preview
and marks the manifest `sourceDirty: true` with a `dirty-…` revision. GitHub Actions refuses any
dirty checkout and requires `sourceRevision === GITHUB_SHA`; the source fingerprint also covers
the generator scripts, not only the data values.

#### Publishing, retention and rollback

`.github/workflows/site02-fallback.yml` verifies every pull request. A push to `main`, the
four-hour schedule and a manual dispatch from `main` build and verify the artifact and retain it
for 90 days as a GitHub Actions artifact. When both owner-bound Cloudflare secrets are present,
the same files are published to Cloudflare Pages with Wrangler and the workflow then checks the
published root, the closed crawler policy and every configured route that must return 404.
The workflow uses Node 24. `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` are GitHub secrets;
they are never committed.

The Pages project named in `ops/site-02-fallback.json` does not exist yet, and the two secrets are
not configured yet, so publishing is currently blocked on the owner’s Cloudflare access. The
workflow checks only for secret presence: when either secret is absent it emits an explicit
publication-blocked notice, skips the deploy and remote check, and still retains the verified
artifact. It never treats that skip as a successful publication. The non-secret project name,
expected host, route policy, retention period and account requirements live in that file.

Rollback is an **operator action using a retained artifact**: download the last known-good
90-day artifact and deploy it again. The workflow does not restore an earlier deployment by
itself. A failed publish or remote check is therefore visible and actionable, rather than being
masked by an unverified restore.

The box-off drill is deliberately simple: stop the Windows site server (or disconnect the box),
publish nothing new, and confirm that the Pages root still serves the dated evidence while an
application-style path returns 404. `DEPLOY-WINDOWS.md` has the exact drill and the account
blockers.

### The publisher audit — `/audit`

`RETIREMENT-AUDIT.md` was a working document. `src/data/auditReport.ts` is its published
form: the October 2026 pass in which all 50 hand-curated rows were read against the
publishers’ own documentation. Twenty rows changed, five were added, and all 18 provider
free-tier summaries were rewritten.

Each finding states three things: **what the site said**, **what the publisher says** (with
the date it was read), and **how the wrong value got there** — the mechanism, not an excuse.
That third part is the one that stops the same mistake being made again: “a gateway price was
written under the publisher’s name”, “a launch-day free endpoint was never revisited”, “a
consumer subscription’s credit was attributed to the API”.

Publishing it is the proof of the site’s central claim rather than a hole in it. The claim was
never “our data is correct”; it was “every figure is dated and linked, so you can check it”. A
catalogue that has never been audited has the same number of errors as one that has — it just
does not know where they are.

### The status feed — `/status/rss.xml`

Generated by the server from the same recorded history the status page draws, in a different
shape: **one item per state change, not per reading**. A provider that answers every day for a
month produces no items, because nothing happened. A feed that published every six-hourly
reading would be a feed nobody could read, and subscribers would learn to ignore it exactly
when it mattered.

A move from or into `unknown` is not published. `unknown` is not a state a provider is in; it
is the absence of a reading, so “no answer → operational” is not news — it is a machine waking
up.

Building the feed found a recorder fault. A probe that timed out was stored as `degraded`, so
when this machine lost its connection, one day was recorded as fifty providers being degraded
at once. A timeout now records `unknown`, and `npm run repair:status` finds the days recorded
before the fix — a day where at least 90% of the providers share one non-operational state —
and rewrites them to `unknown`. It is not a backfill: it marks a day the recorder could not
measure as a day it could not measure.

## The crawler policy

The landing hands the reader to the dashboard after twelve seconds. That is right for a person
and wrong for a crawler: a crawler that follows the redirect lands on `/app`, which is
`noindex`, so it indexes nothing at all and the site looks empty to a search engine.

So a crawler is **not** handed off. It stays on the landing, reads the same page a reader
does, and the response headers point it at the canonical URL. This is not cloaking — both
audiences get the same page, and the only difference is that nobody is redirected away from it.

The check is a user-agent test, because the user-agent is the only signal every crawler sends
and the only one it does not have to know to send. The list is deliberately narrow: a wide
"contains bot" pattern catches real readers — the word appears in forum post titles and support
tickets — and a false positive costs a person the dashboard.

Two things have to agree, and both do:

- the **response headers** no longer mark the landing's own `?intro=1` and `?hold=1` as
  `noindex`, and `robots.txt` names the view parameters (`?tab=`, `?model=`, `?compare=`,
  `?utm_`) instead of blocking every query string;
- the **browser** does not start the countdown for a crawler.

The list lives in two places — `server/crawlerPolicy.mjs` and `src/services/landingVisit.ts` —
and a test fails if they disagree, because a crawler redirected by one and not the other would
be indexed in one place and not the other.

## Error monitoring

Self-hosted, deliberately. The privacy page promises that nothing about the reader leaves
their machine, and handing JavaScript errors to a third-party service would break that promise
on exactly the pages that are already failing.

`src/services/errorReporter.ts` catches `error` and `unhandledrejection` and POSTs a small
record to `/error-api/report`. There is no third-party script, no cookie and no identifier,
and a page that never errors produces exactly zero requests. `/error-api/*` is a separate
prefix from `/api/*` on purpose: the measurement API is loopback-only because it spends the
machine's API credit, while error reports are worthless locally and useful on the published
host.

**Secrets are masked in the browser, before the request is made.** The browser is the only
place that knows the full error message, and a provider that rejects a key routinely echoes
the key back in the body. The server scrubs again — defence in depth — but a secret that was
never sent cannot leak from a log file. The query string is dropped too.

Errors land in `server/data/errors.log`, rotated at 512 kB, and the owner reads them with:

```bash
tail -f server/data/errors.log
```

Check the whole path end to end with `npm run verify:errors` — it throws a real error in a
real page and asserts the secret never reaches the file.

## Tests

```bash
npm test         # single run
npm run test:watch
```

### The checks that need a browser

Some things cannot be judged by a unit test. A `React.lazy` panel that 404s leaves the reader
staring at a loading state forever, and no assertion on the first render would notice. A
Content-Security-Policy that is too strict does not fail loudly either — it leaves one
provider's row reading "no measurement" while every other row looks fine. So these run a real
Chrome against the built site:

```bash
npm run serve &                    # the built site on 127.0.0.1:4173

npm run qa              # every route's status, every page's metadata, every link
npm run verify:headers  # the CSP on every page, and what it broke
npm run verify:panels   # each deferred panel loads and renders
npm run verify:landing  # the countdown, the handoff, the returning visitor, ?hold=1
npm run verify:errors   # an error reaches the log, with the secret masked
npm run verify:error-page  # the 500 path: status, document, JSON for API callers
npm run verify:crawler  # a crawler reads the landing; a reader is handed off
npm run verify:keyboard  # tab order, focus ring, the drawer's focus trap
npm run verify:lighthouse  # scores and metrics, against the recorded baseline
npm run verify:cross-browser  # Safari fetched everything the page needs
npm run verify:firefox  # Firefox renders it, and the handoff works
npm run verify:mobile  # the real thing, on a phone over USB
npm run verify:restore  # a backup, destroyed, and brought back
npm run verify:privacy  # an account exported and deleted, through the real API
npm run verify:status-feed  # the status feed: served, well formed, advertised
npm run verify:account-menu  # the account menu lays out, at four widths, with no overlap
npm run verify:rail-heading  # the filter rail's label and meta never touch, at five widths
npm run verify:model-finder  # the model finder opens, fits the screen, and its buttons never overlap
npm run verify:offsite-client  # the offsite copy's credential: a GitHub token, the owner's own client, or rclone's shared one
npm run verify:mail  # the sign-in email's transport: real SMTP, or the console (a code nobody receives)
npm run verify:razorpay  # the checkout keys' mode: test (₹1 probe order must succeed), never live in the first 90 days

npm run verify:deploy-origin  # the build points at a host we control, on one host throughout
npm run verify:attribution  # every link the data-sources page publishes, in a real browser
npm run restore        # restore the accounts database from a backup
```

### The files for machines

`llms.txt` is at the site root, and it is **generated** rather than written: every link in
it comes from the same tables the site is built from, so a provider page that stops existing
stops being linked and a new one is linked without anyone remembering. A hand-written file
would be wrong within a week.

The documents carry the `Link: </llms.txt>; rel="describedby"` header the convention
recommends. There is no `rel="alternate"` to a markdown edition, because there are no
markdown editions — advertising one would point an agent at a URL that does not exist.

The public API plan is at `/api`. It has dates, it says what each phase would let a caller
do, and it says what will **never** be built and why — the second half being the part that
saves every reader from asking. The part it will not build is the one that matters most:
an endpoint that accepts an API key, because the site's whole position is that a key stays
in the reader's browser.

There are three machine-readable files, and the file for machines lists all of them:

| File | Written by | What it is |
|---|---|---|
| `/sitemap.xml` | the build | Every URL, with the date it last changed |
| `/rss/changelog.xml` | the build | Every catalogue change, as it happened |
| `/status/rss.xml` | the server | One item per provider state change |

### The attribution page, and checking it

The data-sources page names every third-party source, what it provides, the licence it is
used under, and what this site changed. Two of the licences have obligations attached:
Epoch AI's benchmark data is **Creative Commons Attribution** and requires the source and
the authors to be credited, and the Open Font License requires the font licences to travel
with the files.

`npm run verify:attribution` checks every link on that page **in a real browser**, and
distinguishes three outcomes, because the difference matters:

- **reachable** — the page answered.
- **refuses bots** — the page exists but answered with a security challenge. Not a broken
  link: a person clicking it gets through. A `curl` check would call it dead.
- **dead** — a 404, or a hostname that does not resolve. That is a broken link, and it
  fails.

It found two real problems: the GPQA Diamond leaderboard citation pointed at a **404 for a
different benchmark**, and the project repository link does not resolve because the
repository is not public yet — so the page now says so rather than publishing a link that
404s.

### Layouts a browser has to prove

`npm run verify:account-menu` renders the real menu with the real stylesheet at four widths
and asks the browser what it actually drew: does any button's box overlap its neighbour's,
does any label reach outside the panel, does any label spill out of its own button, and is the
panel transparent enough for the page to read through it.

It found two defects, both of which the reader sees and no unit test can:

- **The menu's buttons were the bar's icon buttons.** The header styles its own controls as
  40px squares — icon, no label — with the rule `.mp-header .mp-actions .mp-btn--sm`. The
  account menu hangs off `.mp-actions`, so that descendant selector reached **the menu's own
  buttons** and forced each into the same 40px square with `padding: 0`. Every label then
  spilled out of its button and the labels sat on top of each other. The rule is now scoped to
  the bar's **direct children** (`>`), which is what it always meant.
- **The panel let the dashboard's biggest figures read through it.** The fill was 90% opaque,
  and the dashboard's tiles — "250 models", "240 gateways" — showed behind the menu's own
  numbers. The blur could not fix it: **the header carries its own `backdrop-filter`, and an
  element with one creates a backdrop root**, so the menu's `blur(30px)` sampled only what was
  painted inside the header and never the dashboard below it. The panel is opaque now, which is
  what a popover wants anyway — it is a separate surface with its own content, and it should
  read as a pane over the page rather than as a tinted window onto it. The glass finish stays:
  the sheen, the rim, the specular line and the cast shadow are what make it look like part of
  the app.

`npm run verify:rail-heading` measures the filter rail's section headings at the four widths
where the rail is visible, plus the phone filter sheet. The rail is 248px wide, so its 207px
content column cannot hold a label and a long meta on one line. The heading was a
`space-between` flex row with no wrapping and no gap, so **`STATUS` ended 0.38px from
`95% OPERATIONAL (OBSERVED)`** — one word to the eye — and a wrapped `LIFECYCLE` meta straddled
its label's baseline. Both boxes sat inside the heading, so no parent overflowed and no unit
test could see it. The heading now wraps; the meta moves to its own line when the pair does not
fit with an 8px column gap, and the meta may shrink on its own line rather than push a
horizontal scrollbar through the rail. The check fails on overlap, on a same-line gap below
4px, on a meta leaving the heading, or on either box scrolling horizontally.

`npm run verify:model-finder` opens the model finder in a real browser at four widths and asks
the browser what it drew. It exists because the finder is the newest filter surface and the
newest thing to go wrong in it: it is rendered inside the catalogue grid, and the app shell
carries a `transform`, which makes the shell the containing block for `position: fixed`. The
dialog's backdrop was therefore positioned against the shell instead of the screen — it landed
more than a thousand pixels down the page, with its confirm button below the fold and its
buttons drawn over the footer's. The dialog is rendered into `document.body` now, and the check
fails on a dialog that leaves the viewport, on a confirm button below the fold, on a button
narrower than its own text, and on two visible buttons overlapping. A button that has been
scrolled out of the scrolling body is not counted: it is clipped, not drawn.

### The status counts add up, and "operational" means observed

The Status section of the filter rail has three rows and a fourth for what nobody has measured
yet, and they are a partition of the visible catalogue:

| Row | What it counts |
|---|---|
| **All statuses** | every model the reader can currently see |
| **Only operational** | a probe or a status feed reported it operational, no provider offering it has a health fault, and it is an active or preview model |
| **Outages / degraded** | at least one provider offering it is degraded, down or rate-limited |
| **Status unknown** | none of the above — never measured, or retired/unverified without a fault |

`Only operational + Outages / degraded + Status unknown = All statuses`, always.

**Why the operational row is smaller than it looks.** `toDiscoveredModel` gives a registry-merged
row `status: 'operational'` before anything has been probed, so the catalogue can say "this model
exists" without claiming it is healthy. Counting that default as evidence is what let the rail
claim **653 operational models** while the heading beside it said **"No status observed yet"** —
the same page, two different truths. One predicate, `familyIsOperational`, now decides both the
row and the heading, so they cannot disagree: the heading's numerator *is* the row's count.

The tests that hold this in place are `useCatalogFilters.test.ts` (the predicate and the
partition), `ModelCatalogFilters.test.tsx` (the rendered counts and the heading, server-side) and
`ModelCatalogFilterInteraction.test.tsx` (a real click on `Status unknown` returns exactly the
number beside the row).

### The catalogue follows the reader's keys

The model count on the page is **reader-specific**, and the rail says so.

With a key for a gateway, the browser can read that gateway's own `/models` list, so the app
merges those listings into the catalogue — a reader with keys for OpenAI, Google, Groq and
Anthropic sees models a reader without keys cannot. Measured on the live site on 2026-12-05,
the same page in the same minute:

| Browser | Models | Provider listings |
|---|---|---|
| no keys | **611** | 992 |
| keys for four gateways | **688** | 1131 |

The per-provider chips show it: Google AI Studio 2 → 42, OpenAI 3 → 89, GroqCloud 2 → 11. The
extra 77 models are the ones the keys unlocked, and the rail says **"77 models listed by the
gateways your keys unlock"** under the Provider heading, with the "All providers" chip's tooltip
breaking the total down: *688 models — 611 in the public catalogue, 77 from the gateways your
keys unlock*. A browser with no keys shows neither the line nor the breakdown.

The published site's measurement service is deliberately unreachable from a visitor's browser —
`/api/health` answers **403** with *"This measurement service runs only on the machine it is
installed on"* — so the keys that matter are the browser's own, and the catalogue cannot quietly
inherit the server's.

Two things are counted rather than guessed: `discoverProviderModelsDetailed` reports which
listings a key unlocked, and `countKeyedOnlyModels` counts the **models** that exist only because
of one — a keyed listing that joins a model the public catalogue already lists adds nothing, and
several listings can be one model.

### Account export and deletion

Both are in the account menu, and both are the account holder's own.

**`npm run verify:privacy`** proves them through the real HTTP surface: it signs up, exports,
tries to delete without the confirmation phrase, deletes with it, and then checks that the
same session token no longer works. A route that forgot the bearer token, or a delete that
answered 200 without erasing anything, would pass every unit test and fail there.

What the export deliberately leaves out, and says so in the file itself:

- **the password hash** — a credential, not account data, and handing it back would make the
  export a way to log in;
- **the session token hashes** — they *are* the session, so including them would let the
  recipient sign in as the account owner;
- **the one-time codes** — transient, expiring in minutes, and authentication artefacts
  rather than account data.

The delete erases the account and everything belonging to it **in one transaction**, across
seven tables. A delete that removed the user first and failed halfway would leave the
account's sessions, readings and alert subscriptions behind with no owner to delete them.

### Backups and the restore

The accounts database is backed up at boot and every six hours into
`server/data/backups/`, keeping the most recent 14. **The six hours is the age of the newest
backup, not the age of the process**: the schedule is checked every fifteen minutes, and a
backup is taken when the newest one has passed six hours. The schedule used to be anchored to
the moment the server started, so a restart reset it and skipped the boot backup — and a day of
deploys on 2026-12-08 left the site with no local backup for **22 hours**, which the box's own
heartbeat reported, correctly, four times in a row. `npm run verify:restore` proves the
round trip on every run, on a database that is thrown away afterwards:
1. A database is created with rows of every kind — a user, a session, a one-time code, a
   signup ticket, an alert subscription, a saved state entry.
2. A backup is taken **by the server's own backup function**, not by calling SQLite
   directly, so the production path is what is tested.
3. The live database is **destroyed** — replaced with rubbish, not modified. A restore that
   quietly did nothing would still pass a test that only modified rows, because the
   originals would still be there.
4. The backup is restored and every row is compared, one by one.
5. A **corrupt** backup is refused, and so is a valid database that is not the accounts
   database — an empty file passes SQLite's integrity check, and it would restore cleanly
   and then fail every sign-in.

`npm run restore` is the tool that does it for real. It verifies the backup **before**
touching anything, moves the current database aside as `modelpulse.db.pre-restore-<stamp>`
rather than deleting it, removes the old database's write-ahead log — which belongs to the
database that wrote it, and which is the step that is easy to forget and that breaks a
restore — and then verifies the result. `--list` shows the backups and `--dry-run` checks
one without changing anything.

The offsite copy has its own restore drill because the local round trip cannot prove that
the bytes which travelled over the network can still be restored.
`npm run verify:offsite-restore` finds the newest copy, checks its size and SHA-256 against
the manifest written when it arrived, runs the **production restore tool** into a temporary
home, compares the restored bytes and row counts, and then deletes that temporary home. The
live database is never the target. On the Windows box, `ModelPulseOffsiteRestoreDrill` runs
the drill daily at 04:47 and acts on the 1st, fetching the copy back out of Google Drive
through rclone and writing its result to
`C:\ProgramData\ModelPulse\ModelPulse\offsite-restore-drill.json`.

**Since 2026-12-13 the push side goes to a private GitHub repository instead**:
`ModelPulseOffsiteBackup`, every six hours, uploads the newest verified backup and its manifest
as release assets to `gowrede-bit/modelpulse-backups`, reads the asset back through the asset
API and matches the SHA-256. Three dead ends forced the move: rclone's shared Google client id
is being retired in 2026, a desktop OAuth client of our own dies in seven days for a restricted
scope in Testing, and a service account cannot upload to a personal My Drive at all
(`storageQuotaExceeded`). A release asset is not git history, the project already has the
credentials, and nothing expires. Measured on the box on 2026-12-13: the push uploaded
`modelpulse-2026-12-12T16-24-47-243Z.db` (2,158,592 bytes, 21 tables), read it back and matched
the hash; the scheduled task's `LastTaskResult` is 0 and the state file records
`clientId: github-token`. The Mac's Drive-desktop-app path stays as the second, independent
copy — it never touches rclone.

One thing the test found: the backup used to run on **every boot**, so fourteen restarts
inside an hour would have pushed out every backup from the previous three days. A backup is
now taken only if the newest one is older than the interval.

One thing the test found: the backup used to run on **every boot**, so fourteen restarts
inside an hour would have pushed out every backup from the previous three days. A backup is
now taken only if the newest one is older than the interval.

The offsite copy is proved on the machine that makes it. The checks that stand in for rclone
are written in Node, and Windows cannot execute a Node script with a `#!/usr/bin/env node`
shebang — it answers `EFTYPE`. That made nine of the seventeen offsite checks fail on the box
and only on the box, which is where the keeper runs the site's own suite as its hourly
baseline; the keeper therefore reported `baseline_failed` every hour about a site that was
green everywhere else. A Node-script rclone is now run with Node, and CI runs the suite on
Windows so this cannot hide again.

### The browser checks, and what each one is for

| Check | Browser | What it can see that the others cannot |
|---|---|---|
| `verify:cross-browser` | Safari 27 | The one browser that does **not** exempt loopback from `upgrade-insecure-requests`. It found the bug Chrome could not. |
| `verify:firefox` | Firefox 158 | A second engine entirely, and the only one that has to be launched through LaunchServices on this machine. |
| `verify:mobile` | Chrome on an Android phone over USB | Real touch, real network, real viewport. Not an emulated one. |

The Safari and Firefox checks each start their **own server on a port nothing has used**.
The hashed assets are served `immutable` for a year, which is right for a reader and wrong
for a check: a browser with a warm cache never asks for them again, so "the browser did not
request the asset" would mean "the browser already had it" rather than "the browser could not
load it". A different port is a different origin, and therefore a different cache key.

The mobile check drives the browser on the phone over the DevTools Protocol, with
`adb reverse` making the Mac's server reachable at `127.0.0.1:4173` on the phone and
`adb forward` exposing the phone's DevTools socket. Two things about a phone are worth
knowing, because both look like site bugs and are not:

- **The landing's handoff timer pauses while the page is hidden.** That is deliberate — a
  reader who switches apps should not be dragged to the dashboard when they come back — but
  it means a check that leaves another app in the foreground reports a handoff that never
  fires. The check brings the tab to the front with `Page.bringToFront`.
- **Chrome throttles a background tab's renderer**, and a throttled renderer does not answer
  `Runtime.evaluate` promptly. The check keeps one tab and blanks the rest, and re-attaches
  after every navigation, because a navigation can swap the renderer process.
- **A locked phone with the display off is not a broken site.** The landing's timer pauses
  while the page is hidden, so a sleeping phone produces an empty page and a timer that
  never fires. The check looks at the display's power state first and says so, rather than
  reporting a site that is working perfectly as one that is not.

### The tap-target rule

The checks apply **WCAG 2.2 SC 2.5.8** as written, including its exception: a target under
24×24 CSS pixels passes if the 24px circle around it touches nothing else. A blanket 24px
rule would call a 15px "Status" link in a dense card footer a failure even though there is
nothing near it, and a check that cries wolf is a check people stop reading. The rule lives
in `scripts/lib/tap-target-audit.mjs` so all three browser checks apply the same one.

### Firefox on macOS

Firefox is installed by Homebrew (`brew install --cask firefox`) and driven by `geckodriver`
(`brew install geckodriver`). Two macOS facts make it awkward, and both are worked around in
`scripts/check-firefox.mjs`:

- **App Management protects one app's data directory from another.** Creating a directory
  called `Firefox` inside `~/Library/Application Support` is refused with "Operation not
  permitted", while `FirefoxTest`, `Firefox.app` and `Chrome` are all allowed. Firefox
  launched from a terminal inherits the terminal as its responsible process, so it cannot
  create its own directory either — it shows a "Profile Missing" window instead. Launched
  through LaunchServices it creates its profile perfectly.
- **The sandbox cannot operate on a quarantined bundle.** The installed app carries a
  quarantine flag, and Firefox's own sandbox helper fails on it with
  `sandbox_extension_issue_file_to_process failed`. The check therefore drives a copy in
  `~/Applications/Firefox.app` with the flag removed.

### What the browser checks cover, and what they do not

The browser checks use Chrome over the DevTools Protocol, because it can be driven
programmatically without changing any settings. The **Safari** check works differently: it
starts its own server with the request log on, points Safari at the page with AppleScript,
and then checks **what the server was asked for**.

That is not a compromise. A browser that cannot fetch the assets cannot render the app,
whatever the page looks like, and the server's request log is the one place the evidence is
unambiguous — no WebDriver permission, no "Allow Remote Automation" setting, no Apple Events
bridge. It is also how the `upgrade-insecure-requests` bug was found at all: the symptom was
a page stuck on its boot frame, and the only clue was that Safari had fetched the document
and nothing else.

Safari and a desktop session are needed for that one check. Without them it says so and
exits cleanly rather than failing the build on a machine with no GUI.

The Safari check uses a **port nothing has used before**, on every run. The hashed assets are
served `immutable` for a year, which is right for a reader and wrong for a check: a browser
with a warm cache never asks for them again, so "the browser did not request the asset"
would mean "the browser already had it" rather than "the browser could not load it". A
different port is a different origin, and a different origin is a different cache key — so
the run measures what the code does rather than what the browser remembers.

`npm run qa` is the one to run on every build. The other four answer questions that only a
browser can answer, and they are the ones that found the two CSP bugs recorded above.

`node scripts/screenshot-pages.mjs` writes the public pages to
`.workbuddy-ai/reports/screens/` at desktop and phone widths, for the check that a script
cannot do: whether the page **reads** well.

### How the Lighthouse numbers should be read

`npm run verify:lighthouse` runs four pages in two profiles and stores the result in
`LIGHTHOUSE-BASELINE.json` at the repository root. The next run compares against it and
reports what moved, so a change can be judged against a recorded number rather than a memory.
The file is committed on purpose: a baseline nobody can see is a baseline nobody compares
against, and a regression should show up in the diff next to the change that caused it.

**The mobile profile is Lighthouse's simulation** — a slow-4G connection and a 4× CPU slowdown
— and it is the pessimistic number, which is the right one for a reader on a phone. The desktop
profile is closer to what a laptop actually gets, and the gap between them is the site's own
weight: the part a fast connection hides.

For scale, the same page loads with a **68 ms** first paint in an unthrottled browser, and
the mobile profile puts the same page at 4.7 s. Both numbers are true; they answer different
questions. The score is a weighted average of a dozen audits and moves for reasons that have
nothing to do with whether the page feels fast — the metrics (FCP, LCP, TBT, CLS) are the
measurements, and they are what regress.

`vitest` with a node default and jsdom for component tests — the suite covers pure logic,
server-rendered output and the content pages (1,989 tests across 145 files):

- `metricSelectors.test.ts` — the provenance contract. Most importantly that a reachability
  probe promotes latency to `live` but leaves TTFT and throughput `unavailable`, and that a
  missing rate limit reads "Not published" rather than "Unlimited".
- `directoryPages.test.ts` — provider slugs resolve to the same page the app links to, only
  providers with curated rows get a profile, and every best-list filter and ordering excludes
  retired rows and missing figures instead of filling them in.
- `routeResolution.test.ts` — `/`, `/app`, legal pages, provider profiles, best lists, model and
  comparison paths, and the unknown-path 404 decision.
- `directoryContent.test.ts` — the deprecation radar, the free-tier index and the provider
  alternatives: that the radar lists every deprecated and retired row and nothing else, that
  its dates come from the lifecycle map rather than from prose, that a row the publisher
  never served is kept apart from an announced deprecation, that the free-tier index
  separates "publishes none" from "nobody checked", and that every alternative's reason is
  drawn from a published figure rather than a quality claim.
- `catalogueFreshness.test.ts` — the catalogue's own freshness count: that a row never checked
  is counted apart from one that has aged out, that a malformed date is not counted as a
  check, and that the summary uses the same words as the lifecycle badges.
- `server/securityHeaders.test.mjs` — the CSP and the other headers: that inline scripts are
  allowed by hash and never by `'unsafe-inline'` alongside it, that a host-source is written
  **bare** (a quoted origin is a keyword position and the browser silently ignores it), and
  that the `connect-src` allowlist still covers every provider the sweep probes.
- `server/errorLog.test.mjs` — the error log: that a key-shaped secret in a message is masked
  before it reaches the file, that the query string is dropped, that the stack keeps its
  function names without the paths, and that a failed write still returns the record.
- `server/errorRoutes.test.mjs` — the report endpoint's guards: a cross-origin report is
  refused, a same-origin one is stored, and the rate limiter caps a burst.
- `sparklineScale.test.ts` — the zero-anchored domain, including the regression guard that a
  low-variance series must not render at the same amplitude as a high-variance one, and the
  shared card axis: that it keeps a slower gateway drawn above a faster one (the per-series
  domain inverted this), that one slow outlier clamps to the top edge instead of flattening the
  rest of the catalogue, and that it never returns below the floor.
- `applyProbe.test.ts` — the merge rules: a failed probe adds no sample and preserves real
  history; a real inference sample updates only its own model.
- `inferenceProbe.test.ts` — real measurement against a stubbed stream: TTFT, decode speed,
  estimated-vs-reported token counts, cost only from reported usage, SSE frames split across
  reads, the Anthropic event shape and its required headers, and that a failed or content-free
  call yields a failure rather than a sample. Includes the rate identity — `tokensPerSec` equals
  the token count over the recorded `decodeWindowMs` — and that a single-burst completion reports
  no rate at all while keeping its TTFT. The stub delivers one frame per read with a gap between
  them: a stream that enqueues everything in one tick is not something a provider produces, and it
  would put every content token at the same instant and collapse the window to zero.
- `modelIdResolver.test.ts` — matching against a provider's own model list: exact ids, unique
  supersets, and the refusal to guess when several ids match.
- `providerStatusService.test.ts` — 401 stays operational, 429 → `rate_limited`, 5xx → `down`,
  and both failure paths return **null** latency rather than a time-to-failure.
- `apiProber.test.ts` — internal-id to upstream-id mapping (including the multi-`__` case) and the
  registry mapping, asserting it invents no rate limits or parameter counts.
- `validateSeedData.test.ts` — the seed has no dangling references, ships every model unprobed
  with empty measured fields, and marks every catalogue incident as an example rather than live.
- `fallbackRouter.test.ts` — ranking reads the models it is given, the rationale never claims an
  uptime measurement, and every generated config carries a usable model id.
- `useFocusTrap.test.ts` — trap eligibility and Tab boundary decisions.
- `LiveSparkline.test.tsx` — a placeholder with fewer than two samples, a line with two or more,
  and that a shared axis puts the same reading at the same height on two charts with different
  peaks.
- `ModelCatalog.test.tsx` — that the catalogue actually computes one shared axis for the grid and
  hands it to every card, which is the wiring between `sharedDomainMax` and the `domainMax` prop.
- `App.test.tsx` — a `react-dom/server` render of the real tree: every seeded model reaches the
  page, and the retracted claims (`60 FPS`, `Uptime Health`, `Live API Data Verified`) stay gone.
- `server/gatewayProbe.test.mjs` — the server probe: a 401 stays operational and a 5xx is read as
  `down` (which the browser path cannot see at all), a failed request claims no latency, and a
  timeout is reported as `degraded` rather than as a slow gateway or as an outage. Also that the
  sweep **never has two probes in flight at once** — the regression guard for the concurrency that
  made every provider report the same number — and that one failing provider does not abandon the
  rest of the batch.
- `server/inferenceMeasure.test.mjs` — server-side measurement against a stubbed stream: TTFT,
  decode speed, reported-vs-estimated token counts, cost only from reported usage, frames split
  across reads, the Anthropic event shape, and that a failed or content-free call yields a failure
  rather than a sample.
- `localMeasureService.test.ts` — the service is optional: every entry point answers "not
  available" rather than throwing when it is absent, a different service answering `/api/health`
  is not mistaken for ours, and an unrecognised payload never becomes a sample. Also that a service
  build from before the vault existed reports no machine keys instead of crashing the client.
- `keyVault.test.ts` — the machine vault from the browser's side. An absent service answers `null`
  and an empty vault answers `{}`, because conflating the two would let a boot-time merge wipe keys
  the user already had; a never-written vault is seeded from this browser; **an existing vault is
  adopted wholesale, so a key deleted in another browser stays deleted** rather than being pushed
  back from a stale copy; nothing is written when the two already agree; and **session-only mode
  makes no request at all**. The watcher is pinned separately: it adopts a key saved elsewhere with
  no reload, drops one deleted elsewhere, stays silent when nothing changed, and neither polls while
  the page is hidden nor in session mode.
- `server/keyVault.test.mjs` — the file itself, against a real temporary directory: a missing vault
  reads as empty rather than throwing, a corrupt one does too, the write replaces rather than merges
  (a merge would resurrect a deleted key), it lands mode `0600` with no `.tmp` left behind, and a
  payload of junk provider ids cannot turn the file into a dumping ground. `vaultExists` keeps
  "never written" and "deliberately emptied" apart — the distinction the delete depends on. Also the
  credential order — request, then vault, then `.env`.
- `server/api.test.mjs` — the routes, with a stubbed `fetch` and a vault in a temp directory: a key
  saved is visible to the next reader, a replaced set really drops the removed key, a non-object
  payload is refused, and a page we did not invite gets a `403` **whose body carries no key**.
  Also the host guard, on **every** route: a request addressed to a public hostname is refused
  (including the write, which is what would have let a stranger seed a deployed vault), the loopback
  names are accepted, a missing `Host` is refused, and a foreign `Origin` is still refused on a
  local host — the two guards are independent.
- `ApiKeyManagerModal.test.tsx` — the panel's copy for each service state and stored mode, because
  that copy is the only thing telling a user their key is now a plaintext file on disk. Includes
  the retracted claim ("Zero-server storage") staying gone.
- `server/cloud/store.test.mjs` — the account rules, against a real in-memory SQLite: a code is
  single-use, a wrong guess is counted and burns the challenge after five, the resend cooldown
  returns the seconds the UI should count down, an address is normalised before it can split an
  account, an account cannot be created without a password, and **a wrong password and an unknown
  address return the identical error** so sign-in is not an account-existence oracle. Sessions
  expire, slide at most once a day, and are never stored in the clear. Per-account state keeps
  accounts apart and refuses any key outside the allow-list.
- `server/cloud/routes.test.mjs` — the same rules over real HTTP, plus what only the wire can show:
  the signup ticket is single-use, an unauthenticated read of synced state is refused, an unlisted
  origin gets no `Access-Control-Allow-Origin`, and **a same-origin `POST` carrying an `Origin`
  header is accepted** — a browser sends `Origin` on every `POST`, so refusing those made the app
  unable to talk to its own account service.
- `userStateSync.test.ts` — measurement merge is a union, not a replace: pushing a merge back and
  forth converges instead of duplicating, a browser that was offline for a week does not overwrite
  the account with stale data, junk off the wire is dropped rather than displayed, and the
  30-per-model cap holds after merging.
- `server/cloud/google.test.mjs` — the OAuth checks, against a keypair the test controls. A valid
  token is accepted; then, one at a time, a token that is **signed by someone else**, minted for
  **another application**, from **another issuer**, **expired**, with **`email_verified: false`**, or
  with **`alg: none`** is rejected. The state round-trips its origin, and a tampered, re-keyed or
  stale state is refused. Also that a refused code exchange surfaces Google's own
  `redirect_uri_mismatch` rather than a generic failure.
- `server/cloud/microsoft.test.mjs` — an ID token whose issuer varies by tenant, so the issuer check
  is a pattern; and the refusals that matter: **`xms_edov: false` is rejected** (a tenant that does
  not own the address's domain must not be able to sign in as it), an unverified address falls back
  to `preferred_username` for work accounts, and wrong audience, wrong issuer, expiry and a foreign
  signature are each refused on their own.
- `server/cloud/github.test.mjs` — the same handshake where there is no signed token to verify, so
  the load-bearing check is the address: the **primary verified** email is chosen, an unverified
  primary is skipped in favour of a verified one, and an account with no verified address is
  refused. Plus the minimum scope, the bearer header on the API calls (never a query string), a
  missing `user:email` scope explained rather than reported as "no address", and a form-encoded
  token response parsed, which is what GitHub sends if `Accept: application/json` is dropped.
- `AuthModal.test.tsx` — the OTP contract, with `fetch` stubbed so no mail is sent: a send happens
  on the button, the verify call reuses **that** challenge and sends no new code, a wrong code
  leaves the user signed out, the resend is disabled until the cooldown runs out, and the new-account
  branch goes to a password step instead of silently creating a passwordless account.

CI runs lint, test and build on every push to `main` and every pull request
(`.github/workflows/ci.yml`).

## Accessibility

Keyboard support was added after the fact, so it is worth knowing what exists:

- Global `:focus-visible` outline, plus a skip link to `#main-content`.
- Modals are `role="dialog"` with `aria-modal`, trap Tab while open, and restore focus to the
  triggering element on close.
- Clickable cards without an inner control (`FallbackGenerator` alternatives, `IncidentBanner`
  fallback rows, the header outage pill) are `role="button"` with `tabIndex` and Enter/Space
  handling.
- Cards that already contain a real control (`ModelCard`) are deliberately *not* focusable —
  the inner button is the single keyboard path, avoiding a duplicate tab stop.

Known gaps: the catalogue table rows still use a mouse-only `onClick` (the row's "Details"
button is the accessible equivalent), and the focus trap's DOM wiring is untested — its two
decisions (`isTrapEligible`, `nextTrapTarget`) are pure and covered, but nothing asserts that
the keydown listener is actually attached and that focus is restored on close.

## Known gaps

- **Some prices are a passage too long to quote.** A price is published only with its evidence, and
  the evidence has to fit in 600 characters. DeepSeek's cache-miss and output rows sit far enough
  below the row that names the model that the passage from that row to those rows is longer than
  the limit, so those rates stay gaps. Google's Omni pricing is the same shape: the page's own
  section heading to the rate is 838 characters. Both are read by the script and then declined —
  the price is on the page, and the dossier still says "not established" rather than carrying a
  quote a reader cannot check.
- **Roughly 75 models have no published price anywhere** — 71 of NVIDIA's 85 NIM models, four
  Google preview models, and a tail at Groq. Their cards read "Not published". This was verified
  against the providers' APIs, their documentation, their rendered pages, both third-party
  catalogues and the web archive; the search is recorded under [Prices](#what-is-not-covered-and-how-that-was-established).
  It is not a backlog item that a scraper would close — there is no figure to scrape.
- **Four of eighteen providers expose a machine-readable status feed** (see `STATUSPAGE_FEEDS`).
  The rest are reachability-probed, which cannot tell a healthy model from a healthy gateway.
- **The 50 hand-written catalogue entries still carry many unsourced facts** — pricing, rate
  limits, context windows, free-tier terms. The 2026-10-21 publisher pass sourced the pricing,
  context windows and free-tier terms of every row against each provider's own documentation, but
  the per-model *rate limits* are still largely unverified: Anthropic and Groq publish them, and
  most others publish nothing at all. Sourcing the rest is a data job, not a code fix.
- **Google AI Studio has no usable feed.** Google's status API only reports GCP infrastructure
  incidents, and none of the current ones cover the Generative Language API — reporting them as
  model health would be misleading, so it is not integrated.
- The gateway RTT series is measured against the provider gateway, so it cannot distinguish one
  model on a provider from another. Per-model performance only comes from a real inference call —
  see [Measuring with your own keys](#measuring-with-your-own-keys).
- **The retired DeepSeek rows are history, not aliases.** `deepseek-v3-direct` and
  `deepseek-r1-direct` are marked retired; `deepseek-flash` and `deepseek-v4-pro` are the current
  entries. `upstreamModelId` is deliberately *not* set to paper over the old ids: mapping a retired
  id onto a live model would measure one model and file the result under another model's name,
  which is the exact error this project exists to prevent. The resolver reports the provider's
  real candidate list instead. Their prices are now DeepSeek's own published rates, not OpenRouter
  gateway listings — the 2026-10-21 pass corrected that, along with the off-peak/peak split.
- Cohere and Bedrock models cannot be measured at all: their request shapes are outside what this
  app speaks, and it says so instead of guessing.
- A measured cost figure assumes the catalogue's published price applies to the account tier in
  use; free tiers and negotiated rates will differ.
- `upstreamModelId` is hand-set for Anthropic and derived by string transformation everywhere
  else. A provider that changes its id scheme would need that field filled in.
- **The key vault is per-machine, not per-account.** It answers "every browser on this laptop" and
  nothing more — a second computer still needs the JSON from *Copy all as JSON*, or its own
  `.env`. Syncing across devices would mean an account and a server holding the keys, which is a
  different product from this one.
- **The vault is plaintext on disk.** Any process running as your user can read
  `.modelpulse-keys.json`. That is the cost of a store every browser can share, and it is stated in
  the panel rather than glossed; **Session only** writes no file at all. It is not a secret store
  and should not be used as one.
- The quota calculator's cost baselines ($2.50/$10 GPT-4o, $3/$15 Claude) and its reset windows
  are assumptions, not measured figures.
- Registry-merged models arrive with an assumed `status: 'operational'`. Neither the header nor
  the "Only operational" rail row counts them: their count is evidence, not an inherited field.
  They appear under **Status unknown** until a probe or feed report lands, and the three status
  rows partition the visible catalogue — `operational + outages + unknown = all statuses`. The
  router ranks them below observed models, but the per-card status dot still renders the assumed
  value until a probe lands.
- Registry model *categories* are only partly sourced: vision and reasoning come from real API
  metadata, but "coding" still falls back to matching the id.

---

## Licence

The code in this repository is licensed under the **GNU Affero General Public License, version 3
or later** — the full text is in [`LICENSE`](LICENSE).

That choice is deliberate. Self-hosting it is allowed; running your own copy of it is allowed
too, but if you offer it to other people over a network you have to publish your changes. It
keeps the useful part available to anyone while stopping the hosted service from being copied
wholesale.

The **data** is a separate question from the code, and it does not travel with the licence above:

- The curated catalogue, the price index and its recorded movements, the provider status
  history, the snapshots and everything the open-data endpoints serve are licensed under
  **[CC BY 4.0](DATA-LICENCE.md)** — copy, redistribute, adapt and build commercially on them,
  provided you credit ModelPulse AI and link the licence. The attribution travels inside the
  payload, so a copy carries the credit by construction.
- Model names, provider names and logos are trademarks of their respective owners, used to
  identify the services being measured. An open licence does not grant the right to imply
  endorsement.
- The price ledger, the measurement database, the account service's secrets and the deployed
  servers are **not in this repository** and are not covered by the licence.

Third-party code keeps its own licence: React and Vite (MIT), Lucide (ISC), Inter and JetBrains
Mono (SIL Open Font License 1.1).
