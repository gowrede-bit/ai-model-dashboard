# Running ModelPulse AI on the Windows PC

The site is served from one always-on Windows machine and reached **over Tailscale, privately**.
There is no public publishing: Funnel is off, no port is forwarded, and no DNS record points at
the machine.

```
other devices  --Tailscale-->  sapthagiri.tail8fb3df.ts.net  --proxy-->  127.0.0.1:4173
                                                                          |
                                                              node server/index.mjs
                                                                          |
                                                                  C:\modelpulse\dist
```

## What is installed

| Thing | Where | Purpose |
|---|---|---|
| Node 22 | `C:\Program Files\nodejs` | Runs the server and the collection scripts |
| Git | `C:\Program Files\Git` | Pulls the repository; pushes collected prices |
| Tailscale | `C:\Program Files\Tailscale` | The only route in, and the route out to GitHub |
| OpenSSH Server | Windows capability, automatic | Remote administration from the owner's Mac |
| Repository | `C:\modelpulse` | The clone the server and the collector share |

## The three moving parts

**1. The site server** - `scripts\serve-site.ps1`

A supervisor, not a one-shot. It binds `127.0.0.1:4173`, restarts the server if it exits, and
logs everything to `.workbuddy-ai\logs\site.log`. Bound to loopback on purpose: Tailscale's
`serve` proxy is the only way in, so the site is not exposed to the LAN either.

`npm run serve:public` cannot be used here - it writes `HOST=0.0.0.0 PORT=4173 node ...`, which
cmd cannot parse.

The script also sets **`LEDGER_DB=C:\jarv\jarvis\data\price_history.db`**. The price-history
routes read the assistant repo's price ledger, and on this box the two repos are not siblings
(the site is `C:\modelpulse`, the ledger is `C:\jarv\jarvis`), so the server's development
default does not resolve. If the ledger is missing the routes answer `503 ledger_unavailable`
and every other page keeps working - the failure is visible, not a chart drawn from nothing.

Start it:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\modelpulse\scripts\serve-site.ps1
```

**2. Reaching it** - `tailscale serve`

```powershell
tailscale serve --bg 4173        # https://sapthagiri.tail8fb3df.ts.net, tailnet only
tailscale serve status
tailscale serve --https=443 off  # stop
```

The config lives in tailscaled, so it survives reboots. `tailscale funnel` is the public
counterpart and is deliberately **not** used.

**3. The daily collection** - `scripts\price-chain.ps1`

Collects the four stores, **rebuilds the site**, commits and pushes. The rebuild is what makes
today's prices visible - the server reads `dist/` per request, so no restart is needed.

The rebuild also regenerates the **price index** from the ledger. `npm run build` runs
`build:price-index`, which opens `LEDGER_DB` **read-only** and attaches the five-year movement
block to `/price-index`. `deploy.bat` sets the same variable, so the deployed page carries it. On
a machine without the ledger (CI, a fresh clone) the block is simply absent and the build still
succeeds - it never fails over a missing ledger and never invents a number to fill the gap.

## Surviving a reboot

`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\modelpulse-site.cmd` starts the
supervisor when the admin user logs in.

It is a login entry rather than a scheduled task because `schtasks`, `sc` and `wmic` are blocked
on this machine. The consequence to know: **after a reboot the site is down until someone logs
in.** If that ever becomes unacceptable, the fix is a service wrapper (NSSM) or enabling the
Task Scheduler path.

## Checking it is alive

```powershell
Get-Content C:\modelpulse\.workbuddy-ai\logs\site.log -Tail 20
(Invoke-WebRequest http://127.0.0.1:4173/ -UseBasicParsing).StatusCode
tailscale serve status
```

From another machine on the tailnet: `https://sapthagiri.tail8fb3df.ts.net/`.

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

## What is not set up

- **No domain.** `aimodeldashboard.com` is not registered; the site answers on its Tailscale name.
  Registering a domain and pointing it here would mean either Funnel or a public DNS record, both
  of which are deliberately out of scope.
- **No TLS certificate of our own.** Tailscale issues the certificate for its own name.
- **Accounts are empty.** `server\data\modelpulse.db` was created on first boot; sign-in codes
  print to the log because no SMTP is configured.
