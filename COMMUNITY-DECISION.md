# Community decision widget

The site carries a persistent **Help AI Model Pulse choose what to publish next**
widget on both the landing page and the dashboard.

A decision may choose only:

- an editorial topic;
- a content format; or
- a low-risk product priority.

It may not decide or validate a fact, price, discount, guarantee, comparison,
privacy or security property, legal or regulatory statement, or safety claim.
The widget says this in the interface; the server enforces the same boundary in
the stored decision category.

## Data and identity

- One decision is active at a time. Creating a newer decision closes the old
  one with an explicit `superseded` event.
- A signed-in account receives one vote per decision.
- An anonymous reader receives a random HttpOnly, SameSite=Lax signed cookie.
  The database stores only an HMAC of that token. There is no fingerprinting.
- A voter key is unique per decision, so a second vote is refused with
  `409 already_voted`.
- Public responses contain aggregate counts only. They never contain a voter
  key, account id or raw cookie.
- Vote and event tables are append-only. SQLite triggers reject `UPDATE` and
  `DELETE` on both tables.
- IP and voter rate limits are enforced separately from the one-vote rule.

## HTTP surface

| Route | Who | What it does |
|---|---|---|
| `GET /community-api/decision` | Public | Current decision, aggregate totals and whether this browser has voted |
| `POST /community-api/vote` | Public | Records one vote for `optionId`; returns the updated public totals |
| `GET /community-api/health` | Public | Service name and rate-limit values |
| `GET /community-api/admin/decisions` | Owner | Recent decisions and their state |
| `POST /community-api/admin/decision` | Owner | Creates the next low-risk decision |
| `POST /community-api/admin/decision/:id/close` | Owner | Closes a decision and records its winner and rationale |

The owner route uses the signed account session. Set
`COMMUNITY_DECISION_OWNER_EMAILS` to the owner address, or leave it unset and
use `ASSISTANT_OWNER_EMAILS`. With no owner list, administration is available
only from the machine running the service.

## Owner-local administration

On the machine that owns `server/data/modelpulse.db`:

```bash
npm run decision -- list

npm run decision -- create \
  --question "Which technical guide should AI Model Pulse publish next?" \
  --option "Evaluation engineering" \
  --option "Reliable model routing" \
  --category editorial \
  --days 7

npm run decision -- close <decision-id> \
  --rationale "The topic answers the most common question."
```

The script reads the existing machine-local account pepper and the same
SQLite file as the server. It does not accept provider credentials and does
not print voter identities.

## Where the widget runs

The widget and its API are served by the Node server, not by the static
fallback:

- The **primary route** is `node server/index.mjs` behind the Cloudflare
  Tunnel. It serves the React application and `/community-api/*` on one
  origin, so the widget can load a decision, accept a vote and show the
  public totals.
- The **SITE-02 fallback** is a separate five-file, read-only static artifact
  published to Cloudflare Pages. It does not build or serve the React
  application and does not answer `/community-api/*`, so the widget is not
  present on that route at all. This is deliberate: the fallback exists to
  keep a truthful page available when the origin is down, not to pretend a
  voting service exists.

The Node server runs on the owner's 24/7 **Windows box** (`SAPTHAGIRI`), and
the box is the only long-lived host: the owner's Mac is a build and
verification workstation only until **2027-03-31**. The widget therefore
appears on the box only after the box's checkout is updated to the
repository's `main`, the build is refreshed and the `ModelPulseSite`
scheduled task is restarted — see [`DEPLOY-WINDOWS.md`](DEPLOY-WINDOWS.md).

### Box deployment, 2026-11-25

The box's checkout was recovered from a rebase that an earlier daily run had
left in progress, moved to `origin/main` and rebuilt with the box's own
launch settings (`SITE_ORIGIN=https://aimodeldashboard.com`,
`SITE_NOINDEX=true`): 105 model pages, 109 comparison pages, 196 sitemap
URLs, private noindex build, deploy-origin gate passed, server restarted,
`/api/health` 200.

| Check | Result |
|---|---|
| `GET /community-api/health` | `200` — `modelpulse-community-decision`, 30 votes/IP/hour, 5/voter/hour |
| `GET /community-api/decision` before | `200` — `decision: null` |
| `npm run decision -- create …` | decision `decision-iUnNyWWnh3LhIg` — *Which technical guide should Gowrede publish next?*, options *Evaluation engineering* / *Reliable model routing*, category `editorial`, open 2026-11-25 → 2026-12-02 UTC |
| `GET /community-api/decision` after | `200` — that decision with public aggregate results and `totalVotes: 0` |

