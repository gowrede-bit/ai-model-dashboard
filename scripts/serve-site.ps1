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

