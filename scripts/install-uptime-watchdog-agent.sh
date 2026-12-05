#!/usr/bin/env bash
# Install the launchd agent that watches the site's public route and tells the owner when it
# changes — down, or back.
#
# WHY A LAUNCHD AGENT AND NOT A GITHUB ACTION
#
# GitHub's `schedule` trigger is best-effort. On this private repository the scheduled
# production watchdog was supposed to run twice an hour, and the measured history says it ran
# every eight to twelve hours — the scheduled runs landed at 01:55, 19:13, 09:50 and 18:19 UTC,
# each several minutes to half an hour past its slot. GitHub queues scheduled workflows and
# does not promise a time.
#
# That is exactly the failure it exists to catch: on 2026-12-05 the box went offline at 06:36
# UTC and the next scheduled run — the one that would have opened the issue — was hours away.
# The one check that runs *outside* the box was the one check that could not be relied on to
# say the box had gone.
#
# launchd keeps a five-minute interval, and it runs the job again after the machine wakes.
#
# The agent follows the owner's own rule for this Mac: nothing runs with the lid shut. A
# notification for a reader who is not there is noise, so the script asks the hardware.
#
#   bash scripts/install-uptime-watchdog-agent.sh
#
# It only READS the public route. It never touches this repository and never writes to the site.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PYTHON="$(command -v python3 || true)"
if [ -z "$PYTHON" ]; then
  echo "python3 is not on PATH — install it first" >&2
  exit 1
fi

LABEL="com.modelpulse.uptime"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG_DIR="$HOME/.local/state/modelpulse"
mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

cat > "$PLIST" <<PLIST_EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <!--
    ModelPulse uptime watchdog.

    Checks the site's public /healthz route every five minutes and tells the owner, on this
    Mac, when the answer changes — down, or back.

    It lives here rather than only in GitHub Actions because GitHub's schedule is
    best-effort, and the one check that runs outside the box must be the one that can be
    relied on to say the box has gone.

    Load with:
      launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/$LABEL.plist
    Unload with:
      launchctl bootout gui/$(id -u)/$LABEL
  -->
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$PYTHON</string>
    <string>$REPO/scripts/uptime-watchdog.py</string>
  </array>
  <key>StartInterval</key>
  <integer>300</integer>
  <key>RunAtLoad</key>
  <false/>
  <key>ProcessType</key>
  <string>Background</string>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/uptime-watchdog.out.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/uptime-watchdog.err.log</string>
</dict>
</plist>
PLIST_EOF

plutil -lint "$PLIST" >/dev/null

# Replace an existing load rather than failing on it.
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

# One run by hand, so the owner sees the current state at install time rather than waiting
# five minutes for the first one.
"$PYTHON" "$REPO/scripts/uptime-watchdog.py" || true

echo "The uptime watchdog is installed."
echo "  agent:  $LABEL"
echo "  state:  $LOG_DIR/uptime-watchdog.json"
echo "  log:    $LOG_DIR/uptime-watchdog.log"
echo
echo "It checks every five minutes while the lid is open, and notifies only when the answer"
echo "changes. To remove it: launchctl bootout gui/\$(id -u)/$LABEL"
