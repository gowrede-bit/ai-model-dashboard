# Running AI Model Pulse on the Windows PC

The site is served from one always-on Windows machine. It is reached two ways:

- **privately, over Tailscale** — this is how it has been used so far, and it still works;
- **publicly, over a Cloudflare Tunnel** — the route being set up for launch. No port is forwarded
  and no public IP is needed, because `cloudflared` connects *out* to Cloudflare's edge.

```
Tailscale (private)   other devices --> sapthagiri.tail8fb3df.ts.net --+
                                                                       |
Cloudflare (public)   aimodeldashboard.com --> cloudflared --> 127.0.0.1:4173
                                                                       |
                                                          node server/index.mjs
                                                                       |
                                                               C:\modelpulse\dist
```

## The box is the only long-lived host

The owner's Mac is available **only until 2027-03-31**. It may be used to
build, review and test; it is not a production host, not a scheduler and not
a place where site state lives. The Windows box (`SAPTHAGIRI`) runs the
origin, the account database, the vote evidence and every scheduled job.

Two consequences for this repository:

- **The community decision widget and its `/community-api/*` service exist
  only on the box's Node server.** The SITE-02 static Cloudflare Pages
  fallback is a separate five-file read-only artifact and does not serve
  them, so a Pages-only deployment is not a voting deployment. See
  [`COMMUNITY-DECISION.md`](COMMUNITY-DECISION.md).
- **The box's checkout must be at the repository's `main` for the widget to
  exist there.** The box's site tree is a git checkout (`C:\modelpulse`), so a
  merged widget arrives with `git fetch` + `git pull --ff-only`, a rebuild and
  a restart of the `ModelPulseSite` scheduled task. A failed build or a failed
  start is a rollback, not a retry loop.

## What is installed

| Thing | Where | Purpose |
|---|---|---|
| Node 22 | `C:\Program Files\nodejs` | Runs the server and the collection scripts |
| Git | `C:\Program Files\Git` | Pulls the repository |
| Tailscale | `C:\Program Files\Tailscale` | The private route in, and the route out to GitHub |
| OpenSSH Server | Windows capability, automatic | Remote administration from the owner's Mac |
| cloudflared | `C:\modelpulse\bin\cloudflared.exe` | The public route in, once the tunnel is created |
| Repository | `C:\modelpulse` | The clone the server and the collector share |
| Price ledger | `C:\jarv\jarvis\data\price_history.db` | Read-only, 1.4 GB, served through `/api/price-history` |

## The three moving parts

**1. The site server** — `scripts\serve-site.ps1`

A supervisor, not a one-shot. It binds `127.0.0.1:4173`, restarts the server if it exits, and
logs everything to `.workbuddy-ai\logs\site.log`. Bound to loopback on purpose: Tailscale's
`serve` proxy and the Cloudflare Tunnel are the only ways in, so the site is not exposed to the
LAN either.

`npm run serve:public` cannot be used here — it writes `HOST=0.0.0.0 PORT=4173 node ...`, which
cmd cannot parse.

The script also sets **`LEDGER_DB=C:\jarv\jarvis\data\price_history.db`**. On this box the two
repos are not siblings (the site is `C:\modelpulse`, the ledger is `C:\jarv\jarvis`), so the
server's development default does not resolve. If the ledger is missing the routes answer
`503 ledger_unavailable` and every other page keeps working.

It also points **`NODE_EXTRA_CA_CERTS` at `certs\kaspersky-root.pem`**, if that file exists.
Kaspersky intercepts TLS on this box and installs its own root into the Windows store; Node uses
its own CA bundle, so without this every `fetch()` the server makes fails with
`SELF_SIGNED_CERT_IN_CHAIN` while `curl` (the Windows store) keeps working. That is how the
assistant's provider calls die, and it looks like a network outage rather than a certificate
problem. The exported root is committed in `certs\` — a certificate, not a key — so a rebuilt box
gets it back. To re-export it from this machine:

```powershell
# Certificates (Local Computer) → Intermediate Certification Stores → Certificates
#   → "Kaspersky Anti-Virus Personal Root Certificate"
#   → All Tasks → Export → Base-64 encoded X.509 (.CER) → save as .pem
certutil -exportpfx -user   # not needed for a root; the .cer is enough, renamed .pem
```

If the file is absent the supervisor starts anyway and says nothing about it — a machine without
Kaspersky has no such root to trust.

Restarting it after a `.env` change — **use the script, not `Start-Process`**:

```powershell
C:\modelpulse\scripts\restart-site.bat
```

A `Start-Process` or `start` child of an SSH session dies with the session. `restart-site.bat`
starts the supervisor through WMI (`Win32_Process.Create`), so it outlives the connection. The
server reads `.env` once, at boot, which is why a restart is required after editing it.

**2. Reaching it** — Tailscale now, Cloudflare at launch

```powershell
tailscale serve --bg 4173        # https://sapthagiri.tail8fb3df.ts.net, tailnet only
tailscale serve status
tailscale serve --https=443 off  # stop
```

The public route is a Cloudflare Tunnel. The binary is already on the box; what is missing is the
tunnel itself, which needs the owner's Cloudflare account:

```powershell
# as Administrator, once the tunnel exists in the dashboard:
C:\modelpulse\scripts\start-tunnel.bat <TUNNEL-TOKEN>
```

That installs a **Windows service** (`Cloudflared`), which starts on boot without a login. The
dashboard steps — creating the tunnel and pointing `aimodeldashboard.com` at
`http://127.0.0.1:4173` — are in the header of `scripts\start-tunnel.bat`. The command-line
alternative is `cloudflare-tunnel-config.yml`.

`tailscale funnel` is the public counterpart of `tailscale serve`. **It is switched on on this
box today** and it is what makes the site publicly reachable while the domain route waits for
the owner's Cloudflare account:

```
https://sapthagiri.tail8fb3df.ts.net  →  http://127.0.0.1:4173
```

`tailscale funnel status` on the box shows that mapping, and the URL answers `200` from
outside the tailnet (a third-party fetch of it returned the real page). It costs nothing and
needs no owner account, so it was the only public route available before the domain exists.

One public route is still the rule. When the Cloudflare tunnel with `aimodeldashboard.com` in
front of it exists, turn this one off so there is a single route:

```
tailscale funnel --https=443 off
```

No script in this repository switches Funnel on or off; it was turned on by hand on the box, so
it has to be checked — and turned off — by hand too.

### When the box comes back (2026-12-05, measured)

The box went **offline** at 06:36 UTC on 2026-12-05 and the public route stopped answering. The
diagnosis, because the next time this happens it should take a minute rather than an hour:

| Check | What it said |
|---|---|
| `curl https://sapthagiri.tail8fb3df.ts.net/` | no answer — a timeout, not a 502 |
| A third-party fetch of the same URL (allorigins, codetabs) | **522** — connection timed out, so it is the **box** that is gone, not one route |
| `tailscale status` | `sapthagiri … offline, last seen 06:36:09 UTC`, `tx` rising and `rx 0` |
| `tailscale ping sapthagiri` | timed out |
| The public internet from the owner's Mac | **fine** — so it is not the network the Mac is on |
| `dig sapthagiri.tail8fb3df.ts.net` | still resolves to `100.70.224.7`, because the name is a CNAME into the tailnet and DNS does not know the machine is off |

**So "the site is down" here means "the box is down", and the box needs power and a network.**
Nothing on the Mac, and nothing in this repository, can bring it back: it is a machine, not a
process.

**What comes back by itself, and what does not.** The site server, the tunnel, the scheduled
tasks and the offsite push are all **on the box**, so they come back when the box does. But:

- **The Funnel was turned on by hand**, and `tailscale funnel` is not a Windows service. So
  after a reboot it has to be switched on again by hand:
  `tailscale funnel --https=443 on --bg`.
- **The SITE-02 static fallback cannot take over**: its workflow is blocked until the owner
  configures `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. It builds and verifies, and
  the verified artifact is retained for 90 days, but **no deployment is attempted** — so
  today the box is the only thing serving the site.
- **The production watchdog now sees it.** It used to stay quiet, because
  `ops/launch-state.json` said `live: false` and the watchdog skipped itself entirely — so
  the one check that runs *outside* the machine was the one check that could not see the
  machine had gone. It now checks the **Funnel route on every run** (the route a reader is
  actually on) and the **domain** once the domain exists. Against this outage it opened
  **issue #114**, labelled `watchdog`, which is the alert the owner gets by email.

**The order to bring it back.** Power the box on; check `tailscale status` shows it online;
switch the Funnel on again (`tailscale funnel --https=443 on --bg`); check
`curl http://127.0.0.1:4173/api/health` answers 200; check the public route answers; then
confirm `ModelPulseSite`, `ModelPulseOffsiteBackup`, `ModelPulse prices` and `JarvisGrowthStatus`
all report `Last Result 0`.

**It came back at 12:03 UTC, and the recovery was measured.** The public route answered 200
again, and the merged tree was deployed at 17:34 IST (12:04 UTC). The live account menu lays out
at 1440, 1024, 768 and 390 px; **the filter rail's headings** — `STATUS` and `LIFECYCLE` beside
their long metas — were measured at 1440, 1200, 1024, 961 and 390 px (the last in the phone
filter sheet) and no label touches its meta; the 213-page brand crawl found no retired name; the
live audit's 21 routes all answer with the right content type, compression and security headers;
and the watchdog **closed issue #114** at 12:52 UTC on its next passing run.

