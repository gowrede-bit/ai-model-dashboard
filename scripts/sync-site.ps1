# Bring the box's site checkout up to date without stalling.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-site.ps1
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-site.ps1 -Root C:\temp\clone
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
# The recovery is deliberately narrow, because the alternative — replaying the
# conflicting commits by hand — is how a data file ends up half-merged:
#
#   1. If a rebase is in progress, abort it. The commits it was replaying
#      stay reachable (they are the box's own price-collection commits and
#      the abort puts them back on the branch).
#   2. Fetch the remote.
#   3. Look at what this checkout has that the remote does not:
#        * if those commits touch ONLY the generated files, drop them and
#          reset to origin/main — the collection steps rewrite those files
#          immediately, so nothing is lost;
#        * if they touch anything else (a keeper commit, a source edit),
#          STOP. Those commits are not the collector's to throw away, and a
#          human has to decide.
#      The same rule applies to uncommitted changes: anything outside the
#      generated files is left alone and the sync refuses.
#   4. Pull with `--rebase --autostash`.
#
# If step 4 still fails, the conflict is in something a human wrote. The
# script says so and returns 1; the caller must refuse to build rather than
# serve stale code.
#
# Exit codes: 0 = the checkout is at origin/main, 1 = the sync refused or the
# pull failed.
#
# The recovery itself is tested by scripts\sync-site.test.ps1, which builds the
# stuck state in a temporary repository and runs this script against it.

param(
    [string]$Root = 'C:\modelpulse'
)

$ErrorActionPreference = 'Continue'
Set-Location $Root
$env:PATH = 'C:\Program Files\nodejs;C:\Program Files\Git\cmd;' + $env:PATH

# Every tracked file the daily loops rewrite. A file missing from this list is treated as real
# work and refuses the sync — which is how a generated `knownModelSnapshot.ts` stopped the box
# for two days. `catalogueResearch.ts` is deliberately absent: it is written by hand and reviewed.
$Generated = @(
  'src/data/registrySnapshot.ts',
  'src/data/providerPriceSnapshot.ts',
  'src/data/referencePriceSnapshot.ts',
  'src/data/priceIndexData.ts',
  'src/data/priceIndexData.json',
  'src/data/knownModelSnapshot.ts',
  'src/data/catalogueIntake.ts',
  'src/data/catalogueIntakeResearch.ts',
  'src/data/catalogueObservations.ts',
  'src/data/catalogueChangelog.ts',
  'src/data/catalogueCheck.ts',
  # The CLI's copy of the catalogue. `npm run build` runs build:cli-catalogue, which rewrites it
  # from server\data\assistant-catalogue.json, so every build leaves it looking like an edit.
  # Treating it as real work stopped the box the first time a build ran after it was tracked.
  'packages/cli/data/catalogue.json'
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

# 2. Bring the remote refs up to date.
git fetch origin 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
    Say 'fetch failed - the checkout needs a manual look'
    exit 1
}

# 3. Decide what to do with the commits this checkout has that the remote does not.
$ahead = '0'
$count = git rev-list --count origin/main..HEAD 2>$null
if ($LASTEXITCODE -eq 0 -and $count) { $ahead = $count.Trim() }

if ([int]$ahead -gt 0) {
    $touched = @(git diff --name-only origin/main..HEAD 2>$null)
    $nonGenerated = @($touched | Where-Object { $Generated -notcontains $_ })
    if ($nonGenerated.Count -gt 0) {
        Say ('local commits touch files that are not generated data: ' + ($nonGenerated -join ', '))
        Say 'refusing to drop them - a human has to look'
        exit 1
    }
    Say ("$ahead local commit(s) touch only generated data - dropping them and resyncing from origin/main")
    git reset --hard origin/main 2>&1 | Out-Host
    if ($LASTEXITCODE -ne 0) {
        Say 'the reset failed - the checkout needs a manual look'
        exit 1
    }
}

# Uncommitted work outside the generated files is never touched.
$dirty = @()
foreach ($line in @(git status --porcelain 2>$null)) {
    if ($line.Length -gt 3) { $dirty += $line.Substring(3).Trim() }
}
$dirtyNonGenerated = @($dirty | Where-Object { $Generated -notcontains $_ })
if ($dirtyNonGenerated.Count -gt 0) {
    Say ('the working tree has uncommitted changes outside the generated files: ' + ($dirtyNonGenerated -join ', '))
    Say 'refusing to discard them - a human has to look'
    exit 1
}

# Generated files are rewritten by every collection run, so their uncommitted state is
# disposable. Discard it before the pull: `--autostash` used to stash it and the pop could
# conflict on these exact files, leaving the checkout unmerged — the state this script exists
# to prevent.
if ($dirty.Count -gt 0) {
    Say 'discarding uncommitted generated data before the pull'
    foreach ($file in $Generated) {
        # Restore one path at a time: `git restore` fails the whole command on a pathspec it does
        # not know, and a fresh checkout may not carry every generated file yet.
        if (Test-Path -LiteralPath (Join-Path $Root $file)) {
            git restore --staged --worktree -- $file 2>&1 | Out-Host
        }
    }
}

# 4. The pull itself. Fast-forward only: a real divergence is a human decision, and the rebase
# this replaced is what left the checkout stopped for days.
git pull --ff-only origin main 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
    Say 'PULL FAILED - the conflict is not in generated data; a human has to look'
    exit 1
}
Say ("checkout is at " + (git rev-parse --short=12 HEAD))
exit 0
