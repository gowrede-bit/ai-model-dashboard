# Install the monthly offsite restore drill as a Scheduled Task on the Windows box.
#
#   powershell -ExecutionPolicy Bypass -File scripts\install-offsite-restore-drill-task.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\install-offsite-restore-drill-task.ps1 -Uninstall
#
# WHY A WINDOWS TASK AND NOT THE MAC'S LAUNCHD AGENT
#
# The offsite copy is only a backup when it can be restored. The Mac ran this drill on
# the first day of every month; the Mac is a build and verification workstation only
# until 2027-03-31, so the box has to run the drill against its own Google Drive copy.
#
# The drill never touches the live database. It fetches the newest offsite copy and its
# manifest into a temporary directory, checks the bytes against the manifest, asks SQLite
# whether the file is whole, runs the REAL restore tool against a temporary home, and
# compares the restored file with the offsite source byte for byte.
#
# WHY THE TRIGGER IS DAILY, NOT MONTHLY
#
# Windows PowerShell's New-ScheduledTaskTrigger has no monthly trigger (the parameter is
# rejected outright), and a 30-day repetition interval drifts off the calendar. So the
# task runs every day at 04:47 and the script itself acts only when the day is the 1st;
# on every other day it prints "not due" and leaves the last real result untouched.
#
# Defaults match the deployed ModelPulse Windows box:
#   Site:    C:\modelpulse
#   Remote:  gdrive:ModelPulse Backups
#   rclone:  C:\ProgramData\ModelPulse\rclone.exe
#   config:  C:\ProgramData\ModelPulse\rclone.conf
#   state:   C:\ProgramData\ModelPulse\ModelPulse\offsite-restore-drill.json

param(
    [string]$Root = 'C:\modelpulse',
    [string]$Remote = 'gdrive:ModelPulse Backups',
    [string]$Rclone = 'C:\ProgramData\ModelPulse\rclone.exe',
    [string]$RcloneConfig = 'C:\ProgramData\ModelPulse\rclone.conf',
    [string]$StateFile = 'C:\ProgramData\ModelPulse\ModelPulse\offsite-restore-drill.json',
    [string]$TaskName = 'ModelPulseOffsiteRestoreDrill',
    [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
$wrapper = Join-Path $Root 'scripts\check-offsite-restore.mjs'
$node = 'C:\Program Files\nodejs\node.exe'

function Remove-TaskIfPresent {
    param([string]$Name)
    try {
        Unregister-ScheduledTask -TaskName $Name -Confirm:$false
        Write-Host "Removed Scheduled Task '$Name'." -ForegroundColor Green
    }
    catch {
        Write-Host "No Scheduled Task named '$Name' (nothing to remove)." -ForegroundColor Yellow
    }
}

if ($Uninstall) {
    Remove-TaskIfPresent -Name $TaskName
    exit 0
}

if (-not (Test-Path -LiteralPath $wrapper -PathType Leaf)) {
    throw "missing restore drill script: $wrapper"
}
if (-not (Test-Path -LiteralPath $node -PathType Leaf)) {
    throw "missing node: $node"
}

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $StateFile) | Out-Null

$runner = Join-Path (Split-Path -Parent $StateFile) 'run-offsite-restore-drill.bat'
$runnerLines = @(
    '@echo off',
    ('set "PATH={0};{1};%PATH%"' -f 'C:\Program Files\nodejs', 'C:\Program Files\Git\cmd'),
    ('"{0}" "{1}" --remote "{2}" --rclone "{3}" --config "{4}" --state "{5}" --day-of-month 1' -f `
        $node, $wrapper, $Remote, $Rclone, $RcloneConfig, $StateFile),
    'exit /b %ERRORLEVEL%'
)
[System.IO.File]::WriteAllLines($runner, $runnerLines, [System.Text.Encoding]::ASCII)

# Every day at 04:47; the script's --day-of-month 1 guard makes the actual drill monthly.
# The minute matches the Mac's old launchd drill so the two histories line up while both
# machines exist.
$action = New-ScheduledTaskAction -Execute $env:ComSpec `
    -Argument ('/d /c ""{0}""' -f $runner) -WorkingDirectory $Root
$trigger = New-ScheduledTaskTrigger -Daily -At '04:47'
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' `
    -LogonType ServiceAccount -RunLevel Highest
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries -StartWhenAvailable `
    -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 30) `
    -RestartCount 1 -RestartInterval (New-TimeSpan -Minutes 5)

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger `
    -Principal $principal -Settings $settings -Force `
    -Description 'Restores the newest Google Drive backup into a temporary home and proves it works (acts on the 1st).' | Out-Null

Write-Host "Registered Scheduled Task '$TaskName'." -ForegroundColor Cyan
Write-Host "  site    : $Root"
Write-Host "  remote  : $Remote"
Write-Host "  state   : $StateFile"
Write-Host "  run as  : SYSTEM, daily at 04:47; the drill itself acts on the 1st"
Write-Host 'Starting one forced run for acceptance...' -ForegroundColor Cyan
& $node $wrapper --remote $Remote --rclone $Rclone --config $RcloneConfig --state $StateFile --force
$code = $LASTEXITCODE
if ($code -eq 0) {
    Write-Host 'Acceptance run: the offsite copy restored and matched byte for byte.' -ForegroundColor Green
} elseif ($code -eq 3) {
    Write-Warning "Acceptance run: BLOCKED (exit 3) - authorize the Google Drive remote, then re-run this installer."
} else {
    Write-Warning "Acceptance run FAILED (exit $code) - read the error above before trusting this task."
}
Write-Host "Check status with: Get-ScheduledTask -TaskName '$TaskName' | Get-ScheduledTaskInfo" -ForegroundColor Cyan
Write-Host "Read the result with: Get-Content '$StateFile'" -ForegroundColor Cyan
exit $code
