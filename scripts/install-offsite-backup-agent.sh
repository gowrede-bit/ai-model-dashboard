#!/usr/bin/env bash
# Install the launchd agent that copies the site's backup off this machine.
#
# WHY A LAUNCHD AGENT AND NOT A CRON ENTRY
# Cron on macOS is still Cron, and Cron does not run a missed job when the machine was
# asleep — which is most of the time. launchd runs it when the machine wakes, which is
# the whole point of an offsite copy: the box can be unreachable for a day and the copy
# still happens afterwards.
#
# The agent runs every two hours and at every login. It writes its own state file, so
# "did the last copy succeed" is a question with an answer on disk rather than a question
# about a log nobody reads.
#
#   bash scripts/install-offsite-backup-agent.sh
#
# WHY A RETRY, AND WHY EVERY TWO HOURS
#
# This is the **second** offsite path, and it is the one that does not depend on rclone:
# it pulls the box's newest backup over SSH and stores it through the Google Drive desktop
# app, which uses the owner's own Google credential rather than rclone's shared client. If
# rclone's shared client is retired, this path is what still works — so it must not be the
# path that quietly stops.
#
# It stopped on 2026-12-08 and nothing said so: the runs failed with an SSH timeout (the
# box was briefly unreachable), the error went to a log, and the copy in Drive went two
# days stale while the primary push carried on. A backup path that fails silently is not a
# backup path. So the job retries — three attempts, two minutes apart — and it runs every
# two hours rather than four times a day, so one missed window costs two hours of age
# rather than six.
#
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE="$(command -v node || true)"
if [ -z "$NODE" ]; then
  echo "node is not on PATH — install Node.js first" >&2
  exit 1
fi

LABEL="com.modelpulse.offsite-backup"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG_DIR="$HOME/.local/state/modelpulse"
mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

# The runner the job calls. It retries, because the failure it has to survive is a box that
# is briefly unreachable rather than a box that is gone.
RUNNER="$LOG_DIR/run-offsite-pull.sh"
cat > "$RUNNER" <<RUNNER_EOF
#!/usr/bin/env bash
# The Mac's offsite copy: pull the box's newest backup over SSH into the cloud-synced
# folder. Three attempts, two minutes apart — a transient timeout must not cost a window.
set -uo pipefail
REPO="$REPO"
NODE="$NODE"
for attempt in 1 2 3; do
  if "\$NODE" "\$REPO/scripts/pull-offsite-backup.mjs"; then
    exit 0
  fi
  echo "offsite pull attempt \$attempt failed; retrying in 120s" >&2
  sleep 120
done
echo "offsite pull failed after 3 attempts — the second copy is now stale" >&2
exit 1
RUNNER_EOF
chmod +x "$RUNNER"

cat > "$PLIST" <<PLIST_EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$RUNNER</string>
  </array>
  <key>WorkingDirectory</key>
  <string>$REPO</string>
  <!-- Every two hours, rather than four times a day: one missed window then costs two hours
       of age instead of six. launchd runs a missed job when the machine wakes. -->
  <key>StartInterval</key>
  <integer>7200</integer>
  <key>RunAtLoad</key>
  <true/>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/offsite-backup.out.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/offsite-backup.err.log</string>
  <key>ProcessType</key>
  <string>Background</string>
</dict>
</plist>
PLIST_EOF

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo "installed $LABEL"
echo "  plist:  $PLIST"
echo "  runner: $RUNNER (3 attempts, 2 minutes apart)"
echo "  log:    $LOG_DIR/offsite-backup.out.log"
echo "  state:  $HOME/.config/modelpulse/offsite-backup.json"
launchctl list | grep "$LABEL" || true
