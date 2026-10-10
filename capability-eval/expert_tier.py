#!/usr/bin/env python3
"""Capability eval - EXPERT tier. Standalone: does not import or modify Jarvis.

WHY THIS EXISTS

The Jarvis eval (my assistant/jarvis/eval/capability_eval.py) saturates. Every model
scores 100% on both the basic and the hard tier, so the score cannot rank anything and
a capability column built from it would be a row of identical 100s.

This module is a third tier written to a MEASURED TARGET:

    only 1-5 of every 100 models should score a perfect run.

The score is all-or-nothing per item, so P(perfect) = p^n, where p is the chance a model
passes one item and n is the number of items. With ~30 items that means each item must be
failed by roughly 11% of models. That is the whole calibration job: not "make it harder",
but get each item's fail rate to ~11%. Run `--target` for the full table.

Difficulty here comes from UNSTATED EDGE CASES and STATE CARRIED BETWEEN CALLS, which is
where single-shot generation actually breaks. Not from famous algorithms - those measure
recall of the algorithm, not the ability to implement a spec.

MATCHING IS DELIBERATELY UNCHANGED

The checks below are the same normalisation and the same all-or-nothing semantics the
Jarvis eval uses. "Stricter" here means harder PROBLEMS, never pickier answer matching.
Two bugs in the Jarvis harness came from stricter matching:

  - the `"Yes."` vs `"yes"` normalisation bug, which scored every correct answer zero
  - the harness quoting bug, which scored the model zero for a harness failure

A model that solves an item correctly in a different style must still pass. `--selftest`
asserts exactly that: for every item it synthesises the ideal correct reply and requires
the checker to accept it, then synthesises a wrong reply and requires the checker to
reject it.

SELF-TEST

Every coding item ships a REFERENCE SOLUTION. `--selftest` runs each reference against
that item's hidden assertions in a subprocess and requires a clean pass, which proves two
things offline and for free:

  1. the item is solvable at all
  2. the expected values in the assertions are actually correct

An item whose reference does not pass is a broken item, not a hard one.

USAGE

    python expert_tier.py --selftest              # offline, no network, no keys
    python expert_tier.py --inventory             # item list + calibration target
    python expert_tier.py --target                # the p^n table
    python expert_tier.py --run --model <id>      # grade one model via OpenRouter
    python expert_tier.py --run --model <id> --n 10 --json out.json
"""

import argparse
import json
import os
import random
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

# --------------------------------------------------------------------------- checks
# Copied from the Jarvis eval ON PURPOSE. Same normalisation, same semantics. If this
# diverges, results stop being comparable and the "not stricter" guarantee is lost.


def _norm(s: str) -> str:
    return re.sub(r"[^a-z0-9%. ]+", " ", (s or "").lower()).strip()


def _fence_code(text: str) -> str:
    """The last fenced code block, else the reply with fences stripped."""
    blocks = re.findall(r"```(?:python|py)?\s*\n(.*?)```", text or "", re.S)
    return (blocks[-1] if blocks else re.sub(r"```", "", text or "")).strip()


def check_keywords(reply: str, groups) -> bool:
    """Every group must be hit, in any of its acceptable spellings."""
    n = _norm(reply)
    return all(any(k in n for k in grp) for grp in groups)


def check_reasoning(reply: str, want) -> bool:
    kind, val = want
    if kind == "yesno":
        # Pure letter words, NOT _norm(). _norm keeps "." so "Yes." normalises to "yes."
        # and never equals "yes" - that bug scored every correct answer zero. Whole words
        # also stop "not" masquerading as "no".
        words = set(re.findall(r"[a-z]+", (reply or "").lower()))
        if "yes" not in words and "no" not in words:
            return False
        return ("yes" in words) == bool(val)
    if kind == "name":
        correct, others = val
        words = set(re.findall(r"[a-z]+", (reply or "").lower()))
        # The right name must appear and NO other candidate may. A reply that reasons out
        # loud mentions both and would otherwise pass by luck whenever a wrong name came
        # first. Safe here only because the question says "reply with only the name".
        return correct.lower() in words and not any(o.lower() in words for o in others)
    nums = re.findall(r"-?\d+(?:\.\d+)?", (reply or "").replace(",", ""))
    if not nums:
        return False
    try:
        got = float(nums[-1])
    except ValueError:
        return False
    return abs(got - float(val)) < 1e-6


def check_knowledge(reply: str, want) -> bool:
    kind = want[0]
    if kind == "number":
        # The expected value must appear as a STANDALONE number, not as a substring.
        # Substring matching is wrong here: the answer 275 would be "found" inside the
        # unrelated budget figure 27500, so a model answering the wrong field entirely
        # would pass. This mirrors how check_reasoning compares numbers, and it is a
        # correctness fix, not a stricter match - a reply containing the right number is
        # still accepted however it is phrased.
        target = float(want[1])
        nums = re.findall(r"-?\d+(?:\.\d+)?", (reply or "").replace(",", ""))
        return any(abs(float(n) - target) < 1e-6 for n in nums)
    if kind == "notfound":
        # The prompt demands exactly NOT FOUND when the answer is absent from the
        # document. A hallucination is the failure this item exists to catch.
        return "not found" in _norm(reply)
    if kind == "name":
        return check_reasoning(reply, ("name", want[1]))
    raise ValueError("unknown knowledge check %r" % (kind,))


# --------------------------------------------------------------------------- harness
def _coding_harness(tests) -> str:
    """Cases in a LIST LITERAL; diagnostics built from RUNTIME VALUES.

    No source text is embedded in a string, so quoting inside a test case can never
    break the generated file. The Jarvis harness learned this the hard way: its first
    version generated `assert <expr> == <want>, 'FAIL <expr>...'`, and for
    is_palindrome('A man, a plan, a canal: Panama') the inner quotes terminated the
    message, the file would not compile, and the harness scored the MODEL zero for a bug
    in the HARNESS.
    """
    cases_src = ",\n".join("    ({}, {})".format(expr, want) for expr, want in tests)
    return (
        "_cases = [\n" + cases_src + "\n]\n"
        "_fails = []\n"
        "for _i, (_got, _want) in enumerate(_cases):\n"
        "    if _got != _want:\n"
        "        _fails.append('case %d: got %r expected %r' % (_i, _got, _want))\n"
        "if _fails:\n"
        "    raise SystemExit('FAILED: ' + '; '.join(_fails))\n"
        "print('all %d cases passed' % len(_cases))\n"
    )


