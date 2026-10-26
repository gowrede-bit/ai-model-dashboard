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

say "=== price chain start ==="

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

# 3. LiteLLM + models.dev — read out of Jarvis's price ledger (read-only).
if node scripts/import-reference-prices.mjs >>"$LOG" 2>&1; then
  say "reference prices: ok"
else
  say "reference prices: FAILED (is Jarvis's ledger present?)"
fi

# 4. Project the registry into the price-history page's data.
if node scripts/build-price-index.mjs >>"$LOG" 2>&1; then
  say "price index: ok"
else
  say "price index: FAILED"
fi

say "=== price chain end ==="
