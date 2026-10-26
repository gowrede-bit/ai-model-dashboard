@echo off
REM ================================================================================
REM ModelPulse AI - Windows Deploy Script
================================================================================
echo ================================================================================
echo ModelPulse AI - Deploy Script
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
================================================================================
echo [1/7] Checking Node.js installation...
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Node.js not found. Please install Node.js v24 LTS from https://nodejs.org/
    echo       Then re-run this script.
    pause
    exit /b 1
)

for /f "tokens=2 delims=." %%a in ('node --version') do set NODE_MAJOR=%%a
if "%NODE_MAJOR%" GEQ "24" (
    echo [OK] Node.js %NODE_MAJOR%.x detected
) else (
    echo [ERROR] Node.js version %NODE_MAJOR% detected. Node.js v24+ is required.
    pause
    exit /b 1
)

REM ================================================================================
REM STEP 2: Install npm dependencies
================================================================================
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
================================================================================
echo [3/7] Building project (SITE_ORIGIN=https://aimodeldashboard.com SITE_NOINDEX=true)...
set SITE_ORIGIN=https://aimodeldashboard.com
set SITE_NOINDEX=true
npm run build
if %errorLevel% neq 0 (
    echo [ERROR] Build failed.
    pause
    exit /b 1
)
echo [OK] Build complete

REM ================================================================================
REM STEP 4: Verify deploy origin
================================================================================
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
================================================================================
echo [5/7] Creating data directory...
if not exist "server\data" mkdir "server\data"
echo [OK] Data directory ready

REM ================================================================================
REM STEP 6: Install Caddy (optional - for HTTPS without Cloudflare Tunnel)
================================================================================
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
================================================================================
echo ================================================================================
echo [7/7] DEPLOY PREPARATION COMPLETE
echo ================================================================================
echo.
echo Next steps:
echo   1. Configure .env file with your SMTP, Razorpay, and OAuth credentials
echo   2. Set up Cloudflare Tunnel OR Caddy reverse proxy (see DEPLOY-WINDOWS.md)
ir
   3. Start the server: node server/index.mjs
   4. Set up Windows Task Scheduler for the 6-hourly probe + alert digest
   5. Open https://aimodeldashboard.com in your browser
echo.
echo To start the server now: node server/index.mjs
echo ================================================================================
pause