def run_code(code: str, tests, timeout: int = 30):
    """(passed, detail). Runs the given code plus hidden assertions in its own process."""
    if not (code or "").strip():
        return False, "no code returned"
    body = code + "\n\n" + _coding_harness(tests)
    path = None
    try:
        with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False) as fh:
            fh.write(body)
            path = fh.name
        r = subprocess.run([sys.executable, path], capture_output=True, text=True,
                           timeout=timeout)
        if r.returncode == 0:
            return True, "%d assertions passed" % len(tests)
        err = (r.stderr or r.stdout or "").strip().splitlines()
        return False, (err[-1] if err else "failed")[:200]
    except subprocess.TimeoutExpired:
        return False, "timed out after %ds" % timeout
    except Exception as e:                                    # noqa: BLE001
        return False, "%s: %s" % (type(e).__name__, e)
    finally:
        if path:
            try:
                os.unlink(path)
            except Exception:                                 # noqa: BLE001
                pass


# --------------------------------------------------------------------------- coding
# Each item: spec, hidden tests, and a REFERENCE SOLUTION. The reference is what makes
# the item verifiable offline: if it does not pass its own tests, the item is broken.
#
# Difficulty is concentrated on the traps named in each comment - places where a
# plausible implementation is wrong in a way the spec does not spell out.