The live vote table was deliberately **not** seeded with a test vote: vote
rows are append-only, so a synthetic ballot could never be withdrawn and
would be indistinguishable from a reader's in the public totals. The vote
path is proven by the offline suites instead.

**That changed on 2026-11-27, and the change is disclosed below.** A live vote
path that has never carried a vote is not a proven live vote path, so one real
vote was cast through the **public** URL as an operator acceptance test. It is
a genuine request from a genuine client — not a seeded row — but it is **not
reader traffic**, and the public aggregate cannot tell the difference. It is
therefore recorded here, in `LAUNCH-KIT.md` and in the launch record, and the
decision stays open until 2026-12-02 so that the owner's and readers' votes
decide the topic rather than this one test ballot.

### Live public route and the first vote (2026-11-27)

The site is publicly reachable **right now** through Tailscale Funnel on the
box: `https://sapthagiri.tail8fb3df.ts.net` → `http://127.0.0.1:4173`. That
route costs nothing and needs no owner account, so it was used to prove the
widget end to end from outside the machine. The custom-domain route
(`aimodeldashboard.com` → Cloudflare Tunnel) is still not built — the domain
is still unregistered — so Funnel is the interim public route and must be
switched off when the domain route lands (`tailscale funnel --https=443 off`).

| Check from outside the box | Result |
|---|---|
| `GET https://sapthagiri.tail8fb3df.ts.net/` | `200`, the live application (not a placeholder) |
| `GET https://sapthagiri.tail8fb3df.ts.net/community-api/health` | `200` — `modelpulse-community-decision`, 30 votes/IP/hour, 5/voter/hour |
| `GET https://sapthagiri.tail8fb3df.ts.net/community-api/decision` | `200` — decision `decision-iUnNyWWnh3LhIg`, `totalVotes: 0` before the test |
| Third-party fetch of the same URL (`r.jina.ai`) | `200` with the real page text — the route is public, not tailnet-only |
| `POST /community-api/vote` with `{"optionId":"option-1"}` | `200` — `ok: true`, `hasVoted: true`, `totalVotes: 1`, *Evaluation engineering* 1, *Reliable model routing* 0; the server issued an HttpOnly, SameSite=Lax, Secure signed cookie |
| The same POST again with that cookie | `409 already_voted` — one vote per signed anonymous cookie, enforced live |
| `GET /community-api/decision` with that cookie | `200` — `hasVoted: true`, `totalVotes: 1` |

Database evidence, read-only on the box (`C:\modelpulse\server\data\modelpulse.db`):

| Evidence | Value |
|---|---|
| `growth_votes` rows | 1 — decision `decision-iUnNyWWnh3LhIg`, option `option-1`, source `anonymous_cookie`, created `2026-11-27T13:03:24.538Z` |
| Stored voter key | 64 hex characters — the HMAC of the cookie token, **not** the cookie itself |
| `growth_vote_events` | `decision_created` (2026-11-25) and `vote_recorded` (2026-11-27T13:03:24.538Z) |
| Append-only triggers | `growth_votes_no_update`, `growth_votes_no_delete`, `growth_events_no_update`, `growth_events_no_delete` |

**What this does and does not prove.** It proves the public route, the decision
read, the vote write, the one-vote-per-cookie refusal, the public aggregate and
the append-only evidence, all against the live origin from outside the machine.
It does **not** prove reader traffic: the one vote is the operator's acceptance
test, and the decision is still open for the owner's and readers' votes before
the topic is treated as chosen.

The voting service therefore needs a persistent `server/data/modelpulse.db`
(the vote evidence) and `server/data/auth-secret.key` (the pepper that keys
voter digests) on the machine that serves the origin. Both are ignored by
git and covered by the server's own backup routine.

`/community-api/` is treated like every other service prefix: it is
disallowed in `robots.txt`, it is never canonicalised with a trailing-slash
redirect, and the SEO gate fails the build if that crawler rule goes missing.

## Verification

- `server/communityDecision/store.test.mjs` proves one-active-decision,
  one-vote-per-voter, aggregate-only public results, restricted-category
  refusal and database-level append-only evidence.
- `server/communityDecision/routes.test.mjs` proves the cookie/session rules,
  cross-origin refusal, JSON enforcement and owner-only administration.
- `src/components/CommunityDecisionWidget.test.tsx` proves the persistent
  widget renders the question and truth boundary and submits one selected
  option.

