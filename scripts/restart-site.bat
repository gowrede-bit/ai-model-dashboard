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

REM The scheduled task's own instance goes first, and it is stopped as a *task*.
REM
REM `ModelPulseSite` is a boot trigger that runs this same supervisor, and its restart policy
REM is 999 attempts a minute apart. Killing its powershell process (as this script used to do)
REM left the task believing it had failed, so Task Scheduler started it again - and the new
REM supervisor could not bind port 4173 because the one this script had just started held it.
REM That fight wrote `EADDRINUSE` into the site's log 237,430 times in an hour on 2026-12-08.
REM Stopping the task ends the instance *and* the scheduler's interest in it, so exactly one
REM supervisor is left: the one this script starts.
echo [0/4] stopping the scheduled task's instance...
powershell -NoProfile -Command "Stop-ScheduledTask -TaskName 'ModelPulseSite' -ErrorAction SilentlyContinue; Write-Host '  ModelPulseSite stopped'"

echo [1/4] stopping the current supervisor...
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='powershell.exe'\" | Where-Object { $_.CommandLine -like '*serve-site.ps1*' } | ForEach-Object { Write-Host ('  stopping powershell ' + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force }"

echo [2/4] stopping the current node server...
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='node.exe'\" | Where-Object { $_.CommandLine -like '*index.mjs*' } | ForEach-Object { Write-Host ('  stopping node ' + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force }"

timeout /t 3 /nobreak >nul 2>&1

echo [3/4] starting the supervisor via WMI...
powershell -NoProfile -Command "([wmiclass]'Win32_Process').Create('powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\modelpulse\scripts\serve-site.ps1') | Out-Null"

echo [4/4] waiting for the site to answer...
powershell -NoProfile -Command "Start-Sleep -Seconds 6"
echo.
echo Done. Check it with:
echo   curl -s -o nul -w "%%{http_code}" http://127.0.0.1:4173/api/health
echo   type C:\modelpulse\.workbuddy-ai\logs\site.log
