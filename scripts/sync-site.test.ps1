# Test the box checkout recovery (scripts\sync-site.ps1) in a temporary repository.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-site.test.ps1
#
# The failure this guards against is real: on 2026-11-25 the box's checkout was
# found in an interactive rebase stopped on a conflict, with three of the box's
# own price-collection commits still not on the remote. Every later pull and
# every build was refused until a human intervened.
#
# Four cases are proved here, in a throwaway repository:
#
#   A. a stuck rebase whose only local commits touch generated data -> the
#      recovery aborts it, drops the generated commits, lands on origin/main
#      and leaves no rebase behind;
#   B. a stuck rebase whose local commit touches a real source file -> the
#      recovery REFUSES and the commit survives (no silent data loss);
#   C. a clean checkout -> the sync is a no-op that still succeeds.
#   D. uncommitted generated data with the remote ahead -> the sync discards
#      it and lands at origin/main, leaving no unmerged files.
#   E. the box's own local operational files -> the sync KEEPS them, pulls
#      anyway, and leaves them exactly as they were.
#   F. any other uncommitted file -> the sync still REFUSES. The exemption
#      in E is three named paths, not a general licence to pull over work.
#
# Standard library only (PowerShell and git).  Exit code 0 = all cases passed.

# NOT 'Stop': git writes its progress messages to stderr, and with
# ErrorActionPreference=Stop every one of those lines becomes a terminating
# error on Windows PowerShell 5.1. This script checks exit codes itself.
$ErrorActionPreference = 'Continue'
$SyncScript = Join-Path $PSScriptRoot 'sync-site.ps1'
if (-not (Test-Path -LiteralPath $SyncScript -PathType Leaf)) {
    throw "missing script under test: $SyncScript"
}

$Results = @()

function Check([string]$Name, [bool]$Condition, [string]$Detail = '') {
    $script:Results += [pscustomobject]@{ Name = $Name; Ok = $Condition; Detail = $Detail }
    $mark = if ($Condition) { 'PASS' } else { 'FAIL' }
    Write-Host ("{0}: {1}{2}" -f $mark, $Name, $(if ($Detail) { " - $Detail" } else { '' }))
}

# NOT named `Git`: PowerShell command lookup is case-insensitive, so a function
# called Git would make `& git` inside it call itself until the call depth
# overflowed.
function Invoke-Git([string]$Repo, [string[]]$Arguments, [switch]$AllowFailure) {
    $output = & git -C $Repo @Arguments 2>&1
    $code = $LASTEXITCODE
    if ($code -ne 0 -and -not $AllowFailure) {
        throw ("git {0} failed in {1}: {2}" -f ($Arguments -join ' '), $Repo, ($output -join "`n"))
    }
    return $output
}

function New-Repo([string]$Path, [bool]$Bare) {
    if ($Bare) {
        & git init --bare $Path | Out-Null
        & git -C $Path symbolic-ref HEAD refs/heads/main | Out-Null
    } else {
        & git init $Path | Out-Null
        & git -C $Path symbolic-ref HEAD refs/heads/main | Out-Null
        & git -C $Path config user.email 'sync-site-test@example.invalid' | Out-Null
        & git -C $Path config user.name 'sync-site test' | Out-Null
    }
}

function Write-File([string]$Path, [string]$Content) {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Path) | Out-Null
    [System.IO.File]::WriteAllText($Path, $Content, [System.Text.Encoding]::UTF8)
}