**The rail-heading fix was deployed at 19:04 IST (13:34 UTC).** The box fast-forwarded to
`50deab5` and rebuilt the private origin. `verify:rail-heading` had failed against the pre-fix
live build at every width — the label/meta gap was 0–0.4px — and passes after the deploy at
1440, 1200, 1024, 961 and 390 px. The account-menu check, the 21-route live audit and the
213-page brand crawl are green on the same tree.

**The status-count fix was deployed at 19:37 IST (14:07 UTC).** The box fast-forwarded to
`2ea506d` (site PR #123) and rebuilt the private origin. The three status rows and the new
`Status unknown` row now partition the visible catalogue — **611 = 551 + 3 + 57** at the moment of
measurement, while the probes were still landing — and clicking each row returned exactly that
many models. The heading's numerator and the `Only operational` row are the same number
("551 of 591 models with an observed status currently report operational"), so the page no longer
claims a status it has not measured. `verify:rail-heading`, the 21-route live audit and the
213-page brand crawl are green on the same tree; the campaign ledger is unchanged at **29 records**
with `actual_spend: 0.0`, the status chain is `ok` across 246 records, the GROW-01 suite is
**149 checks / 0 failed**, the offsite copy is `verifiedRemote: true`, and all three scheduled
tasks report `Last Result 0`.

**The keyed-catalogue note was deployed at 21:01 IST (15:31 UTC).** The box fast-forwarded to
`cee600a` (site PR #125) and rebuilt the private origin. The owner had reported `All providers
688` in Chrome against `611` in Safari; the live site reproduces it exactly — **611 models with no
keys, 688 with them**, the difference being the 77 models the keys unlocked (Google AI Studio
2 → 42, OpenAI 3 → 89, GroqCloud 2 → 11). The rail now carries **"77 models listed by the
gateways your keys unlock"**, and the "All providers" chip's tooltip reads *688 models — 611 in
the public catalogue, 77 from the gateways your keys unlock*; a browser with no keys shows neither.
The status rows still partition the catalogue on the same build (**611 = 109 + 1 + 501** at the
moment of measurement, each row returning exactly its count). `verify:rail-heading` and
`verify:account-menu` are green at every width, the note was measured inside the 390px phone
sheet (239px wide, two lines, no horizontal scroll), the 21-route live audit and the 213-page
brand crawl are clean, and the campaign ledger is unchanged at **29 records** with
`actual_spend: 0.0`, the GROW-01 suite is **149 checks / 0 failed**, the offsite copy is
`verifiedRemote: true`, and all three scheduled tasks report `Last Result 0`.

**The boot now waits for the catalogue.** Site PR #127 (`dd04e51`) raised the boot ceiling from
1100ms to 5000ms, so the app appears with the catalogue it is going to show instead of the
half-merged one: measured live, the catalogue goes 104 models (committed) → 369 (registry merge,
+0.5s) → **605** (provider discovery, +3s), and the boot screen now clears at ~3.8s already showing
605. If a provider's list is slow or blocked, the rail carries *"catalogue still loading — these
totals are not final yet"*. The registry read revalidates (`cache: 'no-cache'`) because
OpenRouter's `stale-while-revalidate=3600` let one browser show an hour-old model list and another
show the current one. PR #128 gave the two layout checks 60 seconds to wait for the app instead of
30 — the live route answered a single `/app` in 0.5s once and 42s the next time while the box was
busy with its own probe sweep, and the shorter wait reported layout defects that were not there.
Both checks are green against the live site at every width on the same tree.

**The thousand-model catalogue was deployed at 19:35 IST (14:05 UTC) on 2026-12-07.** Site PR
#130 (`bd6e0c6`) added the catalogue rows: `npm run build:catalogue` drafts them from the
committed snapshots into `public/catalogue.json` — **1,269 listings, 774 models, 2.7MB of JSON,
113KB compressed** — and the app fetches that file during boot, before the live registry and
provider lists, so the live readings enrich the committed rows. The live catalogue now shows
**957 models and 1,653 provider listings**, up from 605. The status rows still partition it (957 =
144 operational + 0 outages + 813 unknown at the moment of measurement). `verify:rail-heading` and
`verify:account-menu` are green at every width, the 21-route live audit and the 213-page brand
crawl are clean, and the campaign ledger is unchanged at **29 records** with `actual_spend: 0.0`.

Two operational notes from that deploy. **The catalogue file is generated, not committed** — it is
derived from the committed snapshots, so it is rebuilt on every build and every daily collection,
and it never enters the history. And **the reference-price fetcher now keeps the last reading when
a catalogue does not answer**: models.dev failed to answer once during this work, and the old
behaviour was to write a snapshot with that catalogue's 77 entries missing — which reads as "these
prices were withdrawn" when it means "the network blinked". The prior readings now stand with
their own day, and only the gaps are filled.

**The catalogue rows were made known and measured on 2026-12-07 (site PR #132, `0b55f6a`).** The
rail had been counting a model as **Status unknown** while its own card read *"Operational ·
reported by the official status feed"* — the lifecycle gate in `familyIsOperational` demanded
`active` or `preview`, so an observed status could not count on a row whose facts were unverified.
The publisher's verdict (retired, deprecated) still wins; nothing else does. Three changes shipped:

1. The count agrees with the cards.
2. A listing a gateway or provider published on its own endpoint today is a **current choice** on
   that rail — the same lifecycle the live row for that listing carries — with the reading's date
   as `lastVerified`. The build now prerenders **125 model pages and 379 sitemap URLs** (was 116 and
   196), and `providerAlternatives` counts by the **serving** gateway, the way the rail's chips
   always have.
3. **The server's verdict reaches the browser.** `/api/telemetry/history` now publishes the latest
   recorded state of each of the 47 gateways the box probes, and the browser applies it — naming
   the server and the day, so it is never read as the reader's own live probe. A gateway that did
   not answer contributes nothing: a timeout is not evidence of an outage.

**Measured on the live site after the deploy: 956 models = 952 operational + 2 faults + 2 never
observed** (before: 295 / 2 / 660). The layout checks are green at every width, the 21-route live
audit and the 396-page brand crawl are clean, and the campaign ledger is unchanged at **29 records**
with `actual_spend: 0.0`.

**The rail's sections were made to add up on 2026-12-08 (site PRs #134 and #135).** The Capability
section listed three chips while the catalogue held six categories, so 136 models were in no row
and the numbers could not add up; the "All free" chip counted a model twice when it was free on
two gateways and swept in the models whose tier is *not published* (48 shown against 28 shown by
the click). Now every chip counts what its click shows, every category the catalogue holds has a
chip, and the two sections that cannot sum — provider and free tier — say so under the heading.
**Measured on the live site: capability 955 = 22 + 43 + 756 + 103 + 30 + 1; status 955 = 951 + 2 +
2; free tiers 20 + 4 + 5 = 29 = "All free".** Suite **2,045 passed**, layout checks green at
every width, the 21-route live audit and the 396-page brand crawl clean, and the campaign ledger
unchanged at **29 records** with `actual_spend: 0.0`.

One checklist item needs a correction. `ModelPulseSite` is **not a one-shot task**: its action is
`serve-site.ps1`, the supervisor that runs until it is stopped. Its `Last Result` is therefore
`-1` after any deliberate restart, and that is exactly what a deploy does — `restart-site.bat`
starts the same supervisor through WMI, so the running process is not a child of the task. The
three one-shot tasks — offsite backup, prices and growth status — reported `0` on the recovery
run. For the site, the evidence is the listener and `/api/health`, not the task result.

**The offsite copy recovered by itself.** The 06:51 push had failed because the box had no
network — rclone could not reach Google's token endpoint. The 18:17 run succeeded: the site
database is `integrity: ok`, 21 tables, 1,404,928 bytes; the campaign copy is **51 files /
446,625 bytes**, `verifiedRemote: true`, with the same six refusals by design (the ledger, the
contacts, the credentials, the emergency receipt and two lock files).

**What is not lost.** The source is on GitHub. The site's database and the campaign state are in
Google Drive, with the offsite restore drill proving a copy can be fetched and restored. The
notes, the claims registry and the prepared content are in that copy too. The **campaign ledger**
is the one exception — it carries the Telegram token in one historical record, so it was refused
by the copy's own rule and stays on the box's disk. If that disk is lost, the append-only record
of what was published goes with it; the head anchor and everything else are in Drive.

**3. The daily collection** — `scripts\price-chain.ps1`

Collects the four stores, **rebuilds the site**, commits and pushes. The rebuild is what makes
today's prices visible — the server reads `dist/` per request, so no restart is needed.

The rebuild also regenerates the **price index** from the ledger. `npm run build` runs
`build:price-index`, which opens `LEDGER_DB` **read-only** and attaches the five-year movement
block to `/price-index`. `deploy.bat` sets the same variable, so the deployed page carries it. On
a machine without the ledger the block is simply absent and the build still succeeds.

## SITE-02 — the static fallback that does not live on this box

SITE-02 is a second, static publication of committed catalogue and price evidence. It is built
with:

```powershell
cd C:\modelpulse
npm run build:site02-fallback
npm run verify:site02-fallback
```

It writes only `dist-site02`, never the React build in `dist` and never the Node server. The five
files are `index.html`, `404.html`, `robots.txt`, `_headers` and an audit-only `manifest.json`.
Only `/` is a published route; every application-style path must return 404. The canonical URL
is still `https://aimodeldashboard.com/price-index`, and the fallback is `noindex`.

The GitHub workflow uses Node 24, so this box’s Node version does not change the fallback build.
The workflow verifies pull requests. A push to `main`, its four-hour schedule and a manual
dispatch from `main` publish the retained, verified files to Cloudflare Pages with Wrangler and
then check the published root and every configured 404 route remotely.

### The dates in the fallback are not interchangeable

| Date | What it means |
|---|---|
| `lastVerified` | The last recorded check of that catalogue row. No date means **Unverified / No recorded check** |
| `pricing.source.readAt` | The day that price page was read |
| `CATALOGUE_CHECK.checkedAt` | The catalogue maintenance pass; it does not verify rows individually |
| Intake `generatedAt` / `seenAt` | The intake generation / that registry reading |
| Price-index `generatedAt` | The committed projection date |
| Ledger `asOf` | The ledger’s last observation date |
| Registry, provider and reference snapshot dates | Their own source-reading dates |
| `artifactBuiltAt` | Only when the static files were assembled; it is not a source date |
| `sourceRevision` / `sourceFingerprint` | The committed revision and source-evidence digest; not a reading date |

An absent price is **Not published**, never `$0`. A published zero remains zero. Every priced
row has an HTTPS source URL and that source’s read date, or the build fails. The fallback build
does not rebuild the price index and does not fetch a live source. It publishes row-level prices
with each row’s own HTTPS source/read date, and the ledger’s `asOf` boundary only—no unsourced
aggregate median, movement rows, series, trends or ledger history.

The fallback build refuses a dirty worktree. A local dirty preview must set
`SITE02_ALLOW_DIRTY=1` and is marked `sourceDirty: true`; it is not suitable for publication.
GitHub Actions requires a clean checkout and `sourceRevision === GITHUB_SHA`. The manifest’s
source fingerprint covers the generator scripts as well as the source evidence.

### Publishing, retention and rollback

`.github/workflows/site02-fallback.yml` retains each verified artifact for **90 days** in GitHub
Actions. The same artifact is published with `CLOUDFLARE_ACCOUNT_ID` and
`CLOUDFLARE_API_TOKEN`; neither value belongs in this repository.

Rollback is deliberate. Download the last known-good retained artifact and deploy that directory
again with Wrangler, then run the remote check. The workflow does not restore an earlier
deployment by itself. Cloudflare Pages’ own deployment retention follows the account setting, so
the GitHub artifact is the portable rollback input with a stated 90-day life.

### Box-off drill

Run this drill after the Pages account setup is complete and whenever the fallback route changes:

1. Publish from `main` and confirm the Pages root passes the workflow’s remote check. Record the
   `manifest.json` SHA-256 and every source date.
2. Stop the Windows site supervisor, or power off/disconnect this box. Record `boxOffAt` in UTC.
   Do not change the Pages deployment during the drill.
3. From another machine, confirm the primary origin fails, then request the configured Pages root.
   It must return **200** with the dated catalogue and price evidence. Record
   `fallbackReadableAt` in UTC and calculate `continuityRtoMinutes`.
4. Request every route listed in `ops/site-02-fallback.json`. Each must return **404**, not the
   root page. Request `/robots.txt`; it must contain `Disallow: /`.
5. Compare the fallback’s source dates, catalogue values and manifest hash with step 1. They must
   not change merely because the box was switched off.
6. Restore the box and run `scripts\restart-site.bat`; confirm the normal site answers on
   `127.0.0.1:4173` again.
7. Separately rehearse restoration of a retained last-known-good artifact and require the whole
   restore to finish within **240 minutes**. Store the timestamps, HTTP results, manifest hash,
   source revision and RTO in `ops/site-02-drills/`.

The drill proves that the fallback does not depend on this box. It does not claim that the normal
application is available while the box is off.

### Account blockers

The fallback cannot be published until the owner completes these Cloudflare steps. Until both
secrets are present, the workflow emits an explicit publication-blocked notice, skips the deploy
and remote check, and retains the verified artifact; that skipped run is not a publication.

- create the Pages project named `modelpulse-site02-fallback` (the repository does not create
  Cloudflare resources);
- put the account id in the GitHub secret `CLOUDFLARE_ACCOUNT_ID`;
- put a narrowly scoped API token with permission to deploy Pages in the GitHub secret
  `CLOUDFLARE_API_TOKEN`;
- confirm the expected `modelpulse-site02-fallback.pages.dev` hostname. If Cloudflare assigns a
  different one, update the non-secret `ops/site-02-fallback.json` before publishing.

A custom hostname is optional for the drill; the `pages.dev` route is enough to prove the
box-off behaviour. The canonical URL still points at the primary price-index route and does not
become the fallback hostname.

## Credentials on this box

Two files, both gitignored, both copied deliberately from the owner's Mac:

- **`.env`** — SMTP (`smtp.gmail.com:587`, so sign-in codes reach real visitors), Google and
  GitHub OAuth (with the redirect URIs pointed at `https://aimodeldashboard.com`),
  `SITE_NAME`, and **Razorpay** (the owner's **test** key pair plus a webhook signing secret,
  written by `npm run billing:enable` on 2026-12-05 — see the launch kit's §9.8c).

  The Razorpay keys are **test** keys, so checkout runs in test mode and nothing is charged.
  That is the right state while the live KYC is outstanding, but it is **not** the state a
  published site should stay in: a test checkout looks real, grants Pro for free, and makes
  the site claim a payment system it does not have. Swapping in the live pair is one command
  and a restart — `npm run billing:enable -- --keys <file> --webhook-url
  https://aimodeldashboard.com/auth-api/billing/webhook` — and the **webhook URL has to be
  re-registered too**, because it is the address Razorpay will call back on.
- **`.modelpulse-keys.json`** — the machine vault, five provider keys (openrouter, google,
  openai, anthropic, groq). It is what turns the assistant on and what the measurement service
  spends.

The server banner at boot is the quickest way to confirm both were read:

```
  ➜  5 key(s) in the machine vault: openrouter, google, openai, anthropic, groq
  ➜  code delivery: smtp (smtp.gmail.com:587)
  ➜  Google sign-in: on
  ➜  GitHub sign-in: on
  Assistant
  ➜  groq / qwen/qwen3.8-27b (override with ASSISTANT_MODEL)
```

**OAuth still needs one manual step** in each provider's console, and it is now
**two lines** because the site is reachable on two addresses — the published
domain and the interim Tailscale Funnel route. Google and GitHub accept a
redirect URI only when it is **exactly** registered, so each address needs its
own entry:

| Provider | Console | Add these redirect URIs |
|---|---|---|
| Google | *APIs & Services → Credentials → your OAuth client (Web application) → Authorized redirect URIs* | `https://aimodeldashboard.com/auth-api/google/callback` and `https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback` |
| GitHub | *Settings → Developer settings → OAuth Apps → your app → Authorization callback URL* | `https://aimodeldashboard.com/auth-api/github/callback` and `https://sapthagiri.tail8fb3df.ts.net/auth-api/github/callback` |

The server now sends the callback of **the address the reader is actually on**
(the request's own origin, or one the operator allow-listed), so the entry that
matters for today's testing is the second one. Until it is added, Google
answers `400 redirect_uri_mismatch` and GitHub answers with its own refusal —
and the sign-in dialog says so *before* the reader leaves, naming the exact
address to register.

**One more Google-specific step:** if the OAuth app is still in **Testing**
status, only listed **test users** may sign in. The owner's own address must be
on that list, or Google answers `403 access_denied` even with the redirect URI
correct. In *Google Auth Platform → Audience → Test users*, add the address you
want to sign in with.

**Email-code sign-in needs none of this.** It is the default tab in the
dialog, SMTP is configured on the box, and a code reaches a real inbox. It is
the path to use while the domain does not exist.

**Proved on the box, 2026-11-27.** After the fix, the live site answers
`GET /auth-api/google/start` on the public route with
`redirectUri: https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback`,
`origin: https://sapthagiri.tail8fb3df.ts.net` and
`canonicalOrigin: https://aimodeldashboard.com` — so the consent request now
carries the callback of the address the reader is actually on, and the dialog
knows it is a test address. `POST /auth-api/code` for the owner's address
answered `{"ok":true,"delivery":"smtp"}` from the public route, so a real
inbox received a real sign-in code.

**What the Google console actually has, measured 2026-11-27.** Asking Google
itself — one authorize request per candidate, no sign-in — gives the verdict
without guessing:

| Redirect URI | Google's answer |
|---|---|
| `http://localhost:4173/auth-api/google/callback` | **accepted** — Google went on to the sign-in page |
| `https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback` | `redirect_uri_mismatch` |
| `https://aimodeldashboard.com/auth-api/google/callback` | `redirect_uri_mismatch` |
| `http://127.0.0.1:4173/auth-api/google/callback` | `redirect_uri_mismatch` |

So the console has **one** registered callback: the local development one.
Every other address needs its own line, and until it is there Google answers
`400 redirect_uri_mismatch` — which is the error the owner saw.

**Resolved 2026-11-28: a new web client, and the old one abandoned.** The
client that owned that single localhost line belongs to project
**983941660926**, which is not one of the projects the owner's console shows
(the `jarv` project is **347936230089** — its service account is
`…@347936230089.iam.gserviceaccount.com` — and *Default Gemini Project* holds
no clients). Rather than keep hunting for a project that may hold a
**Desktop** client, which can never accept an `https://` callback at all, the
owner created a **Web application** client in `jarv`:

| | |
|---|---|
| client id | `347936230089-hka05n3m21lpplm05aj4qjriv628d43d.apps.googleusercontent.com` |
| project | `347936230089` |
| type | Web application |
| redirect URIs | `https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback`, `http://localhost:4173/auth-api/google/callback`, `https://aimodeldashboard.com/auth-api/google/callback` |
| JS origin | `https://sapthagiri.tail8fb3df.ts.net` |

It was written into `C:\modelpulse\.env` by
`node scripts/set-google-oauth-client.mjs --json <client_secret.json>
--redirect https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback`
(a `.env.bak` kept, the id printed masked and the secret's length only — the
secret appeared in no terminal, log or chat), the site was restarted, and the
live route then answered:

```
GET https://sapthagiri.tail8fb3df.ts.net/auth-api/google/start
registered: true | registeredReason: ok
projectNumber: 347936230089
redirectUri: https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback
canonicalOrigin: https://sapthagiri.tail8fb3df.ts.net
```

Following that authorize URL without cookies lands on Google's **sign-in
page** — not an error page — so the request is accepted as far as Google can
judge before an account is chosen. The old client in project `983941660926`
is unused now and can be deleted wherever it lives; nothing on the box refers
to it.

**The site now asks Google before it sends anyone there.** The start route
probes the provider (one request per callback per ten minutes, cached) and
reports `registered: true | false | null`. When Google says the callback is
not registered, the dialog **does not navigate**: one note under the buttons
names the address to add, per provider, and points at the email code, which
needs no console at all. A provider that cannot be asked is reported as `null`
— unknown, never broken — so a slow or unreachable Google never disables a
working button.

GitHub cannot be probed this way (its authorize endpoint answers the same page
whether the callback is registered or not), so its button stays enabled and
the note names its callback for the owner to add. If GitHub refuses the
callback, the reader comes back to the dialog with GitHub's own reason.

To check a candidate yourself, without a browser:

```
curl -sS -o /dev/null -D - \
  "https://accounts.google.com/o/oauth2/v2/auth?client_id=347936230089-hka05n3m21lpplm05aj4qjriv628d43d.apps.googleusercontent.com&redirect_uri=<URL-ENCODED-CALLBACK>&response_type=code&scope=openid+email+profile&state=probe" \
  | grep -i "^location"
```

A location that mentions `signin/oauth/error` means the callback is **not**
registered; a location to the sign-in page means it **is**.

**The old client was alive — that is why the new one replaced it, not fixed it.**
Asking Google's **token** endpoint with the box's own client id and secret
(from the box, so the secret never left it) answered
`invalid_grant: Malformed auth code` — the code was the fake one, the client
was accepted. A deleted or wrong client would answer `invalid_client`
instead. So that pair was correct and usable; the block was only the redirect
URI list, and the client's **type** was the open question. This is the check
to run before blaming Google for an `invalid_client` that is really a typing
error.

**Where the client lives.** A Google client id starts with the project number,
so this client belongs to project **983941660926**. A console that says *No
OAuth clients to display* is usually showing a different project, or a
different Google account, than the one that owns the client. Switch to the
project whose **number** is `983941660926` (or sign in as the account that
created it). In the newer console the clients live under **Google Auth
Platform → Clients** rather than *APIs & Services → Credentials*. The
sign-in dialog names the project number for exactly this reason.

The project picker lists project **ids**, not numbers (`gen-lang-client-…`),
so the number is not visible there. Open the project and read **Project
number** off its settings page, or just look for a client id starting with
`983941660926-` in each candidate project.

### If the client is a Desktop app, it can never work on a public address

Open the client and read its **Application type**. It matters:

- **Web application** — it can accept `https://` callbacks. Add
  `https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback` to
  *Authorized redirect URIs* and it works. Nothing else changes.
- **Desktop app** — Google refuses every redirect URI that is not
  `http://localhost`, so **adding the https URI to it changes nothing**. The
  fix is a new **Web application** client in the project you have open, with
  both URIs registered.

To replace the client on the box without a typo and without the secret ever
appearing in a terminal, download the console's `client_secret_….json` and run:

```
node scripts/set-google-oauth-client.mjs --json path/to/client_secret.json --redirect https://sapthagiri.tail8fb3df.ts.net/auth-api/google/callback
```

It writes `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI`
into the machine's `.env`, keeps a `.env.bak`, and prints the client id
masked and the secret's **length** — never the secret. The server reads
`.env` at boot, so restart it afterwards (`scripts\restart-site.bat`), and
then check the sign-in dialog: the probe flips to "registered" on its own.

(Transcribing the pair from a screenshot is how this went wrong once already:
a lost character made Google answer `invalid_client: The OAuth client was not
found`. Read the downloaded JSON, never a screenshot of it.)

### Proving mail works before anyone signs up

```powershell
cd C:\modelpulse
node scripts/test-mail.mjs --to you@example.com
```

It hands one real message to the configured SMTP server and prints the transport it used. With no
`--to` it sends to `SMTP_TEST_TO`, or to the address the site sends from, so a box with only a
`.env` can run it unattended. The check proves the handoff, not the inbox: confirm the message
lands, and is not in spam, from a real mailbox.

Today the box sends as `aimodeldashboardpluse@gmail.com` through Gmail's SMTP. That works, and it
means Gmail's SPF and DKIM sign the message — not the domain's. If the sending address later moves
onto `aimodeldashboard.com`, the DNS records below stop being optional: with Gmail the domain
address has to be an alias on that account, the SPF record needs `include:_spf.google.com`, and
Google signs DKIM for the domain only once that alias exists.

## Private beta, then public

`deploy.bat` builds with `SITE_ORIGIN=https://aimodeldashboard.com` and `SITE_NOINDEX=true`, so
every page is `noindex,nofollow` and `robots.txt` is `Disallow: /`. Launch day is one variable:

```powershell
set MODELPULSE_NOINDEX=false
deploy.bat
```

Then submit `https://aimodeldashboard.com/sitemap.xml` to Google and Bing.

The two kinds of build have **opposite contracts** with `robots.txt`, and `scripts/check-deploy-origin.mjs`
checks the right one for each: a public build must name its sitemap, a private build must
disallow everything. It used to check the public rule against both, which refused a correct beta
deployment.

The server also reads the tag out of the artefact it is serving (`dist/index.html`) rather than
from a second environment variable, so `/status` and its feed — the only pages it renders itself
instead of serving a prerendered file — can never disagree with the build.

## Surviving a reboot

`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\modelpulse-site.cmd` starts the
supervisor when the admin user logs in.

Two consequences to know:

- **The site is down after a reboot until someone logs in**, even though the tunnel service is
  already up. If that becomes unacceptable, the fix is a service wrapper (NSSM) or a scheduled
  task that runs `serve-site.ps1` at startup.
- Scheduled tasks already exist and run without a login: `\JarvisDaemons`, `\JarvisServer`, and
  `\ModelPulse prices` (the six-hourly collection).

## Checking it is alive

```powershell
Get-Content C:\modelpulse\.workbuddy-ai\logs\site.log -Tail 20
(Invoke-WebRequest http://127.0.0.1:4173/api/health -UseBasicParsing).Content
tailscale serve status
C:\modelpulse\bin\cloudflared.exe tunnel info modelpulse
```

From another machine on the tailnet: `https://sapthagiri.tail8fb3df.ts.net/`.
Once the tunnel is up, from anywhere: `https://aimodeldashboard.com/price-index`.

Useful endpoints, all public on a published host:

| Path | What it answers |
|---|---|
| `/api/health` | Service name, version, which providers have keys |
| `/api/price-history/<id>` | One model's dated ledger series, gaps named |
| `/api/price-history` | Coverage over the whole catalogue |
| `/api/telemetry/history` | The gateway round trips the server has measured, newest last |
| `/status` | Provider gateway measurements, six-hourly |
| `/price-index` | Registry figures plus the ledger block |

## The gateway round-trip history (2026-11-28)

**The problem it solves.** The dashboard's chart used to open on one point — "1 reading · too few
to summarise" — because the live sweep's readings lived only in the browser that took them. The
server was always on and was already probing the same gateways every six hours for `/status`; it
just was not writing the readings down.

**What is stored.** One row per gateway per round, in `gateway_rtt_samples` in the same
`server\data\modelpulse.db` as the accounts:

| Column | Meaning |
|---|---|
| `gateway_id` | the provider the gateway belongs to (`openrouter`, `openai`, …) |
| `at` | ISO-8601 instant, UTC — the primary key with `gateway_id`, so a retried round cannot double a point |
| `latency_ms` | the completed round trip, always `> 0` |
| `http_code` | the status read, or null when it could not be read |
| `verified` | 1 when `http_code` was really read |
| `source` | `server_round`, or `snapshot_seed` for the days seeded from the daily snapshots |

A probe that never completed a round trip stores **nothing** — the time taken to fail is not a
round trip, and storing it would put a fake low-latency point on every chart.

**The rules.** Append-only (a trigger rejects `UPDATE`), aged out after 30 days, seeded from
`provider_snapshots` on boot so the days already measured are on the chart rather than starting at
zero. The table is in the database that is backed up to Google Drive, so the history survives the
machine.

**Reading it.** The one `/api/*` route that answers a public host, because it reads measurements
already taken and holds no key:

```
curl -sS "https://sapthagiri.tail8fb3df.ts.net/api/telemetry/history?hours=168&limit=40"
```

It answers `{ ok, generatedAt, hours, limit, gateways: { openrouter: [{ at, ms }] }, sampleCount,
oldestAt, newestAt }`. `hours` is clamped to 1…720 and `limit` to 1…500, so one request cannot
ask for the whole table.

**On the page.** The chart mixes the server's record (`source: server`) with the live readings of
the current visit (`source: sweep`), capped separately, and the caption names both — they are
measurements from different places, and the page does not pretend otherwise.

## The measured generations (TTFT and tokens/s) on this box

**Why they were empty.** A gateway probe cannot see time-to-first-token or tokens per second:
those are properties of a generation, and the only way to observe one is to make one. The box
*can* make one — the vault holds keys for `openrouter`, `google`, `openai`, `anthropic` and
`groq` — but nothing was doing it on a schedule, and a reader's own click is the only sample
there ever was.

**What runs now.** With `INFERENCE_RECORD=1` in `C:\modelpulse\.env`, the server measures a
shortlist of **free-allowance** models every 30 minutes and keeps what comes back:

| Target | Allowance | Key | State on 2026-11-28 |
|---|---|---|---|
| `gemini-2.5-flash` | Free Daily Quota | vault (google) | **refused** — HTTP 429, the daily quota was already spent |
| `gemini-3.8-flash` | Free Daily Quota | vault (google) | **failed** — HTTP 503, the model was under high demand |
| `groq-gpt-oss-120b` | Free Daily Quota | vault (groq) | **measured** — ttft 870 ms, 64 tokens, decode window 10 ms |
| `or-inclusionai__ling-3.2-flash` | 100% Free | vault (openrouter) | **refused** — HTTP 429, `free-models-per-day` |
| `or-baidu__ernie-5.5-flash-preview` | 100% Free | vault (openrouter) | **refused** — HTTP 429, `free-models-per-day` |
| `or-recursive__flint-v1.0` | 100% Free | vault (openrouter) | **refused** — HTTP 429, `free-models-per-day` |
| `glm-4-flash-free` | 100% Free | none on this machine | skipped — no key |

Plus two of the ten OpenRouter listings whose own registry entry publishes a price of zero,
rotated each round so every one of them is covered over time.

**What is stored.** One row per completed generation in `inference_samples` — append-only, aged
out after 30 days, in the same database as the accounts and the gateway history, so it is in the
offsite backup.

**The rules.**

- Only a **completed** call is stored. A refused call, a timeout or a model under demand produces
  no row, and the provider's own words are in the log and in the API's `outcomes` block.
- A decode window too narrow to divide by leaves the speed `null` — "not observable" — rather
  than publishing a rate from a burst.
- After a `429` the model is left alone for an hour. The request that exceeds a free allowance
  is refused, and the next one would be the first that could be billed, so the recorder stops at
  the refusal.

**Checking it.**

```
curl -sS "https://sapthagiri.tail8fb3df.ts.net/api/inference/history?hours=168&limit=30"
```

It answers `{ ok, samples: { <modelId>: [{ at, ttftMs, totalMs, outputTokens, tokensPerSec, … }] },
sampleCount, outcomes }`. `outcomes` says what the last attempt did per target — `measured`,
`refused`, `failed` or `no_key` — with the provider's reason.

**Proved on the box, 2026-11-28.** The first rounds, with the box's own vault keys:

| Target | Result |
|---|---|
| `groq-gpt-oss-120b` | **measured** — ttft **531 ms**, total 615 ms, **88 tokens** (the decode window was too narrow to divide by, so the speed stayed null rather than being invented from a burst) |
| `gemini-2.5-flash` | **refused** — HTTP 429, the Google free quota was already spent |
| `gemini-3.8-flash` | **skipped** — the provider was left alone between rounds, after Gemini's refusal |
| `or-inclusionai__ling-3.2-flash` | **retired** — HTTP 404, "This model is unavailable for free"; the paid slug is never called in its place |
| `or-baidu__ernie-5.5-flash-preview`, `or-recursive__flint-v1.0` | **refused** — HTTP 429, `free-models-per-day` |
| `glm-4-flash-free` | **skipped** — no Zhipu key on this machine |

The sample is served publicly:

```
GET https://sapthagiri.tail8fb3df.ts.net/api/inference/history?hours=168&limit=30
ok: true | samples: 1 | groq-gpt-oss-120b: ttft 531ms, 88 tokens
```

**The rules the live rounds forced.**

- The back-off is per **provider**, not per model: a free allowance is counted for the account,
  so one model's refusal means the others are out of allowance too.
- OpenRouter's calls are kept **two hours apart** — its free allowance is a daily number of
  requests, and a half-hourly schedule would spend the day's budget in one go.
- A listing the provider says is no longer free is **retired**, and its paid slug is never used
  as a substitute.
- The recorder asks for **256 tokens**, not 64: a reasoning model can spend the whole budget
  thinking and emit no content, and a stream with no content has no first token to time. A
  reader's own measurement keeps the same budget, because the two instruments must measure the
  same way.

**And the prompt changed, so a speed exists to publish.** The prompt used to ask for the numbers
1 to 20 — about sixty tokens — and almost every provider delivered that in one chunk, so the
decode window was under 200 ms and the speed column was empty for nearly every model. Asking for
a hundred numbers made the window observable:

```
groq-gpt-oss-120b  2026-11-29T02:05:12Z  ttft 501ms  window 415ms  607 t/s  252 tokens
```

**Why the reader could not see it.** The drawer opens on the **recommended** listing, and the
recommendation is made on price and gateway round trip — not on whether a generation has been
measured. The readings were one click away with nothing on screen saying so. Now: the providers
table says which listing has been measured and what it measured, the drawer points at the listing
that carries the readings when the one on screen has none, and a card whose recommended listing
has no measurement shows the sibling's figure with the provider named.

**Switching it off.** Remove `INFERENCE_RECORD=1` and restart. The samples stay in the database.

**What the allowance allows, measured on the box (2026-11-29).**

- **Groq** — works. `groq-gpt-oss-120b` has 30 readings, ttft 332–785 ms, 602–727 t/s.
- **Google AI Studio** — works, in bursts. The free daily quota is spent within a few rounds
  (`429`), so Gemini gets a reading or two a day rather than a series. `gemini-2.5-flash`:
  ttft 2698 ms, 60 t/s.
- **OpenRouter's free models** — `429 free-models-per-day`, the provider's own words. The account
  gets a daily number of free requests (OpenRouter offers 1000/day for $10 of credits, which
  this project is not spending), and the recorder keeps itself to twelve a day and backs the
  provider off for six hours when the allowance is gone. The reset is automatic: the free
  listings nobody has a number for are first in the queue.
- **NVIDIA NIM** — the `NVIDIA_API_KEY` in `.env` is **not a usable inference credential**: it is
  41 characters and not in NVIDIA's `nvapi-…` form, the chat endpoint answers `401 Unauthorized
  access`, and the model list it can read answers anonymously anyway. It has been enabled (it
  was commented out), so the only thing missing is a real key from build.nvidia.com.

## The provider-level real-call figures, and the paid set behind them (2026-12-15)

**Why this was needed.** The bars on `/status` and the columns on `/scorecards` are the
provider's **front door**: how long the API host took to answer. That is not what a developer
feels. Paired against the same day's reading, a real call's time to first token ran a **median
392 ms** higher, and the front-door figure understated what the caller feels by **82%** on Groq
and **469%** on Google. So the provider-level figures now publish the **real call** — the time
to first token, the decode speed, the models it covers and what the calls cost — beside the
request time, never merged with it.

**What is published, and where.**

| Surface | What it carries |
|---|---|
| `/status#call-latency` | the provider rows, with the models each figure covers and the cost of the calls |
| `/scorecards` and `/scorecards.json` | a `callLatency` figure beside the request time, plus a second table naming the models |
| `/api/v1/providers`, `/api/v1/providers/:id`, `/api/v1/status` | `callLatency` on every provider, and a `callLatency` block on `/api/v1/status` |
| `/data/status.json`, `/data/call-latency.json` | the same figures, under CC BY 4.0 |

Every payload says `basis: 'real_calls'`. A provider with no real calls gets **no** figure — not
a zero, and never the request time wearing a different label.

**The paid set.** The free allowances do not cover the providers a reader asks about — OpenAI,
Anthropic, Google, DeepSeek, Groq, Mistral, MiniMax — so there is a second list, written by
`npm run build:inference-targets` into `server/data/inference-targets-paid.json` (a build
artefact, not in git, so it must exist on the box after every build). A paid call is money, so
it is bounded twice over:

- **six calls per provider per day**, rotated so the provider's figure is not one model's number
  for ever. Six is a call every four hours — polite — and it is what makes the figure *appear*:
  a provider-level figure needs three calls before it is published at all, so at two a day the
  first one took a day and a half to appear, and at six three of them land in the first day;
- **fifty cents a day across every paid call the site makes**, and a paid call whose estimate
  would take the day past that ceiling is not made at all. The day's spend is the real brake: at
  the catalogue's prices the whole schedule spends a fraction of a cent a day (the first paid
  measurement on this box cost **$0.0001**), so the ceiling is there for the day something goes
  wrong, not for the day everything goes right.

Both ceilings are measured from the **recorded samples**, so they hold across a restart of the
service. A provider with no figure because the budget is spent says so: the outcome is
`skipped` with the reason, not a silence.

**The free set costs nothing, and the recorder says so.** A call made on a provider's free
allowance records **no cost at all** — the catalogue's list price is not what was paid, and
recording it would both make a free measurement look like an expense and spend the budget the
paid calls are counted against. So the cost published beside each figure is the cash that left
the account, and a provider measured only on free allowances shows "free allowance".

The store keeps the two apart with a **`paid` column** on `inference_samples`. It is added on
first boot if the database predates it — an `ALTER TABLE ... ADD COLUMN`, not an `UPDATE`, so
the append-only trigger does not object — and every row it leaves behind is a free call, which
is what the default says. The rows recorded before the paid set existed therefore read as
costing nothing, which is what they were.

**Checking it on the box.**

```
curl -sS "https://sapthagiri.tail8fb3df.ts.net/data/call-latency.json"
curl -sS "https://sapthagiri.tail8fb3df.ts.net/api/v1/status?days=30"
```

The first answers `{ ok, basis: 'real_calls', windowDays, providers: [{ providerId, samples,
models, medianTtftMs, p95TtftMs, medianTokensPerSec, costUsd, perModel: [...] }] }`. The second
carries the same figures per provider, one build behind.

**What to check after a deploy.** `server/data/inference-targets-paid.json` must exist (run
`npm run build:inference-targets` if it does not); the log line after boot says how many paid
models are in the set; and a provider's first paid call appears in `/api/inference/history` with
its cost, because the paid path records what the call cost.

**The comparison with the front door, live.** Each provider's figure now carries a `request`
block: the site's own **first** request to that provider over the same window, and the difference
between it and the call's median time to first token. Both numbers are first requests — the ones
that open the connection — so the difference is like for like, and it is computed from the data
rather than quoted from a study. Measured on this box over the week of 2026-12-08:

| Provider | Real call, median TTFT | First request, median | Difference |
|---|---|---|---|
| google | 1095 ms | 327 ms | **+768 ms** |
| groq | 714 ms | 489 ms | **+225 ms** |
| openrouter | 2925 ms | 84 ms | **+2841 ms** |
| openai | 2611 ms | 514 ms | **+2097 ms** |

The pages show this column, so a reader can check it against the two numbers it is made of.

### The first paid measurements on this box (2026-12-15)

Deployed at commit `ea3b79a` (PRs #169, #170, #171, #172). The recorder's boot line:

```
[modelpulse] the inference recorder is on: 25 curated free model(s), 13 paid model(s) within the daily budget, every 30 min
```

The first paid measurement the box managed, and the first **paid** figure the site published:

```
gpt-6-luna  ttft 4227ms  total 5118ms  219 tokens  249 t/s  cost $0.0001095
```

On `/status#call-latency` it reads *"GPT-6 Luna — 4227ms to first token · 1 call · $0.0001"*.
The day's whole measurement spend was **$0.0001** — which is the point of the ceilings: the
figure the site publishes costs a fraction of a cent to produce, and the budget stops it at fifty
cents a day even if everything else goes wrong.

**What the other providers said, in their own words.** The published figure is only as complete
as the accounts behind it, and on this box they are not all in place:

| Target | What the provider said |
|---|---|
| `claude-3-5-haiku`, `claude-haiku-5-5` | *"Your credit balance is too low to access the Anthropic API"* — the Anthropic account has no credits |
| `gpt-4o-mini` | HTTP 429 *"You have no credits remaining"* — the OpenAI account's credit is spent (the newer model still answered) |
| `or-scaledown__extract`, `or-scaledown__summarize` | HTTP 403 *"Key limit exceeded (total limit) … $0.00 of $0.00 used"* — the OpenRouter key's spend limit is zero |
| `groq-deepseek-r1-70b` | the model is not among the models Groq lists any more, so nothing was measured — the catalogue row is stale |
| `deepseek-flash`, `deepseek-v4-pro`, `codestral-2501`, `mistral-large-2`, `minimax-m3`, `grok-4.7` | no key for that provider on this machine |

**What a human has to do to fill the table.** The site measures what it can reach and says so
for the rest; the figures for the major providers are as complete as the accounts behind them:

- add credit to the **Anthropic** account (the key is already on the box);
- add credit to the **OpenAI** account (`gpt-4o-mini` is refused; the newer model still answers);
- raise the **OpenRouter** key's spend limit above zero;
- add keys for **deepseek**, **mistral**, **minimax** and **xai** if their figures are wanted;
- retire the **groq-deepseek-r1-70b** catalogue row if Groq really no longer lists that model.

None of those is the site's decision, and none of them is a code change.

**The price chain, proved.** The three local files stopped the 09:00 chain on 2026-12-13, 14 and
15 ("pull: FAILED - refusing to collect on an unsynchronised checkout"). With the `$Keep` list
in place the chain runs:

```
2026-12-15 20:28:44 site build: ok
2026-12-15 20:28:45 assistant index: ok
2026-12-15 20:28:45 commit: ok
2026-12-15 20:28:53 push: ok
```

and the sync says what it kept:

```
[sync] keeping the box's own local files, untouched: scripts/start-tunnel.bat, scripts/check-domain-cutover.mjs, scripts/install-cloudflare-tunnel.ps1
```

**The notes surface, and the owned-channel drill (2026-11-30).** `/notes` is where a GROW-01
publication lands on this site: a file under `server/data/growth-notes/`, written by the runtime
on this machine and read by the server on every request. A withdrawal removes the file, so the
note leaves the page and the feed on the next request — no rebuild, no cache.

There is deliberately **no public write endpoint**: the notes can only be written from this
machine. Every note carries the source it was read from, the digest of the source bytes and the
claim ids it is bound to; a note without a source is refused by the publisher.

The owned-channel rollback drill exercises exactly this path: a note is written, the public
`/notes` and `/growth-api/notes` routes are asked for it and show it, the note is withdrawn, and
the same routes are asked again and do not show it. That is the evidence file the channel
activation needs — a real publication and a real withdrawal on the live site, not a mock.

**Measured on the box, 2026-11-30.** The drill wrote the note, the public routes listed it
(`GET /growth-api/notes` carried the id, and the note was in the `/notes` HTML), the note was
withdrawn, and the same two routes no longer carried it. The proof is recorded twice: as the
channel's `rollback_evidence` (the activation record) and as `rollback-drill.json` in the growth
state (the readiness gate). The `site` channel is now active with `owned:/notes` and a provider
limit of 3 per rolling 7 days.

The drill was an adapter-level exercise, not a runtime publication: the campaign ledger records
no publication and no spend, and no post appeared in any feed.

**The Telegram channel and the phone route, 2026-12-02.** The bot token from the owner was verified
from the box with Telegram's own `getMe` (`@aimodeldashboardbot`, id `9166256521`), the channel id
came from the bot's own `getUpdates`, and the channel drill posted a real message and deleted it
through the runtime's adapter withdrawal path. `telegram` is active with a cap of 3 posts per
rolling 7 days. The owner's ntfy route is bound and drilled from the box; the co-founder route is
deferred in writing until **2026-12-16T23:59:59Z**, and that expiry now refuses publication rather
than leaving a backup human silently absent. The hourly status task also sweeps the 30-minute
escalation fallback, so the backup is called even when nobody is watching the box.

**The `.env` on this box had a byte-order mark.** Windows PowerShell's `Set-Content` writes one
by default, and the parser read the first key as a different key — so a credential could sit in
the file and be invisible. The file was rewritten without it, and the parser now strips a mark
from the key it marks.

**The status page now publishes what this build cannot measure.** `/status#instrumentation`
lists each instrument, its coverage, and every target the schedule calls with the provider's own
words from the last attempt — so a reader who finds a card with no number on it can see why
without asking. Three public endpoints back it:

```
GET /api/telemetry/history?hours=168&limit=40   # gateway round trips
GET /api/inference/history?hours=168&limit=30    # real generations, and the outcomes
GET /api/status?days=30                          # provider uptime, the table behind the bars
```

The landing page's trust list links to it, because "measured or explicitly unknown" is only a
claim if the unknown is visible.

**Proved on the box, 2026-11-28.** After the deploy the public route answered:

```
GET https://sapthagiri.tail8fb3df.ts.net/api/telemetry/history?hours=720&limit=40
ok: true | samples: 1541 | gateways: 47 | oldest: 2026-10-29T21:58:14Z | newest: 2026-11-28T15:02:20Z
```

OpenRouter alone carried 28 readings — one a day from the daily snapshots, plus the rounds the
server took on boot. The client's own parser and merge were run against that live payload
end-to-end and produced a chartable series, every point filed as `source: 'server'`.

## Two Windows traps this setup already handles

**Line endings.** PowerShell 5.1 reads a `.ps1` as ANSI unless it carries a BOM, so a non-ASCII
character inside a string becomes two broken bytes and the script will not parse. Both Windows
scripts are pure ASCII for that reason.

**CRLF on checkout.** The clone was first checked out before `core.autocrlf` was set to `false`,
which left working files with CRLF while the index held LF. `generate-csp-origins.mjs --check`
then failed with "the CONNECT_ORIGINS block was not found". Fixed with:

```powershell
git rm -r --cached .
git reset --hard
```

## The checkout can end up stuck mid-rebase

The box collects prices and the GitHub Actions workflow collects them too.
Both write the same generated snapshot files, so `git pull --rebase` can stop
on a conflict — and a checkout **left mid-rebase** is worse than a dirty one:
the next price chain refuses to pull, the redeploy refuses to build, and the
box quietly stops updating the site it serves.

That is not hypothetical. On 2026-11-25 the box's checkout was found in an
interactive rebase stopped on a redundant commit, with three of the box's own
price-collection commits still not on the remote. The recovery was:

```powershell
git rebase --abort                     # put the box's own commits back on the branch
git branch backup-box-prices-20261125  # keep them reachable before anything else
git reset --hard origin/main           # the canonical merge, generated data included
powershell -File scripts\redeploy.ps1  # pull, build, gate, restart, health check
```

`scripts\sync-site.ps1` now does that recovery automatically for both the
price chain and the redeploy. It aborts a rebase that an earlier run left in
progress, then decides what to do with the commits this checkout has that the
remote does not:

- if those commits touch **only** the generated snapshot files, it drops them
  and resets to `origin/main` — the collection steps rewrite those files
  immediately, so nothing is lost;
- if they touch anything else (a keeper commit, a source edit), it **refuses**
  and leaves every commit and every file exactly as it found them. A human
  decides that one.

Uncommitted changes outside the generated files are never discarded either.
The pull itself then runs with `--rebase --autostash`; if it still fails, both
callers refuse to continue rather than serve stale code.

The recovery is tested, not assumed: `scripts\sync-site.test.ps1` builds the
stuck state in a temporary repository and proves three cases — a stuck rebase
over generated data is recovered and lands on `origin/main`; a stuck rebase
over a **real** source commit is refused and the commit survives; and a clean
checkout is a no-op. It runs under Windows PowerShell 5.1 (the box's shell,
not the runner's PowerShell 7) in the site CI, and it passed 12/12 on the box
on 2026-11-25.

The generated files it resets are the ones the daily loops rewrite:
`src/data/registrySnapshot.ts`, `src/data/providerPriceSnapshot.ts`,
`src/data/referencePriceSnapshot.ts`, `src/data/priceIndexData.ts`,
`src/data/priceIndexData.json`, `src/data/knownModelSnapshot.ts`,
`src/data/catalogueIntake.ts`, `src/data/catalogueIntakeResearch.ts`,
`src/data/catalogueObservations.ts`, `src/data/catalogueChangelog.ts`,
`src/data/catalogueCheck.ts` and `packages/cli/data/catalogue.json`.

That last one is the CLI's copy of the catalogue. `npm run build` runs
`build:cli-catalogue`, which rewrites it from `server\data\assistant-catalogue.json`, so
**every build left the box looking like it had an edit in it** and the sync — which
treats anything outside the generated list as real work — refused to pull. It is the same
failure mode as `knownModelSnapshot.ts`, with the same fix: the file is in the list, so
the sync resets it instead of refusing. (PR #166, 2026-12-13.)

### Three local files on the box, and how they stopped blocking the chain

The box carries work that is **not** in the repository:

| Path on the box | State |
|---|---|
| `scripts/start-tunnel.bat` | modified against the tracked file |
| `scripts/check-domain-cutover.mjs` | untracked, new work |
| `scripts/install-cloudflare-tunnel.ps1` | untracked, new work |

The sync treated them as "real work" to protect and refused to pull, so the 09:00 price chain
logged *"the working tree has uncommitted changes outside the generated files"* and skipped the
collection. The site kept serving; the daily price collection did not run. A daily chain that
cannot run is a worse outcome than three local scripts that stay where they are, so
`scripts\sync-site.ps1` now **keeps** them instead of protecting them:

- they are named in `$Keep`, so the sync carries on and pulls;
- they are **never discarded** and never restored — they are not in the generated list, so the
  restore loop never touches them;
- the sync says in the log which files it kept, so the state is visible rather than silent;
- a pull that would overwrite one of them still fails, and the sync still refuses — git's own
  protection, not a special case;
- **any other** dirty file still stops the sync. The exemption is three named paths, not a
  general licence to pull over somebody's work.

`scripts\sync-site.test.ps1` proves both halves: case E shows the three files surviving a pull
untouched, and case F shows an unnamed file still stopping it.

**What is still a human's decision** is where those three files live. The repository does not
carry them, the box keeps its own copies, and they now drift silently — the box's
`start-tunnel.bat` is not the tracked one. Committing them (or moving them off the box) is the
way to close that, and it needs the content, which only the box has.

## The offsite copy now starts on this box

The site's database — accounts, sessions, subscriptions, API key hashes — lives on this
box, and a backup on the same disk is not a backup. Until 2026-11-26 the **Mac** made
the offsite copy: a launchd agent pulled the box's newest backup over SSH into the Mac's
Google Drive folder and verified it, and a second agent restored the newest stored copy
into a temporary directory once a month to prove it could be restored.

The Mac is a build and verification workstation only until **2027-03-31**, so a copy that
depended on it would stop when the Mac does. The box now makes the copy itself, to the
same Google Drive account and the same `ModelPulse Backups` folder:

| Task | Schedule | What it does | Where the result lands |
|---|---|---|---|
| `ModelPulseOffsiteBackup` | every 6 hours | copies the newest verified backup to Google Drive via **rclone**, then reads the bytes back out of Drive and hashes them again | `C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json` |
| `ModelPulseOffsiteRestoreDrill` | daily at 04:47, acting on the 1st | fetches the newest copy out of Drive, checks it against its manifest, restores it into a temporary home with the production restore tool, and compares it byte for byte | `C:\ProgramData\ModelPulse\ModelPulse\offsite-restore-drill.json` |

rclone is the transport rather than a Google Drive desktop client: it runs unattended as
SYSTEM, needs no interactive sign-in on the box, and can use either an OAuth token or a
service account.

**The remote is authorized and both tasks are green (2026-11-27).** The box's first real
push ran as SYSTEM: `LastTaskResult 0`, `ok: true`, `verifiedRemote: true`,
`modelpulse-2026-11-26T15-53-36-470Z.db`, 430080 bytes, 18 tables, SHA-256 `02aafba6…`.
A SYSTEM acceptance run of the drill then fetched that copy back out of
`gdrive:ModelPulse Backups` into `C:\WINDOWS\TEMP\…`, restored it with the production
restore tool, and matched the SHA-256 byte for byte (`Last Result 0`, 18 tables,
`liveDatabaseTouched: false`). Before authorization the same tasks correctly reported
**BLOCKED** (exit 3) and claimed nothing.

**One dated risk remains:** the token uses rclone's shared Google Drive client ID, which
rclone says is being retired and will stop working during 2026. Replace it with an
owner-created desktop OAuth client or a service account before **2026-12-31**, then
re-prove one push and one restore. The exact steps are in
[`scripts/GOOGLE-DRIVE-OFFSITE.md`](scripts/GOOGLE-DRIVE-OFFSITE.md). If the shared client
stops first, both tasks fail closed rather than claim a copy.

## Publishing on a domain — the one owner action, and what is already done

Everything about the tunnel that does not need an account is prepared. What is missing is
the domain itself and the Cloudflare account that fronts it.

**Done and verified (2026-11-20):**

| | |
|---|---|
| `cloudflared` | **2026.11.1** installed at `C:\modelpulse\bin\cloudflared.exe` (`cloudflared --version`). `scripts\start-tunnel.bat` looks for exactly that path |
| The origin | `http://127.0.0.1:4173` answers `{"ok":true,…}` on `/healthz` (and 200 on `/api/health` from loopback) |
| Elevation | the SSH session is elevated, so `cloudflared service install` will work without a desktop session |
| The tunnel script | `scripts\start-tunnel.bat <TOKEN>` checks the origin, installs the tunnel as a Windows service (so it survives a reboot) and starts it |
| The watchdog | `GET /healthz` is public and secret-free. `.github/workflows/watchdog.yml` runs the check from GitHub's runners and opens a `watchdog`-labelled issue when it fails — proved end-to-end on 2026-11-20, and it opened **issue #114** for the outage of 2026-12-05. **But GitHub's schedule is best-effort**: it was measured running every **eight to twelve hours**, not twice an hour, so the Mac's own launchd agent (`scripts/install-uptime-watchdog-agent.sh`) checks the same route every five minutes and notifies the owner directly. See *The watchdog runs from two places* below |
| The offsite copy | **the box** pushes the newest site backup to Google Drive every six hours (Task `ModelPulseOffsiteBackup`), verifies it with SQLite's `integrity_check`, then reads the bytes back out of Drive and hashes them again. The Mac's launchd agent may still write a second copy until the Mac is retired on 2027-03-31, but nothing depends on it — see [`scripts/GOOGLE-DRIVE-OFFSITE.md`](scripts/GOOGLE-DRIVE-OFFSITE.md) |
| The offsite restore drill | **the box** restores the newest copy out of Google Drive into a temporary home every month (Task `ModelPulseOffsiteRestoreDrill`), with the production restore tool, checking its bytes and required row counts, and never naming the live database as the target |

**What the owner does — about ten minutes, once:**

1. **BigRock → register `aimodeldashboard.com`.** Turn **auto-renew ON**. Turn **WHOIS privacy /
   Privacy Protect ON** (BigRock calls it "Private Registration" or "Privacy Protect"; if it is a paid
   add-on, take it — the alternative is publishing the owner's contact details). Pay, save the receipt.
2. **Cloudflare → add the site.** `dash.cloudflare.com` → *Add a site* → `aimodeldashboard.com` →
   **Free** plan. Cloudflare shows two nameservers.
3. **BigRock → change the nameservers.** *Manage Domain* → *Nameservers* → replace both with the two
   Cloudflare gave you. Do **not** leave BigRock's own nameservers there; the domain will not resolve
   for Cloudflare until this is done.
4. **Cloudflare → create the tunnel.** *Zero Trust* → *Networks* → *Tunnels* → *Create a tunnel* →
   **Cloudflared** → name it `modelpulse` → on the install step choose **Windows**, and copy the
   token from the command it shows (`cloudflared service install eyJhIjoi...`).
5. **Cloudflare → the public hostname.** In the same tunnel: *Public Hostname* → subdomain `www`
   leave blank / domain `aimodeldashboard.com` → type **HTTP** → URL `localhost:4173`. This also
   creates the DNS record — do not add one by hand.
6. **One command on the box** (SSH is already elevated):

   ```
   ssh -i ~/.ssh/modelpulse_pc admin@100.70.224.7 "cd /d C:\modelpulse && scripts\start-tunnel.bat <TOKEN>"
   ```

7. **Flip the watchdog on.** In this repository, set `"live": true` in `ops/launch-state.json` and
   commit it. Until then the watchdog stays quiet because the domain does not resolve; from then on
   an unresolvable domain is a failure.

## What is not set up yet

- **No domain.** `aimodeldashboard.com` is not registered; `whois` answers "No match". Nothing
  can be published until it is bought and its nameservers point at Cloudflare. The steps are above.
- **No Cloudflare tunnel, so no domain route.** `cloudflared` 2026.11.1 is installed on this box,
  but no Cloudflare tunnel has been created, so `aimodeldashboard.com` does not serve anything.
  One token and one command fix that. **There is a public route in the meantime** — Tailscale
  Funnel, `https://sapthagiri.tail8fb3df.ts.net` — which serves the site over TLS with a valid
  certificate today; see *The site is already public (2026-11-27)* below.
- **No live payments — only test ones.** Razorpay **is** configured on this box: the owner's
  **test** key pair and a webhook signing secret are in the `.env`, the `payment.authorized`
  webhook is registered against the Funnel address, and the flow was proved end to end on
  2026-12-05 (a real order created through the site's own route, a wrongly-signed delivery
  refused, a correctly-signed one activating Pro). `npm run billing:check` reports
  `configured: true, accepted: true`.

  What is missing is the **live** key pair and the live KYC. Until those exist, a checkout
  looks real, grants Pro for free, and makes the site claim a payment system it does not
  have — so the test keys are a step, not a destination. Swapping in the live pair is one
  command and a restart: `npm run billing:enable -- --keys <file> --webhook-url
  https://aimodeldashboard.com/auth-api/billing/webhook`, then `npm run billing:check`. **The
  webhook URL has to be re-registered as well**, because it is the address Razorpay calls back
  on, and the Funnel address goes away when the domain lands.
- **Two accounts.** `server\data\modelpulse.db` has two rows — the owner's, and one created by
  the billing proof, which was removed again afterwards.

## After the domain resolves — run these before inviting anyone

```bash
# The deployed response: HTTPS, HSTS, CSP upgrade, canonical/og:url, robots, sitemap,
# /app noindex and /healthz.
node scripts/check-live-origin.mjs --url https://aimodeldashboard.com --private

# The sending domain: MX, SPF, DMARC and DKIM (DNS over HTTPS, no local resolver needed).
node scripts/check-email-dns.mjs --domain aimodeldashboard.com \
  --selector <the-selector-your-mail-provider-gave-you>

# The mail path itself: one real message through the configured SMTP server.
node scripts/test-mail.mjs --to you@example.com
```

- Drop `--private` on launch day (the build is public then) and re-run all three after the public deploy.
- `check-live-origin` exits 1 on a hard failure and prints `!` for advisories. It is the script that
  catches the silent `x-forwarded-proto` trap: without that header HSTS and the CSP
  `upgrade-insecure-requests` directive are dropped and the page still looks fine.
- `check-email-dns` exits 1 if there is no MX, no single `v=spf1`, no enforcing DMARC, or no DKIM
  key under the selector. It prints the exact record to add.
- Neither DNS check replaces the real end-to-end test: `test-mail` hands a message to the SMTP
  server, and only a real mailbox can say the rest — send a sign-in code to Gmail, Outlook and
  Yahoo and confirm it lands in the inbox, not spam.

### When the box answers on one address and serves another

The box is reachable at `https://sapthagiri.tail8fb3df.ts.net` while the pages it serves name
`https://aimodeldashboard.com` as canonical. That is correct — the canonical is where the site
will live — but a check that compares the fetched host with the canonical in the document would
report a mismatch that is not a defect. So the check is told which origin the document is supposed
to name:

```bash
node scripts/check-live-origin.mjs --url https://sapthagiri.tail8fb3df.ts.net \
  --expect-origin https://aimodeldashboard.com --private
```

Without `--expect-origin`, the expected origin is the URL that was fetched, which is what you want
once the domain itself answers.

## The site is already public (2026-11-27)

While the domain waits for the owner's BigRock and Cloudflare accounts, the site is reachable
from the public internet through **Tailscale Funnel on the box**:

| What | Evidence measured on 2026-11-27 |
|---|---|
| The mapping | `tailscale funnel status` on the box: `https://sapthagiri.tail8fb3df.ts.net (Funnel on) → http://127.0.0.1:4173` |
| The page | `GET https://sapthagiri.tail8fb3df.ts.net/` → `200`, the live application (title *AI Model Pulse — Your models. Your keys. Real numbers.*) |
| The widget API | `GET /community-api/health` → `200`; `GET /community-api/decision` → `200` with the live decision |
| It is really public | a third-party fetch of the same URL (outside this network) returned the page text with `200` |
| The live vote | one operator acceptance-test vote recorded through the public URL; a second vote from the same cookie was refused `409 already_voted`. The full evidence, including the append-only rows in `modelpulse.db`, is in [`COMMUNITY-DECISION.md`](COMMUNITY-DECISION.md) |

Two things this does **not** change. The **launch switch stays `live: false`**, because the
watchdog reads `https://aimodeldashboard.com`, which does not resolve — an alarm about a domain
that has never existed is noise, not a warning. And **the noindex build stays noindex**: the
Funnel URL is a route to the application, not a launch announcement.

**But that switch has a cost, and the box's outage on 2026-12-05 showed it.** The watchdog is
the only check that runs *outside* the box, so while it skips itself, **nothing outside the box
notices the box going away** — which is exactly what happened: the machine went offline at
06:36 UTC and the site stopped answering with no alarm anywhere. The right fix is not to flip
`live` (the domain still does not resolve, and an alarm about a domain that has never existed
is noise). The right fix is for the watchdog to check **the route that actually serves the site
today** — the Funnel address — and to keep the domain check for launch day. That is a small
change to `scripts/check-production-health.mjs` and the workflow, and it is worth making before
the next outage rather than after it.

### The watchdog runs from two places, because one of them is not reliable

The GitHub workflow now checks the Funnel route on every run, and the domain once the domain
exists. It opened **issue #114** for this outage, which is the alert by email.

**But GitHub's `schedule` trigger is best-effort, and it did not keep the promise.** The
workflow says twice an hour, at :17 and :47. The measured history of the scheduled runs says
otherwise — they landed at 01:55, 19:13, 09:50, 18:19, 16:15, 19:58, 02:32 UTC over the last
two weeks: **every eight to twelve hours**, each one several minutes to half an hour past its
slot. GitHub queues scheduled workflows on a private repository and does not promise a time.
And between 01:55 and the manual dispatches, **nothing ran at all** — so the outage at 06:36
was noticed by a person, not by a check.

So the Mac runs the same route on a **five-minute launchd interval**:

```bash
bash scripts/install-uptime-watchdog-agent.sh
```

It notifies with a macOS notification — the same channel the price updates use — and only when
the answer **changes**, so a site that is down says so once rather than every five minutes for
as long as it stays down. It leaves a durable record in
`~/.local/state/modelpulse/uptime-watchdog.json`: whether the site was reachable, when it was
last checked, and **since when**. It follows the owner's own rule for this Mac — nothing runs
with the lid shut — and it only *reads* the public route: it never touches this repository and
never writes to the site.

Two watchers, then, on purpose: **GitHub is the durable record** (an issue, with the evidence,
that closes itself when the site returns) and **the Mac is the timely alarm** (a notification
within five minutes, on a schedule the owner controls).

### Serving the tree locally while the box is away

When the box is offline, the merged `main` can still be served from the owner's Mac for testing:

```bash
SITE_ORIGIN=http://127.0.0.1:4173 npm run build
SITE_ORIGIN=http://127.0.0.1:4173 PORT=4173 npm run serve
```

Then open <http://127.0.0.1:4173/>. It is **loopback only** — the server binds `127.0.0.1`, so
nothing on the tailnet or the internet can reach it — and it is **not a public fallback**. It runs
the same tree, the same CSP and the same routes, which is what makes it useful for testing the
account menu, the notes, the status page and the APIs while the Funnel route has nothing behind
it.

The launchd agent installed on 2026-12-05 keeps it alive across a crash and a login:

```bash
bash scripts/install-local-site-agent.sh
launchctl list | grep com.modelpulse.local-site   # is it running?
launchctl bootout gui/$(id -u)/com.modelpulse.local-site   # stop it when the box is back
```

Five differences from production, all deliberate:

- **The notes are runtime data.** The directory `server/data/growth-notes/` is written by the
  publication runtime on the box and is gitignored, so a local checkout has no notes unless the
  files are restored. The two published pieces (`content-002`, `content-005`) were restored
  locally from their content records, at the publication times the ledger records, for this test.
- **Billing is off.** The Razorpay test keys live only in the box's `.env`; they were not copied
  to the Mac. `/billing` renders, but no checkout can start.
- **The origin is local.** `SITE_ORIGIN=http://127.0.0.1:4173` makes the canonicals, the sitemap
  and the feeds agree with the URL being tested. A deploy build must set the production origin,
  or the prerenderer refuses to publish it.
- **The price ledger block can go missing.** `npm run build` starts with `build:price-index`,
  which reads the ledger database at `../my assistant/jarvis/data/price_history.db` and omits
  the block when the database is absent — it does not invent a number. This Mac's copy ends on
  2026-11-19 while the committed projection ends on 2026-12-05, so the local build **skipped**
  `build:price-index` and kept the committed block. Expect an absent or older block if you run
  the full `npm run build` here.
- **Sign-in codes print to the log**, because no SMTP is configured:
  `~/.local/state/modelpulse/local-site.log`.

**The SITE-02 static fallback cannot take over an outage.** Its workflow builds and verifies
the artifact and retains it for 90 days, but the publication step is blocked until the owner
configures `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`, so **no deployment is
attempted**. The site is therefore one machine deep, and the machine needs power and a network.

One consequence to remember: the site now answers on a public hostname, so anything that was
assumed to be reachable only from the tailnet is reachable from the internet. The server's own
loopback-only routes still refuse it (`/api/health` answers *"This measurement service runs
only on the machine it is installed on"* when it is asked from outside), which is the intended
behaviour.
