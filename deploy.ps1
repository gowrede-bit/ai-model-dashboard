#===============================================================================
# AI Model Pulse - Windows Deploy Script (PowerShell)
#===============================================================================
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host "AI Model Pulse - Deploy Script (PowerShell)" -ForegroundColor Cyan
Write-Host "================================================================================" -ForegroundColor Cyan

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "[ERROR] This script must be run as Administrator." -ForegroundColor Red
    Write-Host "       Right-click PowerShell and select 'Run as Administrator'." -ForegroundColor Red
    exit 1
}

#===============================================================================
# STEP 1: Check Node.js 24+
#===============================================================================
Write-Host "[1/7] Checking Node.js installation..." -ForegroundColor Cyan
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js not found. Please install Node.js v24 LTS from https://nodejs.org/" -ForegroundColor Red
    Write-Host "       Then re-run this script." -ForegroundColor Red
    exit 1
}

$nodeVersion = (node --version).Replace("v","").Split(".")[0]
if ([int]$nodeVersion -ge 24) {
    Write-Host "[OK] Node.js $nodeVersion.x detected" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Node.js version $nodeVersion detected. Node.js v24+ is required." -ForegroundColor Red
    exit 1
}

#===============================================================================
# STEP 2: Install npm dependencies
#===============================================================================
Write-Host "[2/7] Installing npm dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] npm install failed." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Dependencies installed" -ForegroundColor Green

#===============================================================================
# STEP 3: Build the project
#===============================================================================
Write-Host "[3/7] Building project (SITE_ORIGIN=https://aimodeldashboard.com SITE_NOINDEX=true)..." -ForegroundColor Cyan
$env:SITE_ORIGIN = "https://aimodeldashboard.com"
$env:SITE_NOINDEX = "true"
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Build failed." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Build complete" -ForegroundColor Green

#===============================================================================
# STEP 4: Verify deploy origin
#===============================================================================
Write-Host "[4/7] Verifying deploy origin..." -ForegroundColor Cyan
node scripts/check-deploy-origin.mjs
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Deploy origin check failed." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Origin check passed" -ForegroundColor Green

#===============================================================================
# STEP 5: Create data directory
#===============================================================================
Write-Host "[5/7] Creating data directory..." -ForegroundColor Cyan
if (!(Test-Path "server\data")) {
    New-Item -ItemType Directory -Path "server\data" | Out-Null
}
Write-Host "[OK] Data directory ready" -ForegroundColor Green

#===============================================================================
# STEP 6: Check Caddy
#===============================================================================
Write-Host "[6/7] Checking Caddy installation..." -ForegroundColor Cyan
if (-not (Get-Command caddy -ErrorAction SilentlyContinue)) {
    Write-Host "[WARNING] Caddy not found. You can install it manually or use Cloudflare Tunnel instead." -ForegroundColor Yellow
    Write-Host "         See Caddyfile and cloudflare-tunnel-config.yml for options." -ForegroundColor Yellow
} else {
    Write-Host "[OK] Caddy found" -ForegroundColor Green
}

#===============================================================================
# STEP 7: Summary
#===============================================================================
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host "[7/7] DEPLOY PREPARATION COMPLETE" -ForegroundColor Cyan
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Configure .env file with your SMTP, Razorpay, and OAuth credentials" -ForegroundColor Yellow
Write-Host "  2. Set up Cloudflare Tunnel OR Caddy reverse proxy (see DEPLOY-WINDOWS.md)" -ForegroundColor Yellow
Write-Host "  3. Start the server: node server/index.mjs" -ForegroundColor Yellow
Write-Host "  4. Set up Windows Task Scheduler for the 6-hourly probe + alert digest" -ForegroundColor Yellow
Write-Host "  5. Open https://aimodeldashboard.com in your browser" -ForegroundColor Yellow
Write-Host ""
Write-Host "To start the server now:  node server/index.mjs" -ForegroundColor Green
Write-Host "================================================================================" -ForegroundColor Cyan