CODING_EXPERT = [
    {
        "name": "lru_cache",
        "spec": (
            "Write a function `run_lru(capacity, ops)` that simulates a least-recently-used "
            "cache. `ops` is a list of operations, each either the tuple ('get', key) or "
            "('put', key, value). Return the list of results from the 'get' operations, in "
            "order, using -1 when the key is absent. When inserting a new key would exceed "
            "`capacity`, evict the least recently used key. A 'get' counts as a use. A 'put' "
            "of an existing key updates its value and counts as a use."
        ),
        # TRAP: `get` must also refresh recency, and `put` on an existing key must not
        # grow the cache. A naive implementation that only refreshes on `put` gets the
        # eviction order wrong from the third operation onward.
        "tests": [
            ("run_lru(2, [('put',1,1),('put',2,2),('get',1),('put',3,3),('get',2),"
             "('put',4,4),('get',1),('get',3),('get',4)])", "[1, -1, -1, 3, 4]"),
            ("run_lru(1, [('put',1,1),('put',2,2),('get',1),('get',2)])", "[-1, 2]"),
            ("run_lru(2, [('get',9)])", "[-1]"),
            ("run_lru(2, [('put',1,1),('put',1,2),('get',1)])", "[2]"),
        ],
        "reference": (
            "def run_lru(capacity, ops):\n"
            "    from collections import OrderedDict\n"
            "    cache = OrderedDict()\n"
            "    out = []\n"
            "    for op in ops:\n"
            "        if op[0] == 'get':\n"
            "            k = op[1]\n"
            "            if k in cache:\n"
            "                cache.move_to_end(k)\n"
            "                out.append(cache[k])\n"
            "            else:\n"
            "                out.append(-1)\n"
            "        else:\n"
            "            k, v = op[1], op[2]\n"
            "            if k in cache:\n"
            "                cache.move_to_end(k)\n"
            "            cache[k] = v\n"
            "            while len(cache) > capacity:\n"
            "                cache.popitem(last=False)\n"
            "    return out\n"
        ),
    },
    {
        "name": "deep_flatten",
        "spec": (
            "Write a function `deep_flatten(x)` that returns a flat list of every non-list "
            "item inside a possibly deeply nested list, preserving order. If `x` is not a "
            "list, return a list containing `x`. Strings are items, not sequences."
        ),
        # TRAP: "strings are items" - treating any iterable as a container splits "ab"
        # into ["a","b"]. Also empty inner lists must vanish, not contribute anything.
        "tests": [
            ("deep_flatten([1,[2,[3,[4]]]])", "[1, 2, 3, 4]"),
            ("deep_flatten([])", "[]"),
            ("deep_flatten([[],[]])", "[]"),
            ("deep_flatten(5)", "[5]"),
            ("deep_flatten(['ab',['cd']])", "['ab', 'cd']"),
            ("deep_flatten([[1,2],[3,[4,5]]])", "[1, 2, 3, 4, 5]"),
        ],
        "reference": (
            "def deep_flatten(x):\n"
            "    if not isinstance(x, list):\n"
            "        return [x]\n"
            "    out = []\n"
            "    stack = list(reversed(x))\n"
            "    while stack:\n"
            "        item = stack.pop()\n"
            "        if isinstance(item, list):\n"
            "            stack.extend(reversed(item))\n"
            "        else:\n"
            "            out.append(item)\n"
            "    return out\n"
        ),
    },
    {
        "name": "balanced_quoted",
        "spec": (
            "Write a function `balanced(s)` that returns True if all round, square and curly "
            "brackets in `s` are correctly nested and matched, and False otherwise. Bracket "
            "characters inside single-quoted or double-quoted sections are ignored. Quotes do "
            "not nest: a quoted section ends at the next quote character of the same kind."
        ),
        # TRAP: the quote handling. `balanced('"("')` is True because the bracket is inside
        # quotes; a checker that just counts brackets fails it. Also `([)]` is False even
        # though the counts balance.
        "tests": [
            ("balanced('(a[b]{c})')", "True"),
            ("balanced('(]')", "False"),
            ("balanced('([)]')", "False"),
            ("balanced('\"(\"')", "True"),
            ("balanced(\"'['\")", "True"),
            ("balanced('(\")\")')", "True"),
            ("balanced('')", "True"),
            ("balanced('((')", "False"),
        ],
        "reference": (
            "def balanced(s):\n"
            "    pairs = {')': '(', ']': '[', '}': '{'}\n"
            "    stack = []\n"
            "    quote = None\n"
            "    for ch in s:\n"
            "        if quote:\n"
            "            if ch == quote:\n"
            "                quote = None\n"
            "            continue\n"
            "        if ch in ('\"', \"'\"):\n"
            "            quote = ch\n"
            "            continue\n"
            "        if ch in '([{':\n"
            "            stack.append(ch)\n"
            "        elif ch in ')]}':\n"
            "            if not stack or stack.pop() != pairs[ch]:\n"
            "                return False\n"
            "    return not stack\n"
        ),
    },
    {
        "name": "spiral_order",
        "spec": (
            "Write a function `spiral(m)` that returns the elements of a 2-D list in "
            "clockwise spiral order starting at the top-left corner. Return an empty list "
            "for an empty matrix."
        ),
        # TRAP: degenerate shapes. A single row or single column must not be emitted
        # twice, which is what happens without the two bounds guards.
        "tests": [
            ("spiral([[1,2,3],[4,5,6],[7,8,9]])", "[1, 2, 3, 6, 9, 8, 7, 4, 5]"),
            ("spiral([])", "[]"),
            ("spiral([[1,2,3]])", "[1, 2, 3]"),
            ("spiral([[1],[2],[3]])", "[1, 2, 3]"),
            ("spiral([[1,2],[3,4]])", "[1, 2, 4, 3]"),
        ],
        "reference": (
            "def spiral(m):\n"
            "    if not m or not m[0]:\n"
            "        return []\n"
            "    out = []\n"
            "    top, bottom = 0, len(m) - 1\n"
            "    left, right = 0, len(m[0]) - 1\n"
            "    while top <= bottom and left <= right:\n"
            "        for c in range(left, right + 1):\n"
            "            out.append(m[top][c])\n"
            "        top += 1\n"
            "        for r in range(top, bottom + 1):\n"
            "            out.append(m[r][right])\n"
            "        right -= 1\n"
            "        if top <= bottom:\n"
            "            for c in range(right, left - 1, -1):\n"
            "                out.append(m[bottom][c])\n"
            "            bottom -= 1\n"
            "        if left <= right:\n"
            "            for r in range(bottom, top - 1, -1):\n"
            "                out.append(m[r][left])\n"
            "            left += 1\n"
            "    return out\n"
        ),
    },
    {
        "name": "group_anagrams",
        "spec": (
            "Write a function `group_anagrams(words)` returning a list of groups. Each group "
            "is a sorted list of the words that are anagrams of one another. The groups "
            "themselves are sorted by their first element. Return an empty list for empty "
            "input."
        ),
        # TRAP: the output ORDER is fully specified and easy to get wrong - words sorted
        # inside a group, groups sorted by first element.
        "tests": [
            ("group_anagrams(['eat','tea','tan','ate','nat','bat'])",
             "[['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]"),
            ("group_anagrams([])", "[]"),
            ("group_anagrams(['a'])", "[['a']]"),
            ("group_anagrams(['ab','ba','abc'])", "[['ab', 'ba'], ['abc']]"),
        ],
        "reference": (
            "def group_anagrams(words):\n"
            "    groups = {}\n"
            "    for w in words:\n"
            "        groups.setdefault(''.join(sorted(w)), []).append(w)\n"
            "    out = [sorted(g) for g in groups.values()]\n"
            "    out.sort(key=lambda g: g[0])\n"
            "    return out\n"
        ),
    },
    {
        "name": "count_islands",
        "spec": (
            "Write a function `count_islands(grid)` where `grid` is a list of equal-length "
            "strings made of '0' and '1'. Return the number of groups of '1' connected "
            "horizontally or vertically. Diagonal neighbours are NOT connected. Return 0 for "
            "an empty grid."
        ),
        # TRAP: connectivity is 4-way, not 8-way. Treating diagonals as connected merges
        # separate islands. Also the empty-grid case.
        "tests": [
            ("count_islands(['110','010','001'])", "2"),
            ("count_islands([])", "0"),
            ("count_islands(['0'])", "0"),
            ("count_islands(['1'])", "1"),
            ("count_islands(['111','111','111'])", "1"),
            ("count_islands(['10','01'])", "2"),
        ],
        "reference": (
            "def count_islands(grid):\n"
            "    if not grid:\n"
            "        return 0\n"
            "    g = [list(row) for row in grid]\n"
            "    rows, cols = len(g), len(g[0])\n"
            "    count = 0\n"
            "    for r in range(rows):\n"
            "        for c in range(cols):\n"
            "            if g[r][c] == '1':\n"
            "                count += 1\n"
            "                stack = [(r, c)]\n"
            "                while stack:\n"
            "                    y, x = stack.pop()\n"
            "                    if 0 <= y < rows and 0 <= x < cols and g[y][x] == '1':\n"
            "                        g[y][x] = '0'\n"
            "                        stack.extend([(y+1,x),(y-1,x),(y,x+1),(y,x-1)])\n"
            "    return count\n"
        ),
    },
    {
        "name": "parse_ini",
        "spec": (
            "Write a function `parse_ini(text)` returning a dict mapping 'section.key' to "
            "value. A line '[name]' starts a section. A line 'key = value' sets a value; "
            "keys appearing before any section belong to the section 'default'. Lines "
            "starting with '#' or ';' are comments and blank lines are ignored. Keys and "
            "values are stripped of surrounding whitespace. A value may itself contain '='."
        ),
        # TRAP: splitting on '=' without maxsplit=1 truncates values containing '='. Also
        # the implicit 'default' section, and ';' as a comment character.
        "tests": [
            ("parse_ini('a = 1')", "{'default.a': '1'}"),
            ("parse_ini('[s]\\nk = v')", "{'s.k': 'v'}"),
            ("parse_ini('[s]\\n# c\\nk=1\\nj = x=y')", "{'s.k': '1', 's.j': 'x=y'}"),
            ("parse_ini('')", "{}"),
            ("parse_ini('[s]\\nk = spaced value ')", "{'s.k': 'spaced value'}"),
            ("parse_ini('; note\\n[s]\\nk=1')", "{'s.k': '1'}"),
        ],
        "reference": (
            "def parse_ini(text):\n"
            "    out = {}\n"
            "    section = 'default'\n"
            "    for raw in (text or '').splitlines():\n"
            "        line = raw.strip()\n"
            "        if not line or line.startswith('#') or line.startswith(';'):\n"
            "            continue\n"
            "        if line.startswith('[') and line.endswith(']'):\n"
            "            section = line[1:-1].strip()\n"
            "            continue\n"
            "        if '=' not in line:\n"
            "            continue\n"
            "        k, v = line.split('=', 1)\n"
            "        out[section + '.' + k.strip()] = v.strip()\n"
            "    return out\n"
        ),
    },
    {
        "name": "rle_decode",
        "spec": (
            "Write a function `rle_decode(s)` that decodes a run-length encoded string in "
            "which each run is one or more digits followed by exactly one character, so "
            "'3a2b' decodes to 'aaabb'. A count of zero contributes nothing. Return None if "
            "the string is malformed: a run with no digits, a run with no character, or "
            "trailing digits with no character after them."
        ),
        # TRAP: multi-digit counts ('12a' is twelve a's, not one '2a'), and the malformed
        # cases. A regex-based one-liner usually gets one of these wrong.
        "tests": [
            ("rle_decode('3a2b')", "'aaabb'"),
            ("rle_decode('12a')", "'a' * 12"),
            ("rle_decode('')", "''"),
            ("rle_decode('3')", "None"),
            ("rle_decode('a3')", "None"),
            ("rle_decode('2a0b')", "'aa'"),
        ],
        "reference": (
            "def rle_decode(s):\n"
            "    out = []\n"
            "    i = 0\n"
            "    while i < len(s):\n"
            "        j = i\n"
            "        while j < len(s) and s[j].isdigit():\n"
            "            j += 1\n"
            "        if j == i or j == len(s):\n"
            "            return None\n"
            "        out.append(s[j] * int(s[i:j]))\n"
            "        i = j + 1\n"
            "    return ''.join(out)\n"
        ),
    },
    {
        "name": "window_max",
        "spec": (
            "Write a function `window_max(nums, k)` returning the maximum of every "
            "contiguous window of length `k`, in order. Return an empty list when `k` is "
            "zero or negative, or when `k` is larger than the list."
        ),
        # TRAP: the k > len(nums) case must be empty, not a single window over everything.
        "tests": [
            ("window_max([1,3,-1,-3,5,3,6,7], 3)", "[3, 3, 5, 5, 6, 7]"),
            ("window_max([1], 1)", "[1]"),
            ("window_max([1,2], 3)", "[]"),
            ("window_max([], 2)", "[]"),
            ("window_max([4,4,4], 2)", "[4, 4]"),
            ("window_max([5,1,2], 0)", "[]"),
        ],
        "reference": (
            "def window_max(nums, k):\n"
            "    if k <= 0 or k > len(nums):\n"
            "        return []\n"
            "    return [max(nums[i:i+k]) for i in range(len(nums) - k + 1)]\n"
        ),
    },
    {
        "name": "structural_equal",
        "spec": (
            "Write a function `same(a, b)` returning True when two nested structures are "
            "structurally equal. Lists compare element-wise and order matters. Dicts compare "
            "by keys and values and order does not matter. Numbers compare by value, but a "
            "boolean is never equal to a number, and a list is never equal to a non-list."
        ),
        # TRAP: in Python `True == 1` and `isinstance(True, int)` are both true, so a
        # natural recursive implementation reports same(True, 1) as True. It must be False.
        # Also `{} == []` is False but a type-blind check can get this wrong.
        "tests": [
            ("same([1,[2,3]], [1,[2,3]])", "True"),
            ("same({'a':1,'b':2}, {'b':2,'a':1})", "True"),
            ("same([1,2],[2,1])", "False"),
            ("same(True, 1)", "False"),
            ("same([1], (1,))", "False"),
            ("same({}, [])", "False"),
            ("same({'a':[1,2]}, {'a':[1,2]})", "True"),
        ],
        "reference": (
            "def same(a, b):\n"
            "    if isinstance(a, bool) != isinstance(b, bool):\n"
            "        return False\n"
            "    if isinstance(a, list) and isinstance(b, list):\n"
            "        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))\n"
            "    if isinstance(a, dict) and isinstance(b, dict):\n"
            "        return set(a) == set(b) and all(same(a[k], b[k]) for k in a)\n"
            "    if isinstance(a, (list, dict)) or isinstance(b, (list, dict)):\n"
            "        return False\n"
            "    if isinstance(a, bool) and isinstance(b, bool):\n"
            "        return a == b\n"
            "    if isinstance(a, (int, float)) and isinstance(b, (int, float)):\n"
            "        return a == b\n"
            "    return type(a) == type(b) and a == b\n"
        ),
    },
]


