@echo off
REM ================================================================================
REM Point the Cloudflare Tunnel at this box.
REM
REM Why a tunnel and not a port forward: this machine is behind a router nobody has access to,
REM so there is no way to open 443 to the internet. `cloudflared` makes an *outbound* connection
REM to Cloudflare's edge, so nothing has to be opened inbound, no public IP is needed, and Cloudflare
REM issues the TLS certificate for the domain. The origin stays bound to 127.0.0.1:4173 - the tunnel
REM is the only way in, exactly like Tailscale is today.
REM
REM Usage (as Administrator, which `cloudflared service install` requires):
REM
REM     scripts\start-tunnel.bat <TUNNEL-TOKEN>
REM
REM Get the token from the Cloudflare dashboard, in this order:
REM
REM   1. dash.cloudflare.com -> add the domain `aimodeldashboard.com` (free plan) and change the
REM      two nameservers at BigRock to the ones Cloudflare shows.
REM   2. Zero Trust -> Networks -> Tunnels -> Create a tunnel -> Cloudflared -> name it `modelpulse`.
REM   3. Add a Public Hostname:  aimodeldashboard.com  ->  HTTP  ->  localhost:4173
REM      (the DNS record is created by this step; do not add it by hand.)
REM   4. Copy the token from the install command the dashboard shows, and pass it to this script.
REM
REM The service it installs starts on boot, so the site comes back after a reboot without anyone
REM logging in. Verify with:  cloudflared tunnel info modelpulse
REM ================================================================================
setlocal
set CLOUDFLARED=C:\modelpulse\bin\cloudflared.exe

if not exist "%CLOUDFLARED%" (
    echo [ERROR] %CLOUDFLARED% not found.
    echo         Install it with:
    echo           curl -L -o C:\modelpulse\bin\cloudflared.exe https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe
    pause
    exit /b 1
)

if "%~1"=="" (
    echo Usage: %~nx0 ^<TUNNEL-TOKEN^>
    echo.
    echo No token given. Two ways to get one:
    echo   a^) dashboard: Zero Trust -^> Networks -^> Tunnels -^> Create ^(recommended, no browser on this box^)
    echo   b^) command line:  "%CLOUDFLARED%" tunnel login
    echo                     "%CLOUDFLARED%" tunnel create modelpulse
    echo                     "%CLOUDFLARED%" tunnel route dns modelpulse aimodeldashboard.com
    echo      then `cloudflared tunnel run --config cloudflare-tunnel-config.yml modelpulse`
    echo      and finally `cloudflared service install` with the tunnel name.
    echo.
    echo See DEPLOY-WINDOWS.md -^> Publishing on a domain.
    pause
    exit /b 1
)

echo [1/3] checking the origin is answering...
curl -s -o nul -w "  127.0.0.1:4173 -> %%{http_code}\n" http://127.0.0.1:4173/api/health
if errorlevel 1 echo  [WARNING] the site is not answering on 4173 - start it first: scripts\restart-site.bat

echo [2/3] installing the tunnel as a Windows service...
"%CLOUDFLARED%" service install %1
if errorlevel 1 (
    echo [ERROR] service install failed. Run this script as Administrator.
    pause
    exit /b 1
)

echo [3/3] starting it...
net start Cloudflared 2>nul
"%CLOUDFLARED%" tunnel info modelpulse 2>nul

echo.
echo Done. The tunnel now serves https://aimodeldashboard.com -> http://127.0.0.1:4173
echo Check it from anywhere:  curl -s -o nul -w "%%{http_code}\n" https://aimodeldashboard.com/price-index
echo ================================================================================