$work = Join-Path ([System.IO.Path]::GetTempPath()) ('sync-site-test-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $work | Out-Null

try {
    # ── the remote and its first commit ──────────────────────────────────────
    $remote = Join-Path $work 'remote.git'
    New-Repo $remote $true

    $clone = Join-Path $work 'clone'
    & git clone $remote $clone | Out-Null
    & git -C $clone config user.email 'sync-site-test@example.invalid' | Out-Null
    & git -C $clone config user.name 'sync-site test' | Out-Null
    & git -C $clone symbolic-ref HEAD refs/heads/main | Out-Null

    Write-File (Join-Path $clone 'src\data\priceIndexData.json') '{"v":1}'
    Write-File (Join-Path $clone 'src\data\knownModelSnapshot.ts') 'k1'
    Write-File (Join-Path $clone 'src\app.js') 'one'
    & git -C $clone add -A | Out-Null
    & git -C $clone commit -m 'seed' 2>&1 | Out-Null
    & git -C $clone push -u origin main 2>&1 | Out-Null

    # ── case A: a stuck rebase over generated data only ──────────────────────
    Write-File (Join-Path $clone 'src\data\priceIndexData.json') '{"v":2}'
    & git -C $clone commit -am 'prices: daily collection' 2>&1 | Out-Null

    $upstream = Join-Path $work 'upstream'
    & git clone $remote $upstream 2>&1 | Out-Null
    & git -C $upstream config user.email 'sync-site-test@example.invalid' | Out-Null
    & git -C $upstream config user.name 'sync-site test' | Out-Null
    Write-File (Join-Path $upstream 'src\data\priceIndexData.json') '{"v":3}'
    & git -C $upstream commit -am 'prices: upstream collection' 2>&1 | Out-Null
    & git -C $upstream push origin main 2>&1 | Out-Null

    # Reproduce the box's state: the pull stops on a conflict and leaves the
    # checkout mid-rebase.
    Invoke-Git $clone @('pull', '--rebase', 'origin', 'main') -AllowFailure | Out-Null
    $stuck = (Test-Path (Join-Path $clone '.git\rebase-merge')) -or
             (Test-Path (Join-Path $clone '.git\rebase-apply'))
    Check 'case A: the reproduction leaves the checkout mid-rebase' $stuck

    $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript -Root $clone 2>&1
    $code = $LASTEXITCODE
    Check 'case A: the recovery succeeds' ($code -eq 0) ("exit=$code " + (($output | Out-String).Trim() -replace "`r?`n", ' | '))

    $stillRebasing = (Test-Path (Join-Path $clone '.git\rebase-merge')) -or
                     (Test-Path (Join-Path $clone '.git\rebase-apply'))
    Check 'case A: no rebase is left behind' (-not $stillRebasing)

    $head = (Invoke-Git $clone @('rev-parse', 'HEAD')).Trim()
    $remoteHead = (Invoke-Git $clone @('rev-parse', 'origin/main')).Trim()
    Check 'case A: the checkout is at origin/main' ($head -eq $remoteHead) ("head=$head remote=$remoteHead")

    $content = [System.IO.File]::ReadAllText((Join-Path $clone 'src\data\priceIndexData.json')).Trim()
    Check 'case A: the generated file follows the remote' ($content -eq '{"v":3}') $content

    $left = (Invoke-Git $clone @('rev-list', '--count', 'origin/main..HEAD')).Trim()
    Check 'case A: the generated-only local commit is gone' ($left -eq '0') ("ahead=$left")

    # ── case B: a local commit that touches a real source file ───────────────
    Write-File (Join-Path $clone 'src\app.js') 'local change'
    & git -C $clone commit -am 'keeper: real source edit' 2>&1 | Out-Null
    Write-File (Join-Path $upstream 'src\app.js') 'remote change'
    & git -C $upstream commit -am 'keeper: upstream edit' 2>&1 | Out-Null
    & git -C $upstream push origin main 2>&1 | Out-Null

    Invoke-Git $clone @('pull', '--rebase', 'origin', 'main') -AllowFailure | Out-Null
    $stuckB = (Test-Path (Join-Path $clone '.git\rebase-merge')) -or
              (Test-Path (Join-Path $clone '.git\rebase-apply'))
    Check 'case B: the reproduction leaves the checkout mid-rebase' $stuckB

    $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript -Root $clone 2>&1
    $code = $LASTEXITCODE
    Check 'case B: the recovery refuses' ($code -eq 1) ("exit=$code " + (($output | Out-String).Trim() -replace "`r?`n", ' | '))

    $aheadB = (Invoke-Git $clone @('rev-list', '--count', 'origin/main..HEAD')).Trim()
    Check 'case B: the real source commit survives' ([int]$aheadB -ge 1) ("ahead=$aheadB")
    $appContent = [System.IO.File]::ReadAllText((Join-Path $clone 'src\app.js')).Trim()
    Check 'case B: the real source file is untouched' ($appContent -eq 'local change') $appContent

    # ── case C: a clean checkout ─────────────────────────────────────────────
    Invoke-Git $clone @('reset', '--hard', 'origin/main') | Out-Null
    $before = (Invoke-Git $clone @('rev-parse', 'HEAD')).Trim()
    $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript -Root $clone 2>&1
    $code = $LASTEXITCODE
    $after = (Invoke-Git $clone @('rev-parse', 'HEAD')).Trim()
    Check 'case C: a clean checkout syncs without complaint' ($code -eq 0) ("exit=$code")
    Check 'case C: a clean checkout does not move' ($before -eq $after)

    # ── case D: uncommitted generated data, with the remote ahead ─────────────
    # The pull used to stash the dirty generated file and the pop conflicted on it, leaving the
    # checkout unmerged. The generated file is disposable, so the sync must discard it and land
    # at origin/main.
    Write-File (Join-Path $clone 'src\data\priceIndexData.json') '{"v":"dirty"}'
    Write-File (Join-Path $clone 'src\data\knownModelSnapshot.ts') 'k-dirty'
    Write-File (Join-Path $upstream 'src\data\priceIndexData.json') '{"v":4}'
    & git -C $upstream commit -am 'prices: upstream four' 2>&1 | Out-Null
    & git -C $upstream push origin main 2>&1 | Out-Null

    $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript -Root $clone 2>&1
    $code = $LASTEXITCODE
    Check 'case D: dirty generated data does not block the sync' ($code -eq 0) ("exit=$code " + (($output | Out-String).Trim() -replace "`r?`n", ' | '))

    $unmerged = @(Invoke-Git $clone @('diff', '--name-only', '--diff-filter=U'))
    Check 'case D: no unmerged files are left' ($unmerged.Count -eq 0) ($unmerged -join ', ')

    $contentD = [System.IO.File]::ReadAllText((Join-Path $clone 'src\data\priceIndexData.json')).Trim()
    Check 'case D: the generated file follows the remote' ($contentD -eq '{"v":4}') $contentD

    $knownD = [System.IO.File]::ReadAllText((Join-Path $clone 'src\data\knownModelSnapshot.ts')).Trim()
    Check 'case D: a second generated file is restored too' ($knownD -eq 'k1') $knownD

    # ── case E: the box's own local operational files ─────────────────────────
    # Three files the box carries and the repository does not: a modified tunnel starter and two
    # new scripts. The sync used to refuse the pull over them, so the daily price chain stopped
    # while the site kept serving. It must now preserve them, carry on, and leave them alone.
    Invoke-Git $clone @('reset', '--hard', 'origin/main') | Out-Null

    # The tunnel starter is tracked, so the box's copy is a modification of it.
    Write-File (Join-Path $clone 'scripts\start-tunnel.bat') "the tracked version"
    & git -C $clone add -A 2>&1 | Out-Null
    & git -C $clone commit -m 'ops: the tunnel starter' 2>&1 | Out-Null
    & git -C $clone push origin main 2>&1 | Out-Null
    Write-File (Join-Path $clone 'scripts\start-tunnel.bat') "the box's own copy"
    # The other two are new, untracked work on the box.
    Write-File (Join-Path $clone 'scripts\check-domain-cutover.mjs') "the box's own script"
    Write-File (Join-Path $clone 'scripts\install-cloudflare-tunnel.ps1') "the box's own script"

    # The remote moves on, so the sync has something to pull.
    & git -C $upstream pull --ff-only origin main 2>&1 | Out-Null
    Write-File (Join-Path $upstream 'src\app.js') 'remote change for case E'
    & git -C $upstream commit -am 'keeper: upstream edit for case E' 2>&1 | Out-Null
    & git -C $upstream push origin main 2>&1 | Out-Null

    $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript -Root $clone 2>&1
    $code = $LASTEXITCODE
    Check 'case E: the box''s own files do not block the sync' ($code -eq 0) ("exit=$code " + (($output | Out-String).Trim() -replace "`r?`n", ' | '))
    Check 'case E: the sync says which files it kept' ((($output | Out-String)) -match 'keeping the box') (($output | Out-String).Trim() -replace "`r?`n", ' | ')

    $headE = (Invoke-Git $clone @('rev-parse', 'HEAD')).Trim()
    $remoteHeadE = (Invoke-Git $clone @('rev-parse', 'origin/main')).Trim()
    Check 'case E: the checkout is at origin/main' ($headE -eq $remoteHeadE) ("head=$headE remote=$remoteHeadE")

    $tunnelE = [System.IO.File]::ReadAllText((Join-Path $clone 'scripts\start-tunnel.bat')).Trim()
    Check 'case E: the box''s own copy of the tracked file is untouched' ($tunnelE -eq "the box's own copy") $tunnelE
    Check 'case E: the new script is still there' (Test-Path (Join-Path $clone 'scripts\check-domain-cutover.mjs'))
    Check 'case E: the new installer is still there' (Test-Path (Join-Path $clone 'scripts\install-cloudflare-tunnel.ps1'))

    # ── case F: any other uncommitted file still stops the sync ──────────────
    # The exemption in case E is three named paths. A file nobody named is somebody's work, and
    # the sync must still refuse rather than pull over it.
    Write-File (Join-Path $clone 'src\notes.txt') "work in progress"
    $output = & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript -Root $clone 2>&1
    $code = $LASTEXITCODE
    Check 'case F: an uncommitted file nobody named still refuses' ($code -eq 1) ("exit=$code " + (($output | Out-String).Trim() -replace "`r?`n", ' | '))
    Check 'case F: the refusal names the file' ((($output | Out-String)) -match 'src[/\\]notes\.txt') (($output | Out-String).Trim() -replace "`r?`n", ' | ')
    $notesF = [System.IO.File]::ReadAllText((Join-Path $clone 'src\notes.txt')).Trim()
    Check 'case F: the file is untouched' ($notesF -eq 'work in progress') $notesF
}
finally {
    Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
}

$failed = @($Results | Where-Object { -not $_.Ok })
Write-Host ''
Write-Host ("{0} checks, {1} failed" -f $Results.Count, $failed.Count)
if ($failed.Count -gt 0) { exit 1 }
exit 0
