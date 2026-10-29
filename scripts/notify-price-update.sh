#!/bin/sh
# Tell the reader, on this Mac, when the always-on Windows machine publishes new prices.
#
# Runs from a LaunchAgent every few minutes, and again after the machine wakes. It only ever
# fetches — never pulls — so it cannot disturb whatever is in the working tree.
#
# The message is not invented here: the collecting machine writes a one-line summary into the
# commit body, and that line is what the notification shows. A notification that said "prices
# updated" without a number would be noise; one that says "212 changes across 71 models" is
# information.
#
# State lives in .workbuddy-ai/notify-last — the last commit this Mac has reported. On the very
# first run the state is seeded from the current origin/main, so a fresh install does not
# announce a month of history.

set -u

ROOT="/Users/e.gowthamreddy/workspace/gow/ai model plus dashboard"
STATE="$ROOT/.workbuddy-ai/notify-last"
LOG="$ROOT/.workbuddy-ai/logs/notify.log"
# The managed Node first: the catch-up runs the collection chain, and it must use the same
# runtime as the 09:00 calendar job rather than whatever node happens to be on the PATH.
export PATH="/Users/e.gowthamreddy/.workbuddy-ai/binaries/node/versions/22.22.2-6/bin:/usr/bin:/bin:/usr/sbin:/sbin:/usr/local/bin:/opt/homebrew/bin"

mkdir -p "$(dirname "$LOG")"

say() {
  printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$1" >>"$LOG"
}

cd "$ROOT" || exit 1

# The owner's rule: nothing on this Mac runs with the lid shut. A Mac on power with an external
# display keeps running with the lid closed, and a maintenance wake can fire an interval job too -
# so the check asks the hardware rather than trusting sleep. Silent: a log line every five
# minutes for a machine that is deliberately idle is noise.
if ioreg -r -k AppleClamshellState -d 1 2>/dev/null | grep -q '"AppleClamshellState" = Yes'; then
  exit 0
fi

# Fetch quietly. No network, no fetch — nothing to report.
git fetch -q origin main 2>>"$LOG" || { say "fetch failed"; exit 0; }

current=$(git rev-parse origin/main 2>/dev/null) || exit 0

# Catch-up: the calendar job at 09:00 cannot run while the lid is shut, and a skipped calendar
# job is not retried by launchd. So the work is done here instead - the first time this agent
# runs with the lid open after a missed collection. Throttled to one attempt every 30 minutes,
# because a run that finds nothing to commit leaves no commit to find, and without a throttle
# this would try again every five minutes forever.
today=$(date +%Y-%m-%d)
done_marker="$ROOT/.workbuddy-ai/catchup-$today"
collected_today=$(git log origin/main --since="$today 00:00" --format='%s' 2>/dev/null |
                  grep -c "^prices: daily collection $today")
if [ "$collected_today" -eq 0 ] && [ ! -f "$done_marker" ]; then
  now=$(date +%s)
  last_try=$(cat "$ROOT/.workbuddy-ai/catchup-last" 2>/dev/null || echo 0)
  if [ $((now - last_try)) -ge 1800 ]; then
    say "no collection for $today - running the chain"
    printf '%s\n' "$now" >"$ROOT/.workbuddy-ai/catchup-last"
    if sh "$ROOT/scripts/price-chain.sh" >>"$LOG" 2>&1; then
      # A successful run is the day's attempt even if it found nothing to commit - otherwise a
      # quiet day would retry every half hour while the lid is open.
      : >"$done_marker"
    else
      say "chain failed - will retry in 30 minutes"
    fi
    git fetch -q origin main 2>>"$LOG"
    current=$(git rev-parse origin/main 2>/dev/null) || exit 0
  fi
fi

if [ ! -f "$STATE" ]; then
  printf '%s\n' "$current" >"$STATE"
  say "seeded at $current"
  exit 0
fi

last=$(cat "$STATE" 2>/dev/null)
[ -z "$last" ] && { printf '%s\n' "$current" >"$STATE"; exit 0; }
[ "$last" = "$current" ] && exit 0

# Only collection commits are worth a notification; a README edit is not news.
notified=0
for sha in $(git log --format='%H' "$last..origin/main" --reverse 2>/dev/null); do
  subject=$(git log -1 --format='%s' "$sha")
  case "$subject" in
    "prices: daily collection"*)
      day=$(git log -1 --format='%ad' --date=format:'%d %b %Y' "$sha")
      # The body carries four clauses; a notification only has room for the first two, and the
      # rest ("438 priced, 19 free") is on the page for anyone who wants it.
      body=$(git log -1 --format='%b' "$sha" | sed '/^[[:space:]]*$/d' | head -1 | cut -d';' -f1-2)
      [ -z "$body" ] && body="New readings committed."
      # The body is written by the collecting machine; strip quotes so the AppleScript stays valid.
      body=$(printf '%s' "$body" | tr -d '"' | cut -c1-180)
      osascript -e "display notification \"$body\" with title \"ModelPulse - prices updated\" subtitle \"$day\"" >>"$LOG" 2>&1 \
        && say "notified $sha: $body" \
        || say "osascript failed for $sha"
      notified=$((notified + 1))
      ;;
  esac
done

printf '%s\n' "$current" >"$STATE"
[ "$notified" -eq 0 ] && say "advanced to $current with no collection commit"
exit 0
