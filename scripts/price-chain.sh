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
# Bound the log: an unattended file that grows forever eventually fails to write, and the first
# sign is a silent day rather than a full disk.
if [ -f "$LOG" ] && [ "$(wc -c <"$LOG" 2>/dev/null || echo 0)" -gt 5000000 ]; then
  mv "$LOG" "$LOG.$(date +%Y%m%d-%H%M%S).old" 2>/dev/null || true
fi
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

# A clone can be left mid-rebase by an interrupted pull, or detached by an interrupted rebase.
# Committing on top of that state is how a day's readings used to disappear: the chain wrote a
# commit to a detached HEAD, `git push` failed, and the next pull stashed the regenerated index,
# so the price data drifted a little further every day. Refuse to collect in that state and
# leave the day open for a retry instead of manufacturing another orphan commit.
if [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ]; then
  say "skipped: clone is mid-rebase — finish or abort the rebase before collecting"
  exit 1
fi
branch=$(git symbolic-ref --quiet --short HEAD 2>/dev/null || true)
if [ "$branch" != "main" ]; then
  say "skipped: HEAD is ${branch:-detached}, not main — check out main before collecting"
  exit 1
fi

# Bring the clone up to date first: the repository is the record, and a stale clone would
# rewrite yesterday's numbers. Fast-forward only: a real divergence is a human decision, and the
# old `--rebase --autostash` turned every divergence into a stuck rebase that stranded the day.
#
# The generated files are reset first so a crashed run — or `npm test`, whose index test imports
# the builder and rewrites them — cannot block the fast-forward. Every one is regenerated below.
for file in \
  src/data/registrySnapshot.ts src/data/providerPriceSnapshot.ts src/data/referencePriceSnapshot.ts \
  src/data/knownModelSnapshot.ts src/data/priceIndexData.ts src/data/priceIndexData.json; do
  git restore --staged --worktree -- "$file" >>"$LOG" 2>&1 || true
done
if ! git pull --ff-only >>"$LOG" 2>&1; then
  say "pull: FAILED — the clone has diverged; leaving the day open"
  exit 1
fi
say "pull: ok"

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
  # The snapshots moved but the page still reads the old index. Committing that pair is the
  # partial collection that made the page disagree with the data it claims to render, so leave
  # the day open for a retry instead.
  say "no commit: the index did not rebuild"
  exit 1
fi

# Commit only the data the collection writes, including the index the last step regenerated.
# A day with no movement produces no commit, which is the normal case — most days nothing moves.
if git add src/data/registrySnapshot.ts src/data/providerPriceSnapshot.ts src/data/referencePriceSnapshot.ts \
      src/data/knownModelSnapshot.ts src/data/priceIndexData.ts src/data/priceIndexData.json >>"$LOG" 2>&1 &&
   ! git diff --cached --quiet; then
  # The body is what the notification shows, so it says what moved. Taken from the index step's
  # own line rather than re-derived here, and cut to the two clauses a banner can hold.
  summary=$(grep '^\[price-index\]' "$LOG" 2>/dev/null | tail -1 | sed 's/^\[price-index\][[:space:]]*//' | cut -d';' -f1-2)
  [ -z "$summary" ] && summary="New readings committed."

  if git -c user.name="ModelPulse" -c user.email="gowthamreddy@users.noreply.github.com" \
       commit -m "prices: daily collection $(date +%Y-%m-%d) [skip ci]" -m "$summary" >>"$LOG" 2>&1; then
    say "commit: ok"
  else
    say "commit: FAILED"
    exit 1
  fi
else
  say "no price movement — nothing to commit"
fi

# Push whatever is ahead, including a commit an earlier run left behind. Naming the branch
# explicitly matters: the old bare `git push` failed on a detached HEAD while the commit stayed
# local, and the failure read the same as a network hiccup in the log.
ahead=$(git rev-list --count origin/main..HEAD 2>/dev/null || echo 0)
if [ "$ahead" -gt 0 ]; then
  # Origin can move while the build runs: the keeper also publishes generated data. Fetch and
  # fold it in first; the collector's figures are the newer reading, so a conflicting generated
  # file keeps this side's version. A bare push used to fail as non-fast-forward here and the
  # day stayed local while the previous script still exited 0.
  if ! git fetch origin main >>"$LOG" 2>&1; then
    say "fetch: FAILED before push — the day stays open"
    exit 1
  fi
  behind=$(git rev-list --count HEAD..origin/main 2>/dev/null || echo 0)
  if [ "$behind" -gt 0 ]; then
    say "origin moved during the build — merging $behind commit(s) before push"
    if ! git -c user.name="ModelPulse" -c user.email="gowthamreddy@users.noreply.github.com" \
         merge -X ours origin/main -m "prices: fold in origin/main before publishing" >>"$LOG" 2>&1; then
      git merge --abort >>"$LOG" 2>&1 || true
      say "merge: FAILED — the day stays open for the next run"
      exit 1
    fi
  fi
  if git push origin main >>"$LOG" 2>&1; then
    say "push: ok"
  else
    say "push: FAILED — $ahead commit(s) still local; the next run will retry"
    exit 1
  fi
fi

# Keep the loopback fallback's build in step. The local-site agent serves dist/ from this
# checkout, so without a build it silently ages a day behind even on days collection worked.
# A failed build must not mark the day uncollected: the data is already committed.
if SITE_ORIGIN=http://127.0.0.1:4173 npm run build >>"$LOG" 2>&1; then
  say "local site: rebuilt"
else
  say "local site: build FAILED (the collection was still committed)"
fi

# Mark the day as attempted. Two things start this chain - the 09:00 calendar job and the
# five-minute agent's catch-up - and without a shared marker a quiet morning would run it twice.
# Written only on a completed run, so a failure still leaves the day open for a retry.
: >"$ROOT/.workbuddy-ai/catchup-$(date +%Y-%m-%d)" 2>/dev/null || true

say "=== price chain end ==="
