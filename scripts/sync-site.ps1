# Bring the box's site checkout up to date without stalling.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-site.ps1
#
# WHY THIS EXISTS
# ---------------
# The box collects prices and the GitHub Actions workflow collects them too.
# Both write the same generated snapshot files
# (src/data/registrySnapshot.ts, src/data/providerPriceSnapshot.ts,
# src/data/referencePriceSnapshot.ts, src/data/priceIndexData.ts and
# src/data/priceIndexData.json), so a rebase can stop on a conflict. A
# checkout left mid-rebase is worse than a dirty one: the next run's
# `git pull --rebase` refuses to start, the redeploy refuses to build, and
# the box silently stops updating the site it serves.
#
# The recovery is deliberately narrow:
#
#   1. If a rebase is in progress, abort it. The commits it was replaying
#      stay reachable (they are the box's own price-collection commits and
#      the abort puts them back on the branch).
#   2. Reset the five generated files to `origin/main`. They are rewritten by
#      the collection steps that run immediately afterwards, so the box never
#      hand-merges generated data. Nothing else in the checkout is touched.
#   3. Pull with `--rebase --autostash`.
#
# If step 3 still fails, the conflict is in something a human wrote. The
# script says so and returns 1; the caller must refuse to build rather than
# serve stale code.
#
# Exit codes: 0 = the checkout is at origin/main, 1 = the pull failed.

$ErrorActionPreference = 'Continue'
Set-Location 'C:\modelpulse'
$env:PATH = 'C:\Program Files\nodejs;C:\Program Files\Git\cmd;' + $env:PATH

$Generated = @(
  'src/data/registrySnapshot.ts',
  'src/data/providerPriceSnapshot.ts',
  'src/data/referencePriceSnapshot.ts',
  'src/data/priceIndexData.ts',
  'src/data/priceIndexData.json'
)

function Say([string]$Message) {
  Write-Host ("[sync] " + $Message)
}

# 1. A rebase left in progress blocks everything; abort it first.
$rebaseInProgress = (Test-Path '.git\rebase-merge') -or (Test-Path '.git\rebase-apply')
if ($rebaseInProgress) {
  Say 'a rebase was left in progress - aborting it'
  git rebase --abort 2>&1 | Out-Host
  if ($LASTEXITCODE -ne 0) {
    Say 'the abort failed - the checkout needs a manual look'
    exit 1
  }
}

# 2. Generated snapshots follow the remote; the collection rewrites them.
git fetch origin 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
  Say 'fetch failed - the checkout needs a manual look'
  exit 1
}
git checkout origin/main -- $Generated 2>&1 | Out-Host
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  Say 'local generated snapshots differed - committing the resync so the pull can proceed'
  git commit -m 'prices: resync generated snapshots [skip ci]' 2>&1 | Out-Host
}

# 3. The pull itself.
git pull --rebase --autostash origin main 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
  Say 'PULL FAILED - the conflict is not in generated data; a human has to look'
  exit 1
}
Say ("checkout is at " + (git rev-parse --short=12 HEAD))
exit 0
