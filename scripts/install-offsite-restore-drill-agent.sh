#!/usr/bin/env bash
# Install the monthly offsite restore drill on this Mac.
#
# The offsite copy is only a backup when it can be restored. This launchd agent proves the
# newest Google Drive/iCloud copy with the production restore tool, into a temporary home,
# on the first day of every month and whenever the Mac logs in after a missed month.
#
#   bash scripts/install-offsite-restore-drill-agent.sh
#
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE="$(command -v node || true)"
if [ -z "$NODE" ]; then
  echo "node is not on PATH — install Node.js first" >&2
  exit 1
fi

LABEL="com.modelpulse.offsite-restore-drill"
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
    <string>$REPO/scripts/check-offsite-restore.mjs</string>
  </array>
  <key>WorkingDirectory</key>
  <string>$REPO</string>
  <key>StartCalendarInterval</key>
  <array>
    <dict>
      <key>Day</key><integer>1</integer>
      <key>Hour</key><integer>4</integer>
      <key>Minute</key><integer>47</integer>
    </dict>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/offsite-restore-drill.out.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/offsite-restore-drill.err.log</string>
  <key>ProcessType</key>
  <string>Background</string>
</dict>
</plist>
PLIST_EOF

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo "installed $LABEL"
echo "  plist:  $PLIST"
echo "  log:    $LOG_DIR/offsite-restore-drill.out.log"
echo "  state:  $HOME/.config/modelpulse/offsite-restore-drill.json"
launchctl list | grep "$LABEL" || true
