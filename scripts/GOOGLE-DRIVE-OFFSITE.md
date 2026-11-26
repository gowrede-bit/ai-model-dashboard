# The offsite copy on Google Drive — the box pushes, the Mac pulls no more

## What changed and why

The site's database (accounts, sessions, subscriptions, API key hashes) lives on the
24/7 Windows box. A backup on the same disk is not a backup — it dies with the disk.

Until 2026-11-26 the **Mac** made that copy: a launchd agent pulled the box's newest
backup over SSH into the Mac's own Google Drive folder
(`My Drive/ModelPulse Backups`, account `gowrede@gmail.com`) and verified it with
SQLite's `integrity_check` plus a SHA-256 manifest. A second launchd agent restored the
newest offsite copy into a temporary directory once a month to prove it could be
restored.

**The Mac is a build and verification workstation only until 2027-03-31.** If the offsite
copy still depended on it, the only copy of the accounts database would stop when the Mac
does. So the box now makes the copy itself, to the same Google Drive folder:

| Job | Where it runs now | Script |
|---|---|---|
| copy the newest verified backup to Google Drive, verify the bytes that arrived | the box, every 6 hours | `scripts/push-offsite-backup.mjs` |
| restore the newest offsite copy into a temporary home and prove it works | the box, daily at 04:47, acting on the 1st | `scripts/check-offsite-restore.mjs --remote …` |

Transport is **rclone**, not a Google Drive desktop client: rclone runs unattended as
SYSTEM, needs no GUI sign-in on the box, and can be pointed at the Google account with
either an OAuth token or a service account.

The Mac's launchd agents may keep running until the Mac is retired — they write to the
same folder, so they are a second, independent copy, not a duplicate of the same bytes.
They are not the primary copy and nothing depends on them.

## What the push actually proves

1. The local backup is opened and SQLite is asked whether it is whole
   (`PRAGMA integrity_check`); the table count catches a readable-but-empty file.
2. The file's SHA-256 is computed locally.
3. The file and a manifest are copied to Google Drive.
4. The bytes are read **back** from Google Drive and hashed again. A copy that arrived
   truncated, or never arrived, fails here — an upload that says "done" is not evidence.

The manifest is the same shape the Mac wrote (`file`, `source`, `bytes`, `sha256`,
`integrity`, `tables`, `storedAt`), so the same restore drill verifies a copy from
either machine.

## What the box has already proved (2026-11-27)

| Claim | Evidence on the box |
|---|---|
| rclone runs there | `rclone v1.76.0` at `C:\ProgramData\ModelPulse\rclone.exe` |
| the backup task fails closed | `ModelPulseOffsiteBackup` ran as SYSTEM: `LastTaskResult 3`, state `ok: false, blocked: true, "gdrive:" is not configured` |
| the restore task fails closed | `ModelPulseOffsiteRestoreDrill` forced run: exit 3, `blocked: true`, `liveDatabaseTouched: false` |
| the drill restores real Google Drive bytes | the same script restored the newest copy, `modelpulse-2026-11-26T15-53-36-470Z.db` (430080 bytes, 18 tables, SHA-256 `02aafba6…` matched byte for byte) after the Mac's launchd agent pulled it into the folder at 2026-11-27 05:00 |

The last row proves the drill, not the box's remote: it read the Mac's synced
copy of the same Google Drive folder. The box's own restore is the run after
the owner authorizes the remote below.

## The one owner action: authorize the Google Drive remote

Nothing else here needs the owner, but this does: Google must authorize the box to write
to the folder.

### Option A — OAuth (quickest, one browser step)

Do this on any machine that has rclone (the Mac is fine), because the browser sign-in
happens there:

```bash
rclone config
# n) New remote
# name> gdrive
# Storage> drive        (or: 5)
# scope> drive          (full access to the account's files; "drive.file" is not enough here)
# ... follow the prompts; it opens a browser and asks for your Google account
rclone config file      # prints the path of rclone.conf
```

Then copy that `rclone.conf` to the box and let the box read it:

```powershell
# from the Mac
scp -i ~/.ssh/modelpulse_pc ~/.config/rclone/rclone.conf admin@100.70.224.7:C:/ProgramData/ModelPulse/rclone.conf
```

