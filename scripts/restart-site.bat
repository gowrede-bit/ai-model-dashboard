@echo off
REM ================================================================================
REM Restart the ModelPulse site supervisor on this box.
REM
REM Why this is a script and not a one-liner on the SSH command line: a `Start-Process` or a
REM `start` child of an SSH session dies with the session, so the site would come up and then
REM vanish the moment the connection closed. WMI (`Win32_Process.Create`) starts the process
REM in the machine's own context instead, so it outlives whoever asked for it.
REM
REM Use it after changing `.env` (the server reads the file once, at boot) or after a deploy.
REM
REM Log: C:\modelpulse\.workbuddy-ai\logs\site.log
REM ================================================================================
setlocal

echo [1/3] stopping the current supervisor...
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='powershell.exe'\" | Where-Object { $_.CommandLine -like '*serve-site.ps1*' } | ForEach-Object { Write-Host ('  stopping powershell ' + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force }"

echo [2/3] stopping the current node server...
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='node.exe'\" | Where-Object { $_.CommandLine -like '*index.mjs*' } | ForEach-Object { Write-Host ('  stopping node ' + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force }"

timeout /t 3 /nobreak >nul 2>&1

echo [3/3] starting the supervisor via WMI...
powershell -NoProfile -Command "([wmiclass]'Win32_Process').Create('powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\modelpulse\scripts\serve-site.ps1') | Out-Null"

powershell -NoProfile -Command "Start-Sleep -Seconds 6"
echo.
echo Done. Check it with:
echo   curl -s -o nul -w "%%{http_code}" http://127.0.0.1:4173/api/health
echo   type C:\modelpulse\.workbuddy-ai\logs\site.log