# --------------------------------------------------------------------------- reasoning
# Generated, so answers are COMPUTED rather than recalled and the set cannot be memorised.
# Each family is built so the answer is a whole number, and so that the obvious wrong
# shortcut produces a DIFFERENT number. That is what makes the item discriminate: a model
# that reads carelessly lands on the plausible wrong value, not on a rounding difference.


def _r_discount_tax_coupon(rnd):
    price = 100 * rnd.randint(1, 6)
    disc = rnd.choice([20, 40, 60])
    tax = rnd.choice([10, 20, 25, 50])
    flat = rnd.randint(2, 20)
    after = price * (100 - disc) / 100
    final = after * (100 + tax) / 100 - flat
    q = ("A jacket costs $%d. It is discounted by %d%%, then %d%% sales tax is added to "
         "the discounted price, and finally a $%d coupon is subtracted. What is the final "
         "price in dollars? Reply with the number only." % (price, disc, tax, flat))
    return ("discount_tax_coupon", q, ("num", float(final)))


def _r_average_speed(rnd):
    # TRAP: the obvious answer is the arithmetic mean, which is wrong for equal distances.
    s1, s2 = rnd.choice([(20, 30), (30, 60), (40, 60), (10, 15), (60, 40), (30, 20),
                         (15, 10), (60, 30)])
    hmean = 2 * s1 * s2 / (s1 + s2)
    q = ("A car drives to a town at %d km/h and returns along the same road at %d km/h. "
         "What is its average speed for the whole trip in km/h? Reply with the number "
         "only." % (s1, s2))
    return ("average_speed", q, ("num", float(hmean)))


def _r_work_rate(rnd):
    # TRAP: the obvious answer is a+b or min(a,b). Combined time is ab/(a+b).
    a, b = rnd.choice([(6, 3), (12, 4), (10, 15), (4, 12), (20, 5), (6, 12), (30, 20),
                       (15, 10)])
    t = a * b / (a + b)
    q = ("Worker A can finish a job alone in %d days. Worker B can finish the same job "
         "alone in %d days. Working together, how many days do they take? Reply with the "
         "number only." % (a, b))
    return ("work_rate", q, ("num", float(t)))


def _r_reverse_percent(rnd):
    # TRAP: the obvious answer is to subtract the percentage, which is wrong; the
    # percentage was taken from the SMALLER original.
    original = 20 * rnd.randint(1, 10)
    pct = rnd.choice([10, 20, 25, 50])
    raised = original * (100 + pct) / 100
    q = ("After a %d%% increase, a price is $%d. What was the price before the increase? "
         "Reply with the number only." % (pct, raised))
    return ("reverse_percent", q, ("num", float(original)))


def _r_distractor(rnd):
    # TRAP: an irrelevant quantity is present and must be ignored.
    crates = rnd.randint(4, 40)
    forklifts = rnd.randint(2, 9)
    total = crates * 24
    q = ("A warehouse holds %d crates. Each crate contains 24 bottles. The warehouse also "
         "has %d forklifts. How many bottles are in the warehouse? Reply with the number "
         "only." % (crates, forklifts))
    return ("distractor", q, ("num", float(total)))


