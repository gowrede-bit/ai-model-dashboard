@echo off
REM ================================================================================
REM AI Model Pulse - Windows Deploy Script
REM ================================================================================
echo ================================================================================
echo AI Model Pulse - Deploy Script
echo ================================================================================

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] This script must be run as Administrator.
    echo       Right-click Command Prompt and select "Run as administrator".
    pause
    exit /b 1
)

REM ================================================================================
REM STEP 1: Install Node.js 24 if not present
REM ================================================================================
echo [1/7] Checking Node.js installation...
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Node.js not found. Please install Node.js v24 LTS from https://nodejs.org/
    echo       Then re-run this script.
    pause
    exit /b 1
)

REM `node --version` prints `v22.23.4`. The original check read token 2 (`23`) and compared it to
REM 24, so it read the *minor* as the major and refused every real Node — including the one this
REM box runs. Parse both numbers and compare them as numbers.
REM
REM The floor is 22.5, not 24: `node:sqlite` (`DatabaseSync`) is what the server and the build
REM need, and it landed in 22.5. This box runs 22.23.4 and builds, tests and serves the site on
REM it. 24 is the version the project is developed on (`engines` in package.json) and the one to
REM install if this machine is ever rebuilt.
set "NODE_MAJOR="
set "NODE_MINOR="
for /f "tokens=1,2 delims=." %%a in ('node --version') do (
    set "NODE_MAJOR=%%a"
    set "NODE_MINOR=%%b"
)
set "NODE_MAJOR=%NODE_MAJOR:v=%"
set "NODE_OK="
if %NODE_MAJOR% GTR 22 set "NODE_OK=1"
if %NODE_MAJOR% EQU 22 if %NODE_MINOR% GEQ 5 set "NODE_OK=1"
if not defined NODE_OK (
    echo [ERROR] Node.js %NODE_MAJOR%.%NODE_MINOR% detected. Node.js 22.5 or newer is required
    echo         because the server uses node:sqlite. Re-run after installing from https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js %NODE_MAJOR%.%NODE_MINOR% detected

REM ================================================================================
REM STEP 2: Install npm dependencies
REM ================================================================================
echo [2/7] Installing npm dependencies...
npm install
if %errorLevel% neq 0 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)
echo [OK] Dependencies installed

REM ================================================================================
REM STEP 3: Build the project
REM ================================================================================
echo [3/7] Building project...
set SITE_ORIGIN=https://aimodeldashboard.com

REM `SITE_NOINDEX=true` keeps every page out of search engines while the site is still a private
REM beta. Launch day is this one variable: `set MODELPULSE_NOINDEX=false && deploy.bat`
if not defined MODELPULSE_NOINDEX set MODELPULSE_NOINDEX=true
set SITE_NOINDEX=%MODELPULSE_NOINDEX%
echo [3/7] SITE_ORIGIN=%SITE_ORIGIN% SITE_NOINDEX=%SITE_NOINDEX%

REM The price-index build reads the ledger behind the model pages when it is present and
REM omits that block when it is not. On this box the two repos are not siblings (the site is
REM C:\modelpulse, the ledger is C:\jarv\jarvis), so the path is stated here. Without it the
REM build still succeeds — the page simply keeps its registry-only figures.
if exist C:\jarv\jarvis\data\price_history.db (
    set LEDGER_DB=C:\jarv\jarvis\data\price_history.db
    echo [3/7] price ledger found: the price index will include its movements
) else (
    echo [3/7] WARNING: price ledger not found - price index will be registry-only
)

npm run build
if %errorLevel% neq 0 (
    echo [ERROR] Build failed.
    pause
    exit /b 1
)
echo [OK] Build complete

REM The assistant answers from a digest of the catalogue, and `npm run build` does not write it —
REM only `npm start` does. Without this line the deployed assistant runs with whatever digest was
REM left from a previous run: the first deployment had none at all, and /assistant-api/health said
REM `entries: 0` while the rest of the site looked healthy.
npm run build:assistant-index
if %errorLevel% neq 0 (
    echo [ERROR] Assistant index build failed. The assistant would answer from stale data.
    pause
    exit /b 1
)
echo [OK] Assistant catalogue index complete

REM ================================================================================
REM STEP 4: Verify deploy origin
REM ================================================================================
echo [4/7] Verifying deploy origin...
node scripts/check-deploy-origin.mjs
if %errorLevel% neq 0 (
    echo [ERROR] Deploy origin check failed.
    pause
    exit /b 1
)
echo [OK] Origin check passed

REM ================================================================================
REM STEP 5: Create data directory
REM ================================================================================
echo [5/7] Creating data directory...
if not exist "server\data" mkdir "server\data"
echo [OK] Data directory ready

REM ================================================================================
REM STEP 6: Install Caddy (optional - for HTTPS without Cloudflare Tunnel)
REM ================================================================================
echo [6/7] Checking Caddy installation...
where caddy >nul 2>&1
if %errorLevel% neq 0 (
    echo [WARNING] Caddy not found. You can install it manually or use Cloudflare Tunnel instead.
    echo               See Caddyfile and cloudflare-tunnel-config.yml for options.
) else (
    echo [OK] Caddy found
)

REM ================================================================================
REM STEP 7: Summary
REM ================================================================================
echo [7/7] DEPLOY PREPARATION COMPLETE
echo ================================================================================
echo.
echo Next steps:
echo   1. Put the credentials in .env (SMTP + OAuth now; Razorpay when the live keys arrive)
echo   2. Point a Cloudflare Tunnel at http://127.0.0.1:4173 (see DEPLOY-WINDOWS.md)
echo   3. Start the server: node server/index.mjs
echo   4. Set up Windows Task Scheduler for the 6-hourly probe + alert digest
echo   5. Open https://aimodeldashboard.com in your browser
echo.
echo To start the server now: node server/index.mjs
echo ================================================================================
pause
