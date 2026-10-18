# ModelPulse AI

A client-side dashboard for tracking AI model and provider health, free-tier quotas, and
drop-in fallback routing.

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

## Running it

```bash
npm install
npm run dev      # dev server with HMR, measurement service included
npm run build    # tsc -b && vite build
npm run preview  # serve the production build (no measurement service)
npm run serve    # serve dist + the measurement service on one origin
npm run serve:public   # same, but bound to the network — for a machine that IS the server
npm start        # build, then serve
npm run lint     # oxlint
```

`npm run dev` and `npm run serve` both expose the [local measurement service](#the-local-measurement-service),
including the machine key vault — so one key set is shared by every browser on this machine.
`npm run preview` does not — it is Vite's static preview, so the app falls back to probing from the
browser and to storing keys in this browser alone. Everything still renders; it just observes less.

## What's in it

Four tabs, all driven from state in `src/App.tsx`:

| Tab | What it does |
|---|---|
| **Model Catalog** | Grid and table views over the catalogue. Filter by provider, free tier, capability and health; sort by recommended/health, measured throughput, gateway RTT or context window. |
| **Outage & Fallback Router** | Ranks healthy replacements for a degraded model and generates drop-in configs in 6 formats (OpenAI, Cursor, Continue, Cline, Python, cURL). |
| **Multi-Model Playground** | Runs one prompt across up to 4 models side-by-side and compares TTFT, throughput and cost. Real measurements need an API key for each provider; without one it streams a local sample and labels the result simulated. |
| **Free Quota & Savings Calculator** | Rate-limit reset windows and a token-workload savings estimate. |

## Architecture

```
src/
  types/model.ts          Domain types, incl. the MetricSource provenance contract
  data/                   Hand-written catalogue: models, providers, incidents
  data/validateSeedData   Dev-only referential integrity check (runs on boot in dev)
  services/
    apiProber             Registry fetch, key store, serving-provider resolution, probing, playground
    providerStatusService Official status feeds, gateway RTT measurement (browser path)
    fallbackRouter        Fallback ranking and config generation
    metricSelectors       Resolves each metric to { value, source }
    sparklineScale        Pure sparkline scaling maths (zero-anchored domain, shared card axis)
    applyProbe            Pure merge of probe results into model state
    inferenceProbe        Real per-model measurement using the user's own API key (browser path)
    localMeasureService   Client for the local measurement service; degrades to null when absent
  components/             UI. MetricValue renders a value with its provenance.
  hooks/useAuth           Binds the shared account snapshot to React
  hooks/useFocusTrap      Modal focus containment and restore
  styles/tokens.css       Design tokens

server/                   Local measurement service. Plain .mjs — no build step.
  api.mjs                 HTTP surface: /api/health, /api/keys, /api/telemetry, /api/measure
  gatewayProbe.mjs        Server-side gateway probing (no CORS, real status codes)
  inferenceMeasure.mjs    Server-side real streaming measurement + upstream id resolution
  providerKeys.mjs        Where keys come from: the request, then .env
  cloud/                  Optional account service — SQLite, no build step
    index.mjs             Boots the DB, the mailer and the routes; takes the backups
    store.mjs             Accounts, one-time codes, sessions, per-account state
    routes.mjs            HTTP surface under /auth-api/*
    mailer.mjs            Real email via SMTP, or printed to the terminal
    index.d.mts           Types so vite.config.ts can import it
  index.mjs               Standalone server: dist + /api + /auth-api on one origin
```

State lives entirely in `App.tsx`. There is no router and no state library.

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
  probed *or* reported by a feed. An unprobed model is merely assumed operational, and the
  fallback router now scores observed models above assumed ones.
- **Registry-sourced models carry only published facts.** The OpenRouter listing supplies pricing,
  context length, modality, capabilities (`supported_parameters`), a creation timestamp, knowledge
  cutoff, max output and a moderation flag, so those are read straight from the API. It publishes
  **no rate limits and no parameter count**, so `rateLimits` is empty and `parameterSize` is left
  unset rather than filled in. `modality` is its own field now — it used to be written into
  `parameterSize`, which is a different fact entirely.
- **A missing rate limit reads "Not published", never "Unlimited".** Those are different claims,
  and the old UI asserted the stronger one whenever the number was absent.
- **A price says who published it.** `Pricing.priceSource` is `publisher` or `gateway`, and
  `priceLabel` qualifies a gateway figure inline — `$0.15 in / $0.6 out per 1M (gateway listing)`.
  An aggregator sets its own margin, so its listing is not the vendor's rate. Both used to render
  with identical wording, which let a gateway price read as the publisher's published one. The
  field is **required rather than optional** so every producer has to state it — the same reasoning
  as `Incident.source`; a default would silently mislabel whichever producer forgot. Nothing
  published still reads `Not published`: with no figure there is nothing to qualify, and
  `Not published (gateway listing)` would imply a price exists and merely came from elsewhere.
  Qualifying inside the one formatter means the card, the drawer and the comparison list cannot
  disagree about what the number means.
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
- **The playground simulates without a key.** It streams a local sample string and flags the
  result `simulated: true`, showing an explicit banner. Those timings describe the playback,
  not the model.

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
   ID → Web application**
2. Authorized redirect URI: `http://localhost:4173/auth-api/google/callback`
3. Copy the client id and secret into `.env`
4. **Audience → Test users**: add every address that needs to sign in while the consent screen is
   in *Testing*. Without this Google answers "access blocked", which is the most common reason this
   flow looks broken.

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
client — but not over a plain-HTTP LAN address such as `http://192.168.31.39:4173`.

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
LAN address such as `http://192.168.31.39:4173`.

Both providers share one handshake (`server/cloud/oauthState.mjs` for the signed `state`,
`/auth-api/<provider>/{start,callback}` for the routes), so adding a third is one module and one
entry in the provider map.

### Continue with Microsoft

Optional, independent of the other two. Setup is a little longer than GitHub's because Azure wants
an app registration rather than a single page:

1. `portal.azure.com` → **Microsoft Entra ID → App registrations → New registration**
2. Supported account types: **Accounts in any organizational directory and personal Microsoft
   accounts** (this is what makes `common` work for outlook.com addresses too)
3. **Redirect URI**, platform **Web**: `http://localhost:4173/auth-api/microsoft/callback`
4. **Certificates & secrets → New client secret** → copy the secret's **value**, not its id
5. Put the Application (client) ID and the secret in `.env`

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
| `SITE_NAME` | `ModelPulse AI` | Name on the envelope |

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
| email, password hash (`scrypt`), display name | **API keys** — they stay in the browser vault |
| one-time codes, sessions, synced documents | anything the app has not measured |
| measurements, preferences, profile | |

`user_kv` accepts exactly three keys — `profile`, `preferences`, `measurements` — as an allow-list,
so no route exists for putting a provider key in the database. Passwords are hashed with `scrypt`,
codes are stored salted-hashed and single-use, and sessions are opaque 32-byte tokens of which only
the SHA-256 hash is written to disk.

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
npm run build:assistant-index   # → server/data/assistant-catalogue.json (512 entries)
npm start                       # builds the app, then the digest, then serves
```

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

### Measurements persist; gateway RTT does not

Real measurements are written to `localStorage` under `modelpulse_inference_samples` and restored
during the initial render, so they survive a reload. They are the only expensive data the app
produces — every one spends API credit — and they used to live in React state alone, which meant a
reload wiped them and the TTFT and decode-speed charts went blank again, indistinguishable from the
measurements never having worked. The header shows how many readings are held.

Gateway RTT is deliberately **not** persisted: it costs nothing to recollect and refreshes within
seconds of load, so storing it would only add staleness.

Clearing site data removes the measurements, and the browser's copy of the keys — but **not the
machine key vault**, which is a file rather than site data. Keys are not lost to a browser reset
while the local service is running.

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
| `groq` | [GroqCloud](https://console.groq.com/keys) | free plan for chat models | `groq-llama-3.3-70b`, `groq-deepseek-r1-70b` — **both deprecated by Groq** |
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

Four sources are merged on load:

| Source | Count | Where the data comes from |
|---|---|---|
| Curated entries | 29 | hand-written in `src/data/modelsData.ts` |
| OpenRouter registry | ~458 | its public `/models` endpoint |
| NVIDIA NIM | 82 | baked ids in `src/data/providerModelIds.ts` |
| Provider discovery | varies | each keyed provider's own `/models` endpoint |

**~570 models on a cold start**, up from 154. Only the curated 29 and NVIDIA's 82 are fixed
numbers — the registry and discovery rows move as providers add and retire models, so the total
drifts and should be read as the sum of the rows above rather than a constant.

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

`validateSeedData()` runs on boot in dev and warns about dangling fallback ids, unknown
provider references, duplicate ids, and incidents pointing at missing models. Watch the
console — these failures are invisible to the type checker because every id is a `string`.

## Tests

```bash
npm test         # single run
npm run test:watch
```

`vitest`, node environment — the suite covers pure logic and server-rendered output (773 tests
across 50 files):

- `metricSelectors.test.ts` — the provenance contract. Most importantly that a reachability
  probe promotes latency to `live` but leaves TTFT and throughput `unavailable`, and that a
  missing rate limit reads "Not published" rather than "Unlimited".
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

- **Four of eighteen providers expose a machine-readable status feed** (see `STATUSPAGE_FEEDS`).
  The rest are reachability-probed, which cannot tell a healthy model from a healthy gateway.
- **The 29 hand-written catalogue entries still carry unsourced facts** — pricing, rate limits,
  context windows, free-tier terms. Only registry-sourced models read their facts from the API.
  Sourcing the catalogue is a data job, not a code fix.
- **Google AI Studio has no usable feed.** Google's status API only reports GCP infrastructure
  incidents, and none of the current ones cover the Generative Language API — reporting them as
  model health would be misleading, so it is not integrated.
- The gateway RTT series is measured against the provider gateway, so it cannot distinguish one
  model on a provider from another. Per-model performance only comes from a real inference call —
  see [Measuring with your own keys](#measuring-with-your-own-keys).
- **Some catalogue ids name models the provider no longer serves.** DeepSeek's entries
  (`deepseek-v3-direct`, `deepseek-r1-direct`) point at V3 and R1, both retired; DeepSeek now
  publishes `deepseek-flash` and `deepseek-v4-pro`. `upstreamModelId` is deliberately *not* set to
  paper over this: mapping a retired id onto a live model would measure one model and file the
  result under another model's name, which is the exact error this project exists to prevent. The
  resolver reports the provider's real candidate list instead. Refreshing the entries is a data
  job, not a code fix.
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
- Registry-merged models arrive with an assumed `status: 'operational'`. The header no longer
  counts them and the router now ranks them below observed models, but the per-card status dot
  still renders the assumed value until a probe lands.
- Registry model *categories* are only partly sourced: vision and reasoning come from real API
  metadata, but "coding" still falls back to matching the id.
