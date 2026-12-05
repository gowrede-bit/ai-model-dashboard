#!/usr/bin/env bash
# Serve the merged tree from this Mac, on loopback, while the Windows box is offline.
#
# WHY THIS EXISTS
#
# The site is one machine deep. When that machine is off — as it was from 2026-12-05 06:36 UTC —
# there is no public route at all, and the only way to test a fix or show someone a page is to
# run the tree locally. `npm run serve` works for a terminal, but a terminal closes and a Mac
# sleeps; this keeps the same server on the same port across a crash and a login.
#
# IT IS NOT A SECOND PRODUCTION SITE
#
# The server binds 127.0.0.1, so nothing on the tailnet or the internet can reach it. It holds no
# production secrets: the box's `.env` — including the Razorpay test keys — is not copied here.
# It stops when the box is back.
#
# The notes are runtime data on the box (`server/data/growth-notes/`), so a fresh checkout shows
# an empty notes page unless the published files are restored. That is honest: no note is
# invented to fill it.
#
#   bash scripts/install-local-site-agent.sh
#
# Stop with:
#   launchctl bootout gui/$(id -u)/com.modelpulse.local-site
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE="$(command -v node || true)"
if [ -z "$NODE" ]; then
  echo "node is not on PATH — install Node.js first" >&2
  exit 1
fi

if [ ! -f "$REPO/dist/index.html" ]; then
  echo "dist/index.html is missing — build first:" >&2
  echo "  SITE_ORIGIN=http://127.0.0.1:4173 npm run build" >&2
  exit 1
fi

PORT="${PORT:-4173}"
ORIGIN="http://127.0.0.1:$PORT"
LABEL="com.modelpulse.local-site"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG_DIR="$HOME/.local/state/modelpulse"
mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

cat > "$PLIST" <<PLIST_EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <!--
    AI Model Pulse, served from this Mac while the Windows box is offline.

    Loopback only. Not a public fallback: the server binds 127.0.0.1 and holds no production
    secrets. It stops when the box is back.

    Remove with:
      launchctl bootout gui/$(id -u)/$LABEL
  -->
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE</string>
    <string>$REPO/server/index.mjs</string>
  </array>
  <key>WorkingDirectory</key>
  <string>$REPO</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PORT</key>
    <string>$PORT</string>
    <key>SITE_ORIGIN</key>
    <string>$ORIGIN</string>
    <key>PATH</key>
    <string>$(dirname "$NODE"):/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>KeepAlive</key>
  <true/>
  <key>RunAtLoad</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>10</integer>
  <key>ProcessType</key>
  <string>Background</string>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/local-site.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/local-site.err.log</string>
</dict>
</plist>
PLIST_EOF

plutil -lint "$PLIST" >/dev/null

# Replace an existing load rather than failing on it. `bootout` returns before the job has fully
# gone, and a bootstrap that races it fails with a bare "Input/output error"; wait for the label
# to disappear first.
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
for _ in 1 2 3 4 5 6 7 8 9 10; do
  launchctl print "gui/$(id -u)/$LABEL" >/dev/null 2>&1 || break
  sleep 0.5
done
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo "The local site is installed."
echo "  url:    $ORIGIN/"
echo "  agent:  $LABEL"
echo "  log:    $LOG_DIR/local-site.log"
echo

# Say whether it actually answers, rather than leaving the owner to find out. The server takes a
# couple of seconds to open the port.
for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  if curl -sf --max-time 2 "$ORIGIN/healthz" >/dev/null 2>&1; then
    echo "It is answering on $ORIGIN/."
    break
  fi
  sleep 1
done
if ! curl -sf --max-time 2 "$ORIGIN/healthz" >/dev/null 2>&1; then
  echo "It is not answering yet — see $LOG_DIR/local-site.log" >&2
  exit 1
fi

echo
echo "It is loopback only, and it stops when the box is back:"
echo "  launchctl bootout gui/\$(id -u)/$LABEL"
