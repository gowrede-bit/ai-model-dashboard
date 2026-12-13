# Launch kit — AI Model Pulse

Everything needed to publish, announce and support the site, in one place. Written
2026-10-21 against the build in this repository.

**What this document is:** the drafts, the checklist and the runbook. **What it is not:** a
strategy. The strategy is in `COMPETITIVE-ROADMAP.md`; this is what you execute on the day.

---

## 0. Where the deployment actually stands — 2026-11-11

> **This table is the 2026-11-11 snapshot.** It is kept because the *reasons* in it still hold, and
> because a dated record is worth more than a number that drifts. **The current state is in §9** —
> the readiness, the ledger, the publications, the backups and what is still the owner's. Read §9
> for where the site is now; read this for how it got there.

Checked against the box, not against the plan. Everything below is either **done and verified** or
**cannot be done by anyone but the owner**, and the difference is stated because a checklist that
blurs it is how a launch slips a week.

**Done, on the box, and verified after a restart:**

| | |
|---|---|
| Build | `SITE_ORIGIN=https://aimodeldashboard.com` + `SITE_NOINDEX=true`: 195 sitemap URLs, 50 model pages, 109 comparisons, 17 provider pages, SEO check green, `verify:deploy-origin` accepts the private build |
| Tests | `npm test`: **145 files, 1989 passed** on the Mac (1 skipped on Windows — the POSIX-permission test, skipped by design). `npm run lint`: 0 warnings, 0 errors. The full **build** is the third gate and is run too: `tsc -b` catches what vitest's transpile does not |
| Ledger | `/api/price-history` 200, `/api/price-history/gpt-4o` 730 days, 14 moves; the price index carries the ledger block — **19,140 moves over 1,817 days (2021-11-20 → 2026-11-11)** |
| Sign-in | SMTP (`smtp.gmail.com:587`), Google and GitHub OAuth configured; email-code sign-in works for a remote visitor today. The OAuth callback now follows the address the reader is on, so the interim Funnel route needs **its own** redirect URI registered in each provider's console (`https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback`, `.../github/callback`). Measured against Google on 2026-11-27, the console has **only** `http://localhost:4173/auth-api/google/callback` registered — every other address answers `400 redirect_uri_mismatch`. The sign-in dialog now asks Google whether the callback is accepted before it sends anyone there, and when the answer is no it names the address to add instead of opening an error page |
| Assistant | on, groq / qwen, 519 catalogue entries in its digest, 20 questions per hour per IP, 500 per day |
| Private build | every page `noindex,nofollow`, `robots.txt` = `Disallow: /`, and `/status` + its feed now say so too (they are rendered by the server, not prerendered, so they had to be told separately). Re-verified live on 2026-11-11 after a redeploy: `/` canonical `https://aimodeldashboard.com/`, `/robots.txt` = `Disallow: /`, `/status` carries the `x-robots-tag`. The 2026-11-10 redeploy had rebuilt the site into public form (sitemap-naming `robots.txt`, no `noindex`) because that path skipped the gate; `scripts\redeploy.ps1` now runs `check-deploy-origin.mjs` and the assistant digest, and fails before restarting |
| Keys | the playground renders from App's adopted key set, not a second storage read, and a tile blocked before a key was saved clears as soon as that key arrives. Verified end-to-end in a fresh browser: no key → blocked; save a Google key → tile clears without a re-run; Run → a real Google call (HTTP 400 for the deliberately fake test key), not a block. The key panel now names the selected store — machine, this browser, or this tab — instead of claiming machine storage whenever the service is up |
| Provider failures | diagnosed against Google directly on 2026-11-11 with the vault key, never printing it: OpenAI-compatible `gemini-3.8-flash` connects in 0.19 s then hangs past 60 s with 0 bytes; native `gemini-3.8-flash` returns **503 high demand** in 2.4 s; `gemini-2.5-flash` returns **429 quota exceeded** in ~0.6 s on both endpoints. The key is valid and reaches Google; the provider is the blocker, and the playground now reports `Failed — HTTP 503` / `Failed — no response` instead of a missing key. Confirmed live in the playground on 2026-11-11: Google's 503 body rendered verbatim, TTFT/throughput/cost left as `—`, footer `Failed — HTTP 503` |
| New models | Jarvis adds new models on its own, on two separate loops, and both ran on 2026-11-11. **Catalogue loop**: the keeper's daily pass drafted **45 intake rows** from OpenRouter listings the curated catalogue does not cover (45-day release window, max 25 new per run) and committed them (`a43f3e9`, generated 05:48 UTC). The rows are real listings — Gemini 4 Hydrogen (released 2026-11-12), Gemini 4 Carbon, Claude Fable 5.2, GPT-6.1 Terra / Terra Pro, Kimi K3.1 Pro, MiniMax M3.1 Flash, DeepSeek V4.1 Flash, GLM 5.3 FlashX Legal, Mistral Large 4 — and they are appended to `MODELS_DATA`, so the built site now has **95 model pages** (50 curated + 45 intake), 109 comparisons, 18 provider pages. They carry the `unverified` lifecycle until a vendor page proves the field: of the 45, **28 researched, 14 partial, 2 not-found (Baidu ERNIE pages unreachable), 1 extraction-failed**, and nothing was guessed. **Price-ledger loop**: the box ledger is now **78,684 moves over 23,731 model identities (2021-11-20 → 2026-11-15)**; 403 identities were first seen on 2026-11-15 alone (923 new modelsdev rows, 6 new litellm rows, 0 on OpenRouter), and the published price index tracks **470 OpenRouter models, 445 priced, 467 changes** on 2026-11-15. The `ModelPulse prices` task runs daily at 09:00 (last run 15-11, result 0) and `JarvisHeartbeat` every 6 h. **Limits worth knowing**: intake only sees what OpenRouter lists, only inside the 45-day window, and a new row is `unverified` until a vendor page is quoted; the Mac's ledger replica is still at 2026-11-01, so local builds omit the ledger block by design |
| Data truth | two guards, both from real incidents: the price-index JSON the data API serves and the TS module the page imports are deep-compared (`server/priceIndexDataDrift.test.mjs`), and the data-API test no longer writes its fixture over the repository's own price index — that write used to strip the catalogue-only list and the ledger block from published data on every `npm test` |
| Ops | `scripts\restart-site.bat` (WMI, survives the SSH session), `scripts\start-tunnel.bat`, `cloudflared 2026.10.7` installed, `deploy.bat` builds the assistant digest and can no longer fail its own Node check. The box's own `scripts\redeploy.ps1` and the daily `scripts\price-chain.ps1` build with the deploy origin — both used to canonicalise to the box's Tailscale name, which told crawlers the real site was elsewhere. Both are now **in git** (with `certs\kaspersky-root.pem` and the supervisor's `NODE_EXTRA_CA_CERTS` block), so a keeper `git clean` cannot take them: without that root, every `fetch()` fails `SELF_SIGNED_CERT_IN_CHAIN` and the assistant's provider calls go down while `curl` keeps working |
| Source | every change is committed and pushed to `github.com:gowrede-bit/ai-model-dashboard`; the box is reset to `origin/main` and rebuilt from it |

**Where the new-model rows come from — the four stages, and who pays for each**

1. **Registry read (keyless, public).** `scripts/snapshot-registry.mjs` GETs `https://openrouter.ai/api/v1/models`
   with no key. That document carries, per listing: id, name, description, input/output/cached-read
   price, `context_length`, `top_provider.max_completion_tokens`, `architecture.modality`, knowledge
   cutoff, Hugging Face id, moderation flag, `created` (release date) and expiry. The snapshot keeps
   one reading per model and records only values that **moved**.
2. **Drafting (rules only, no network).** `scripts/draft-catalogue-intake.mjs` compares that reading
   with the curated catalogue's covered family keys and drafts a row for every listing the catalogue
   does not already cover, subject to the gates: released inside the 45-day window (registry
   `created`), price published, identity resolvable, at most **25 new rows per run**. A field the
   registry did not publish is named in the row's `missing` and omitted — `rateLimits` and
   `parameterSize` are never stated. Every row is `unverified`, with empty metrics.
3. **Vendor research (the only step that spends an API key).** `scripts/research-catalogue-intake.mjs`
   builds candidate URLs from a per-publisher table (Google AI Studio, Anthropic platform, OpenAI
   developers, DeepSeek, Alibaba, Mistral, Meta, xAI, Cohere, Azure, NVIDIA, Baidu, Kimi, MiniMax,
   Z.ai, Tencent, Liquid, StepFun, inclusionAI, Moondream …), fetches up to 3 pages per model, and
   asks Gemini (`generativelanguage.googleapis.com/v1beta/models/…:generateContent`) to extract facts
   **with a verbatim quote**. Every quote is then checked against the page, not against the model:
   it must be a contiguous substring of the fetched text (20–600 chars), the value must be supported
   by that quote, and the field must be model-intrinsic and not already published by the registry.
   Failures are recorded as rejections with a reason. Each fetched page is stored with its URL,
   authority, title, read date, page hash and char count. Vendor-direct rate limits and prices stay
   in a separate labelled section and are never copied onto a gateway row. Budget: 7 models per run,
   refreshed every 30 days; with no key or `--offline` it reads nothing and re-applies the dossier
   already on disk.
4. **Gates and publication.** `verify-catalogue.mjs --record`, `check-research.mjs` and
   `check-intake-research.mjs` are hard failures (source authority, quote contiguity, value support,
   applied provenance, registry-empty gaps, no vendor price on a gateway row); `catalogue-changelog.mjs`
   stamps the freshness time; `jarvis-maintain.mjs --apply` runs lint + test + build and reverts on
   failure. Only the generated data files are pushed to the base branch. `src/data/modelsData.ts`
   appends the rows to `MODELS_DATA`, the build prerenders the pages, and each row shows an
   "Unverified listing" pill until a vendor page proves the field.

**The honest limit:** the *existence* of a new model comes from a gateway registry, and only the
vendor's own page can upgrade it to a checked fact. That is why the rows are unverified, and why a
model OpenRouter does not list never reaches the site by itself.

**What gets removed, and how much.** An intake row drops out only when the registry stops listing
that family or a curator covers it by hand; the recency window never evicts a row that is already
in. Measured from the 13 committed versions of `src/data/catalogueIntake.ts` (2026-11-12 → 11-16):
**8 row removals in total, 0 in the last two days** — and every one of the 8 was a **variant swap**
(the paid listing replacing the `:free` listing or the reverse, e.g. `thinkingmachines/inkling-2-small`
→ `…:free` and back), not a model withdrawn from OpenRouter. Rows are matched by family, so the
model itself never left the catalogue; only its registry id changed. Two expired listings were also
refused outright on 2026-11-14 (`self-contradictory:expired`). The hand-curated file has removed
**6 rows in its lifetime** (all in the 2026-10-10 provenance rework: Gemini 1.5/2.0 Flash free rows,
OpenRouter DeepSeek-R1 / Llama 3.3 70B / Qwen 2.5 Coder free rows) against 56 additions and 13
spec changes; retired models are normally **kept** with a `deprecated`/`retired` status instead of
being deleted, so a dead integration stays explainable. The gate refuses **345 of 467** listings
 outright (50 already covered by hand, 286 older than the 45-day window, 8 with no published price,
1 with no identity). A dry run on the box at 2026-11-16 reads `46 intake row(s), +1 new, -0 dropped,
0 deferred` — one row waiting for the next pass.

**The delisting count — fixed 2026-11-16/17, on the box.** `tools/price_history.py` used to write
the source's **total movement count** into `collect_runs.delisted`, so a LiteLLM run reported
"14,667 delisted" when the ledger held 14,667 movements of every kind and only **1,428** models had
actually stopped being listed; the withdrawals themselves were also dated to the source's latest
reading, so a model that vanished in August was reported as withdrawn "today". **All of that is
fixed and measured on the box**, and two further defects surfaced while fixing it:

* **The count.** The column now holds the number of **confirmed** withdrawals — the count
  `rebuild_changes` derives from the snapshots — and the per-run observation (models in the previous
  reading and absent from this one) moved into the run's note, where it says what that run saw.
  Every mislabelled run row was recomputed from the snapshots (`price_history.py repair-delisted`, a
  derivation rather than an edit, with the repair stated in each row's note) and every source's
  ledger re-derived from its snapshots (`price_history.py rebuild`). **Confirmed withdrawals on the
  box now: openrouter 33, litellm 1,428, modelsdev 388, modelsdev-history 3,805,
  openrouter-archive 730, wayback 13.**
* **The date.** A withdrawal is dated to **the first day we read the source without the model** — so
  the LiteLLM withdrawals now spread over 2023-09 → 2026-11 instead of all landing on one day, and
  the date does not move when the ledger is rebuilt.
* **A withdrawal needs a second reading to agree.** The 06:20 OpenRouter read on 2026-11-17 listed
  **435** models where the day's later read listed **470**: the short read alone made **35** models
  look withdrawn, and a run row carried that number as fact. A model is now recorded as withdrawn
  only when it is absent from **two consecutive readings**, dated to the first of those days; a model
  absent from the latest reading only is **pending** — missing, not yet withdrawn — and is counted
  and named as such (modelsdev: 29 pending). One missing reading is an anomaly; two are a fact.
* **A long-lived daemon runs the code it imported, not the code on disk.** The daily collection runs
  inside the scheduler daemon, and Python imports a module once — so the 2026-11-17 06:20 run used
  the OLD code even though the fix was on disk, and put the movement count back (litellm 14,718
  again). `price_collect`, `price_backfill` and `price_densify` now compare the copy in memory with
  the file on disk **by content** and hand the work to a fresh process when they differ; the output
  says it ran the code on disk. Verified on the box: a deliberately stale process handed over, and
  the run it produced recorded 33 confirmed withdrawals and 0 pending.
* **A reading is a CATALOGUE, and OpenRouter has two — fixed 2026-11-19, on the box.** The same
  endpoint answers two ways: the **keyless** response listed **480** models and the response
  carrying our API key listed **445** — the key **hides 35 listings** (mostly `:batch` variants) and
  hides nothing else. The daily daemon read with the key and the manual reads did not, so the ledger
  read the difference as 35 withdrawals that never happened (confirmed withdrawals **68**, the
  `:batch` family dated as withdrawn on 2026-11-18). Three rules close it: the collector reads the
  **public (keyless)** listing and sends **no credential** — the same catalogue
  `scripts/snapshot-registry.mjs` reads, so the ledger and the site now describe the same thing;
  **every reading records the scope it was taken in** (`price_snapshots.scope`,
  `collect_runs.scope`, `scope: public` in the run note), and a reading with no recorded scope is an
  OLDER reading whose scope is **unknown**, never "the same as the next one"; and **only the
  canonical scope can prove an absence**, so a scope change can never be counted as a withdrawal.
  After one public reading and a re-derivation, the box's confirmed OpenRouter withdrawals are
  **33** (the same number as before the defect), the `:batch` models are last seen on the day they
  were actually read, and the site's published figures did not move except for the movements the
  public reading revealed. The two machines' openrouter ledgers were brought to the same state by
  the delta transfer (never a file sync): **9,573 rows** each, identical digests, 33 withdrawals each.
* **The daily build was publishing the price index WITHOUT the ledger — fixed 2026-11-19, on the
  box.** The 09:00 chain (`scripts\price-chain.ps1`) rebuilt the site without `LEDGER_DB`, so every
  run printed **"ledger not available"** and then **committed that ledger-less index to `main`**:
  `src/data/priceIndexData.json` carried `"ledger": null` while the box's database held 21,939
  input/output movements over 1,817 days. `deploy.bat` and `scripts\redeploy.ps1` both set the
  ledger's real path (`C:\jarv\jarvis\data\price_history.db`); the daily chain did not, so the
  morning build quietly undid the launch build. It now sets it and says in the log whether it found
  the ledger. After the fix the published index carries **21,645 moves over 1,825 days
  (2021-11-20 → 2026-11-19)** — 3,617,248 readings, 24,947 identities, 650 providers — and the
  drift guard still holds (`priceIndexData.ts` and `.json` deep-equal).

New commands: `delistings` (what stopped being listed, with the day each was last read, the day it
was first observed missing, how many readings have gone without it, whether it is confirmed, and the
scope of the source's latest reading), `repair-delisted`, `rebuild`. Coverage:
`tests/audit_price_history_delisted_test.py` (44 checks) and
`tests/audit_price_history_freshness_test.py` (12 checks), both in the blocking CI set, green on the
Mac and the box. **The site's published figures never moved** — the price index reads only the
`input`/`output` movements (box 21,939 rows after the public reading; Mac 18,250 after the openrouter
delta; the delisting rows are never published as a price move).

**Blocked on the owner — nothing in the repository can move these:**

1. Register `aimodeldashboard.com` and point its nameservers at Cloudflare. **Verified
   2026-12-02: the name is not registered** — RDAP returns `404` and DNS returns `NXDOMAIN` for
   both the apex and `www`. Registration comes before the tunnel; a Cloudflare token cannot fix a
   name that does not exist.
2. Create the tunnel in the Cloudflare dashboard (Zero Trust → Networks → Tunnels) and run
   `scripts\start-tunnel.bat <token>` on the box as Administrator.
3. Add the OAuth redirect URIs in the Google and GitHub consoles. **Four lines, not two**, because
   the site is reachable on two addresses and a provider accepts a redirect URI only when it is
   exactly registered:
   - Google: `https://aimodeldashboard.com/auth-api/google/callback` **and**
     `https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback`
   - GitHub: `https://aimodeldashboard.com/auth-api/github/callback` **and**
     `https://sapthagiri.tail8fb3df.ts.net/auth-api/github/callback`
   - Google only: if the app is in **Testing** status, the address you sign in with must be listed
     under *Google Auth Platform → Audience → Test users*, or Google answers `403 access_denied`.
   The second line of each pair is the one that matters **today** — it is the address the site is
   actually served on. The sign-in dialog names the exact address to register before the reader
   leaves for the consent screen, and **email-code sign-in works without any of this**.
4. Razorpay live KYC → live keys → **one command**:
   `npm run billing:enable -- --keys /path/to/keys.env --webhook-url https://aimodeldashboard.com/auth-api/billing/webhook`,
   then restart the site server and run `npm run billing:check`. The command writes the keys into
   the machine's `.env`, registers the `payment.authorized` webhook (with a signing secret it
   generates itself, so the value is ours and never has to be read back out of the dashboard), and
   verifies the pair with a read-only call — so the secrets never reach a terminal, a log or a
   shell's history. **The test keys are on the box now** (§9.8c), so what is left is the live
   KYC and the live key pair.
5. Confirm the prices: ₹299/month and ₹2,990/year are the plan table's figures, and the page
   reads them from there rather than typing them into the copy — but they are still the owner's
   to confirm before anyone is charged.
6. On launch day: `set MODELPULSE_NOINDEX=false` then `deploy.bat`, and submit the sitemap.

**A note on the order of these two.** The payment portal works on the address the site is served
on today, so it *can* be switched on before the domain exists — and it is honest either way,
because the free plan is untouched and the page says checkout is not switched on while it is.
What the domain buys is a payment address a customer recognises, and a webhook URL that does not
move. Both are worth having before the first real customer, and neither is worth blocking the
campaign on. **The portal is switched on now with test keys** (§9.8c), so what the domain buys
is the *live* key pair's address — and the webhook re-registration that goes with it.

### 9.8c The payment portal is switched on, with test keys (2026-12-05)

The owner's **test** key pair is on the box. Razorpay accepted it, the webhook is registered and
subscribed to `payment.authorized`, and the whole flow was proved end to end on the box's own
server: a real Razorpay order was created through the site's own route, a delivery signed with
the **wrong** secret was refused and left the account on Free, and a delivery signed with the
**right** secret moved it to Pro.

| | |
|---|---|
| The keys | `rzp_test_…`, so checkout runs in **test mode** — nothing is charged and no card is involved. They are on the box's `.env`, written by `billing:enable`, never on a command line and never in a log |
| The webhook | One, at `https://sapthagiri.tail8fb3df.ts.net/auth-api/billing/webhook`, subscribed to `payment.authorized`, with a signing secret the command generated |
| `billing:check` | `configured: true`, `accepted: true`, status 200 — *"Razorpay accepted the key pair. Checkout can open."* |
| The public answer | `/auth-api/plans` reports `billing.configured: true`, so the page's paid buttons are live rather than inert |
| The proof | A real order (`₹299` in paise, `29900 INR`) whose notes carry the reader's id and the plan; a wrongly-signed delivery → `400 invalid_webhook_signature` and the plan stays Free; a correctly-signed one → `200` and the plan becomes Pro. The proof account was removed from the database afterwards |

**What a test checkout means for a reader.** A test checkout looks real, grants Pro for free, and
makes the site claim a payment system it does not have. So **the live key pair is still the
owner's**: the same `billing:enable` command, with the live keys and the domain's webhook URL,
switches it from "test" to "real". Nothing else changes — the code, the routes and the signature
verification are the same.

**And the two defects that had to be fixed first** are in §9.8a and the site PR #111: the
webhook route was session-gated, so Razorpay's own delivery — which carries no session — was
answered **401**; and the registration sent the events as an array, which Razorpay refuses. A
portal with either defect in place takes the money and never activates the subscription.

### 9.8d The assistant can read the record (2026-12-08)

The assistant could search the catalogue and the web, but it could not answer the questions the
site's own data exists for: *why was this model slow?*, *what changed in its price?*, *which
gateway caused it?*. Those facts were already recorded across four stores, but joining them by
hand was the reader's job.

A new server-side tool, **`evidence_graph`**, assembles them for one model or one gateway. It is a
read, not a measurement:

| | |
|---|---|
| The stores | `ledgerPrice.queryHistory` (dated price points and recorded moves), `rttHistory` (completed gateway round trips), `statusSnapshots.history` (one status row per gateway per day) and `inferenceHistory` (measured TTFT / tokens-per-second). All are injected; the graph opens no connection of its own |
| The shape | `model`, one `listing` per serving door (price + source URL + read date + upstream id), `priceHistory`, `latency` (count, latest, p50, p95, series), `statuses` by day, `inferences` |
| The honesty rules | A missing fact is `null`, never a zero; a timeout contributes no row; a model on two gateways keeps two prices; the window is 1–90 days (default 30) and the payload keeps the newest points; the result is evidence, never a forecast |
| The wiring | `server/evidenceGraph.mjs` (pure), `server/assistant/evidenceTool.mjs` (input clamp, `evidence_unavailable` if the stores were not wired), the engine's tool dispatch, and `server/cloud/index.mjs` injecting the three history readers into the assistant. The digest now carries exact `providerId`, `gatewayId` and `upstreamModelId` fields, because the stores are keyed by id, never by a display name |
| The stale count it also fixed | The prompt said the catalogue was **514 entries: 45 hand-curated**; the digest held **594 entries: 125 curated + 469 registry**. `buildSystemPrompt` now takes the digest's own counts, and the guide no longer states a number. A prompt count cannot drift from the tool again |
| The proof | **2,077 tests in 150 files**, including the graph's nulls (no history, no latency), the unknown model/gateway reasons, the days bound, the two-doors price, the engine dispatch with real stores, the tool's summary size, and a prompt test that fails if a hard-coded catalogue count returns |

The live right now value of the graph is a read of the box's own record; the first honest answer
may be "no price history for this id", and that is the point. The graph does not create a history
the ledger never kept.

**The first live question found a silence that predated it.** Groq validates the tool call the
model writes against the declared schema and, when the arguments do not match, closes a **HTTP 200**
stream with one `data: {"error": …}` frame. The OpenAI-compatible reader looked only for `choices`,
saw none, and ended the turn with no text — the reader got `done` and an empty answer. The frame is
now raised as a refusal, the route explains it ("the model produced a malformed tool call… ask
again"), and the test pins the exact frame Groq sent on 2026-12-08. This is why the feature was
tested from the published host, not only in `vitest`: the unit tests could not see a provider's
protocol quirk.

**And the first live answer found the payload was too big to answer from.** The graph returned
forty latency points and fourteen status days; the provider's request budget left about four
thousand characters for tool results, so the result was **clipped**, and a clipped result made the
model call `evidence_graph` four times for the same subject until the tool-round cap ended the
answer. The tool now returns a summary — three doors, five price moves, four latency points, four
status days, two generations, with the counts beside them and a note saying it is a summary. The
full graph is unchanged; the model-facing view is the one that fits.

### 9.8e The box's own tasks, read on 2026-12-09

Three task results looked like faults: `JarvisHeartbeat` **1**, `JarvisPortal`/`JarvisServer`
**267009**, and `ModelPulseSite` **4294967295**. Read properly, they were three different things —
one of them a crash of the machine, one a stale number, and one a real defect that had been
red for hours every day.

**The machine lost power.** Event 6008: *"the previous system shutdown at 18:16:45 on 08/12/2026
was unexpected"*, and Kernel-Power 41: *"the system has rebooted without cleanly shutting down
first"*. It came back at 18:25:29, and every boot trigger fired. `JarvisPortal` and
`JarvisServer` were killed with the machine, which is what **267009** (`SCHED_S_TASK_TERMINATED`,
"terminated by the user") records — a reboot's wreckage, not a fault. Both are **Running** and
healthy now, and nothing needed fixing. The box came back by itself, so its restart-on-failure
setting is working.

**`ModelPulseSite` was left reporting `-1` for a site that was serving perfectly.** The task's
instance was killed during a deploy (`restart-site.bat` stopped its powershell process), which
the scheduler read as a failure. And because that task's restart policy is *999 attempts a
minute apart*, the scheduler kept bringing it back — into a fight with the deploy's own
supervisor over port 4173. The site log carries **237,430 `EADDRINUSE` lines** from that fight
and had grown to **117MB**. Three changes, all in the site's own scripts: the deploy now stops
the task *as a task*; the supervisor asks the port who is already there and exits 0 if somebody
else is serving (a clean exit is not a failure, so nothing resurrects it); and the log is trimmed
on start. Verified on the box: the log is now **0.2MB**, the task reports **0** with a last run
of 05:46:20, and the log line says *"port 4173 is already served by pid 10056 … nothing to do"*.

**`JarvisHeartbeat` reported `1` for a real reason, and the reason was the site's fault.** The
heartbeat said: *keeper: last cycle 1.0 h ago (error); backup: ok, 21 tables, 13.4 h old*. Two
problems, and the second one was the red one:

| | |
|---|---|
| **The keeper's baseline failed every hour** | The keeper runs the site's own suite on the box as its hourly baseline. Nine of the seventeen offsite checks failed **there and only there**: the stand-in rclone is a Node script, and Windows cannot execute a `#!/usr/bin/env node` shebang — it answers `EFTYPE`. The site was green everywhere else; the keeper reported `baseline_failed` every hour and asked the owner to fix it. A Node-script rclone is now run with Node, and CI runs the suite on Windows so it cannot hide again. **Verified on the box: 151 files, 2,082 passed, 1 skipped — all green** |
| **The backup went 22 hours without one** | The schedule was checked on the same six-hour clock as the backup, which anchored it to the moment the server started: a restart reset the timer and skipped the boot backup, so a day of deploys left the site with no local backup for **22 hours**, and the heartbeat said so — correctly — for four runs in a row (`13.4 h` → `16.4 h` → `19.4 h` → `22.4 h`). The schedule is now checked every fifteen minutes and the *age* of the newest backup decides, so the worst gap is the interval plus one check |

**And fixing the baseline uncovered the reason the daily catalogue pass had been dead since
2026-11-27.** With the suite green on the box at last, the keeper ran its catalogue pass for the
first time in a fortnight — and discarded the result, because *the pass itself* failed the site's
own checks. Two separate reasons, both found by reading the keeper's notes and then reproducing
its chain locally:

| | |
|---|---|
| **A rebuild without a ledger erased the committed one** | The keeper's worktree has no price ledger, so the build wrote `"ledger": null` over the committed five-year block, and the site's own drift check (*"keeps the committed ledger boundary for the SITE-02 static fallback"*) answered `expected null to be truthy`. A rebuild that publishes **less** than the build before it is the thing the deploy script warns about, so the committed block is now carried over when the machine has no ledger of its own — and the build says so |
| **The ledger dropped a later observation** | The duplicate rule let any committed entry beat any observed one, even when the observation was *newer* — and an observation newer than every commit is a later event, not a duplicate. A registry listing removed on 2026-12-03 and drafted again on 2026-12-09 was therefore recorded as removed, so the ledger's `net` (126) stopped matching the catalogue (127) |

Reproduced locally with the keeper's own chain (`snapshot-registry` → `draft-catalogue-intake` →
`verify-catalogue --record` → `catalogue-changelog` → build): before the fix, `expected 127 to be
126`; after it, **153 files and 2,093 tests pass** with freshly generated catalogue data. The
regenerated data is deliberately **not** committed here — the keeper's pass produces it with the
research step (the vendor quotes), and publishing it is that pass's job.

**What the heartbeat's own checks now say.** The heartbeat is right to be strict: a backup it
cannot read, and a keeper that cannot pass its own baseline, are both failures whether or not
the site is up. It is also worth saying plainly what it does **not** check: `check_keeper`
fails only when the keeper has been silent for three hours, so a keeper that runs hourly and
*fails* every cycle reads as green there — which is exactly what happened between the first
`error` and the later `baseline_failed` labels. The loop's own work is checked separately by
`check_self_drive` ("did the loop actually *do* something"), so the two together cover liveness
and usefulness — but the owner reading a single line should know which one is which.

**The one thing still worth a human eye:** the box's crash was not explained. It came back on
its own, it has been up for eleven hours since, and the heartbeat has been green throughout
(`site: HTTP 200; daemons: all up; disk: 367 GB free`). If another unexpected shutdown appears
in the event log, the machine's power and its disk are the two things to check first.

---

## 1. What is being launched

AI Model Pulse is a personal AI-model observability tool. It measures real latency, throughput
and cost against provider APIs **from the reader's own browser, with the reader's own key**,
and it tells them what to do when a provider goes down.

Three things make it different from a price directory:

1. **The numbers are measured, not transcribed.** Every figure in the catalogue is either read
   from a publisher's own page (with a date) or probed live from the reader's browser. A
   figure nobody published is shown as "Not published", never as an estimate.
2. **Nothing leaves the reader's machine.** Keys stay in the browser, measurements stay in local
   storage, and there is no third-party script on the page.
3. **It tells you what to do, not just what things cost.** The fallback router reads a
   provider's status and produces a drop-in config for a healthy alternative.

The wedge, in one line: *when your model provider breaks, ModelPulse tells you which one to
switch to and hands you the config.*

### The one-line pitch

> ModelPulse measures your AI model providers from your own browser — real latency, real
> cost, real key — and tells you which one to switch to when one goes down.

---

## 2. What to publish, and when

### Phase 0 — private beta (before the public launch)

- [ ] Deploy behind the real domain with `SITE_NOINDEX=true`, so nothing is indexed.
- [ ] Invite 5–10 people. Watch one of them use it end to end before the next.
- [ ] Fix whatever they hit. Write down what they asked for that is not built; do not build it
      this week.

### Phase 1 — public launch

The build is published with `SITE_NOINDEX` **off**, and `SITE_ORIGIN` set to the real origin.

```bash
# The public build. SITE_ORIGIN is not optional — a canonical pointing at
# modelpulse.ai on a site served from another host is a signal to ignore everything.
SITE_ORIGIN=https://aimodeldashboard.com npm run build
```

Then, in order:

1. Submit the sitemap in Search Console (see §6).
2. Post to Show HN.
3. Post to Product Hunt.
4. Post to X and LinkedIn.
5. Post to the two subreddits in §5 — **two days later**, so you can answer the first
   thread's comments in the second.

Staggering is not ceremony. A launch where every channel fires at once is a launch where
every channel is unanswered, and unanswered threads are what a small site is judged on.

---

## 3. The launch posts

Each one is written to be posted as-is. Adjust the bracketed parts and nothing else.

### Show HN

> **Title:** AI Model Pulse – I built a tool that measures your AI model providers and tells you which one to switch to when one breaks
>
> **Body:**
>
> I got tired of guessing which AI model provider was slow, and of the price pages that
> disagree with each other. So I built [AI Model Pulse](https://aimodeldashboard.com).
>
> It works like this:
>
> - You add your own API key (for the provider you care about). It stays in your browser or on
>   your own machine. It is never sent to us.
> - It probes the provider's API and shows you the real round trip, time to first token and
>   output speed — measured from your browser, not from a server in a different region.
> - It reads the provider's own status feed and publishes their deprecation dates, so you find
>   out that your model is being retired before the request starts failing.
> - If a provider is down, it generates a drop-in config for a working alternative.
>
> The part I care about most is what it does *not* do. It does not have a leaderboard of
> "best models" that nobody can check. It does not show a latency number it measured on a
> server in Oregon and present as yours. Where a provider publishes no rate limit, the page
> says "not published" rather than inventing one. Every price in the catalogue has a source
> link and the date it was read.
>
> It is free, there is no account, and you do not have to give me anything to use it.
>
> The catalogue is here: [your-domain](https://aimodeldashboard.com). Try it with a key for
> whichever provider you use most — it takes about a minute.
>
> Feedback welcome, especially: which provider should I add next, and did anything on the
> page confuse you?

### Product Hunt

> **Tagline:** Real latency, real cost, real key — for your AI model providers
>
> **Description:**
>
> Most AI price pages are transcriptions someone copied once. ModelPulse measures the
> providers **from your own browser, with your own key**, and tells you what to do when one
> goes down.
>
> - Real round trips, time to first token and output speed, measured where you are.
> - A deprecation radar: what is retiring, when, and which model the publisher says to use
>   instead.
> - A free-tier index with each provider's real terms — quotas, credits, and whether a card is
>   needed.
> - A fallback router that hands you a drop-in config for a healthy provider.
> - Every fact sourced, with the date it was read. Missing means "not published", never
>   estimated.
>
> Your key never leaves your machine. No account, no cookies, no third-party scripts.
>
> [your-domain](https://aimodeldashboard.com)

### X / LinkedIn

> Built AI Model Pulse: it measures your AI model providers from your own browser with your own
> key, and tells you which one to switch to when one breaks.
>
> No leaderboard nobody can check. No latency number measured on someone else's server. Where
> a provider publishes no rate limit, it says "not published".
>
> Free, no account, keys never leave your machine → https://aimodeldashboard.com
>
> (For the thread: the deprecation radar is the part I would like feedback on.)

### Reddit r/LocalLLaMA

> I built a tool that measures AI model providers from your own browser and tells you which one
> to switch to when one breaks — https://aimodeldashboard.com
>
> The parts I would most like feedback on:
>
> 1. It publishes each provider's *real* free-tier terms (quota, card needed or not), read
>    from their docs, with a date. Several of the numbers I had were wrong, which is why the
>    page says "not published" where they publish nothing.
> 2. The deprecation radar lists what is retiring, when, and what the publisher names as the
>    replacement.
> 3. It hands you a drop-in config for a working provider when one is down.
>
> Keys stay in the browser. Nothing is uploaded.

### Reddit r/LocalLLM (or r/AI_Agents — pick the one you actually read)

> Built a small tool for people running several model providers at once: it measures each one
> from your own browser and gives you a drop-in config for a healthy alternative when one goes
> down.
>
> It is deliberately boring about numbers: every price and limit has a source and a date, and
> where a provider publishes no limit the page says so instead of estimating one.
>
> https://aimodeldashboard.com — feedback welcome, especially on which provider I should add next.

---

## 4. Screenshots and the demo

The demo is the site itself — that is the point, and a mock-up would undercut it. Capture
these five, in this order:

1. **`/`** — the landing, with the live probe answering. The strip under the nav showing
   "6 of 7 gateways answered" is the screenshot: it proves the numbers are real at the moment
   the page was taken.
2. **`/app`** — the catalogue, scrolled so a card's measured round trip is visible.
3. **`/app` → the detail drawer** — open one model, show the price with its source link and
   the "checked on" date.
4. **`/deprecations`** — the radar. A reader who does not care about latency will still stop
   at "your model is being retired on this date".
5. **`/free-tiers`** — the index, showing the difference between "free forever" and "$5
   credit" and "no free tier at all".

**For the video version (60 seconds):**

| Second | Show | Say |
|---|---|---|
| 0–5 | The landing, live probe answering | "This is measuring the providers' APIs right now, from this browser." |
| 5–20 | Click into the catalogue; one card's round trip | "Real latency, from where you are, with your key." |
| 20–35 | Open a model; show the source link | "Every number has a source and a date. Nothing is estimated." |
| 35–50 | The deprecation radar | "And it tells you what's about to be taken away." |
| 50–60 | The fallback config, copied | "When one goes down, here's what to switch to." |

---

## 5. The channels, and who to tell

| Channel | Where | When | Owner |
|---|---|---|---|
| Show HN | news.ycombinator.com | Launch day, 09:00 local | You |
| Product Hunt | producthunt.com | Launch day, 12:00 local | You |
| X | @your-handle | Launch day, 15:00 local | You |
| LinkedIn | your profile | Launch day, 16:00 local | You |
| r/LocalLLaMA | reddit.com/r/LocalLLaMA | Day 2 | You |
| r/LocalLLM or r/AI_Agents | your choice — pick the one you read | Day 3 | You |
| Your own repo | GitHub release notes | Launch day | You |

**Rule for all of them:** answer every comment, for at least a week. The traffic from a launch
is worth little if the thread is dead. If you cannot answer a question, say "I don't know" —
that is a better answer than a confident one, and it is what the site itself does.

**A correction to the roadmap's suggestion:** it lists "two subreddits". Two subreddit posts
from the same account on the same day read as a promotion, and one of them will remove it.
Post to one, on day two, and only to a community you actually read.

---

## 6. After the launch: the technical checklist

Everything in this list is a thing that can be done without a decision from anyone else.

### Search Console and indexing

```bash
# The sitemap is written by the build. Check that it points at the real origin, not the
# placeholder — a sitemap full of the wrong host in its URLs on a site served from another host
# tells Google the wrong thing.
grep -o '<loc>[^<]*' dist/sitemap.xml | head -5
```

- [ ] `SITE_ORIGIN` set to the real origin at build time (check `dist/sitemap.xml`).
- [ ] `robots.txt` written for the public build (not the private one).
- [ ] Sitemap submitted in Search Console.
- [ ] `/app` carries `noindex` — it is a tool, not a page to rank. Check the response header.
- [ ] The 404 and 500 documents are `noindex` and out of the sitemap.
- [x] **Crawler policy for the 12-second handoff — decided and implemented.** A crawler is
      **not** handed off. It stays on the landing, reads the same page a reader does, and the
      response headers point it at the canonical URL.

      The reason: a crawler that follows the redirect lands on `/app`, which is `noindex`, so it
      indexes nothing at all. The site would look empty to a search engine — and the landing,
      the one page that has to be in the index, would never get there.

      This is not cloaking. Both audiences get the same page; the only difference is that a
      crawler is not redirected away from it. The check is a user-agent test, because the
      user-agent is the only signal every crawler sends and the only one it does not have to
      know to send. The list is deliberately narrow — a wide "contains bot" pattern catches
      real readers, and a false positive costs a person the dashboard.

      Two things had to agree for this to work, and both do:
      - the **response headers** no longer mark the landing's own `?intro=1` and `?hold=1` as
        `noindex`, and `robots.txt` no longer blocks every query string (it names the view
        parameters instead);
      - the **browser** does not start the countdown for a crawler.

      If you ever change the user-agent list, change it in both places —
      `server/crawlerPolicy.mjs` and `src/services/landingVisit.ts`. A test fails if they
      disagree, because a crawler redirected by one and not the other would be indexed in one
      place and not the other.

### Security and operations

- [x] `npm run lint && npm test && npm run build` green on the deploy machine.
      *(2026-11-02: lint 0/0, 121 files / 1554 passed / 1 skipped on Windows, build + SEO +
      `verify:deploy-origin` green. Getting there meant giving the price-history tests a fixture
      ledger instead of reading this machine's 1.3 GB one, and pinning number formatting to a
      fixed locale so the prerendered HTML and the browser agree.)*
- [ ] The security headers are on the live responses:
      `curl -sI https://aimodeldashboard.com/ | grep -i 'content-security-policy\|x-content-type'`
- [ ] HSTS is present (it is only sent over HTTPS — check through the real origin).
- [ ] **The reverse proxy sets `x-forwarded-proto: https`.** The server speaks plain HTTP and
      is meant to sit behind a proxy that terminates TLS, so that header is the only signal it
      has that a request was secure. Two things depend on it: HSTS, and the CSP's
      `upgrade-insecure-requests` directive. Without it the site is served over HTTPS but the
      server thinks it is not, and both are silently dropped — the page still works, so nothing
      looks wrong. Check it with:
      `curl -sI https://aimodeldashboard.com/ | grep -i strict-transport-security` (HSTS should be
      there) and confirm the CSP contains `upgrade-insecure-requests`.
- [ ] Error monitoring is working: throw an error, see it in `server/data/errors.log`.
- [x] Uptime monitoring runs from OUTSIDE this network — the GitHub Actions watchdog, twice
      an hour, reading the public `/healthz` route. See "The external watchdog and the
      offsite copy" below.
- [ ] On launch day, flip `ops/launch-state.json` to `"live": true` and commit it. Until
      then the watchdog skips the **domain** check, because the domain does not resolve and
      an alarm about a site that has not launched is noise. **The interim route is checked
      either way** — the box's outage on 2026-12-05 showed why: the watchdog was skipping
      itself entirely, so the one check that runs outside the machine was the one check that
      could not see the machine had gone.
- [x] **The site is publicly reachable today, on the interim route.**
      `https://sapthagiri.tail8fb3df.ts.net` (Tailscale Funnel on the box → `127.0.0.1:4173`)
      answers `200` from outside the network, at zero cost and without an owner account. The
      custom-domain route is still not built; when it is, turn this one off
      (`tailscale funnel --https=443 off`) so there is one public route.
      **The Funnel is switched on by hand**, and `tailscale funnel` is not a Windows service
      — so after a reboot it has to be switched on again by hand
      (`tailscale funnel --https=443 on --bg`). This is the first thing to check when the
      route stops answering while the box is up.
- [x] **The community decision widget has a proven live vote path.** One operator
      acceptance-test vote was recorded through the public URL on 2026-11-27, a second vote
      from the same signed anonymous cookie was refused `409 already_voted`, the public
      aggregate moved to `totalVotes: 1`, and the box's database holds one append-only
      `growth_votes` row (HMAC voter key) plus the `vote_recorded` event. **That one vote is
      the operator's test, not reader traffic** — it is disclosed here and in
      `COMMUNITY-DECISION.md`, and the decision stays open until 2026-12-02 so the topic is
      chosen by the owner's and readers' votes rather than by the test ballot.
- [x] A backup of `server/data/modelpulse.db` runs every 6 hours, and **a restore has been
      tested** — a backup that has never been restored is a hope, not a backup.
- [x] An OFFSITE copy of the newest site backup lands in Google Drive every 6 hours,
      verified with SQLite's own integrity check and a SHA-256 comparison. **The box does
      this itself** (`ModelPulseOffsiteBackup`, SYSTEM); its first real push read the bytes
      back out of Drive and matched the hash. The Mac's launchd agent may keep a second copy
      until 2027-03-31.
- [x] The OFFSITE copy itself is restored into a temporary home every month with the
      production restore tool; its bytes and row counts are checked and the live database is
      never touched. **The box does this itself** (`ModelPulseOffsiteRestoreDrill`, daily
      04:47, acts on the 1st); a SYSTEM acceptance run restored the pushed copy byte for
      byte. See below.
- [x] `server/data/` is gitignored. Check that no `.env`, no `modelpulse-keys.json` and no
      database file is in the deployed artifact:
      `git ls-files server/data | grep . && echo "TRACKED — remove these"`
      *(2026-11-02: `git ls-files server/data` is empty, and no `.env`, vault file or `.db` is
      tracked anywhere in the repo.)*

### The external watchdog and the offsite copy

Two things watch the site from OUTSIDE the box, because a check that runs on the machine
it is checking cannot report that the machine is dead.

**The watchdog — GitHub Actions, twice an hour.** `.github/workflows/watchdog.yml` runs
`node scripts/check-production-health.mjs` on GitHub's runners. It reads the public
`/healthz` route (`server/health.mjs`), which answers 200 only when the server is up AND
the generated price and status indexes are less than 72 hours old, and 503 otherwise. It
also checks `/`, `/status` and the widget's own `/community-api/decision` — the last one
because the static fallback does not serve it, so a site whose pages are up and whose
voting API is not is still broken. A failure opens a GitHub issue labelled `watchdog` —
GitHub emails the owner — and the issue closes itself when a later run passes.

**Two addresses, and the one that serves today is checked always.** Before launch the
domain does not resolve, so `ops/launch-state.json` says `live: false` and the **domain**
check skips itself. But the route that actually serves the site is the Tailscale Funnel
address, and **that one is checked on every run**. The box's outage on 2026-12-05 showed
why: the watchdog was skipping itself entirely, so the one check that runs outside the
machine was the one check that could not see the machine had gone. On launch day set
`"live": true` in that file and commit it, and the domain becomes a second, independent
check.

**The offsite copy — the box pushes, Google Drive keeps.** The site's database lives on the
box, and a backup on the same disk is not a backup. The box's `ModelPulseOffsiteBackup` task
runs `scripts/push-offsite-backup.mjs` every six hours as SYSTEM: it opens the newest backup
with SQLite's `PRAGMA integrity_check`, copies it and a manifest to Google Drive through
rclone, then reads the bytes back out of Drive and compares the SHA-256 — an upload that says
done is not evidence. Its state is
`C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json`. The Mac's older
`com.modelpulse.offsite-backup` agent may keep writing a second copy until 2027-03-31.

The transport is rclone, not the Google Drive desktop client: it runs unattended as SYSTEM
and needs no interactive sign-in on the box. The remote was authorized on 2026-11-27, and
the box's first real push succeeded: `LastTaskResult 0`, `ok: true`, `verifiedRemote: true`,
430080 bytes, 18 tables, SHA-256 `02aafba6…`. Before that, the same task correctly reported
BLOCKED (exit 3) and claimed nothing.

**One dated risk:** the token uses rclone's shared Google Drive client ID, which rclone says
will stop working during 2026. Replace it with an owner-created desktop OAuth client or a
service account before **2026-12-31** and re-prove one push and one restore; the steps are
in `scripts/GOOGLE-DRIVE-OFFSITE.md`. If the shared client stops first, the task fails
closed.

**The offsite restore drill — the copy itself is proved restorable.** The local backup test
uses a database made by the server on the same machine. The offsite file has travelled over
the network and through a cloud-sync client, so it needs its own proof.
`scripts/check-offsite-restore.mjs` fetches the newest copy back out of Google Drive (or
reads a local synced folder), checks its size and SHA-256 against the manifest written when
it arrived, runs the **production restore tool** into a temporary home, compares the restored
bytes and every required row count, and then deletes the temporary home. The live database is
never named as the target. The box's `ModelPulseOffsiteRestoreDrill` task runs daily at 04:47
and acts on the 1st, writing its result to
`C:\ProgramData\ModelPulse\ModelPulse\offsite-restore-drill.json`. Its SYSTEM acceptance run
on 2026-11-27 fetched the pushed copy out of Drive into `C:\WINDOWS\TEMP\…`, restored it with
the production tool, and matched the SHA-256 byte for byte: 18 tables,
`liveDatabaseTouched: false`, `Last Result 0`. The first scheduled drill is 2026-12-01.

The price ledger is deliberately NOT copied: `data/price_history.db` is a rebuildable
cache, it is 1.2 GB, and syncing it as a file is the failure the ledger rules forbid.
The irreplaceable artefact is the site database — accounts, sessions, subscriptions, key
hashes — and that is what goes off the machine.

### The accounts and email

- [ ] OAuth redirect URIs point at the production domain, and the apps are verified.
- [ ] SPF, DKIM and DMARC are set for the sending domain, and a test email arrives in the
      inbox and not the spam folder.
- [ ] Account export and delete work on the live deployment.

### Backwards

- [ ] A rollback plan: keep the previous build's `dist/` and the previous database, and know
      which command restores each.
- [ ] A named on-call window for launch day and the two days after.

---

## 7. What to do with the questions you will be asked

These come up every time. The answers are the product's, and they are short.

**"Is this just a price table?"**
No. The price table is the part anyone can copy. The measurement, the deprecation radar and the
fallback config are the parts that need a reader's own key and cannot be copied without being
wrong.

**"Where does the data come from?"**
Two places, and the site says which is which on every figure. The catalogue is read from
providers' own documentation, with a source link and the date it was read. The latency and
throughput numbers are measured live from the reader's browser, against the provider's own
API.

**"Why does it say 'not published' so much?"**
Because a number nobody published is not a specification. Most of the interesting fields —
rate limits, output caps, free-tier quotas — are genuinely not published by most providers,
and a directory that fills them in is making them up.

**"What happens to my API key?"**
It stays in your browser's local storage, or in the key vault on your own machine if you run
the local service. It is never sent to us, and there is no account to create.

**"Can I use this in production?"**
It is a personal tool. It is built so you can run it yourself, and the measurements it takes
are yours.

**"How do you make money?"**
Not yet, and not by selling your measurements — they are the reader's, and they never leave
the reader's machine. When there is a way, it will be on this page.

**"Is the deprecation radar automatic?"**
The catalogue is checked against publishers' own deprecation pages on a schedule, and the
radar shows what those pages say. It is a record of what publishers have announced, not a
prediction.

---

## 8. The first week after launch

| Day | Do |
|---|---|
| 1 | Answer every comment, everywhere. Log the questions you cannot answer. |
| 2 | One subreddit post. Fix anything that confused a reader before the second post. |
| 3 | The second subreddit post. |
| 4 | Read the error log. Fix the top error. |
| 5 | Re-run the catalogue verification. Fix any fact that moved. |
| 6 | Publish the correction as a changelog entry. The changelog is a public record and a launch is the best time to start one. |
| 7 | Write down what you learned while it was fresh. This is the input to the next version. |

**The one thing not to do:** do not add a feature in the first week. Every hour spent building
is an hour not spent answering the people who just arrived, and the launch is worth more as a
conversation than as a release.

---

## 9. Making it public, in order — 2026-11-29

This is the sequence for **reaching people**, and it is written against what the box actually
holds on 2026-11-29, not against what the plan hoped for. Three things are true right now, and
they are the whole answer:

1. **The site has no address to share.** It answers on
   `https://sapthagiri.tail8fb3df.ts.net` — a Tailscale Funnel route on a private tailnet — and
   the build is the private one: `robots.txt` is `Disallow: /`, every page is `noindex,nofollow`,
   and the canonical origin is `https://aimodeldashboard.com`, which is not registered: RDAP
   returns `404` and DNS returns `NXDOMAIN` for the apex and `www` (checked 2026-12-02). A link to
   the site today is a link to an address that can change and that search engines are told not to
   read. Nothing can be indexed, and nothing worth posting should point at it.
2. **GROW-01's runtime is ready on the box, by its own tests.** On 2026-12-02 it reads
   `ready: true`: `claims 8`, `content 6`, `ledger 13 records` (12 content/claim records plus
   the contact drill), `actual_spend 0.0`, the **owned
   `site` channel active** with its rollback drill recorded on the live site, the **Telegram
   channel active** after a real post-and-delete drill, and the **owner's contact route bound and
   drilled**. The co-founder route is **deferred, in writing, until 2026-12-16T23:59:59Z**; when
   that window ends the gate closes and publication is refused until the route is bound.
   The remaining non-technical gates are the domain, the brand line and the owner's *go*.
3. **The directive of 2026-11-27 still stands: publishing stays off.** Everything below is
   preparation, rehearsal and evidence. The last line of §9.6 is the owner's word, and nothing
   publishes before it.

> **Updated 2026-12-02: the owner's `go` arrived, and points 2 and 3 have moved.** The brand line
> is **AI Model Pulse** and the first two publications are live (§9.8). The domain is still not
> registered, so both posts point at the Funnel route — the only public address the site has —
> and the build is still the private `noindex` one. **The remaining gate is the domain, and it is
> still the owner's.**

### 9.1 A stable address (owner only)

| Step | Why |
|---|---|
| Route `aimodeldashboard.com` to the box through Cloudflare | A domain, not a tailnet name. `cloudflared` is already on the box at `C:\modelpulse\bin\cloudflared.exe`; the Cloudflare account id and token are missing, and **the name itself is not registered yet** (RDAP `404`, DNS `NXDOMAIN` on 2026-12-02), so registration comes first |
| Build with `SITE_ORIGIN=https://aimodeldashboard.com` and **without** `SITE_NOINDEX` | `robots.txt` allows crawling, the sitemap names the real host, `/app` stays `noindex` because it is a tool and not a page to rank |
| Add `https://aimodeldashboard.com/auth-api/google/callback` and the GitHub equivalent to the OAuth apps | The client is already created and the Funnel callback already works; the domain callback needs one line in each console |
| `tailscale funnel --https=443 off` | One public route. Two addresses for one site splits the crawl and confuses the canonical |
| Flip `ops/launch-state.json` to `"live": true` | From that moment the twice-hourly watchdog treats an unresolvable **domain** as an outage instead of skipping that check. The Funnel route is checked either way |
| Submit the sitemap in Search Console | The sitemap is written by the build; check it names the real host first |

### 9.1a What is already done (2026-11-30)

| | |
|---|---|
| Claims | **8**, each bound to exact source bytes read today from this machine's own public route: the gateway history, the generation series, the provider's daily quota, a retired free listing, the instrument report, the uptime history, and the two from 2026-11-27 |
| Content | **6** items, each with a `site` variant and a per-channel variant where one makes sense, every fact block bound to a claim |
| Ledger | **12** records, hash chain verified, head `320c75ab…`, `actual_spend 0.0` |
| The owned surface | `/notes` and `/notes/rss.xml` are live on the box. A note is a file the runtime writes and the server reads; a withdrawal removes it on the next request. **No public write endpoint** — the notes can only be written from this machine |
| The owned channel | `site` is **activated**: `owned:/notes`, provider limit 3 per rolling 7 days, zero-cost terms verified |
| The rollback drill | **Recorded, on the live site**: a note appeared on the public `/notes` and `/growth-api/notes` routes, was withdrawn, and was gone from both. It was an adapter-level exercise, so the ledger recorded no publication and no spend |

**2026-12-02 — the channels and the phone.** Two things moved after that table:

| | |
|---|---|
| External channel | `telegram` is **active**: a real message was posted to the channel through the runtime's adapter and deleted through the same adapter's withdrawal path; the evidence is attached to the activation, the cap is 3 posts per rolling 7 days, and the ledger recorded no publication |
| Contact route | The owner's ntfy route is **bound and drilled** from the box (`{"ok": true, "transport": "ntfy"}`); the drill proof records the deferral, not a second route |
| Co-founder | **Deferred until 2026-12-16T23:59:59Z** with a recorded reason. Expiry closes the gate and refuses publication |
| Readiness | `ready: true`, `actual_spend: 0.0`; the status chain is verified and its latest record is `ready: true` |
| The box's own suite | **149/149** checks, Windows Python 3.12 |

**2026-12-02, later — the first publications (§9.8), and what is *not* backed up.** The
campaign's own state — the campaign ledger, the claims registry and its content-addressed
snapshots, the prepared content, the published notes — lives in machine-local directories
(`C:\ProgramData\ModelPulse\Jarvis\growth_state` and `server\data\growth-notes`), and the
**offsite backup did not copy it**: it copied the site's SQLite database
(`server\data\backups\modelpulse-*.db`) and nothing else. The vote table *is* inside that
database, so the widget's evidence was backed up; the campaign ledger and the published notes
were not. A redeploy does not touch them — they are in the box's own `git`ignored tree — but a
**lost disk** would have lost the ledger that says what was published, and the note that is live.

**That gap is closed, with one exception and one reason.** The campaign state now rides along
with the database copy, under `campaign-state/` and `campaign-notes/` in the same Drive folder.
It is proved in two layers: **every file** by content hash, with `rclone check` comparing the
local tree against the remote tree, and the **ledger and the published notes** by reading the
bytes back out of the remote and hashing them with SHA-256, exactly as the database copy is.
The copy is one call per tree, so it is also incremental — a run that finds nothing new does
not re-upload anything. The per-file version took 28 minutes against Google Drive's per-file
overhead; this takes about two.

Two files never leave the machine: `credentials.json` (the Telegram bot token) and
`contacts.json` (the owner's ntfy topic URL) — a topic URL pasted into a chat is a way to send
the owner a message, and a bot token is the ability to post as the brand. They are capability
keys, not records. The rule is enforced against the **bytes**, not only against the file name:
any file whose contents carry one of those keys is refused, and the refusal is written into the
state file with its reason.

**The exception is the campaign ledger, and the reason is a defect of ours.** The Telegram
adapter recorded the provider request URL in its receipt, and that URL carries the bot token in
its path — so the token was written into the append-only ledger, in the publication record for
`content-007`. The adapter is fixed (it now records the channel post URL, and no credential
value can survive into a receipt), the chain carries a **correction** saying so, and the owner
was notified. The ledger is not rewritten — it is append-only, and a rewrite would be a bigger
dishonesty than the one it removes.

**The owner's decision (2026-12-02): keep the token.** So the ledger stays on the box rather
than in the offsite copy, because it still holds the token — and the offsite copy's own rule
refuses any file whose bytes carry a capability key. What that costs and what it does not is
written down in `LAUNCH-KIT.md` §9.8a, because a decision like this has to carry its
consequences with it rather than sit in a chat.

**What is still available if the owner changes their mind.** Rotating the token is BotFather →
`/revoke` for `@aimodeldashboardbot`; the bot and the channel keep working, the old token stops
working, and the new token has to be written into the box's `credentials.json` before the next
Telegram post. The owner has already said *"use that token only"*, so the default is that the
token is not rotated and nothing is changed without a word from the owner.

### 9.2 The evidence GROW-01 needs (the keeper can do this)

The runtime's own readiness list, and the order it wants them in:

```bash
cd C:\jarv\jarvis
.venv\Scripts\python.exe -m core.growth.cli claims register claim-1 \
  --wording "Exact source-backed wording" --source https://... \
  --source-file /tmp/exact-source.txt --read-at 2026-11-29T00:00:00Z --rollback-target /app
.venv\Scripts\python.exe -m core.growth.cli claims validate claim-1
.venv\Scripts\python.exe -m core.growth.cli channels activate dev \
  --official-path https://dev.to/api/articles --zero-cost-verified 2026-11-29T00:00:00Z \
  --provider-limit 2 --rollback-evidence rollback-dev.json
.venv\Scripts\python.exe -m core.growth.cli content prepare draft.json
.venv\Scripts\python.exe -m core.growth.cli publish content-id dev 2026-11-29T12:00:00Z
.venv\Scripts\python.exe -m core.growth.cli ledger verify
```

Four kinds of evidence, in this order:

- **Claims.** Exact wording bound to a source, a read date and a rollback target. The claims worth
  making are the ones this machine has measured: the gateway history, the decode-speed series, the
  provider allowance, and the instrument report itself.
- **Content.** One piece per claim. The content model refuses a claim that is not in it.
- **Escalation.** An owner route bound and a contact drill that actually delivers. The
  co-founder is the 30-minute backup; while that route is deferred, the deferral carries an end
  date (at most 30 days ahead), the drill records `deferred` rather than pretending a second
  route answered, and the gate closes by itself when the window ends. A failed publication, a
  401/403 from a provider, an unrecorded provider success, a withdrawal that leaves a copy live
  and a withdrawal completed after 30 minutes each raise an event on the paths that produce them.
  The hand-off for adding the co-founder is §9.6a and `GROW-01-ADD-COFOUNDER.md` in the Jarvis
  repository.
- **A rollback drill.** Publish one item, withdraw it, and keep the proof. The withdrawal is
  canonical-first: the source of truth goes first, the copies follow.

### 9.3 The channels, and what each one is allowed to do

Concrete adapters exist for `site` (owned), `dev`, `linkedin`, `bluesky`, `telegram`,
`newsletter` and `podcast` (owned). Every other channel **refuses publication** and says why:
X is paid, Hashnode writes need Pro, Medium's API is unsupported, Reddit needs written zero-fee
commercial eligibility.

| Channel | Cap | Needs from the owner |
|---|---|---|
| `site` (owned pages + RSS) | 3 / rolling 7 days | nothing — it is ours |
| `newsletter` | 1 / rolling 7 days | the list, consent-only, and the webhook |
| `dev` | 2 / rolling 7 days | a DEV account and an API key |
| `bluesky` | 3 / rolling 7 days | an account and an app password |
| `telegram` | 3 / rolling 7 days | a channel and a bot token |
| `linkedin` | 3 / rolling 7 days | an organization and the posting access |
| `reddit` | 3 / rolling 7 days | written zero-fee commercial eligibility and API approval |

**The global ceiling is 120 outbound posts per UTC month**, and each channel's own cap is
stricter. A plan that respects them is smaller than it looks: two posts a week to four channels
is about 32 a month, comfortably inside every limit and inside a human's ability to answer the
replies.

### 9.4 The five pieces worth publishing

Each one is a measurement this machine took, with its source and date, and each is written for
one channel — a post that is the same text in four places is spam, and spam is refused.

1. **We measured 47 model gateways every six hours for a month. Here is what actually broke.**
   The uptime history, the failures, and the days nobody measured.
2. **Your provider's free tier is a number of requests per day, not a feature.** What that does to
   a measurement schedule, measured on our own account.
3. **TTFT is not throughput, and the decode window is usually too short to divide by.** The 200 ms
   floor, a burst, and why 64 tokens over 83 ms is not 771 t/s.
4. **We published the gaps in our own measurement instead of hiding them.** The instrument report
   and the three public endpoints — the strongest of the five for engineers.
5. **A fallback config you can paste, and how the replacement was chosen.** The drop-in config
   and the deprecation radar.

The community widget asks the audience which of these comes next. That is what the vote is for:
an editorial topic, not a fact. The first decision closes **2026-12-02T14:11Z** with one
operator acceptance-test ballot and no reader vote; it is not a mandate. Let it expire, or run a
fresh decision (which supersedes it without a winner); do not use the admin close route, which
would name the test ballot the winner.

### 9.5 What makes it stick

- Every link lands on an **evidence page**, not a marketing page: `/status#instrumentation`,
  `/api/status`, the price index, the free-tier index, the deprecation radar.
- Every claim has a **public endpoint** behind it, so a reader can check the number instead of
  believing the post.
- One **owned subscriber surface** — the consent-only newsletter — because it is the only channel
  that does not depend on somebody else's algorithm.
- The **community widget** is the one owned, measurable surface: its votes say what to write next.

### 9.6 The six things only the owner can do

1. **Register** `aimodeldashboard.com` (it is not registered: RDAP `404`, DNS `NXDOMAIN` on
   2026-12-02), then route it (Cloudflare account id + token, or the DNS and tunnel done by hand).
   This is the last thing standing between the campaign and a durable public address.
2. ~~Say go on publishing.~~ **Done — 2026-12-02.** The directive of 2026-11-27 is superseded; the
   first two publications are live (§9.8).
3. Approve the channels: create the accounts and hand over the credentials per channel. `site`
   and `telegram` are activated; `dev`, `linkedin`, `bluesky` and `newsletter` are not, and the
   runtime refuses them until they are.
4. Bind the co-founder's escalation route before **2026-12-16T23:59:59Z**. The owner's route is
   bound and drilled; the deferral is recorded in `contacts.json` and in the status evidence, and
   it closes the publication gate when it expires.
5. Names settled — everything public says **AI Model Pulse** (decided 2026-12-02). The former
   working names *ModelPulse AI* and *Gowrede* are retired; every post has to say one brand.
6. Replace rclone's shared Google client id before **2026-12-31**, and decide the $10 OpenRouter
   credits question (it decides how many free listings can be measured at all).

### 9.8 What went out on 2026-12-02

The owner's `go` and the brand decision both landed on 2026-12-02, and the first **two pieces**
followed, each on both live surfaces. Every one of them went through the runtime's own path — the
claims were revalidated at publish time, a slot was reserved in the hash-chained ledger, and the
receipt was recorded — so this is publication with evidence behind it, not a hand-written post.

| | |
|---|---|
| The site note | `content-002`, *"We measured 47 model gateways every six hours for a month"*, published to the owned `site` channel at `2026-12-02T09:18:09Z`. It is at `https://sapthagiri.tail8fb3df.ts.net/notes/content-002`, on the notes index, in `/notes/rss.xml` and in `/growth-api/notes`. Its file carries the source, the digest `000c2f25…` of the bytes it was read from, and the claim id `claim-gateway-history` |
| The Telegram post | `content-007`, the same claim written for a channel, published at `2026-12-02T09:26:45Z` as message **7** in the channel now titled **AI Model Pulse**. It links the note, so the reader lands on the source and its digest |
| **The second piece: the site note** | `content-005`, *"We published the gaps in our own measurement instead of hiding them"*, published to the owned `site` channel at `2026-12-02T14:20:52Z`. It is at `https://sapthagiri.tail8fb3df.ts.net/notes/content-005`, and it is the newest item in `/notes/rss.xml`. Its file carries the source `https://sapthagiri.tail8fb3df.ts.net/status`, the digest of the bytes that were read from it, and the claim id `claim-instrument-report`. The launch kit's own ranking calls this **the strongest of the five for engineers** (§9.4), and it is the most on-brand thing the site can say: the promise is *"measured or explicitly unknown — never estimated"*, and this post **is** that promise. Its evidence is a **page** — `/status#instrumentation` — rather than a moving number, so it stays true and keeps working |
| **The second piece: the Telegram post** | `content-008`, the same claim written for a channel, published at `2026-12-02T14:20:54Z` as message **8**. It is a new content id because `content-005` has no `telegram` variant and the runtime's publish is idempotent per content, variant and channel. Its call to action is the **absolute** address, because a reader in a chat cannot resolve the site's relative paths — which is exactly the defect that `content-002`'s Telegram version had. Its receipt reads `https://t.me/c/5710459908/8`, so the credential-redaction fix is now proved **live**: the receipt names the channel post, and no token is in it |
| The channel and bot | Renamed to **AI Model Pulse** first: `setMyName` on the bot and `setChatTitle` on the channel `-1005710459908` (its public username stays `@aimodeldashboard`) |
| The widget | The old question named the retired brand, so it was **superseded** rather than closed: `decision-KTnfloOLrYsO6g`, *"Which technical guide should AI Model Pulse publish next?"*, 0 votes, closing 2026-12-09 |
| The ledger | **29 records**, chain verified, head `04b90bae…`, `actual_spend: 0.0`. Four `publication_scheduled`, four `publication_succeeded`, and the **correction** and **escalations** that disclose the credential finding below |
| The caps | `site` and `telegram` are both **2 of 3** used in the rolling 7 days. The count frees fully on 2026-12-09 |
| The site code | The brand rename (site PR #87), the per-note page the canonical URL needed (site PR #88), the disclosure of the interruption below (site PR #90) and the campaign-state offsite copy (site PRs #92 and #93) are merged and deployed on the box |
| The runtime code | The brand rename (Jarvis PR #46), the rollback fix (Jarvis PR #47) and the credential-redaction fix (Jarvis PR #48) are merged, deployed on the box, and green there: **149/149** checks |

**What this does not claim.** The site is still the private `noindex` build, and both posts point
at the Funnel address, which is the only public address the site has — a link to it can break when
the domain lands and the tunnel moves. Nothing here is indexed, and a post that survives a
migration is worth having before the domain is registered.

**What is still the owner's.** The domain (§9.1). Until `aimodeldashboard.com` is registered and
routed, the posts point at a tailnet address, the pages are `noindex`, and the campaign cannot
reach anyone who was not already looking.

**One interruption, disclosed.** A rollback proof run on the box that evening briefly took the
site note down: the proof ran against a *copy* of the live state, but a publication's receipt
carries the absolute path of the note file, so the withdrawal followed the receipt to the live
file. The note was restored byte-for-byte — the digest the ledger records for that publication,
`6b5e3064…`, is the digest of the file now serving — and the rollback code now refuses to
remove anything outside the notes directory it manages. The Telegram post (message 7) pointed at a
404 for the length of that interruption.

**One credential finding, disclosed.** The Telegram adapter recorded the provider's request URL
in its receipt, and that URL carries the bot token in its path — so the token was written into
the append-only ledger, in the publication record for `content-007`. The adapter is fixed (it
now names the channel post, and no credential value can survive into a receipt), the chain
carries a **correction** record saying so, and the owner was notified on the bound route the
same minute. The ledger was **not** rewritten — it is append-only, and a rewrite would be a
bigger dishonesty than the one it removes.

### 9.8a The engineering review (2026-12-05): what a technical reader checks

Everything above is about what the site *says*. This is about how it *answers* — the things a
technical reader checks with `curl`, and the four real defects that pass found.

**The response layer.** Every JSON route now goes through **one** writer, `sendJson` in
`server/httpUtils.mjs`. Three modules used to carry their own copy of it, so the compression
never reached them; the site's own health and growth routes wrote their own. The generated
documents — the status page, the note pages, the notes feed — go through `sendDocument`, which
compresses like `sendFile` does. One place to change, and every route behaves the same way.

**The content types.** The MIME table had no `.xml` and no `.md`, so the sitemap and the
changelog feed went out as `application/octet-stream` — which tells a crawler to *download*
them rather than read them, and is the kind of wrongness no test catches and no human notices
until a feed subscription silently stops updating. The sitemap is now `application/xml`, the
feed under `/rss/` is `application/rss+xml`, and a markdown file is `text/markdown`.

**The compression.** The feeds were the one static file the compression did not reach, because
`application/rss+xml` was not in the list. The sitemap went from **23 KB on the wire to 1.4 KB**;
the changelog feed from **23 KB to 2.4 KB**. The generated feed, which is not a file and so
cannot be compressed ahead of time, is compressed per response.

**The `vary` header.** A compressed CORS answer dropped `vary: Origin`. Node was checked rather
than assumed: `writeHead` **replaces** a header set earlier with `setHeader`, so the CORS route's
`vary: Origin` was overwritten by the compression's `vary: Accept-Encoding` — and a cache in
front of the server is then free to hand one origin's answer to another. The reasons are joined
by hand now, and the response says `vary: Origin, Accept-Encoding`.

**The brand.** A crawl of every live public page — **213 of them**, every URL in the sitemap plus
the notes, the feeds, `llms.txt`, the health and decision endpoints — found **no retired brand in
any visible text**. Two leaks were elsewhere and are fixed: the dev.to adapter's default tag
(the Jarvis repo, PR #52) and the widget's radio-group name, which was in the HTML a reader can
read even though it was never visible text (site PR #107).

**The filter rail's headings.** The rail is 248px wide, so its 207px content column cannot
hold a label and a long meta on one line. `STATUS` sat 0.38px from `95% operational
(observed)` — the two read as one word — and a wrapped `LIFECYCLE` meta straddled its label.
Both boxes were inside the heading, so nothing overflowed and no unit test could see it. The
heading now wraps, with an 8px column gap, and the meta moves to its own line when the pair
does not fit. `npm run verify:rail-heading` measures the label and meta boxes at 1440, 1200,
1024, 961 and 390px (the last in the phone filter sheet) and fails on overlap, a same-line gap
below 4px, a meta leaving the heading, or horizontal scrolling. It is wired into CI's layout
job beside the account-menu check, and it failed against the pre-fix live build before it
passed against the fixed one.

**The status counts.** The Status section of the rail reported **688 models, 653 of them
operational and 2 with an outage** — and the three numbers could not be read as a set, because 33
models sat in no row at all. The cause was an inherited field, not a measurement:
`toDiscoveredModel` gives every registry-merged row `status: 'operational'` *before* anything has
been probed, and the count treated that default as evidence. The same page contradicted itself in
the heading beside it, which said **"No status observed yet"**. One predicate now decides what
"operational" means — a probe or a status feed reported it, no provider offering it has a health
fault, and it is an active or preview model — and the heading and the rail row read that same
predicate, so they cannot disagree again. The rows partition the catalogue:
**`Only operational + Outages / degraded + Status unknown = All statuses`**, and the new
**Status unknown** row holds everything that has never been measured. The honest answer is a
smaller number in a bigger box: a reader can now see how much of the catalogue is unknown instead
of being told that 653 of 688 models are fine.

**Two browsers, two catalogues.** The owner then reported `All providers 688` in Chrome and
`All providers 611` in Safari, on the same page, minutes apart. The cause was not a stale bundle
and not a broken count: **the catalogue is reader-specific**. With a key for a gateway the browser
can read that gateway's own `/models` list, so the app merges those listings in, and the keys
live in the browser — the published site's measurement service answers **403** to a visitor
("this measurement service runs only on the machine it is installed on"), so nothing is inherited
from the server. Reproduced in a throwaway browser against the live site: **611 models with no
keys, 688 with them**, the difference being Google AI Studio (2 → 42), OpenAI (3 → 89) and
GroqCloud (2 → 11). The rail now says **"77 models listed by the gateways your keys unlock"**, and
the "All providers" chip's tooltip breaks the total down — *688 models — 611 in the public
catalogue, 77 from the gateways your keys unlock*. A browser with no keys shows neither. The
catalogue follows the reader; the page now says so instead of leaving two browsers to disagree.

**The first count has to be the final count.** The next screenshot the owner sent showed the
Status rail reading `All statuses 275`, `Only operational 207`, `Outages / degraded 2`, `Status
unknown 66` — and the partition was right (207 + 2 + 66 = 275), but **275 was a half-built
catalogue**. Measured on the live site: the committed catalogue is 104 models, the OpenRouter
registry merge lands at ~0.5s (369) and the per-gateway discovery at ~3s (605). The boot screen's
ceiling was 1100ms, so the app appeared *between* those steps and a reader could watch the totals
move under them. The ceiling is now 5000ms — inside the 2–5s boot budget — and the screen ends the
moment the catalogue is synced, which is usually ~3s; the telemetry sweep is still not waited for.
If a provider's list is slow or blocked the boot ends anyway, and then the rail says **"catalogue
still loading — these totals are not final yet"** instead of presenting provisional numbers as
settled. The registry read now revalidates rather than trusting the browser's copy, because
OpenRouter's `stale-while-revalidate=3600` let one browser show an hour-old model list and another
show the current one.

**A thousand models, every one of them cited.** The owner's next ask: *"reach real 1000 to 2000
models … with perfect and real data"*. The catalogue held 116 listings because the intake read one
source and admitted 25 new rows a run inside a 45-day window — while the project's own snapshots
already described far more. Measured on 2026-12-07: the registry snapshot covers **457** distinct
models, the provider price snapshot **640** more (DeepInfra's, Novita's and the Hugging Face
router's own endpoints), the reference price snapshot **844** more still (LiteLLM's and models.dev's
transcriptions). The union of the two gateway-owned sources is **1,019**; with the third, **1,632**.
So the data was being collected and almost none of it was reaching the catalogue. Now:
**957 models and 1,653 provider listings**, every row citing the source that published each fact
and the day it was read, every omitted field named, every row `unverified` — a reading, not a
checked fact. The rows ship as `public/catalogue.json` (2.7MB of JSON, **113KB compressed**),
fetched during boot rather than bundled.

**The ceiling, stated plainly.** **752 models exist on the rails this app can call**, and 957 is
the catalogue's union of them with the registry. Another **2,742** exist on rails ModelPulse knows
but cannot call — Azure, Bedrock, Vertex, fal.ai, Replicate — priced and dated by the same
catalogues. They are real models, and they are **not** in the catalogue: they can never be
measured, copied or fallback-routed from here, so including them would turn the site into the
price directory it says it is not. That is the owner's call, and the builder is ready for it.

**The new rows are known and measured like the old ones.** The owner's next question was blunt: the
rail said **Status unknown 660** while the cards of those very models read **"Operational ·
reported by the official status feed"**. The rail was contradicting the cards in the same
screenshot, and the reason was the lifecycle gate in `familyIsOperational`: it demanded `active`
or `preview`, so a row whose *facts* were unverified could not be counted as operational even when
its status had been observed. `unverified` is a statement about the facts; it is not a veto on an
observation, and **only the publisher can retire a model**. With that fixed, plus the server's own
verdict on its 47 gateways reaching the reader's browser (a browser cannot always read a gateway
cross-origin, so those models were unknown while the site had measured them), the live catalogue
now reads **956 = 952 operational + 2 faults + 2 never observed**. Before: 295 / 2 / 660.

And the **2,742** the owner asked about are named rather than waved at: **Amazon Bedrock 444**
(region-qualified ids), **Replicate 315** (model versions, not models), **Fireworks 312**,
**Microsoft Azure 276** (deployment names), **Perplexity 105**, **Google Vertex 62**,
**Cloudflare 37**, **Hyperbolic 16**, **Cerebras 7**. They are real models with real published
prices, and they are not in the catalogue because a row this app cannot call cannot be measured,
copied or fallback-routed to — the three things the site exists to do.

**Every number in the rail is the number of models you would see if you clicked it.** The owner's
third report of the same kind — *"why everytime the calculation is going wrong"* — came with the
Capability section reading **All capabilities 969 · Coding 22 · Reasoning 43 · Fast Chat 768**:
those three add up to 833, and **136 models were in no row at all**. The rail had hard-coded three
capability chips while the catalogue held six, so every new category silently fell out of the sum
and out of the rail's reach. The rule is now written down and **tested**: every chip counts what
its click shows; the exclusive sections (capability, status) sum to their total; and the two
sections that *cannot* sum — provider (a model on two gateways is counted on both) and free tier
(the free tiers are a subset) — say so under the heading instead of leaving the reader to think
the arithmetic is broken. The **"All free (excl. paid)"** chip was also counting a model twice
when it was free on two gateways and was sweeping in the models whose tier is *not published*:
it said 48 while the click produced 28. It is now the union, counted the way the filter counts it.
Live after the fix: **955 = 22 + 43 + 756 + 103 + 30 + 1**.

**What the review found in the runtime rather than the site.** The keeper's own site-identity
check looked for the bare word `modelpulse`, which the deployed page carried exactly once — in
a `localStorage` key — so the check passed for the wrong reason and was one rename away from
reporting the live site as a stranger's. And the link check skipped **every** `.invalid` host,
which meant a genuinely dead link written as `https://dead-host.invalid/x` was reported as fine.
Both fixed in the Jarvis repo (PRs #52 and #53).

| | |
|---|---|
| The site tests | **2045 passed**, 147 files. Lint clean, build green: 125 model pages, 217 comparisons, 18 providers, 8 legal, 379 sitemap URLs |
| The GROW-01 suite | **149 checks**, 0 failed, on the box's own Windows Python 3.12 |
| The live routes | 21 routes checked for status, content type, compression, cache policy and the security headers — all correct, including a real 404 |
| The live brand | **213 pages**, no retired brand in any visible text |
| The campaign ledger | **29 records**, chain verified, head `04b90bae…`, `actual_spend: 0.0` — unchanged by any of this |
| The box's tree | At the merged SHA; the ledger, the status chain, the notes' digests, the offsite copy and all three scheduled tasks verified after the redeploy |

### 9.8b The six keeper PRs, and how each was resolved (2026-12-09)

The keeper opens a PR and waits. Six were open, all from November, and a technical reader who
sees them should know what they actually contained — because **three of the six had titles that
did not describe their diffs**, and one of them would *revert* live data if it were merged.

On 2026-12-09 the owner delegated the decision. Every one was resolved; the record is kept here
so the reasoning can be checked, not just the outcome.

| PR | Title said | The diff actually was | Resolved |
|---|---|---|---|
| **#15** | adds a PM2 ecosystem config for 24/7 operation | A new `ecosystem.config.js`. **PM2 is not used anywhere** — the box's supervisor is a WMI process launcher (`scripts/restart-site.bat`), and there is no `pm2` in `package.json`, in any script, or in the deployment. A second supervisor for a site that already has one | **Closed** — a third supervisor is the fault already measured as 237,430 `EADDRINUSE` lines |
| **#28** | README: the documentation lists three npm commands for price collection | **No README change at all.** The diff is a regenerated `priceIndexData.json`/`.ts` from **2026-11-16** — a snapshot of the price index as it was then. Today's index is newer, and merging it would roll the published index back two and a half weeks | **Closed** — a refresh that publishes less than the build before it |
| **#30** | README: clarify that "bound to the network" means all interfaces | One line of `README.md`: `bound to the network` → `bound to all network interfaces (0.0.0.0)`. The only one whose title matched its diff, and a plain improvement | **Merged** |
| **#31** | `directoryContent.ts`: add a `MigrationDelta` interface | A new exported interface with **nothing importing it** and no field using it. Dead code, and an exported type is a promise to keep it | **Closed** — no producer, no renderer, no data |
| **#32** | `benchmarksData.ts`: add documentation to the benchmark definitions | A four-line comment above `BENCHMARKS`. The file **already had** a fourteen-line comment above the same array explaining why the catalogue is closed and why the URL lives there — and this one said the scores were "sourced from official technical reports or independent third-party audits", which is **not** what the file says. Each row names one leaderboard URL and one read date | **Closed** — a blanket provenance claim the per-row citations do not support |
| **#49** | created `src/data/hardwareCosts.ts` | A new 104-line type file with **nothing importing it**, **plus a regenerated price index** that removes the whole `ledger` block — the published index carries the five-year measurement, and this PR would replace it with a 2026-11-26 snapshot | **Closed** — an empty structure invites estimates, and it removes the ledger |

**The later #141.** On 2026-12-09 the keeper opened #141 for missing test coverage of
`communityDecisionClient`. Its price-index half would delete the committed `ledger` block for the
same reason #49 would — a build on the keeper's worktree, which has no local ledger. It was
closed with that explanation. The test half was worth having, but its version assigned
`global.fetch` with no restoration, so a later test file in the same worker inherited the stub;
it landed as **#143** with `vi.stubGlobal` / `vi.unstubAllGlobals` and six assertions. That is
the honest resolution of all seven offers.

### 9.8a Not rotating the token: what it costs, and what it does not

**The owner's decision (2026-12-02): keep the token.** This section is the consequence of that
decision, written down rather than left in a conversation.

**What it costs — one thing, and it is a durability gap rather than a leak.**

| | |
|---|---|
| The campaign ledger stays on the box | The offsite copy refuses any file whose bytes carry a capability key, and the ledger carries the token in one record. So the ledger — the append-only record of what was published, on which channel, at what cost, the correction and the escalation — is **not** in Google Drive. If the box's disk is lost, that record is lost with it. Everything else in the campaign state is offsite: the claims registry and its content-addressed snapshots, the prepared content, the published notes, the drill proofs, the escalation event, and the ledger's head file |

**What it does not cost.**

- **Nothing leaks by itself.** The offsite copy's rule is the reason: the file is refused, and the
  refusal is recorded with its reason in the state file. Nothing is uploaded and nothing is
  printed.
- **The token is not exposed to the web.** It sits in two files on the box, and the directory's
  ACL grants **FullControl only to `BUILTIN\Administrators` and `NT AUTHORITY\SYSTEM`** — checked
  on the box on 2026-12-02. It is not readable by an ordinary user account, and it is not in the
  site's database, the notes, the claims or the receipts.
- **The adapter no longer writes it.** No receipt, and so no ledger record, can carry a credential
  from now on: the fix is deployed and the suite proves it. The token in the chain is a **historical**
  record of one publication, not a continuing leak.
- **The Telegram channel keeps working.** The token is valid, the bot is an admin of the channel,
  and the withdrawal path works — it was used on the live site note.

**What it would cost to change the decision.** Rotating is BotFather → `/revoke` for
`@aimodeldashboardbot`; the bot and the channel keep working, the old token stops working, and
the new token has to be written into the box's `credentials.json` before the next Telegram post.
Then the ledger joins the offsite copy unmodified, with its chain intact. The owner has already
said *"use that token only"*, so the default is that the token is not rotated and nothing is
changed without a word from the owner.

### 9.6a Adding the co-founder route (hand-off for any agent)

The owner's route is bound and drilled; the co-founder's is deferred until
**2026-12-16T23:59:59Z**. After that the publication gate closes by itself. The full runbook lives
in the Jarvis repository as **`GROW-01-ADD-COFOUNDER.md`**; this is the short form any agent can
follow.

**Copy this to an agent with shell access to the box:**

> Work on the Windows box for the AI Model Pulse project. Replace the recorded owner-only co-founder
> deferral in the GROW-01 escalation router with a real co-founder route, drill both routes, and
> prove readiness. Do not publish anything, spend money, print or commit a contact target, edit
> `contacts.json` by hand, or change the owner's route. Read `GROW-01-ADD-COFOUNDER.md` first.
> Access: `ssh admin@100.70.224.7`; Jarvis `C:\jarv\jarvis`; state
> `C:\ProgramData\ModelPulse\Jarvis\growth_state`. Done when the drill confirms both routes,
> `status` shows `ready: true` / `cofounder_bound: true` / `cofounder_deferred: false`, a fresh
> status record exits 0, and the co-founder confirms the notification arrived.

**The one command (on the box):**

```powershell
cd C:\jarv\jarvis
.venv\Scripts\python.exe -m core.growth.cli `
  --state-dir C:\ProgramData\ModelPulse\Jarvis\growth_state `
  escalation add-cofounder `
  --target https://ntfy.sh/THEIR-TOPIC `
  --transport ntfy `
  --drill
```

It reads the **existing owner route** from the store, replaces the deferral with the co-founder
route (the two cannot coexist), and drills **both** routes. Expect `"ok": true` for `owner` and
`cofounder`, and `"deferral_removed": true`. The co-founder's notification is *"GROW-01 contact
drill: the cofounder route answered. Nothing else was sent."*

Then prove it:

```powershell
.venv\Scripts\python.exe -m core.growth.cli --state-dir C:\ProgramData\ModelPulse\Jarvis\growth_state status
.venv\Scripts\python.exe -m core.growth.status run --state-dir C:\ProgramData\ModelPulse\Jarvis\growth_state --evidence-dir C:\ProgramData\ModelPulse\Jarvis\growth_status
.venv\Scripts\python.exe -m core.growth.status verify --evidence-dir C:\ProgramData\ModelPulse\Jarvis\growth_status
```

`status` must read `ready: true`, `cofounder_bound: true`, `cofounder_deferred: false`,
`contact_drill_passed: true`; `run` must exit **0**; `verify` must report `ok: true`. The last step
is human: the co-founder confirms the drill arrived. A drill nobody received is not a passed
drill.

**A topic URL is a capability key.** Do not paste it into a chat, a commit, an issue or a
screenshot. If it leaks, create a new topic and run `add-cofounder` again — the route digest
invalidates the old proof automatically. Never hand-edit `contacts.json`, and never reopen the
window on your own; only the owner can approve a new date (at most 30 days ahead).

### 9.7 The ten days after "go"

Day 1, day 2 and day 9 are **done** (2026-12-02): the owned-site note, the Telegram post, and the
second piece from the five — each on both live surfaces, all in §9.8. Days 3 onward still wait on
the domain — a day-3 changelog entry and a day-4 external post have nowhere durable to point
until `aimodeldashboard.com` resolves.

| Day | Do |
|---|---|
| 1 | One post to the owned site. Read the replies. Nothing else. **Done.** |
| 2 | One post to one external channel. Answer every comment for the rest of the week. **Done** (Telegram) |
| 3 | Fix whatever confused a reader. Publish the fix as a changelog entry. |
| 4 | The second external channel. One post, written for that channel. |
| 5 | Read the error log. Fix the top error. |
| 6 | The newsletter, to the list. One issue. |
| 7 | Close the community decision the votes chose, and publish what it chose. |
| 8 | Re-run the catalogue verification. Fix any fact that moved. |
| 9 | The second piece from the five. The audience voted for the topic. **Done** — `content-005` on the site and `content-008` on Telegram. The vote had not closed, so this was the piece the campaign already had ready, not a claim about what the audience wanted |
| 10 | Write down what you learned while it was fresh. It is the input to the next version. |

**What must not happen in those ten days:** a paid tier, an ad, a boost, a sponsorship, a creator
payment, a fake review, an undisclosed endorsement, a statistic that was not measured, a post
written as if it were a reader, or a channel that was not activated with its own approval,
zero-cost terms, provider limit and recorded rollback evidence.

### 9.9 What is implemented, and what is not — 2026-12-09

The machinery is built and proved; the campaign is two posts in. This is the honest split, so
nobody has to guess which of the two a given question is about.

**Built, deployed on the box, and proved by its own tests (149 checks):**

| | |
|---|---|
| Claims | 8 source-bound claims: exact wording, the source, the digest of the bytes read, the read time, an expiry, and a rollback target. A claim with a stale or missing source fails closed |
| Content | 8 prepared pieces, digest-addressed, each fact block matched to a claim's permitted wording, one variant per channel |
| The ledger | Append-only, hash-chained, **29 records**, chain verified, head `04b90bae…`, `actual_spend: 0.0`. A non-zero spend is refused at the ledger itself |
| Caps | The 120-post monthly ceiling and every channel's own rolling-7-day cap, reserved **before** the provider is called |
| Channels | `site` and `telegram` **activated** and used. Adapters for `dev`, `linkedin`, `bluesky`, `newsletter` and `podcast` exist and are proven in the suite, but those channels are **not activated** — the runtime refuses them until they are, with the owner's accounts and terms |
| Escalation | The owner's route bound and drilled; the co-founder deferral recorded with an end date; a 30-minute fallback timer; five event types; `escalation notify` for an operator |
| Rollback | `rollback <content-id> --reason`, the notes-directory boundary, proven on a live publication |
| The widget | Persistent, one vote per account or signed anonymous cookie, append-only vote evidence, public aggregate totals, editorial categories only, enforced server-side |
| The surfaces | `/notes`, `/notes/<id>`, `/notes/rss.xml`, `/growth-api/notes`, the per-note page, the RSS feed |
| The backups | The site database and the campaign state, offsite, proved by content hash and by a byte-for-byte read-back of the ledger and the notes |
| The status task | Hourly, as SYSTEM, appending to its own hash-chained evidence file. The chain is verified and its latest record is `ready: true` — its length grows every hour, so read the state rather than a number |
| **The site's own response layer** | One JSON writer, the right content type for every file, compression on every text response including the generated ones, and a `vary` header that names every reason it varies (§9.8a) |
| **The assistant's evidence graph** | Built, deployed on 2026-12-08, and used live. One tool joins the price ledger, gateway round trips, daily status snapshots and measured generations for one model or one gateway (§9.8d). A missing fact is `null`, never a zero; every fact carries its date and source; the result is a summary, because the provider's budget clips anything larger |
| **The box's own tasks** | Read and fixed on 2026-12-09 (§9.8e). The suite now passes **on the box** (151 files, 2,082 passed, 1 skipped), so the keeper's hourly baseline is green; backups keep a wall-clock cadence; one supervisor serves the site, and the log is 0.2MB instead of 117MB. The keeper's daily catalogue pass — dead since 2026-11-27 — can verify itself again |
| **The model finder** | Built on 2026-12-09. The catalogue's **Find** button asks what the model is for, what matters most and any constraint, and narrows the catalogue to the answer. It recommends nothing — it filters. The count it prints before the reader applies it is the number the grid shows afterwards, because the grid, the rail and the finder now share one filter implementation (`src/services/catalogFiltering.ts`) instead of three that had to be kept in step by hand. A real-browser layout check found two defects while it was being written: the dialog was positioned against the app shell's transform instead of the screen, so it landed a thousand pixels down the page, and its footer was pushed below the fold |
| **The known-models index** | Built on 2026-12-10, after the owner's decision to keep the uncallable models out of the catalogue and index them instead. `/known-models` names **18 rails** and **2,890 models** the price catalogues publish for hosts this site cannot call — Bedrock's region-qualified ids, Azure's deployment names, Replicate's versions, and the hosts whose compatible routes this site has no adapter for. Each rail carries its count, its reason and a sample of its rows with the published price and the day it was read. An index, not a dump: the full table belongs to the catalogues that publish it. None of it is a catalogue row, and no number on that page changes a number in the filter rail |
| **The Fireworks rail** | Added on 2026-12-10, the first of the adapters the owner's decision called for. Its chat route was probed directly — it answers 404 with *"Model not found, inaccessible, and/or not deployed"*, which is a route that parsed the request and then complained about the model — so the rail is real, this site can call it, and **382 models moved out of the index and into the catalogue**. The old belief, that the rail had "no OpenAI-compatible chat route this app speaks", was wrong, and the probe is what found it. The same pass corrected two more: Hyperbolic's inference endpoint is decommissioned (404), and Cerebras' price catalogue prices eight models its shared endpoint no longer serves |
| **The eleven other rails, probed** | Every remaining rail was probed the same way on 2026-12-10, and the index now states what each one is rather than guessing: Oracle and IBM answer in their own request formats, Databricks and Snowflake serve from per-deployment and per-account endpoints, Cloudflare's route is account-scoped, GitHub's host answers every path with `OK`, Inference APIs answers 500, W&B's host does not resolve, and Baseten's catalogue rows are deployment names. Two are worth doing: **Vercel AI Gateway**, whose model list is keyless and carries the gateway's own prices for 535 models (329 language models), and **Cerebras**, whose rail is live and whose two models a reader with a key reaches through discovery. The rest are not rails for this app at all |

**Not implemented, or not done — and why:**

| | |
|---|---|
| **Days 3–10 of the ten-day plan** | Not done. They are operator steps, not code, and most of them have nowhere durable to point until the domain resolves |
| **Publishing on a schedule** | **Not implemented.** The hourly task collects readiness; it does not publish. Every publication happens when an operator runs `publish`. The `scheduled_at` argument is the slot's timestamp for the cap windows, not a future queue — the post goes out immediately |
| **The decision → publication loop** | **Not implemented.** The widget collects votes; nothing turns a winning decision into a prepared, claim-bound piece. `closeDecision` names the highest vote, and there is no *close with no winner* route. Today that step is an operator action: read the widget, write the piece, prepare it, publish it |
| **A second external channel** | Blocked on the owner's accounts: `dev`, `bluesky`, `linkedin` and the newsletter all need credentials and zero-cost terms. `content-003` already has a `telegram` variant and can go today; `content-002` already has `dev` and `bluesky` variants that go the moment those channels are activated |
| **The newsletter** | Blocked on a list, consent and a webhook. The adapter exists |
| **Four of the five pieces** | **Published 2026-12-13.** `content-003` (TTFT), `content-004` (free tier), `content-005` (the gaps) and `content-006` (a day with no reading) are all live at `/notes/content-00{3,4,5,6}` (each HTTP 200), published to the owned `site` channel within the rolling 7-day cap. Diagnosed 2026-12-13: the CLI was **not** mis-wired — the original `prepared content is not an object` came from a `--state-dir` mangled by shell quoting, which made `read_json` see a missing file (its `None` default) and blame the content. `ContentPipeline.load()` on the box now says `prepared content '<id>' not found under <root> (check --state-dir)` instead; the GROW-01 suite still passes 149/149, and a real publish now answers honestly (`idempotent_replay` for an already-posted piece, the 3-post rolling cap error otherwise) |
| **The payment portal** | **Switched on, with test keys** (§9.8c), and the test-only rule is now **probed every 6 h**: `npm run verify:razorpay` (`scripts/check-razorpay-test-mode.mjs`, task `ModelPulseRazorpayProbe`) creates a ₹1 test order and exits 2 if live keys ever appear in `.env`, 3 if the test keys stop authenticating (e.g. after the dashboard's test-mode toggle is off and the account goes live) — verified `LastTaskResult=0` on the box 2026-12-13. Razorpay accepted the test pair, the webhook is registered and subscribed to `payment.authorized`, and the whole flow was proved on the box: a real order created through the site's own route, a wrongly-signed delivery refused, a correctly-signed one activating Pro. Checkout runs in **test mode** — nothing is charged — so the **live** key pair and the live KYC are still the owner's. The two defects that had to be fixed first are in §9.8a |
| **The keeper's PR backlog** | Cleared on 2026-12-09: #30 merged, #15/#28/#31/#32/#49 closed with the reasons in §9.8b. The later #141 was closed because its price-index half would delete the committed ledger; its test half landed as #143 with a scoped `fetch` stub |
| **The sign-in email** | `npm run verify:mail` reports the transport as a fact, and **on the box it is `smtp` — proven by delivery**: `--send gowrede@gmail.com` returned `{"delivered":true,"transport":"smtp"}` on 2026-12-13. No email domain is needed: Gmail SMTP signs with Gmail's own DKIM and is covered by gmail.com's SPF and DMARC, so deliverability is Google's problem rather than ours. (PR #160 ships the check script; before SMTP was configured the transport was `console`, which writes the code to the server log and locks the reader out — the UI says so rather than claiming an email was sent.) If the owner later wants mail from the site's own domain, that is the day `aimodeldashboard.com` exists and gets SPF/DKIM/DMARC records |
| **Analytics** | **Cloudflare Web Analytics**, chosen because it is free, **cookieless**, no personal data and aggregate-only — page views and referrers, never individuals, which is the site's own rule. It is injected at build time by `scripts/inject-analytics.mjs` **only** when `CLOUDFLARE_ANALYTICS_TOKEN` is set **and** `SITE_ORIGIN` is the production domain; the CSP allows the beacon's host only when a token is set. Until both are true, no third-party request leaves the reader's browser, which is what the privacy page already claims. It activates at the first build after the domain exists and a token is configured |
| **The offsite destination** | **Now a private GitHub repository**, `gowrede-bit/modelpulse-backups`, because every Google Drive path was a dead end: rclone's shared client retires in 2026, a desktop OAuth client dies in 7 days for a restricted scope in Testing, and a **service account cannot upload to a personal My Drive at all** (`storageQuotaExceeded`). A release asset is not git history, the project already has the credentials, and **nothing expires**. Measured on 2026-12-13: the push uploaded `modelpulse-2026-12-12T16-24-47-243Z.db` (2,158,592 bytes, 21 tables) to the release `offsite-2026-12-12`, read the asset back and matched the SHA-256. The scheduled task's `LastTaskResult` is **0**; the state file records `ok: true`, `verifiedRemote: true`, `clientId: github-token`. The Mac's Drive-desktop-app path stays as the second, independent copy |

**The one-line version:** every safety and evidence mechanism the campaign promised is built and
proved; what is missing is reach — the domain, the channel accounts, and the hands to press
publish — not machinery.

---

*Written 2026-10-21. Update it when the product changes — a launch kit that describes the
old product is worse than none.*
