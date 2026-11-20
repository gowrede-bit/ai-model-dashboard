#!/usr/bin/env bash
# Install the launchd agent that copies the site's backup off this machine.
#
# WHY A LAUNCHD AGENT AND NOT A CRON ENTRY
# Cron on macOS is still Cron, and Cron does not run a missed job when the machine was
# asleep — which is most of the time. launchd runs it when the machine wakes, which is
# the whole point of an offsite copy: the box can be unreachable for a day and the copy
# still happens afterwards.
#
# The agent runs every six hours and at every login. It writes its own state file, so
# "did the last copy succeed" is a question with an answer on disk rather than a question
# about a log nobody reads.
#
#   bash scripts/install-offsite-backup-agent.sh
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

cat > "$PLIST" <<PLIST_EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE</string>
    <string>$REPO/scripts/pull-offsite-backup.mjs</string>
  </array>
  <key>WorkingDirectory</key>
  <string>$REPO</string>
  <key>StartCalendarInterval</key>
  <array>
    <dict>
      <key>Hour</key><integer>4</integer>
      <key>Minute</key><integer>17</integer>
    </dict>
    <dict>
      <key>Hour</key><integer>10</integer>
      <key>Minute</key><integer>17</integer>
    </dict>
    <dict>
      <key>Hour</key><integer>16</integer>
      <key>Minute</key><integer>17</integer>
    </dict>
    <dict>
      <key>Hour</key><integer>22</integer>
      <key>Minute</key><integer>17</integer>
    </dict>
  </array>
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
echo "  log:    $LOG_DIR/offsite-backup.out.log"
echo "  state:  $HOME/.config/modelpulse/offsite-backup.json"
launchctl list | grep "$LABEL" || true
