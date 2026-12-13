# ModelPulse price chain - Windows.
#
# The four collection steps, in order, then a commit. Runs unattended from Task Scheduler.
#
# Why this exists: the collection must not depend on a laptop being open. The GitHub Actions
# workflow covers that in the cloud; this script is for an always-on Windows box that should
# own the job instead (or as a backup when the workflow is paused).
#
# Every step is idempotent - a second run in the same day records zero new changes.
#
# Usage:  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\price-chain.ps1
# Log:    .workbuddy-ai\logs\price-chain.log

$ErrorActionPreference = 'Continue'

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

# A Scheduled Task inherits whatever PATH the system had when it started. Name the tools
# explicitly so a machine that installed Node after boot still finds them.
$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;" + $env:PATH

# The task runs as SYSTEM, which has no user profile: the deploy key lives at a machine-wide
# path and the commit identity is passed per-command rather than read from a .gitconfig.

# Build the SAME KIND of build `deploy.bat` builds: canonicalized to the deploy domain and
# noindex until launch day. The origin is deliberately NOT the address this box is reached at
# today (Tailscale's `tailscale serve` name — see DEPLOY-WINDOWS.md): a build canonicalized to a
# tailnet host tells every crawler the real site is somewhere else, which is the one mistake this
# project's deploy gate exists to refuse. The private route in stays Tailscale either way; only
# the canonical host is the launch domain.
$SiteOrigin = 'https://aimodeldashboard.com'
$env:SITE_ORIGIN = $SiteOrigin
$env:SITE_NOINDEX = 'true'   # private build until launch day flips this to false

