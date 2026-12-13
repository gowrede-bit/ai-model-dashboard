# Install the Razorpay test-mode probe as a Scheduled Task on the Windows box.
#
#   powershell -ExecutionPolicy Bypass -File scripts\install-razorpay-probe-task.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\install-razorpay-probe-task.ps1 -Uninstall
#
# WHY THIS TASK EXISTS
#
# The first-90-days rule is $0 spend, no paid tier, Razorpay TEST-only. The probe
# (scripts\check-razorpay-test-mode.mjs) proves both halves of that: the keys in .env are
# rzp_test_ (exit 2 if live keys ever appear) and a ₹1 test order still succeeds (exit 3 if
# Razorpay invalidates the test keys, e.g. after the dashboard test-mode toggle is off).
# Without it, either failure is silent: checkout either starts moving real money or stops
# working, and a green site says nothing about either.
#
# The task runs every 6 hours as SYSTEM from C:\modelpulse. Its result code is the probe's
# exit code, so LastTaskResult is the answer: 0 = test mode intact, 2/3 = act.

param(
    [string]$Root = 'C:\modelpulse',
    [string]$TaskName = 'ModelPulseRazorpayProbe',
    [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
$probe = Join-Path $Root 'scripts\check-razorpay-test-mode.mjs'
$node = 'C:\Program Files\nodejs\node.exe'

if ($Uninstall) {
    try { Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false; Write-Host "Removed Scheduled Task '$TaskName'." }
    catch { Write-Host "No Scheduled Task named '$TaskName' (nothing to remove)." }
    exit 0
}

if (-not (Test-Path $probe)) { throw "Probe script not found: $probe" }

$action = New-ScheduledTaskAction -Execute $node -Argument "`"$probe`"" -WorkingDirectory $Root
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Hours 6) -RepetitionDuration (New-TimeSpan -Days 3650)
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

try { Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue } catch {}
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
Write-Host "Installed Scheduled Task '$TaskName' (every 6 h, probe exit code becomes LastTaskResult)."
Write-Host "Run it now:  & '$node' '$probe'   -  exit 0 = test mode intact and checkout works"
