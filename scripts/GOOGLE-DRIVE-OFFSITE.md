# The offsite copy — now a private GitHub repository, not Google Drive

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

The Mac's launchd agent may keep running until the Mac is retired — it writes to the
same folder, so it is a second, independent copy, not a duplicate of the same bytes.
They are not the primary copy and nothing depends on them.

**Since 2026-12-10 the Mac's copy is the path that survives the shared client.** The box's push
uses rclone, whose shared client id is being retired; the Mac's agent uses the **Google Drive
desktop app**, which is signed in with the owner's own Google credential, so it does not depend
on rclone at all. That makes it the fallback that matters — and it had quietly stopped: the last
copy arrived on 2026-12-08, every run after that failed with an SSH timeout, and the error went
to a log while the primary push carried on. It now **retries three times, two minutes apart**,
and runs **every two hours** rather than four times a day, so one missed window costs two hours
of age instead of six. Its state file (`~/.config/modelpulse/offsite-backup.json`) says when the
last copy succeeded, so "is the second copy fresh?" has an answer on disk.

The box's own state file records which credential made the copy: `"clientId": "shared"` (or
`"own"`), alongside `ok` and `verifiedRemote`.

## What changed on 2026-12-13: the destination is GitHub now

The offsite copy used to go to Google Drive through rclone. **Three dead ends, each measured:**

- rclone's **shared** Google client id is being retired during 2026;
- a desktop OAuth client of our own dies in **7 days** for a restricted scope in Testing,
  and moving it to production means Google's verification and security assessment;
- a **service account cannot upload to a personal My Drive at all** —
  `storageQuotaExceeded`, which Google answers to any upload to a folder it was granted
  Editor access to. Shared Drives are a Workspace feature, not a personal-account one.

So the offsite copy now goes to **a private GitHub repository**:
`gowrede-bit/modelpulse-backups`. A release asset is not git history, the project already
has the credentials, and **nothing expires** — no consent screen, no test users, no
verification, no quota to run out of.

| Job | Where it runs now | Script |
|---|---|---|
| copy the newest verified backup to a private GitHub release, verify the bytes that arrived | the box, every 6 hours | `scripts/push-offsite-github.mjs` |
| restore the newest offsite copy into a temporary home and prove it works | the box, daily at 04:47, acting on the 1st | `scripts/check-offsite-restore.mjs` (Drive, while the Drive path still works) |

**Measured on 2026-12-13:** the push uploaded `modelpulse-2026-12-12T16-24-47-243Z.db`
(2,158,592 bytes, 21 tables) to the release `offsite-2026-12-12`, read the asset back and
matched the SHA-256. The scheduled task's `LastTaskResult` is **0**, and the state file
records `ok: true`, `verifiedRemote: true`, `clientId: github-token`.

The **Mac's own path through the Google Drive desktop app stays as the second, independent
copy**: it is signed in with the owner's own Google credential and does not depend on rclone
at all. It had quietly stopped on 2026-12-08 — it now retries three times and runs every two
hours, so the second copy is fresh.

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

**Measured on the box on 2026-12-10.** The config is at `C:\ProgramData\ModelPulse\rclone.conf`
and holds one remote:

```ini
[gdrive]
type = drive
scope = drive
token = <set>
```

There is **no `client_id`**, so rclone falls back to its shared application, and the NOTICE
appears on every single command — including every offsite push. The remote itself answers: the
`ModelPulse Backups` folder is listed and the copy is current.

### The deadline, as a fact the site can state

The notice has been scrolling past in a log since November. This repository can now answer the
question on demand, from the config itself:

```powershell
npm run verify:offsite-client            # exit 0 = your own client, exit 3 = still shared
```

Exit **3** means the copy works today but is riding on a credential that is being retired. It
is reported as **blocked**, not as a failure — the same shape as a remote that is not configured
at all, and the same discipline: a known, dated risk is stated rather than hidden. The push also
writes `"clientId": "shared"` (or `"own"`) into `offsite-backup.json`, so the credential that
made the copy is in the site's own evidence rather than in a log line.

### Replace it with a service account (before 2026-12-31)

A service account is the right credential for an unattended backup: **no OAuth consent screen,
no test users, no verification, and nothing to expire**. The desktop-OAuth-client alternative
looks simpler and is a dead end: `https://www.googleapis.com/auth/drive` is a **restricted**
scope, an app in **Testing** loses its refresh token after **7 days**, and moving it to
**In production** means Google's verification and security assessment for that scope. A backup
that dies in a week is not a backup.

**1. Create the service account and its key (2 minutes):**

1. **Google Cloud Console** → the project → **IAM & Admin → Service Accounts → Create service
   account** → name `modelpulse-offsite` → **Create and continue** → **Done**. No role is needed.
2. That service account → **Keys → Add key → Create new key → JSON → Create**. The JSON
   downloads, with `"type": "service_account"`.
3. **APIs & Services → Library → Google Drive API → Enable** in the same project.

**2. Share the backup folder with it (30 seconds):**

**drive.google.com** → right-click **`ModelPulse Backups`** → **Share** → paste the service
account's `client_email` (it is in the JSON, and in the **Email** column of the service-account
list) → role **Editor** → **Send**.

**3. On the box, install it and prove it:**

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-rclone-config.ps1 `
  -Config C:\path\to\new-rclone.conf
```

That script reads the new config and **refuses to install it** unless it names its own client id
**or a service account**, keeps the old config beside the new one, applies the ACL the SYSTEM
task needs, **fails if the shared-client NOTICE is still printed**, and runs the acceptance
push — which reads the bytes back out of Google Drive and hashes them. It never prints the
client secret, the token or the private key.

Then re-run the restore drill so the proof uses the new credential too:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-offsite-restore-drill-task.ps1
```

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
