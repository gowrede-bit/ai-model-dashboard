#!/bin/sh
# ModelPulse price chain — the four collection steps, in order.
#
# WHY THIS IS A SHELL SCRIPT AND NOT JUST THE WORKBUDDY AUTOMATION
#
# The automation runs inside the WorkBuddy app. If the laptop is closed or asleep at the
# scheduled time, nothing runs and the day's price movement is lost — the app cannot execute
# while the machine is asleep, and its catch-up behaviour is undocumented.
#
# A macOS LaunchAgent with StartCalendarInterval behaves differently: if the machine is asleep
# at the scheduled time, launchd runs the job on the next wake. So closing the laptop delays a
# collection instead of dropping it.
#
# Both schedulers are safe to run together: every step below is idempotent — a second run in
# the same day records zero new changes.
#
# Usage:  sh scripts/price-chain.sh [--quiet]
# Log:    .workbuddy-ai/logs/price-chain.log

set -u

ROOT="/Users/e.gowthamreddy/workspace/gow/ai model plus dashboard"
NODE_BIN="/Users/e.gowthamreddy/.workbuddy-ai/binaries/node/versions/22.22.2-6/bin"
LOG_DIR="$ROOT/.workbuddy-ai/logs"
LOG="$LOG_DIR/price-chain.log"

mkdir -p "$LOG_DIR"
cd "$ROOT" || exit 1
export PATH="$NODE_BIN:/usr/bin:/bin:/usr/sbin:/sbin"

say() {
  printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >>"$LOG"
}

# The owner's rule: this machine contributes only while it is open. macOS can fire a calendar
# job during a maintenance dark wake with the lid shut — the collection must not run then.
# Checked first, before the pull, so a closed lid costs nothing at all.
if ioreg -r -k AppleClamshellState -d 1 2>/dev/null | grep -q '"AppleClamshellState" = Yes'; then
  say "skipped: lid closed"
  exit 0
fi

say "=== price chain start ==="

# Bring the clone up to date first: the repository is the record, and a stale clone would
# rewrite yesterday's numbers. --autostash because the previous run leaves its data behind.
# Run from a LaunchAgent, this is also what makes a wake-up catch-up safe: if the Windows
# machine already collected today, this finds nothing to commit and does nothing.
git pull --rebase --autostash >>"$LOG" 2>&1 && say "pull: ok" || say "pull: FAILED"

# 1. OpenRouter registry — every listing, every published field.
if node scripts/snapshot-registry.mjs >>"$LOG" 2>&1; then
  say "registry: ok"
else
  say "registry: FAILED"
fi

# 2. DeepInfra / Novita / Hugging Face — prices from their own endpoints.
if node scripts/snapshot-provider-prices.mjs >>"$LOG" 2>&1; then
  say "provider prices: ok"
else
  say "provider prices: FAILED"
fi

# 3. LiteLLM + models.dev — fetched from their public sources, the same producer the
#    Windows machine uses. The ledger importer (import-reference-prices.mjs) produces the
#    same shape from Jarvis's local database, but a machine reading the ledger and a machine
#    fetching the catalogues write different orderings, so each run rewrote the other's file.
#    One producer for the daily chain; the ledger path stays for manual use.
if node scripts/fetch-reference-prices.mjs >>"$LOG" 2>&1; then
  say "reference prices: ok"
else
  say "reference prices: FAILED (network?)"
fi

# 4. Project the registry into the price-history page's data.
if node scripts/build-price-index.mjs >>"$LOG" 2>&1; then
  say "price index: ok"
else
  say "price index: FAILED"
fi

# Commit only the data the collection writes. A day with no movement produces no commit,
# which is the normal case — most days nothing moves.
if git add src/data/registrySnapshot.ts src/data/providerPriceSnapshot.ts src/data/referencePriceSnapshot.ts >>"$LOG" 2>&1 &&
   ! git diff --cached --quiet; then
  # The body is what the notification shows, so it says what moved. Taken from the index step's
  # own line rather than re-derived here, and cut to the two clauses a banner can hold.
  summary=$(grep '^\[price-index\]' "$LOG" 2>/dev/null | tail -1 | sed 's/^\[price-index\][[:space:]]*//' | cut -d';' -f1-2)
  [ -z "$summary" ] && summary="New readings committed."

  if git -c user.name="ModelPulse" -c user.email="gowthamreddy@users.noreply.github.com" \
       commit -m "prices: daily collection $(date +%Y-%m-%d) [skip ci]" -m "$summary" >>"$LOG" 2>&1; then
    say "commit: ok"
    if git push >>"$LOG" 2>&1; then
      say "push: ok"
    else
      say "push: FAILED"
    fi
  else
    say "commit: FAILED"
  fi
else
  say "no price movement — nothing to commit"
fi

# Mark the day as attempted. Two things start this chain - the 09:00 calendar job and the
# five-minute agent's catch-up - and without a shared marker a quiet morning would run it twice.
# Written only on a completed run, so a failure still leaves the day open for a retry.
: >"$ROOT/.workbuddy-ai/catchup-$(date +%Y-%m-%d)" 2>/dev/null || true

say "=== price chain end ==="