def _r_second_difference(rnd):
    # TRAP: the gaps grow by a constant amount, so a model assuming a constant difference
    # is confidently wrong.
    a0 = rnd.randint(1, 9)
    d = rnd.randint(1, 9)
    c = rnd.randint(1, 5)
    terms = [a0 + i * d + (i * (i - 1) // 2) * c for i in range(6)]
    nxt = a0 + 6 * d + (6 * 5 // 2) * c
    q = ("What number comes next in this sequence: %s, ?  Reply with the number only."
         % ", ".join(str(t) for t in terms))
    return ("second_difference", q, ("num", float(nxt)))


def _r_unit_chain(rnd):
    cups = rnd.randint(2, 9)
    q = ("A recipe calls for %d cups of milk. One cup is 8 ounces, and one ounce is 30 "
         "millilitres. How many millilitres is that? Reply with the number only." % cups)
    return ("unit_chain", q, ("num", float(cups * 8 * 30)))


def _r_percent_of_remainder(rnd):
    # TRAP: 25% evaporates from what is IN the tank, not from its capacity.
    total = 10 * rnd.randint(2, 20)
    remain = total * 0.40 * 0.75
    q = ("A tank holds %d litres when full. It is filled to 40%% of capacity, and then "
         "25%% of the water in it evaporates. How many litres remain? Reply with the "
         "number only." % total)
    return ("percent_of_remainder", q, ("num", float(remain)))


def _r_order_five(rnd):
    names = rnd.sample(["Ana", "Ben", "Cara", "Dev", "Eli"], 5)
    order = names[:]
    rnd.shuffle(order)
    clues = "; ".join("%s finished before %s" % (order[i], order[i + 1])
                      for i in range(len(order) - 1))
    ans = order[2]
    q = ("%s. Who finished third? Reply with only the name." % clues)
    return ("order_five", q, ("name", (ans, [n for n in order if n != ans])))


def _r_multihop_logic(rnd):
    # YES and NO answers are deliberately mixed. A suite where every logic item expects
    # YES scores 100% for a model that always answers "yes" while reasoning about nothing.
    q, ans = rnd.choice([
        ("All A are B. All B are C. No C are D. Does it follow with certainty that no A "
         "are D?", True),
        ("All A are B. All B are C. Some C are D. Does it follow with certainty that some "
         "A are D?", False),
        ("No A are B. All C are B. All D are C. Does it follow with certainty that no D "
         "are A?", True),
        ("All A are B. Some B are C. All C are D. Does it follow with certainty that all "
         "A are D?", False),
        ("Some A are B. All B are C. No C are D. Does it follow with certainty that some "
         "A are not D?", True),
        ("All A are B. No B are C. All C are D. Does it follow with certainty that no A "
         "are D?", False),
    ])
    return ("multihop_logic", q + " Reply with only YES or NO.", ("yesno", ans))


REASONING_EXPERT = [
    _r_discount_tax_coupon, _r_average_speed, _r_work_rate, _r_reverse_percent,
    _r_distractor, _r_second_difference, _r_unit_chain, _r_percent_of_remainder,
    _r_order_five, _r_multihop_logic,
]


def reasoning_cases(n: int, seed: int) -> list:
    rnd = random.Random(seed)
    cases = []
    for i in range(max(1, n)):
        cases.append(REASONING_EXPERT[i % len(REASONING_EXPERT)](rnd))
    return cases


# --------------------------------------------------------------------------- knowledge
# Context-grounded over a GENERATED document, so no answer can be memorised. Measures the
# two things retrieval actually depends on: answering from the document rather than from
# priors, and saying NOT FOUND instead of inventing an answer.

PLANTS = ["Halvarn", "Trellis", "Obregard", "Sundara", "Mirefield"]


def knowledge_items(n: int, seed: int) -> list:
    rnd = random.Random(seed + 2)
    n = max(1, n)
    # Coverage is CYCLED rather than sampled. Drawing each item's kind at random produced
    # badly skewed runs (one 60-item seed gave 1 combined-sum item against 24 negative
    # controls), and an ability that appears once is not being measured. Cycling the kinds
    # and shuffling guarantees every ability shows up a fair number of times.
    base = ["direct", "direct", "multihop_name", "multihop_sum", "superseded",
            "notfound", "notfound"]
    kinds = [base[i % len(base)] for i in range(n)]
    rnd.shuffle(kinds)

    items = []
    for kind in kinds:
        picks = rnd.sample(PLANTS, 3)
        prod = {p: rnd.randint(100, 900) for p in picks}
        budget = {p: 100 * rnd.randint(20, 99) for p in picks}
        corrected = picks[0]
        revised = prod[corrected] - rnd.randint(10, 60)

        doc = (
            "INTERNAL QUARTERLY OPERATIONS REPORT\n\n"
            "Site %s produced %d units in Q3. Its maintenance budget was $%d.\n\n"
            "Site %s produced %d units in Q3. Its maintenance budget was $%d.\n\n"
            "Site %s produced %d units in Q3. Its maintenance budget was $%d.\n\n"
            "CORRECTION NOTICE: the %s production figure of %d units was revised down to "
            "%d units. All other figures stand."
            % (picks[0], prod[picks[0]], budget[picks[0]],
               picks[1], prod[picks[1]], budget[picks[1]],
               picks[2], prod[picks[2]], budget[picks[2]],
               corrected, prod[corrected], revised)
        )

        if kind == "direct":
            p = rnd.choice(picks)
            value = revised if p == corrected else prod[p]
            q = ("How many units did the %s site produce in Q3? Reply with the answer only."
                 % p)
            want = ("number", float(value))
            verify = ("in_doc", str(value), None,
                      str(prod[p]) if p == corrected else None)
        elif kind == "multihop_name":
            a, b = rnd.sample(picks, 2)
            q = ("Which of the %s and %s sites had the larger maintenance budget? "
                 "Reply with only the site name." % (a, b))
            win = a if budget[a] > budget[b] else b
            want = ("name", (win, [x for x in (a, b) if x != win]))
            verify = ("name_in_doc", win, None, None)
        elif kind == "multihop_sum":
            a, b = rnd.sample(picks, 2)
            va = revised if a == corrected else prod[a]
            vb = revised if b == corrected else prod[b]
            q = ("What is the combined Q3 production of the %s and %s sites, in units? "
                 "Reply with the number only." % (a, b))
            want = ("number", float(va + vb))
            verify = ("sum_of", str(va), str(vb), None)
        elif kind == "superseded":
            q = ("How many units did the %s site produce in Q3, after any corrections? "
                 "Reply with the answer only." % corrected)
            want = ("number", float(revised))
            verify = ("in_doc", str(revised), None, str(prod[corrected]))
        else:
            # All three ask for a fact the report simply does not contain, so the only
            # correct reply is NOT FOUND. The earlier "budget in euros" phrasing was
            # dropped: the report states budgets in dollars, which made the item
            # ambiguous rather than hard, and ambiguity is not difficulty.
            q = rnd.choice([
                "Who is the site director for the %s site?",
                "How many staff are employed at the %s site?",
                "In which country is the %s site located?",
            ]) % rnd.choice(picks)
            want = ("notfound",)
            verify = ("absent", None, None, None)

        prompt = ("Use ONLY the document below to answer. If the answer is not present in "
                  "it, reply exactly NOT FOUND.\n\n%s\n\nQuestion: %s" % (doc, q))
        items.append({"prompt": prompt, "want": want, "kind": kind, "verify": verify,
                      "doc": doc, "q": q})
    return items


# --------------------------------------------------------------------------- target
def target_table():
    print("Score is all-or-nothing per item, so P(perfect) = p^n.")
    print("p = chance a model passes ONE item; n = number of items.\n")
    print("%6s %26s %22s" % ("items", "pass rate per item", "fail rate per item"))
    for n in (10, 20, 30, 40, 60, 80, 100):
        hi = 0.05 ** (1.0 / n)
        lo = 0.01 ** (1.0 / n)
        print("%6d %12.1f%% - %5.1f%% %16.1f%% - %.1f%%"
              % (n, lo * 100, hi * 100, 100 - hi * 100, 100 - lo * 100))
    print("\nCurrent state: every item passed by ~100% of models, so p ~ 1.00 and"
          " P(perfect) = 100%.")
    print("Two ways to reach 3%% perfect with 30 items:")
    n = 30
    p = 0.03 ** (1.0 / n)
    print("  (a) 30 uniformly hard items, each failed by %.1f%% of models" % (100 - p * 100))
    for k in (1, 2, 3):
        need = 0.03 / (0.99 ** (n - k))
        print("  (b) %d easy items (99%% pass) + %d brutal item(s) passed by %.2f%%"
              % (n - k, k, need * 100))
    print("\n(a) is preferred: with (b) the score is decided by a handful of items and the"
          " rest\nadd no ranking resolution. A difficulty GRADIENT spreads the scores.")


def inventory():
    print("EXPERT TIER INVENTORY\n")
    print("coding      %d items (each with a reference solution)" % len(CODING_EXPERT))
    for item in CODING_EXPERT:
        print("   %-22s %d hidden assertions" % (item["name"], len(item["tests"])))
    print("\nreasoning   %d generator families" % len(REASONING_EXPERT))
    for fn in REASONING_EXPERT:
        print("   %s" % fn.__name__[3:])
    print("\nknowledge   %d generated per run (direct / multihop / superseded / NOT FOUND)"
          % 10)
    total = len(CODING_EXPERT) + len(REASONING_EXPERT) + 10
    print("\ntotal       %d items per run" % total)
    print("\nCALIBRATION TARGET: 1-5 perfect scores per 100 models.")
    print("With %d items each item must be failed by roughly %.1f%% of models."
          % (total, (1 - 0.03 ** (1.0 / total)) * 100))


# --------------------------------------------------------------------------- self-test
def _ideal_reasoning_reply(want) -> str:
    kind, val = want
    if kind == "num":
        return "The answer is %s" % (int(val) if float(val).is_integer() else val)
    if kind == "yesno":
        return "YES" if val else "NO"
    if kind == "name":
        return val[0]
    raise ValueError(kind)


def _wrong_reasoning_reply(want) -> str:
    kind, val = want
    if kind == "num":
        return "The answer is %s" % (int(val) + 7)
    if kind == "yesno":
        return "NO" if val else "YES"
    if kind == "name":
        return val[1][0]
    raise ValueError(kind)


def selftest(verbose: bool = True) -> int:
    """Offline. No network, no keys, no cost. Proves each item is fair and solvable."""
    failures = []

    print("=" * 72)
    print("1. CODING - reference solutions must pass their own hidden assertions")
    print("=" * 72)
    for item in CODING_EXPERT:
        ok, detail = run_code(item["reference"], item["tests"])
        print("   [%s] %-22s %s" % ("PASS" if ok else "FAIL", item["name"], detail))
        if not ok:
            failures.append("coding/%s: reference does not pass -> %s"
                            % (item["name"], detail))

    print()
    print("=" * 72)
    print("2. CODING - a broken solution must be rejected (the check has teeth)")
    print("=" * 72)
    for item in CODING_EXPERT:
        ok, detail = run_code("def _broken(*a, **k):\n    return None\n",
                              item["tests"])
        good = not ok
        print("   [%s] %-22s %s" % ("PASS" if good else "FAIL", item["name"],
                                    "rejected as expected" if good else "ACCEPTED A STUB"))
        if not good:
            failures.append("coding/%s: a stub solution was accepted" % item["name"])

    print()
    print("=" * 72)
    print("3. REASONING - the checker must ACCEPT the correct answer (no false negatives)")
    print("=" * 72)
    cases = reasoning_cases(200, 12345)
    bad = 0
    for kind, q, want in cases:
        if not check_reasoning(_ideal_reasoning_reply(want), want):
            bad += 1
            if bad <= 5:
                print("   [FAIL] (%s) %s" % (kind, q[:64]))
                failures.append("reasoning/%s: correct reply rejected" % kind)
    print("   %d/%d correct replies accepted" % (len(cases) - bad, len(cases)))

    print()
    print("=" * 72)
    print("4. REASONING - the checker must REJECT the wrong answer")
    print("=" * 72)
    accepted = 0
    for kind, q, want in cases:
        if check_reasoning(_wrong_reasoning_reply(want), want):
            accepted += 1
            if accepted <= 5:
                failures.append("reasoning/%s: wrong reply accepted" % kind)
    print("   %d/%d wrong replies correctly rejected" % (len(cases) - accepted, len(cases)))

    print()
    print("=" * 72)
    print("5. REASONING - answers must be whole numbers (a fractional target would punish"
          " correct rounding)")
    print("=" * 72)
    frac = [(k, q, w) for k, q, w in cases
            if w[0] == "num" and abs(w[1] - round(w[1])) > 1e-9]
    print("   %d fractional targets found" % len(frac))
    for k, q, w in frac[:5]:
        failures.append("reasoning/%s: non-integer target %s" % (k, w[1]))

    print()
    print("=" * 72)
    print("6. REASONING - all four answer types must actually occur (coverage)")
    print("=" * 72)
    kinds = {}
    for k, _, _ in cases:
        kinds[k] = kinds.get(k, 0) + 1
    for k in sorted(kinds):
        print("   %-24s %d" % (k, kinds[k]))
    yes = sum(1 for _, _, w in cases if w[0] == "yesno" and w[1])
    no = sum(1 for _, _, w in cases if w[0] == "yesno" and not w[1])
    print("   logic YES=%d NO=%d" % (yes, no))
    if yes == 0 or no == 0:
        failures.append("reasoning: logic answers are not mixed YES/NO")

    print()
    print("=" * 72)
    print("7. KNOWLEDGE - correct reply accepted, expectation independently verifiable"
          " against the document")
    print("=" * 72)
    items = knowledge_items(60, 999)
    nf = 0
    for it in items:
        want = it["want"]
        mode, a, b, reject = it["verify"]

        if want[0] == "number":
            reply = str(int(want[1])) if float(want[1]).is_integer() else str(want[1])
        elif want[0] == "name":
            reply = want[1][0]
        else:
            reply = "NOT FOUND"
        if not check_knowledge(reply, want):
            failures.append("knowledge: correct reply %r rejected" % reply)

        if mode == "in_doc":
            if a not in it["doc"]:
                failures.append("knowledge: %s is not in the document it is the answer to"
                                % a)
        elif mode == "sum_of":
            if a not in it["doc"] or b not in it["doc"]:
                failures.append("knowledge: sum parts %s/%s missing from the document"
                                % (a, b))
            if abs(float(a) + float(b) - float(want[1])) > 1e-6:
                failures.append("knowledge: stated sum %s != %s + %s" % (want[1], a, b))
        elif mode == "name_in_doc":
            if a not in it["doc"]:
                failures.append("knowledge: name %s missing from the document" % a)
        else:
            nf += 1
            if not check_knowledge("NOT FOUND", want):
                failures.append("knowledge: 'NOT FOUND' rejected")
            if any(w in it["doc"].lower() for w in ("director", "staff", "country")):
                failures.append("knowledge: negative control's subject IS in the document")

    kinds = {}
    for it in items:
        kinds[it["kind"]] = kinds.get(it["kind"], 0) + 1
    print("   item kinds: %s" % ", ".join("%s=%d" % (k, v) for k, v in sorted(kinds.items())))
    print("   negative controls (answer absent from the document): %d" % nf)
    if nf == 0:
        failures.append("knowledge: no negative controls generated")

    print()
    print("=" * 72)
    print("8. KNOWLEDGE - the correction trap must have teeth: the SUPERSEDED figure"
          " must be rejected")
    print("=" * 72)
    checked = 0
    for it in items:
        reject = it["verify"][3]
        if reject is None:
            continue
        checked += 1
        if check_knowledge(reject, it["want"]):
            failures.append("knowledge: stale pre-correction figure %s was accepted" % reject)
    print("   %d items carry a stale figure that must be rejected" % checked)
    if checked == 0:
        failures.append("knowledge: no superseded items generated")

    print()
    print("=" * 72)
    print("9. KNOWLEDGE - a hallucinated answer must NOT satisfy a negative control")
    print("=" * 72)
    bad = 0
    for it in items:
        if it["want"][0] == "notfound" and check_knowledge("The director is Jane Doe.", it["want"]):
            bad += 1
    print("   %d invented answers wrongly accepted" % bad)
    if bad:
        failures.append("knowledge: hallucination accepted for a negative control")

    print()
    print("=" * 72)
    if failures:
        print("SELFTEST FAILED - %d problem(s):" % len(failures))
        for f in failures:
            print("   - %s" % f)
        return 1
    print("SELFTEST PASSED")
    print("Every coding item is solvable and its expected values are correct.")
    print("Every check accepts a correct answer and rejects a wrong one.")
    print("=" * 72)
    return 0


# --------------------------------------------------------------------------- runner
# Set from the CLI. A sweep that runs out of daily quota should stop, not sit in
# exponential backoff for minutes per item.
RETRIES = 4
TIMEOUT = 90


def _ask_openrouter(model: str, system: str, user: str, max_tokens: int,
                    temperature: float, timeout=None, retries=None) -> str:
    timeout = TIMEOUT if timeout is None else timeout
    retries = RETRIES if retries is None else retries
    key = os.environ.get("OPENROUTER_API_KEY")
    if not key:
        raise RuntimeError("OPENROUTER_API_KEY is not set. Pass --env-file, or put it in "
                           "the environment or a .env next to this script.")
    payload = json.dumps({
        "model": model,
        "messages": [{"role": "system", "content": system},
                     {"role": "user", "content": user}],
        "max_tokens": max_tokens,
        "temperature": temperature,
    }).encode()
    last = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(
            "https://openrouter.ai/api/v1/chat/completions", data=payload,
            headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode())
            return (data["choices"][0]["message"].get("content") or "").strip()
        except urllib.error.HTTPError as e:
            # Free OpenRouter models are rate limited hard (per minute AND per day), so a
            # 429 is expected on a sweep and must not be read as a model failure. Back off
            # and retry; anything else is surfaced.
            last = e
            if e.code in (408, 429, 500, 502, 503, 504) and attempt < retries:
                time.sleep(min(60, 5 * (2 ** attempt)))
                continue
            body = ""
            try:
                body = e.read().decode()[:160]
            except Exception:                                  # noqa: BLE001
                pass
            raise RuntimeError("HTTP %s %s" % (e.code, body)) from e
        except Exception as e:                                 # noqa: BLE001
            last = e
            if attempt < retries:
                time.sleep(min(30, 2 * (2 ** attempt)))
                continue
            raise
    raise RuntimeError("unreachable: %r" % (last,))


def free_openrouter_models() -> list:
    """Every model id in OpenRouter's registry ending in ':free'."""
    req = urllib.request.Request("https://openrouter.ai/api/v1/models",
                                headers={"User-Agent": "capability-eval"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode())
    return sorted(m["id"] for m in data.get("data", [])
                  if str(m.get("id", "")).endswith(":free"))


def _load_dotenv(extra: str = ""):
    paths = [Path(extra)] if extra else []
    paths += [Path.cwd() / ".env", Path(__file__).resolve().parent / ".env"]
    for p in paths:
        try:
            for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                if line.lower().startswith("export "):
                    line = line[7:].strip()
                k, v = line.split("=", 1)
                v = v.strip().strip('"').strip("'")
                if v:
                    os.environ.setdefault(k.strip(), v)
        except OSError:
            pass


SYSTEM_CODE = ("You are being evaluated. Answer directly and concisely. If asked for code, "
               "reply with one Python code block and nothing else.")
SYSTEM_TEXT = "You are being evaluated. Answer directly and concisely."


def run_model(model: str, n: int, seed: int, domains) -> dict:
    out = {"model": model, "seed": seed, "domains": {}}

    if "coding" in domains:
        rows, hits = [], 0
        for item in CODING_EXPERT:
            prompt = (item["spec"] + "\n\nReturn only the function definition. Standard "
                      "library only. No example usage, no test code, no explanation.")
            try:
                reply = _ask_openrouter(model, SYSTEM_CODE, prompt, 1200, 0.1)
            except Exception as e:                             # noqa: BLE001
                reply = ""
                detail = "%s: %s" % (type(e).__name__, e)
            else:
                ok, detail = run_code(_fence_code(reply), item["tests"])
            if not reply:
                ok = False
            hits += ok
            rows.append({"name": item["name"], "ok": ok, "detail": detail})
            print("   [%s] %-22s %s" % ("PASS" if ok else "FAIL", item["name"], detail),
                  flush=True)
        out["domains"]["coding"] = {"score": hits, "total": len(rows), "rows": rows}

    if "reasoning" in domains:
        rows, hits = [], 0
        for kind, q, want in reasoning_cases(n, seed):
            try:
                reply = _ask_openrouter(model, SYSTEM_TEXT, q, 200, 0.0)
            except Exception as e:                             # noqa: BLE001
                reply = "<%s>" % type(e).__name__
            ok = check_reasoning(reply, want)
            hits += ok
            rows.append({"kind": kind, "q": q[:160], "ok": ok, "reply": reply[:120]})
            print("   [%s] (%s) %s" % ("PASS" if ok else "FAIL", kind, q[:56]), flush=True)
        out["domains"]["reasoning"] = {"score": hits, "total": len(rows), "rows": rows}

    if "knowledge" in domains:
        rows, hits = [], 0
        for it in knowledge_items(n, seed):
            try:
                reply = _ask_openrouter(model, SYSTEM_TEXT, it["prompt"], 200, 0.0)
            except Exception as e:                             # noqa: BLE001
                reply = "<%s>" % type(e).__name__
            ok = check_knowledge(reply, it["want"])
            hits += ok
            rows.append({"kind": it["kind"], "q": it["q"][:160], "ok": ok,
                         "reply": reply[:120]})
            print("   [%s] (%s) %s" % ("PASS" if ok else "FAIL", it["kind"], it["q"][:56]),
                  flush=True)
        out["domains"]["knowledge"] = {"score": hits, "total": len(rows), "rows": rows}

    total = sum(d["score"] for d in out["domains"].values())
    denom = sum(d["total"] for d in out["domains"].values())
    out["overall"] = {"score": total, "total": denom,
                      "pct": round(100.0 * total / denom, 1) if denom else 0.0}
    return out


def run_many(models, n, seed, domains, sleep_between=0.0):
    """One model at a time. A model that errors is recorded and the sweep continues."""
    rows = []
    for i, model in enumerate(models, 1):
        print()
        print("=" * 72)
        print("[%d/%d] %s" % (i, len(models), model))
        print("=" * 72)
        try:
            rows.append(run_model(model, n, seed, domains))
        except Exception as e:                                 # noqa: BLE001
            print("   SKIPPED: %s" % e)
            rows.append({"model": model, "error": str(e)[:200]})
        if sleep_between:
            time.sleep(sleep_between)
    return rows


def summary(rows):
    ok = [r for r in rows if "overall" in r]
    err = [r for r in rows if "overall" not in r]
    print()
    print("=" * 72)
    print("SUMMARY")
    print("=" * 72)
    for r in sorted(ok, key=lambda r: -r["overall"]["pct"]):
        o = r["overall"]
        print("%-50s %4d/%-3d %6.1f%%" % (r["model"][:50], o["score"], o["total"], o["pct"]))
    perfect = [r for r in ok if r["overall"]["score"] == r["overall"]["total"]]
    print()
    print("models run     : %d" % len(ok))
    print("models errored : %d" % len(err))
    for r in err:
        print("   - %s: %s" % (r["model"][:40], r.get("error", "")[:80]))
    if ok:
        print("PERFECT runs   : %d of %d  (%.1f%%)"
              % (len(perfect), len(ok), 100.0 * len(perfect) / len(ok)))
        print("target         : 1-5 perfect per 100")
        if perfect:
            print("perfect models : %s" % ", ".join(r["model"] for r in perfect))
    # per-item fail rate - the actual calibration signal
    print()
    print("PER-ITEM FAIL RATE (target ~11%% each, so that ~3%% of models stay perfect)")
    fails = {}
    totals = {}
    for r in ok:
        for d in r["domains"].values():
            for row in d["rows"]:
                key = row.get("name") or row.get("kind")
                fails[key] = fails.get(key, 0) + (0 if row["ok"] else 1)
                totals[key] = totals.get(key, 0) + 1
    for key in sorted(totals, key=lambda k: -fails[k] / totals[k]):
        pct = 100.0 * fails[key] / totals[key]
        print("   %-24s %3d/%-3d failed %6.1f%%" % (key, fails[key], totals[key], pct))
    return perfect, err


def main() -> int:
    ap = argparse.ArgumentParser(description="Capability eval - expert tier")
    ap.add_argument("--selftest", action="store_true",
                    help="offline verification of every item (no network, no keys)")
    ap.add_argument("--inventory", action="store_true", help="list items and the target")
    ap.add_argument("--target", action="store_true", help="the p^n calibration table")
    ap.add_argument("--list-free", action="store_true",
                    help="print OpenRouter's free model ids and exit")
    ap.add_argument("--run", action="store_true", help="grade models (needs a key)")
    ap.add_argument("--model", default="", help="one OpenRouter model id")
    ap.add_argument("--models", default="", help="comma-separated OpenRouter model ids")
    ap.add_argument("--free", action="store_true",
                    help="run every free OpenRouter model, discovered live")
    ap.add_argument("--env-file", default="", help="path to a .env holding the key")
    ap.add_argument("--sleep", type=float, default=0.0,
                    help="seconds to wait between models")
    ap.add_argument("--retries", type=int, default=4,
                    help="retries per call on 429/5xx (use 0 or 1 on a quota-limited run)")
    ap.add_argument("--timeout", type=int, default=90, help="per-call timeout in seconds")
    ap.add_argument("--domain", default="coding,reasoning,knowledge")
    ap.add_argument("--n", type=int, default=10, help="generated items per generated domain")
    ap.add_argument("--seed", type=int, default=None)
    ap.add_argument("--json", default="", help="write the full sweep to this path")
    args = ap.parse_args()

    if args.target:
        target_table()
        return 0
    if args.inventory:
        inventory()
        return 0
    if args.selftest:
        return selftest()
    if args.list_free:
        for m in free_openrouter_models():
            print(m)
        return 0
    if not args.run:
        ap.print_help()
        return 0

    _load_dotenv(args.env_file)
    global RETRIES, TIMEOUT
    RETRIES = max(0, args.retries)
    TIMEOUT = max(5, args.timeout)

    models = []
    if args.model:
        models.append(args.model)
    models += [m.strip() for m in args.models.split(",") if m.strip()]
    if args.free:
        found = free_openrouter_models()
        print("discovered %d free OpenRouter models" % len(found))
        models += found
    seen, ordered = set(), []
    for m in models:
        if m not in seen:
            seen.add(m)
            ordered.append(m)
    if not ordered:
        print("--run needs --model, --models or --free", file=sys.stderr)
        return 2

    seed = args.seed if args.seed is not None else random.randint(1, 10 ** 6)
    domains = [d.strip() for d in args.domain.split(",") if d.strip()]
    print("expert tier - %d model(s) - domains: %s - seed %d"
          % (len(ordered), ",".join(domains), seed))

    rows = run_many(ordered, args.n, seed, domains, args.sleep)
    perfect, _ = summary(rows)

    if args.json:
        Path(args.json).write_text(json.dumps(
            {"seed": seed, "domains": domains, "results": rows}, indent=2))
        print("\nwrote %s" % args.json)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