**Truth boundary (updated 2026-11-27):** the code and tests still do not prove
that the site is published or that readers are voting. What is now proven is
narrower and factual: the site is reachable at the interim public route, the
first decision is live, and one operator acceptance-test vote has been recorded
and refused a second time from the same cookie. No reader traffic is claimed.

## Repository acceptance

The implementation commit `38a9bee` merged through site PR #42 as `ba23209`
on 2026-11-25. PR CI run `45522624148` passed lint, all **1,788** tests and
the production build. SITE-02 PR run `45522624095` passed its static
fallback build/verification; publication remained explicitly skipped because
the owner has not supplied Cloudflare credentials.

Post-merge main CI run `45522827807` passed lint, tests and build. Main
SITE-02 run `45522827770` passed build/verification and again skipped only
the credential-gated publication.

A service-prefix consistency fix (`fef7391`) merged through site PR #44 as
`dc3d429`: `/community-api/` is now disallowed in `robots.txt`, required by
the SEO gate, and never canonicalised with a trailing-slash redirect. PR CI
`45530784589` and SITE-02 PR `45530784416` passed; post-merge main CI
`45530994045` and main SITE-02 `45530994092` passed with the same explicit
publication skip.

These runs prove that the implementation is
merged and the repository is green. They do not prove a public deployment, a
live decision or a live vote — the live evidence for those is in *Live public
route and the first vote (2026-11-27)* above, which was measured against the
running box, not against CI.

## Live status (2026-12-02)

The first decision closed as **superseded** at `2026-12-02T09:32:54.296Z`, with
`winnerOptionId: null` and the rationale *"Superseded by a newer decision."* No winner was named,
so the acceptance test was never turned into an editorial decision the audience did not make. A
fresh decision opened in its place:

| | |
|---|---|
| id | `decision-KTnfloOLrYsO6g` |
| question | *Which technical guide should AI Model Pulse publish next?* |
| options | *Evaluation engineering* / *Reliable model routing* |
| category | `editorial` |
| window | 2026-12-02T09:32:54.295Z → 2026-12-09T09:32:54.295Z |
| votes | **0** at the time of writing |

The old question named the retired brand (*"Which technical guide should Gowrede publish next?"*),
so superseding it was also the brand change reaching a public surface. The first decision's
**two** ballots are preserved in the append-only vote table: the operator acceptance test of
2026-11-27, and a **second, distinct anonymous-cookie ballot at `2026-12-02T03:08:02.345Z`** on
*Reliable model routing*.

**The second ballot was the owner's own** (stated by the owner on 2026-12-02). The stored row
cannot say who voted — that is the point of an anonymous cookie, and the vote table holds only
an HMAC of the cookie — so the record can say only that the two ballots had different voter
keys and different options. The owner's account of who it was is the authority on that, and it
is recorded here as the owner's statement rather than as something the store proved.

**What that does and does not change.** It does not change the outcome: one vote each, on a
decision that has now closed without a winner. It changes what the two ballots *were* — an
operator test and the owner, rather than an operator test and an audience member. So there is
still **no audience vote on the record at all**, and no mandate for either option. The new
decision (`decision-KTnfloOLrYsO6g`) carries **0** votes, so the widget is still open for the
first real reader.

**Do not use the admin close route on this decision.** `closeDecision` currently picks the highest
vote, so closing it would name the operator's test ballot as the "winner" — turning an acceptance
test into an editorial decision the audience never made. A clean "closed, no winner" action needs
a small store/route change; until then, expiry or supersession is the safe path.

## The brand audit (2026-12-05)

A crawl of every **live public page** — 213 of them, every URL in the sitemap plus the notes,
the feeds, `llms.txt`, the health and decision endpoints — found the public surfaces clean: **no
retired brand in any visible text**.

One leak was in the markup rather than the prose: the radio group in the widget was named
`gowrede-community-decision`. A reader never sees it, but it is in the HTML a reader can read,
and the widget's own group name is now `modelpulse-community-decision` — the same name the
service reports (`modelpulse-community-decision` in `/community-api/health`). A test now pins it:
every radio carries the same name, and it is the current one.

The two leaks on the runtime side — the dev.to adapter's default tag and the keeper's
site-identity marker — are recorded in the Jarvis repo's `GROW-01-RUNTIME.md`, and the fix for
the keeper's marker is the one that mattered: it looked for the bare word `modelpulse`, which
the deployed page carried only in a `localStorage` key, so the check passed for the wrong reason
and was one rename away from reporting the live site as a stranger's.
