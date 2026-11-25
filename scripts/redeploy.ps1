# Redeploy the live site: pull, build with the real origin, restart, report.
# Run by the co-founder after a merge (deploy_command in cofounder_policy.json).
# It must be non-interactive: no prompts, no admin elevation.
$ErrorActionPreference = 'Continue'
Set-Location 'C:\modelpulse'
$env:PATH = 'C:\Program Files\nodejs;C:\Program Files\Git\cmd;' + $env:PATH

# The build's two variables, and they are the same two `deploy.bat` sets - a redeploy that
# disagreed with the launch deploy would undo it the first time the co-founder ran this.
#
# SITE_ORIGIN is the deploy domain, never the address this box is reached at. The private route in
# is Tailscale's (`tailscale serve`), and canonicalising to it tells every crawler the real site is
# somewhere else - the one thing `verify:deploy-origin` exists to refuse.
$env:SITE_ORIGIN = 'https://aimodeldashboard.com'

# SITE_NOINDEX is the launch-day switch, and it defaults to PRIVATE. A rebuild that left it unset
# produced a public-form build: `robots.txt` naming a sitemap and pages with no noindex, on a site
# nobody has approved for indexing yet. Launch day is this one variable, exactly as in deploy.bat.
if (-not $env:MODELPULSE_NOINDEX) { $env:MODELPULSE_NOINDEX = 'true' }
$env:SITE_NOINDEX = $env:MODELPULSE_NOINDEX
Write-Host "[deploy] origin $env:SITE_ORIGIN  noindex $env:SITE_NOINDEX"

# The ledger is NOT a sibling of this repo on the box (this is C:\modelpulse, the ledger is
# C:\jarv\jarvis\data\price_history.db), so the build cannot find it on its own. Without this the
# rebuild still succeeds - it just silently drops the five-year block from the price index, which
# is a rebuild that publishes less than the build before it.
$LedgerDefault = 'C:\jarv\jarvis\data\price_history.db'
if (Test-Path $LedgerDefault) {
    $env:LEDGER_DB = $LedgerDefault
    Write-Host '[deploy] price ledger found - the index keeps its five-year block'
} else {
    Write-Host '[deploy] WARNING: no price ledger - the price index will be registry-only'
}

# Rebase with autostash, the same way the keepers sync: the box's daily collection can leave the
# generated price-index files modified, and `--ff-only` would refuse to pull for that reason — then
# the script would build the code from before the merge it was called to deploy. A conflict is a
# different matter: fail rather than report success for a build nobody merged.
#
# scripts\sync-site.ps1 owns the recovery: it aborts a rebase that an earlier run left in
# progress (a stuck checkout refuses every pull and every build), resets the generated snapshot
# files to origin/main so they are never hand-merged, and pulls. If the pull still fails, the
# conflict is in something a human wrote and the redeploy must stop.
& powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-site.ps1 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) { Write-Host '[deploy] PULL FAILED - refusing to build stale code'; exit 1 }

npm run build 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) { Write-Host '[deploy] BUILD FAILED'; exit 1 }

# The assistant answers from a digest the build does not regenerate. `deploy.bat` builds it as a
# separate step for that reason; a redeploy that skipped it would leave the assistant describing
# the catalogue as it was the last time someone ran the full deploy.
npm run build:assistant-index 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) { Write-Host '[deploy] ASSISTANT INDEX FAILED'; exit 1 }

# The gate, not a formality: it reads the built artefact and refuses a public-form build when this
# is meant to be private (and the reverse on launch day), a placeholder/localhost/HTTP origin, or a
# build that mixes hosts across sitemap/landing/llms.txt/robots.txt.
node scripts/check-deploy-origin.mjs 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) { Write-Host '[deploy] ORIGIN CHECK FAILED'; exit 1 }

& 'C:\modelpulse\scripts\restart-site.bat' 2>&1 | Out-Host
Start-Sleep -Seconds 12
try {
  $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 15 'http://127.0.0.1:4173/api/health'
  Write-Host "[deploy] health $($r.StatusCode)"
  if ($r.StatusCode -ne 200) { exit 1 }
} catch { Write-Host '[deploy] health check failed'; exit 1 }
exit 0
