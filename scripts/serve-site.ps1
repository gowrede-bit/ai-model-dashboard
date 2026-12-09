# Serve the built site on this machine - the Windows box's job as a server.
#
# Reachable only over the tailnet: the listener is bound to 127.0.0.1 and Tailscale's `serve`
# proxy is what publishes it to the other devices. Nothing is exposed to the public internet
# (Funnel is deliberately off) and nothing is exposed to the LAN.
#
# This is a supervisor, not a one-shot: if the server process exits - a crash, an out-of-memory
# kill, a bad request that takes it down - it is restarted after a short pause and the reason is
# written to the log. A server that dies silently at 3am is worse than one that never started,
# because nothing tells you it is gone.
#
# Why this exists at all: `npm run serve:public` writes its variables with Unix syntax
# (`HOST=0.0.0.0 PORT=4173 node server/index.mjs`), which cmd cannot parse - it tries to run a
# program called `HOST=0.0.0.0`.
#
# Usage:  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\serve-site.ps1
# Log:    .workbuddy-ai\logs\site.log

$ErrorActionPreference = 'Continue'

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;" + $env:PATH
$env:HOST = '127.0.0.1'
$env:PORT = '4173'

# The price ledger lives in the assistant repo, which is NOT a sibling of this one on the box
# (this is C:\modelpulse, the ledger is C:\jarv\jarvis\data\price_history.db). The server's
# default guesses the development layout, so the real path has to be stated here. It is opened
# read-only; if it is missing the price-history routes answer 503 and the rest of the site is
# unaffected, which is the intended failure - never an empty chart.
$LedgerDefault = 'C:\jarv\jarvis\data\price_history.db'
if (-not $env:LEDGER_DB) {
    if (Test-Path $LedgerDefault) { $env:LEDGER_DB = $LedgerDefault }
    else { Write-Warning "price ledger not found at $LedgerDefault - /api/price-history will answer 503" }
}

$LogDir = Join-Path $Root '.workbuddy-ai\logs'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$Log = Join-Path $LogDir 'site.log'

function Say([string]$Message) {
    $line = "{0} {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Add-Content -Path $Log -Value $line -Encoding utf8
}

# Keep the log a log.
#
# It grew to 117MB on 2026-12-08, and almost all of it was one line repeated: a second
# supervisor could not bind port 4173 and said so every ten seconds for an hour (237,430
# `EADDRINUSE` lines). A log nobody can read is not evidence, and a disk filling with it is
# not free. The newest lines are kept and the file is trimmed on start.
$LogMaxBytes = 5MB
function Trim-Log {
    if (-not (Test-Path $Log)) { return }
    $size = (Get-Item $Log).Length
    if ($size -le $LogMaxBytes) { return }
    try {
        $lines = Get-Content $Log -Tail 4000 -Encoding utf8
        Set-Content -Path $Log -Value $lines -Encoding utf8
        Say ("log trimmed from {0}MB to {1} lines" -f [math]::Round($size / 1MB, 1), $lines.Count)
    } catch {
        Write-Warning ("could not trim the log: {0}" -f $_.Exception.Message)
    }
}
Trim-Log

# Kaspersky intercepts TLS on this box. Node uses its own CA bundle, so every fetch() failed with
# SELF_SIGNED_CERT_IN_CHAIN while curl (the Windows store) worked - which took the assistant and
# every provider call down. The fix is to trust the interception root Kaspersky installs into the
# Windows store; the exported copy is carried in `certs\` so a rebuilt box gets it back.
#
# Guarded on purpose, and only after `Say` exists so the log can say so: a machine without
# Kaspersky has no such root, and pointing NODE_EXTRA_CA_CERTS at a missing file would fail its
# startup for no reason. It is a certificate, not a key - DEPLOY-WINDOWS.md says how to re-export.
$caCert = Join-Path $Root 'certs\kaspersky-root.pem'
if (Test-Path $caCert) {
    $env:NODE_EXTRA_CA_CERTS = $caCert
    Say 'trusting the local TLS interception root (Kaspersky)'
}

if (-not (Test-Path (Join-Path $Root 'dist\index.html'))) {
    Say 'no build in dist\ - refusing to start. Run: npm run build'
    Write-Error 'No build in dist\. Run: npm run build'
    exit 1
}

# One supervisor, never two.
#
# There are two ways this supervisor is started: the `ModelPulseSite` scheduled task (a boot
# trigger) and `scripts\restart-site.bat` (which starts it through WMI so it outlives the SSH
# session). They used to fight: a deploy killed the task's instance, Task Scheduler restarted it
# a minute later (its restart policy is 999 attempts), and the restarted supervisor could not
# bind port 4173 because the deploy's instance held it - so it wrote `EADDRINUSE` every ten
# seconds until something gave. The site's own log carried 237,000 of those lines, and the task
# was left reporting a failed run for a site that was serving perfectly well.
#
# So the supervisor asks the port who is already there. If somebody else is serving, this
# instance says so and exits 0 - a clean exit is not a failure, so nothing restarts it, and the
# log stays a record of the site rather than of a fight between two copies of the site.
$PortInUse = Get-NetTCPConnection -LocalPort $env:PORT -State Listen -ErrorAction SilentlyContinue
if ($PortInUse) {
    $ownerPid = ($PortInUse | Select-Object -First 1).OwningProcess
    $owner = Get-CimInstance Win32_Process -Filter "ProcessId = $ownerPid" -ErrorAction SilentlyContinue
    $ownerCmd = if ($owner) { ($owner.CommandLine -replace '\s+', ' ').Trim() } else { 'unknown' }
    Say "port $($env:PORT) is already served by pid $ownerPid ($ownerCmd) - nothing to do"
    exit 0
}

Say "supervisor start - serving $Root on http://127.0.0.1:$($env:PORT)"

while ($true) {
    $started = Get-Date
    Say 'starting server'
    & node server/index.mjs 2>&1 | ForEach-Object { Add-Content -Path $Log -Value $_ -Encoding utf8 }
    $code = $LASTEXITCODE
    $ran = [math]::Round(((Get-Date) - $started).TotalSeconds)

    # A clean exit after a long run is still an exit; restart either way, but say which.
    Say ("server exited after {0}s (code {1}) - restarting in 10s" -f $ran, $code)
    Start-Sleep -Seconds 10
}

