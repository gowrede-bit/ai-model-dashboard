# Install a new rclone config on the box, with the owner's own Google client id, and prove it.
#
#   powershell -ExecutionPolicy Bypass -File scripts\install-rclone-config.ps1 `
#     -Config C:\path\to\new-rclone.conf
#
# WHY A SCRIPT AND NOT A MANUAL COPY
#
# The new config holds a client secret and an OAuth token, and it replaces the file the backup
# task reads as SYSTEM. Copying it by hand means: putting a secret on the box, setting the ACL
# by hand, and hoping the remote still answers afterwards. This script does all three and prints
# what it found — the credential mode, the remote's answer, and the acceptance push's result —
# so the change is proven rather than assumed.
#
# WHY THE CONFIG MUST BE RE-MADE, NOT EDITED
#
# The token in the current config was issued by rclone's shared client. A refresh token belongs
# to the OAuth client that issued it, so putting a new client_id beside the old token produces a
# remote that cannot refresh and fails with `invalid_grant`. The new config must therefore come
# from a fresh `rclone config` on a machine with a browser — see scripts/GOOGLE-DRIVE-OFFSITE.md.
#
# THE SCRIPT NEVER PRINTS A SECRET
#
# The client secret and the token are copied verbatim and never echoed. The client id is shown
# only as its last four characters.

param(
    # The new rclone config, made on a machine with a browser.
    [Parameter(Mandatory = $true)]
    [string]$Config,
    [string]$Root = 'C:\modelpulse',
    [string]$Remote = 'gdrive:ModelPulse Backups',
    [string]$Rclone = 'C:\ProgramData\ModelPulse\rclone.exe',
    [string]$RcloneConfig = 'C:\ProgramData\ModelPulse\rclone.conf',
    [string]$StateFile = 'C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json',
    # Skip the acceptance push (the push writes to the real remote; the drill reads it back).
    [switch]$NoPush
)

$ErrorActionPreference = 'Stop'
$node = 'C:\Program Files\nodejs\node.exe'

function Write-Step {
    param([string]$Message)
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Write-Ok {
    param([string]$Message)
    Write-Host "    $Message" -ForegroundColor Green
}

if (-not (Test-Path -LiteralPath $Config -PathType Leaf)) {
    throw "the new config does not exist: $Config"
}
if (-not (Test-Path -LiteralPath $Rclone -PathType Leaf)) {
    throw "rclone is not installed on this machine: $Rclone"
}
if (-not (Test-Path -LiteralPath $node -PathType Leaf)) {
    throw "node is not installed on this machine: $node"
}

# ── 1. What the new config says, before it is allowed near the box ─────────────
Write-Step 'Reading the new config'
$check = & $node (Join-Path $Root 'scripts\check-offsite-client-id.mjs') `
    --config $Config --remote $Remote 2>&1
$check | ForEach-Object { Write-Host "    $_" }
$mode = ($check | Select-String -Pattern 'offsite credential: ([A-Za-z-]+)').Matches.Groups[1].Value
if ($mode -ne 'own' -and $mode -ne 'service-account') {
    throw "the new config does not use its own client id or a service account (mode: '$mode') — refusing to install it."
}
if ($mode -eq 'own') {
    Write-Ok 'the new config names its own Google client id'
} else {
    Write-Ok 'the new config names a Google service account — nothing to expire'
}

# ── 2. The old config, kept ────────────────────────────────────────────────────
$backup = "$RcloneConfig.replaced-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
if (Test-Path -LiteralPath $RcloneConfig -PathType Leaf) {
    Copy-Item -LiteralPath $RcloneConfig -Destination $backup -Force
    Write-Ok "the previous config is kept at $backup"
}

# ── 3. Install it, with the ACL the SYSTEM task needs ─────────────────────────
Write-Step 'Installing the new config'
Copy-Item -LiteralPath $Config -Destination $RcloneConfig -Force
& icacls $RcloneConfig /inheritance:r /grant:r "SYSTEM:(R)" "Administrators:(F)" | Out-Null
Write-Ok "installed at $RcloneConfig (SYSTEM read, Administrators full control)"

# ── 4. The remote, asked directly ──────────────────────────────────────────────
Write-Step 'Asking the remote whether it answers'
$listing = & $Rclone --config $RcloneConfig lsd "$($Remote.Split(':')[0]):" 2>&1
$notice = ($listing | Select-String -Pattern 'shared Google Drive client_id').Count -gt 0
if ($notice) {
    throw 'the installed config still prints the shared-client NOTICE — the copy was not changed.'
}
if ($LASTEXITCODE -ne 0) {
    throw "rclone could not list the remote: $listing"
}
Write-Ok 'the remote answers, and the shared-client NOTICE is gone'

# ── 5. The acceptance push, which reads the bytes back out of the remote ───────
if ($NoPush) {
    Write-Step 'Skipping the acceptance push (-NoPush)'
} else {
    Write-Step 'Running the acceptance push'
    & $node (Join-Path $Root 'scripts\push-offsite-backup.mjs') --remote $Remote `
        --rclone $Rclone --config $RcloneConfig 2>&1 | ForEach-Object { Write-Host "    $_" }
    if ($LASTEXITCODE -ne 0) {
        throw "the acceptance push failed with exit code $LASTEXITCODE — the previous config is at $backup"
    }
    if (Test-Path -LiteralPath $StateFile -PathType Leaf) {
        $state = Get-Content -LiteralPath $StateFile -Raw | ConvertFrom-Json
        Write-Ok "the push wrote: ok=$($state.ok) verifiedRemote=$($state.verifiedRemote) file=$($state.file)"
        if (-not $state.verifiedRemote) {
            throw 'the push did not verify the bytes that arrived.'
        }
    }
}

Write-Host ''
Write-Host 'Done.' -ForegroundColor Green
Write-Host 'Now re-run the restore drill so the proof uses the new token too:' -ForegroundColor Yellow
Write-Host "  powershell -ExecutionPolicy Bypass -File $Root\scripts\install-offsite-restore-drill-task.ps1" -ForegroundColor Yellow
