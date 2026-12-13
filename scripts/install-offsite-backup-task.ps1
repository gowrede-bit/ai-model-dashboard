# Install the offsite backup to a private GitHub repository as a Scheduled Task on the Windows box.
#
#   powershell -ExecutionPolicy Bypass -File scripts\install-offsite-backup-task.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\install-offsite-backup-task.ps1 -Uninstall
#
# WHY A WINDOWS TASK AND NOT THE MAC'S LAUNCHD AGENT
#
# The Mac used to pull the site's database backup into its own Google Drive folder. The
# Mac is a build and verification workstation only until 2027-03-31, so the box has to
# make the copy itself — otherwise the only offsite copy of the accounts database stops
# when the Mac does. This task pushes the box's newest verified backup to a private
# GitHub repository and verifies the bytes that arrived.
#
# WHY GITHUB AND NOT GOOGLE DRIVE
#
# Three dead ends, each measured rather than assumed:
#  - rclone's shared Google client id is being retired during 2026;
#  - a desktop OAuth client of our own dies in 7 days for a restricted scope in Testing,
#    and moving it to production means Google's verification and security assessment;
#  - a service account cannot upload to a personal My Drive at all (storageQuotaExceeded).
# A private GitHub repository has none of those problems: the project already has the
# credentials, a release asset is not git history, and nothing expires.
#
# The task is deliberately separate from the site's own backup routine: that routine
# writes the backup ON the box, this one proves a copy exists OFF it.
#
# Defaults match the deployed ModelPulse Windows box:
#   Site:    C:\modelpulse
#   Repo:    gowrede-bit/modelpulse-backups (private)
#   Token:   C:\ProgramData\ModelPulse\github-token.txt (mode 600)
#   State:   C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json
#
# The task runs as SYSTEM and needs the token file above. Until that file exists the run
# reports BLOCKED and writes that fact to the state file; it never claims a copy exists.

param(
    [string]$Root = 'C:\modelpulse',
    # The private GitHub repository the offsite copy goes to.
    [string]$Repo = 'gowrede-bit/modelpulse-backups',
    # The file holding the GitHub token, with mode 600. Never printed.
    [string]$TokenFile = 'C:\ProgramData\ModelPulse\github-token.txt',
    [string]$StateFile = 'C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json',
    [string]$TaskName = 'ModelPulseOffsiteBackup',
    [int]$Keep = 30,
    [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
$wrapper = Join-Path $Root 'scripts\push-offsite-github.mjs'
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
#
# The destination is a private GitHub repository, not Google Drive: a desktop OAuth client
# dies in seven days for a restricted scope in Testing, and a service account cannot upload to
# a personal My Drive at all (storageQuotaExceeded). A private repo has no consent screen, no
# quota and nothing to expire, and the project already has the credentials it needs.
$runner = Join-Path (Split-Path -Parent $StateFile) 'run-offsite-backup.bat'
$runnerLines = @(
    '@echo off',
    ('set "PATH={0};{1};%PATH%"' -f 'C:\Program Files\nodejs', 'C:\Program Files\Git\cmd'),
    ('"{0}" "{1}" --keep {2} --repo "{3}" --token-file "{4}" --state "{5}"' -f `
        $node, $wrapper, $Keep, $Repo, $TokenFile, $StateFile),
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
    -Description 'Pushes the newest verified site backup to a private GitHub repository and verifies the bytes that arrived.' | Out-Null

Write-Host "Registered Scheduled Task '$TaskName'." -ForegroundColor Cyan
Write-Host "  site    : $Root"
Write-Host "  repo    : $Repo"
Write-Host "  token   : $TokenFile"
Write-Host "  state   : $StateFile"
Write-Host "  run as  : SYSTEM, every 6 hours"
if (-not (Test-Path -LiteralPath $TokenFile -PathType Leaf)) {
    Write-Warning "no GitHub token at $TokenFile yet - the run will report BLOCKED until it exists."
}
Write-Host 'Starting one run for acceptance...' -ForegroundColor Cyan
Start-ScheduledTask -TaskName $TaskName
Write-Host "Check status with: Get-ScheduledTask -TaskName '$TaskName' | Get-ScheduledTaskInfo" -ForegroundColor Cyan
Write-Host "Read the result with: Get-Content '$StateFile'" -ForegroundColor Cyan
