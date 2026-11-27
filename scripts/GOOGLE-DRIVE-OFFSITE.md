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
| rclone runs there | `rclone v1.76.0` at `C:\ProgramData\ModelPulse\rclone.exe`; the binary matches rclone's published SHA-256 |
| the backup task pushed a real copy | `ModelPulseOffsiteBackup` ran as SYSTEM: `LastTaskResult 0`, state `ok: true, verifiedRemote: true`, `modelpulse-2026-11-26T15-53-36-470Z.db`, 430080 bytes, 18 tables, SHA-256 `02aafba6…`, 50 s |
| the copy is in Google Drive | `rclone lsf "gdrive:ModelPulse Backups"` lists the database and its `.json` manifest beside it |
| the restore task restored it | a SYSTEM acceptance run fetched the newest copy from `gdrive:ModelPulse Backups` into `C:\WINDOWS\TEMP\…`, restored it with the production restore tool, and matched the SHA-256 byte for byte: `Last Result 0`, 18 tables, `liveDatabaseTouched: false`, 29 s |

The push and the restore are the box's own runs: the upload was read back out of Google
Drive and hashed, and the restored file was compared with the offsite source byte for
byte. The live database was never the restore target.

## The remote is authorized — but its client ID retires during 2026

The box's remote is authorized and both tasks are green. The token was obtained with
**rclone's shared Google Drive client ID**, and rclone warns that this client ID is being
retired and **will stop working during 2026**:

```text
NOTICE: gdrive: This remote uses rclone's shared Google Drive client_id, which is being
retired and will stop working during 2026. Create your own client_id to avoid interruption.
```

That is a dated risk, not a current failure. The site's own OAuth client was tried as a
replacement and Google returned **`403 access_denied`**, because that app is in Testing
(or internal/unverified) and the account is not on its test-user list; using it would
need console changes. A dedicated desktop client is the cleaner fix.

### Replace it with your own desktop client (before 2026-12-31)

1. In Google Cloud Console → **APIs & Services → Credentials → Create credentials →
   OAuth client ID → Desktop app**, create a client. Enable the **Google Drive API** in
   that project if it is not already enabled.
2. On the Mac (or any machine with a browser), run `rclone config`, create a `gdrive`
   remote with that client ID and secret, choose scope `drive`, and approve the sign-in.
3. Copy the new `rclone.conf` to `C:\ProgramData\ModelPulse\rclone.conf`, apply the ACL
   below, and re-run `scripts\install-offsite-backup-task.ps1` for an acceptance push.
4. Re-run `scripts\install-offsite-restore-drill-task.ps1` (or the forced drill) so the
   restore proof uses the new token too.

If the shared client stops first, both tasks fail closed: the push writes `ok: false` and
exits non-zero, and no copy is claimed.

### The token that is live now

It was made on the Mac with rclone's browser flow:

```bash
rclone authorize "drive"   # sign in as gowrede@gmail.com, approve Drive
```

The token was written to a config with `type = drive`, `scope = drive`, and the `token`
JSON, copied to the box, and restricted to the accounts that need it:

```powershell
icacls C:\ProgramData\ModelPulse\rclone.conf /inheritance:r `
  /grant:r "SYSTEM:(R)" "Administrators:(F)"
```

The box then proved it with:

```powershell
C:\ProgramData\ModelPulse\rclone.exe --config C:\ProgramData\ModelPulse\rclone.conf lsd gdrive:
```

### Alternative: a service account (fully unattended, no browser on the box)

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

Before the remote was authorized, the push task reported **BLOCKED** and exited 3:

```json
{
  "ok": false,
  "blocked": true,
  "error": "the Google Drive remote \"gdrive:\" is not configured on this machine …"
}
```

That was the correct state, not a failure to hide: no copy exists off the box until
Google says it does. The live state file now says:

```json
{
  "ok": true,
  "file": "modelpulse-2026-11-26T15-53-36-470Z.db",
  "bytes": 430080,
  "sha256": "02aafba61e292b3e5b609c22cc3da0e18e5a1907784ba62053d7e923a3d97f41",
  "integrity": "ok",
  "tables": 18,
  "remote": "gdrive:ModelPulse Backups",
  "verifiedRemote": true
}
```

`verifiedRemote: true` is the line that matters: the bytes were read back out of Google
Drive and hashed.

The drill treats the same missing remote as **BLOCKED** (exit 3) and writes
`"blocked": true` to its state file. It never records a restore it did not perform. The
live drill state file has `ok: true`, the same SHA-256, 18 tables, and
`liveDatabaseTouched: false`, with the copy fetched from `C:\WINDOWS\TEMP\…` as SYSTEM.

## Truth boundary

The box has pushed a real copy to Google Drive, read it back, and restored it with the
production restore tool: 430080 bytes, 18 tables, SHA-256 matched. The live database was
never touched. The drill's first scheduled run is 2026-12-01; the SYSTEM acceptance run
above is the proof that the task's own path works.

Two limits are stated, not hidden:

- the token uses rclone's shared client ID, which retires during 2026 — replace it before
  2026-12-31 as above;
- the 90-day restore history starts with the first scheduled drill, not with this
  acceptance run.
