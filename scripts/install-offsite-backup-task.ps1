# Install the offsite backup to Google Drive as a Scheduled Task on the Windows box.
#
#   powershell -ExecutionPolicy Bypass -File scripts\install-offsite-backup-task.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\install-offsite-backup-task.ps1 -Uninstall
#
# WHY A WINDOWS TASK AND NOT THE MAC'S LAUNCHD AGENT
#
# The Mac used to pull the site's database backup into its own Google Drive folder. The
# Mac is a build and verification workstation only until 2027-03-31, so the box has to
# make the copy itself — otherwise the only offsite copy of the accounts database stops
# when the Mac does. This task pushes the box's newest verified backup to the same
# Google Drive folder and verifies the bytes that arrived.
#
# The task is deliberately separate from the site's own backup routine: that routine
# writes the backup ON the box, this one proves a copy exists OFF it.
#
# Defaults match the deployed ModelPulse Windows box:
#   Site:    C:\modelpulse
#   Remote:  gdrive:ModelPulse Backups   (the same Google Drive folder the Mac wrote)
#   rclone:  C:\ProgramData\ModelPulse\rclone.exe
#   config:  C:\ProgramData\ModelPulse\rclone.conf
#   state:   C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json
#
# The task runs as SYSTEM and needs the machine-local rclone configuration above. Until
# that configuration exists the run reports BLOCKED (exit 3) and writes that fact to the
# state file; it never claims a copy exists.

param(
    [string]$Root = 'C:\modelpulse',
    [string]$Remote = 'gdrive:ModelPulse Backups',
    [string]$Rclone = 'C:\ProgramData\ModelPulse\rclone.exe',
    [string]$RcloneConfig = 'C:\ProgramData\ModelPulse\rclone.conf',
    [string]$StateFile = 'C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json',
    [string]$TaskName = 'ModelPulseOffsiteBackup',
    [int]$Keep = 30,
    [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
$wrapper = Join-Path $Root 'scripts\push-offsite-backup.mjs'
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
    throw "missing push script: $wrapper"
}
if (-not (Test-Path -LiteralPath $node -PathType Leaf)) {
    throw "missing node: $node"
}

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $StateFile) | Out-Null

# The generated runner makes the task's paths explicit; the tracked script stays usable
# for a one-off run with environment variables.
$runner = Join-Path (Split-Path -Parent $StateFile) 'run-offsite-backup.bat'
$runnerLines = @(
    '@echo off',
    ('set "PATH={0};{1};%PATH%"' -f 'C:\Program Files\nodejs', 'C:\Program Files\Git\cmd'),
    ('"{0}" "{1}" --remote "{2}" --rclone "{3}" --config "{4}" --keep {5} --state "{6}"' -f `
        $node, $wrapper, $Remote, $Rclone, $RcloneConfig, $Keep, $StateFile),
    'exit /b %ERRORLEVEL%'
)
[System.IO.File]::WriteAllLines($runner, $runnerLines, [System.Text.Encoding]::ASCII)

# Every six hours, at seventeen minutes past the hour: the same rhythm the Mac's launchd
# agent used, so the folder's contents keep the same shape whoever writes it.
$base = (Get-Date).Date
$next = $base.AddMinutes(17)
while ($next -le (Get-Date)) { $next = $next.AddHours(6) }

$action = New-ScheduledTaskAction -Execute $env:ComSpec `
    -Argument ('/d /c ""{0}""' -f $runner) -WorkingDirectory $Root
$trigger = New-ScheduledTaskTrigger -Once -At $next `
    -RepetitionInterval (New-TimeSpan -Hours 6) `
    -RepetitionDuration (New-TimeSpan -Days 3650)
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' `
    -LogonType ServiceAccount -RunLevel Highest
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries -StartWhenAvailable `
    -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 30) `
    -RestartCount 2 -RestartInterval (New-TimeSpan -Minutes 5)

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger `
    -Principal $principal -Settings $settings -Force `
    -Description 'Pushes the newest verified site backup to Google Drive and verifies the bytes that arrived.' | Out-Null

Write-Host "Registered Scheduled Task '$TaskName'." -ForegroundColor Cyan
Write-Host "  site    : $Root"
Write-Host "  remote  : $Remote"
Write-Host "  rclone  : $Rclone"
Write-Host "  config  : $RcloneConfig"
Write-Host "  state   : $StateFile"
Write-Host "  run as  : SYSTEM, every 6 hours"
if (-not (Test-Path -LiteralPath $Rclone -PathType Leaf)) {
    Write-Warning "rclone is not installed at $Rclone yet - the run will report BLOCKED until it is."
}
if (-not (Test-Path -LiteralPath $RcloneConfig -PathType Leaf)) {
    Write-Warning "no rclone configuration at $RcloneConfig yet - the run will report BLOCKED until the Google Drive remote is authorized."
}
Write-Host 'Starting one run for acceptance...' -ForegroundColor Cyan
Start-ScheduledTask -TaskName $TaskName
Write-Host "Check status with: Get-ScheduledTask -TaskName '$TaskName' | Get-ScheduledTaskInfo" -ForegroundColor Cyan
Write-Host "Read the result with: Get-Content '$StateFile'" -ForegroundColor Cyan
