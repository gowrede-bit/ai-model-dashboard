# Serve the built site — for Tailscale Funnel, or any reverse proxy in front of this machine.
#
# Why this exists: `npm run serve:public` writes its variables with Unix syntax
# (`HOST=0.0.0.0 PORT=4173 node server/index.mjs`). cmd cannot parse that — it tries to run a
# program called `HOST=0.0.0.0` and fails. This wrapper sets the same variables properly and
# runs the same server, so the command is identical on both platforms.
#
# Bound to 127.0.0.1 on purpose: Tailscale's proxy connects from the same machine, so the site
# is reachable through Funnel without also being exposed to the whole LAN.
#
# Usage:  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\serve-site.ps1

$ErrorActionPreference = 'Stop'

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;" + $env:PATH
$env:HOST = '127.0.0.1'
$env:PORT = '4173'

if (-not (Test-Path (Join-Path $Root 'dist\index.html'))) {
    Write-Error 'No build in dist\. Run: npm run build'
    exit 1
}

Write-Output "serving $Root on http://127.0.0.1:$($env:PORT)"
& node server/index.mjs