```powershell
# on the box (or from the Mac over ssh)
C:\ProgramData\ModelPulse\rclone.exe --config C:\ProgramData\ModelPulse\rclone.conf lsd gdrive:
```

That last command must list the account's folders. If it does, the remote works.

The config file holds a refresh token, so restrict it to the accounts that need it:

```powershell
icacls C:\ProgramData\ModelPulse\rclone.conf /inheritance:r `
  /grant:r "SYSTEM:(R)" "Administrators:(F)"
```

### Option B — a service account (fully unattended, no browser on the box)

Use this when the box must never need an interactive sign-in:

1. In Google Cloud, create a project, enable the **Google Drive API**, and create a
   service account with a JSON key.
2. In Google Drive, create the folder `ModelPulse Backups` and **share it with the
   service account's `client_email` address** (Viewer is not enough — it needs to write).
3. Put the JSON key on the box at `C:\ProgramData\ModelPulse\gdrive-service.json` and
   write `C:\ProgramData\ModelPulse\rclone.conf`:

```ini
[gdrive]
type = drive
scope = drive
service_account_file = C:\ProgramData\ModelPulse\gdrive-service.json
team_drive =
```

### Install rclone on the box

rclone is a single binary and needs no installer:

```powershell
# on the box
Invoke-WebRequest -Uri https://downloads.rclone.org/rclone-current-windows-amd64.zip -OutFile C:\tmp\rclone.zip
Expand-Archive C:\tmp\rclone.zip -DestinationPath C:\tmp\rclone
Copy-Item C:\tmp\rclone\rclone-*\rclone.exe C:\ProgramData\ModelPulse\rclone.exe
C:\ProgramData\ModelPulse\rclone.exe version
```

Verify the download rather than trusting it: rclone publishes a signed
`SHA256SUMS` file. The binary on the box was checked this way on 2026-11-27 —
`rclone-v1.76.0-windows-amd64.zip` hashes to
`8b4fd2737ade4e70c057ef4a49deb7cffe94b0fb9d7587c189d149823f21a1dc`, and the
extracted `rclone.exe` hashes to
`acd80683e23151e93bbe0d6ffa74d26e542ec510332f630beecb9944f8d1a623`, which is
the hash measured on the box.

## Install the two scheduled tasks

```powershell
cd C:\modelpulse
powershell -ExecutionPolicy Bypass -File scripts\install-offsite-backup-task.ps1
powershell -ExecutionPolicy Bypass -File scripts\install-offsite-restore-drill-task.ps1
```

Both installers start one run for acceptance and print where the result lands:

| Task | Result file |
|---|---|
| `ModelPulseOffsiteBackup` (every 6 hours) | `C:\ProgramData\ModelPulse\ModelPulse\offsite-backup.json` |
| `ModelPulseOffsiteRestoreDrill` (daily at 04:47, acts on the 1st) | `C:\ProgramData\ModelPulse\ModelPulse\offsite-restore-drill.json` |

## Reading the result honestly

Before the remote is authorized, the push task reports **BLOCKED** and exits 3:

```json
{
  "ok": false,
  "blocked": true,
  "error": "the Google Drive remote \"gdrive:\" is not configured on this machine …"
}
```

That is the correct state, not a failure to hide: no copy exists off the box until
Google says it does. After the remote is authorized, the same file becomes:

```json
{
  "ok": true,
  "file": "modelpulse-2026-11-26T09-53-33-348Z.db",
  "bytes": 430080,
  "sha256": "…",
  "integrity": "ok",
  "tables": 15,
  "remote": "gdrive:ModelPulse Backups",
  "verifiedRemote": true
}
```

`verifiedRemote: true` is the line that matters: the bytes were read back out of Google
Drive and hashed.

The drill treats the same missing remote as **BLOCKED** (exit 3) and writes
`"blocked": true` to its state file. It never records a restore it did not perform.

## Truth boundary

This is the offsite copy path, proven by the scripts and the drill. It does not claim
that the Google Drive remote is authorized yet — that is the one owner step above — and
it does not claim the 90-day restore evidence until the drill has run on its own
schedule and produced its state file.