$DeployKey = 'C:\ProgramData\modelpulse\id_ed25519'
if (Test-Path $DeployKey) {
    $env:GIT_SSH_COMMAND = "ssh -i `"$DeployKey`" -o StrictHostKeyChecking=accept-new -o BatchMode=yes"
}
$GitId = @('-c', 'user.name=ModelPulse', '-c', 'user.email=gowthamreddy@users.noreply.github.com')

$LogDir = Join-Path $Root '.workbuddy-ai\logs'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$Log = Join-Path $LogDir 'price-chain.log'

# Bound the log: an unattended file that grows forever eventually fails to write, and the first
# sign of that is a silent day rather than a full disk.
if ((Test-Path $Log) -and ((Get-Item $Log).Length -gt 5MB)) {
    Move-Item -LiteralPath $Log -Destination ($Log + '.' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.old') -Force
}

function Say([string]$Message) {
    $line = "{0} {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Add-Content -Path $Log -Value $line
}

# The price ledger is NOT a sibling of this repo on the box (this is C:\modelpulse, the ledger is
# C:\jarv\jarvis\data\price_history.db). The build's default guesses the development layout, so
# without this the DAILY build silently drops the five-year block from the price index - and then
# COMMITS that ledger-less file to main, because the chain commits src/data/priceIndexData.*.
# That is how the published price index ended up with "ledger not available" on every 09:00 run
# while the database sat there with 21,939 input/output movements in it. The build still succeeds
# without the ledger by design; it publishes less, which is the thing nobody was reading for.
$LedgerDefault = 'C:\jarv\jarvis\data\price_history.db'
if (Test-Path $LedgerDefault) {
    $env:LEDGER_DB = $LedgerDefault
    Say '[ledger] price ledger found - the price index keeps its five-year block'
} else {
    Say '[ledger] WARNING: no price ledger - the price index will be registry-only'
}

Say '=== price chain start ==='

# Bring the clone up to date first: the repository is the record, and a stale clone would
# rewrite yesterday's numbers. --autostash because the last run leaves its own data behind.
#
# scripts\sync-site.ps1 does the whole thing: it aborts a rebase that an earlier run left
# in progress, resets the generated snapshot files to origin/main (the three collection steps
# below rewrite them anyway, so they are never hand-merged) and pulls with --rebase
# --autostash. Without that recovery the box can end up stuck mid-rebase, and a stuck
# checkout stops the price chain, the redeploy and every pull in turn.
& powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-site.ps1 2>&1 |
  ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
if ($LASTEXITCODE -ne 0) {
  Say 'pull: FAILED - refusing to collect on an unsynchronised checkout'
  Say '=== price chain end ==='
  exit 1
} else {
  Say 'pull: ok'
}

$steps = @(
    @{ Name = 'registry';         Script = 'scripts/snapshot-registry.mjs' },
    @{ Name = 'provider prices';  Script = 'scripts/snapshot-provider-prices.mjs' },
    @{ Name = 'reference prices'; Script = 'scripts/fetch-reference-prices.mjs' }
)

foreach ($step in $steps) {
    # Out-File with an explicit encoding: Windows PowerShell's `*>>` writes UTF-16, which
    # makes the log unreadable to anything that expects UTF-8.
    & node $step.Script 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
    if ($LASTEXITCODE -ne 0) {
        Say ("{0}: FAILED (exit {1})" -f $step.Name, $LASTEXITCODE)
    } else {
        Say ("{0}: ok" -f $step.Name)
    }
}

# The catalogue changelog is recorded here, because the page says "checked daily" and that has
# to be true. The generator diffs the catalogue's two committed sources — the hand-curated rows
# and the registry intake — and writes the freshness stamp on every run, including a run that
# finds nothing. Without this step the changelog sat frozen while the catalogue moved, which is
# how a maintained page reads as abandoned.
& node scripts/catalogue-changelog.mjs 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
if ($LASTEXITCODE -ne 0) {
    Say 'catalogue changelog: FAILED - the changelog would keep its old entries'
} else {
    Say 'catalogue changelog: ok'
}

# The served site is rebuilt here, not just the projection: the server reads dist/ per request,
# so a build is what makes today's prices visible to a reader. `npm run build` runs the index
# projection, the type check and the prerender as one gate, so the pages and the data cannot
# drift apart.
& npm run build 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
if ($LASTEXITCODE -ne 0) {
    Say 'site build: FAILED - the served pages still show the previous run'
} else {
    Say 'site build: ok'
}

# The assistant's catalogue digest is derived from the same snapshot the build just read, and
# `npm run build` does not write it. Rebuilding it here is what keeps "what does the assistant
# know" from being a week out of date while the pages are current.
& npm run build:assistant-index 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
if ($LASTEXITCODE -ne 0) {
    Say 'assistant index: FAILED - the assistant would answer from stale data'
} else {
    Say 'assistant index: ok'
}

# Commit only the data the collection writes. A day with no movement produces no commit, which
# is the normal case - most days nothing moves.
#
# The changelog's two files are in the list because the step above writes them: the ledger when
# an entry moved, and the freshness stamp on every run.
git add src/data/registrySnapshot.ts src/data/providerPriceSnapshot.ts src/data/referencePriceSnapshot.ts src/data/knownModelSnapshot.ts src/data/priceIndexData.ts src/data/priceIndexData.json src/data/catalogueChangelog.ts src/data/catalogueCheck.ts 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
    $stamp = Get-Date -Format 'yyyy-MM-dd'

    # The body is what the Mac's watcher shows in its notification, so it says what moved rather
    # than that something did. Taken from the index step's own line, not re-derived here.
    $summary = (Select-String -Path $Log -Pattern '^\[price-index\]' -Encoding UTF8 |
                Select-Object -Last 1).Line
    if ($summary) { $summary = $summary -replace '^\[price-index\]\s*', '' }
    if (-not $summary) { $summary = 'New readings committed.' }

    git @GitId commit -m "prices: daily collection $stamp [skip ci]" -m $summary 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
    if ($LASTEXITCODE -ne 0) {
        Say 'commit: FAILED'
        Say '=== price chain end ==='
        exit 1
    }
    Say 'commit: ok'
} else {
    Say 'no price movement today - nothing to commit'
}

# Push whatever is ahead, including a commit an earlier run left behind. Naming main explicitly
# matters: a bare push from a detached checkout fails while the commit stays local, and the next
# day's run finds no new movement and never retries it.
$ahead = '0'
$count = git rev-list --count origin/main..HEAD 2>$null
if ($LASTEXITCODE -eq 0 -and $count) { $ahead = $count.Trim() }
if ([int]$ahead -gt 0) {
    # Origin can move while the two-minute build runs: the keeper also publishes generated data.
    # A bare push then fails as non-fast-forward, which is how days looked collected while the
    # commits stayed local. Fetch and fold origin in first; the collector's figures are the
    # newer reading, so a conflicting generated file keeps this side's version.
    git fetch origin main 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
    if ($LASTEXITCODE -ne 0) {
        Say 'fetch: FAILED before push - the day stays open'
        Say '=== price chain end ==='
        exit 1
    }
    $behind = '0'
    $bcount = git rev-list --count HEAD..origin/main 2>$null
    if ($LASTEXITCODE -eq 0 -and $bcount) { $behind = $bcount.Trim() }
    if ([int]$behind -gt 0) {
        Say "origin moved during the build - merging $behind commit(s) before push"
        git @GitId merge -X ours origin/main -m 'prices: fold in origin/main before publishing' 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
        if ($LASTEXITCODE -ne 0) {
            git merge --abort 2>&1 | Out-Null
            Say 'merge: FAILED - the day stays open for the next run'
            Say '=== price chain end ==='
            exit 1
        }
    }
    git push origin main 2>&1 | ForEach-Object { "$_" } | Out-File -Append -Encoding utf8 $Log
    if ($LASTEXITCODE -ne 0) {
        Say "push: FAILED - $ahead commit(s) still local; the next run will retry"
        Say '=== price chain end ==='
        exit 1
    } else {
        Say 'push: ok'
    }
}

Say '=== price chain end ==='
