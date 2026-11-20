# Running ModelPulse AI on the Windows PC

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

`tailscale funnel` is the public counterpart of `tailscale serve` and is deliberately **not**
used; one public route is enough, and it should be the one with the domain in front of it.

**3. The daily collection** — `scripts\price-chain.ps1`

Collects the four stores, **rebuilds the site**, commits and pushes. The rebuild is what makes
today's prices visible — the server reads `dist/` per request, so no restart is needed.

The rebuild also regenerates the **price index** from the ledger. `npm run build` runs
`build:price-index`, which opens `LEDGER_DB` **read-only** and attaches the five-year movement
block to `/price-index`. `deploy.bat` sets the same variable, so the deployed page carries it. On
a machine without the ledger the block is simply absent and the build still succeeds.

## Credentials on this box

Two files, both gitignored, both copied deliberately from the owner's Mac:

- **`.env`** — SMTP (`smtp.gmail.com:587`, so sign-in codes reach real visitors), Google and
  GitHub OAuth (with the redirect URIs pointed at `https://aimodeldashboard.com`), and
  `SITE_NAME`. **Razorpay is deliberately commented out** until the live keys exist: test keys
  on a published site would present a checkout that looks real, grant Pro for free, and make the
  site claim a payment system it does not have. With them absent the free tier works and billing
  answers `501 billing_not_configured`, which is the truth.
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

**OAuth still needs one manual step** in each provider's console: add
`https://aimodeldashboard.com/auth-api/google/callback` and
`https://aimodeldashboard.com/auth-api/github/callback` as allowed redirect URIs. Until the DNS
record exists the buttons will round-trip to an error — email-code sign-in works either way.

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
| `/status` | Provider gateway measurements, six-hourly |
| `/price-index` | Registry figures plus the ledger block |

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
| The watchdog | `GET /healthz` is public and secret-free; `.github/workflows/watchdog.yml` runs the check from GitHub's runners twice an hour and opens a `watchdog`-labelled issue when it fails — both paths proved end-to-end on 2026-11-20 |
| The offsite copy | the Mac pulls the newest site backup off this box every six hours (launchd), verifies it with SQLite's `integrity_check` and a SHA-256 comparison, and keeps it in Google Drive |
| The offsite restore drill | the Mac restores the newest stored copy into a temporary home every month with the production restore tool, checks its bytes and required row counts, and never names the live database as the target |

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
- **No tunnel.** `cloudflared` 2026.11.1 is installed on this box, but no tunnel has been created,
  so there is no public route and no TLS certificate. One token and one command fix that.
- **No live payments.** Razorpay is in test mode and its webhook secret is unset; the billing
  routes answer `webhook_not_configured` until they are.
- **No accounts yet.** `server\data\modelpulse.db` is empty — zero accounts at boot.