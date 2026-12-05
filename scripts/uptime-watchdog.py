#!/usr/bin/env python3
"""The uptime watchdog, on the owner's Mac.

## Why this is not a GitHub Actions workflow

GitHub's `schedule` trigger is best-effort. On this private repository the scheduled
production watchdog was supposed to run twice an hour, and the measured history says it ran
**every eight to twelve hours** — the scheduled runs landed at 01:55, 19:13, 09:50, 18:19 UTC,
and each was several minutes to half an hour past its slot. GitHub queues scheduled workflows
and does not promise a time.

That is precisely the failure the check exists to catch. On 2026-12-05 the box went offline at
06:36 UTC and the next scheduled run — the one that would have opened the issue — was hours
away. The one check that runs *outside* the box was the one check that could not be relied on
to say the box had gone.

So the check runs from the Mac, where `launchd` keeps a five-minute interval, and it does two
things:

1. **It notifies the owner** — a macOS notification, the same channel the price updates use.
2. **It leaves a durable record** — a state file saying whether the site was reachable and
   since when, so "when did it go?" is a timestamp rather than a guess.

It never touches the site's repository, never pulls, and never writes to the site. It only
reads the public route.

## The owner's rule for this Mac

**Nothing runs with the lid shut.** A laptop on power with an external display keeps running
with the lid closed, and a maintenance wake can fire an interval job too — so the check asks
the hardware rather than trusting sleep. A notification for a reader who is not there is noise.

## Only the CHANGE is worth a notification

A site that is down notifies once, not every five minutes for as long as it stays down. A
notification that repeats itself is a notification the reader stops reading.

Run:  python3 scripts/uptime-watchdog.py
"""
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

ORIGIN = os.environ.get("WATCHDOG_ORIGIN", "https://sapthagiri.tail8fb3df.ts.net")
STATE_DIR = os.environ.get(
    "WATCHDOG_STATE_DIR", os.path.expanduser("~/.local/state/modelpulse")
)
STATE_FILE = os.path.join(STATE_DIR, "uptime-watchdog.json")
LOG_FILE = os.path.join(STATE_DIR, "uptime-watchdog.log")
TIMEOUT = float(os.environ.get("WATCHDOG_TIMEOUT", "20"))

# The route that must answer. `/healthz` is the site's own public liveness route: it answers
# 200 only when the server is up AND its price and status indexes are fresh, and 503
# otherwise. So a 503 is a failure worth reporting too — a site that is up but stale is not a
# working site.
PATH = "/healthz"


def log(message):
    os.makedirs(STATE_DIR, exist_ok=True)
    stamp = time.strftime("%Y-%m-%d %H:%M:%S")
    with open(LOG_FILE, "a", encoding="utf-8") as handle:
        handle.write(f"{stamp} {message}\n")


def read_state():
    try:
        with open(STATE_FILE, encoding="utf-8") as handle:
            return json.load(handle)
    except Exception:
        return {}


def write_state(state):
    os.makedirs(STATE_DIR, exist_ok=True)
    with open(STATE_FILE, "w", encoding="utf-8") as handle:
        json.dump(state, handle, indent=2, sort_keys=True)


def notify(title, body):
    """A macOS notification, the same channel the price updates use.

    The body is written by this script, so the quotes are stripped: a stray one would break
    the AppleScript rather than notify.
    """
    safe = body.replace('"', "'").replace("\n", " ")[:180]
    result = subprocess.run(
        ["osascript", "-e", f'display notification "{safe}" with title "{title}"'],
        capture_output=True,
        timeout=30,
    )
    return result.returncode == 0


def check():
    """Ask the site whether it is there. Returns (ok, detail)."""
    url = ORIGIN.rstrip("/") + PATH
    started = time.time()
    try:
        request = urllib.request.Request(
            url, headers={"user-agent": "modelpulse-uptime-watchdog"}
        )
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            body = response.read(2000).decode("utf-8", "replace")
            elapsed = int((time.time() - started) * 1000)
            if response.status != 200:
                return False, f"HTTP {response.status} in {elapsed}ms: {body[:120]}"
            try:
                payload = json.loads(body)
            except ValueError:
                return False, f"the answer was not JSON: {body[:120]}"
            if payload.get("ok") is not True:
                problems = payload.get("problems") or []
                return False, f"the site answered but not healthy: {problems[:3]}"
            return True, f"healthy in {elapsed}ms"
    except urllib.error.HTTPError as exc:
        return False, f"HTTP {exc.code}"
    except Exception as exc:
        return False, f"{type(exc).__name__}: {exc}"


def main():
    # The owner's rule for this Mac: nothing runs with the lid shut. A maintenance wake can
    # fire an interval job too, so the check asks the hardware rather than trusting sleep.
    result = subprocess.run(
        ["ioreg", "-r", "-k", "AppleClamshellState", "-d", "1"],
        capture_output=True,
        text=True,
        timeout=30,
    )
    if '"AppleClamshellState" = Yes' in (result.stdout or ""):
        log("the lid is shut — skipped")
        return 0

    ok, detail = check()
    state = read_state()
    previous = state.get("ok")
    checked_at = time.strftime("%Y-%m-%d %H:%M:%S")

    if previous is not None and previous != ok:
        if ok:
            notify("ModelPulse — the site is back", f"{ORIGIN} is answering again ({detail}).")
            log(f"RECOVERED: {detail}")
        else:
            notify("ModelPulse — the site is down", f"{ORIGIN} did not answer: {detail}")
            log(f"FAILED: {detail}")
    elif previous is None:
        log(f"first run: {'healthy' if ok else 'NOT HEALTHY'} ({detail})")
    else:
        log(f"unchanged ({'healthy' if ok else 'not healthy'}): {detail}")

    state.update(
        {
            "ok": ok,
            "detail": detail,
            "checked_at": checked_at,
            "origin": ORIGIN,
            "since": state.get("since") if previous == ok else checked_at,
        }
    )
    write_state(state)
    return 0


if __name__ == "__main__":
    sys.exit(main())
