# Private beta kit — AI Model Pulse

Everything needed to run the private beta (Days 13–14), except the parts that need a
deployment. Written 2026-10-21.

**What the beta is for.** Not "does it work" — the tests answer that. It is for finding the
things only a real person finds: a workflow that does not make sense, a claim on a page that
turns out to be wrong, a question the site cannot answer yet.

**What you need first.** A deployment behind `https://aimodeldashboard.com` with `SITE_NOINDEX=true`. Until
that exists, none of §4–§6 can run, and the beta materials in §1–§3 are ready to use.

---

## 1. The invite

Short, personal, and it says what the beta is. A beta invite that says "we need your
feedback" gets a polite reply and no observations; one that says "here are three things I do
not know" gets a real answer.

> **Subject:** ModelPulse — three things I want you to break
>
> Hi {name},
>
> I built [AI Model Pulse](https://aimodeldashboard.com) — it measures AI model providers from your
> own browser with your own key, and tells you which one to switch to when one breaks.
>
> It is a personal tool and I am putting it in front of a few people before I open it up.
> I would rather you tell me it is useless than be polite about it.
>
> Three things I genuinely do not know:
>
> 1. Whether the **deprecation radar** (/deprecations) is the page you would come back to, or
>    a curiosity you read once.
> 2. Whether you would trust a catalogue that says "not published" instead of filling in the
>    gaps — especially for rate limits, which most providers really do not publish.
> 3. Whether the **fallback router** (/app → Fallbacks) is something you would use when
>    something breaks, or something you would do by hand.
>
> It takes about five minutes: add a key for one provider, press Measure, and look around. Your
> key stays in your browser — it is never sent to me, and there is no account.
>
> If you have two minutes, this is the fastest way to see what it does: open the dashboard,
> and a model you use, and press "Measure this model".
>
> What would help most: tell me what confused you, and what you expected to happen that did
> not. Both are more useful to me than "it is nice".
>
> {your name}

**Who to invite.** People who actually run more than one model provider, or who have been
surprised by a provider changing something. Five to ten people is the right number: enough to
see a pattern, few enough that you can talk to every one of them.

**Not** people who will say it is nice. A beta with no bad news in it is a beta that taught
you nothing.

---

## 2. The observation sheet

One row per beta user. The point is to write down what actually happened, not what was
planned.

| Field | What to write |
|---|---|
| Date | |
| Who | |
| What they used it for | The task they came with, in their words |
| What they did first | The first thing they clicked, and the first thing they measured |
| Where they got stuck | The exact moment — the page, the label, the number that did not make sense |
| What they said was wrong | Quote them. Do not paraphrase a criticism into a compliment. |
| What they asked for | If it is a request, write down what they were trying to do when they wanted it |
| Would they use it again | Their words, not your inference |
| Did they tell anyone | If they did, ask them to send you the thread |

**Read it for patterns, not individuals.** Four people stuck on the same label is a labelling
problem. One person stuck is a story. The sheet is worth more after the fifth row than the
first.

---

## 3. The three things to watch

Instrument these as observations, not as features. What matters is whether the reader
understands what they are looking at.

### 3.1 The first measurement

The first thing a reader does is add a key and press Measure. Watch for:

- **Do they understand what the key is for?** The most likely confusion is a reader who thinks
  the key is sent to the site. The answer is in the API Keys dialog, but only if they open it.
- **Do they know which provider the key belongs to?** A key pasted into the wrong provider's
  field produces a 401 that looks like the provider is down.
- **Does the measurement arrive?** A reader who sees "—" forever has not understood that the
  probe runs from their browser and may need the local service.

### 3.2 The deprecation radar

The page exists because a provider removing a model is the failure that costs a reader money.
Watch for:

- **Do they look for their own model?** If they cannot find it in a few seconds, the ordering
  is wrong — it is by date, and a reader wants "mine" first.
- **Do they understand "never offered by the publisher"?** It is a subtle distinction: the
  publisher did not deprecate it, it never had it. If readers misread it, the wording changes.
- **Do they trust the dates?** Every date has a publisher's notice behind it. A reader who
  does not click through will not know that, so the page says so.

### 3.3 The free-tier index

- **Do they look for their provider?** They will. If their provider is not on the page, the
  honest answer is "not checked yet" — and a reader who expected a yes and got a shrug will
  tell you that.
- **Do they read the card column?** The whole reason the column exists is that "free tier"
  and "needs a card" are different answers.

---

## 4. The deployment gate

Run before the first invite. Every item is a thing that fails silently.

> Replace `aimodeldashboard.com` with the domain you actually own before running anything below. It is
> a placeholder here for the same reason it is one in the build: a command that silently
> points at the wrong host is worse than one that fails.

```bash
# The private build. The placeholder origin is a placeholder, and it must not reach
# production — a canonical pointing at the wrong host tells a crawler the wrong thing.
SITE_ORIGIN=https://aimodeldashboard.com SITE_NOINDEX=true npm run build

# The public build is a separate step, and it is the one that goes live.
# SITE_NOINDEX=true npm run build
```

- [ ] `node scripts/check-deploy-origin.mjs` → "the build addresses https://aimodeldashboard.com — one host
  throughout". A build that still carries the placeholder origin must not be uploaded, whatever
  the rest of the checklist says.
- [ ] `curl -sI https://aimodeldashboard.com/ | grep -i robots` → `noindex, nofollow`.
- [ ] `curl -sI https://aimodeldashboard.com/app` → `x-robots-tag: noindex, follow`.
- [ ] `curl -s https://aimodeldashboard.com/robots.txt` → `Disallow: /`.
- [ ] `curl -sI https://aimodeldashboard.com/nope` → `404`, and the body is the 404 document.
- [ ] `curl -sI https://aimodeldashboard.com/` → a `content-security-policy` header.
- [ ] `node scripts/qa-pass.mjs --url https://aimodeldashboard.com` → nothing to report.
- [ ] `node scripts/check-error-reporting.mjs --url https://aimodeldashboard.com` → the error arrives.
- [ ] `node scripts/check-deferred-panels.mjs --url https://aimodeldashboard.com` → every panel loads.
- [ ] Sign in works on the deployed host, with the OAuth redirect URI set to the real domain.
- [ ] A test email arrives, in the inbox.

---

## 5. The day script

A scheduled session beats an ad-hoc one. Thirty minutes, twice a week, is enough.

**Twenty minutes — read and fix**

1. Read the error log: `server/data/errors.log`. Fix the top error. One fix, not five.
2. Read the newest rows in the catalogue changelog for anything that moved.
3. Re-run the catalogue verification and look for a fact that changed:
   `node --experimental-strip-types scripts/verify-catalogue.mjs`
4. Fix one wrong fact. A catalogue with one fewer wrong fact is worth more than a new page.

**Ten minutes — write it down**

5. Add what you learned to the changelog. The changelog is public, and a public record of
   corrections is the most credible thing this site can have.
6. Update the observation sheet.

**What to deliberately not do in a beta session:** add a feature. Every beta observation is
better spent on the thing that is confusing than on the thing that would be nice.

---

## 6. Ending the beta

The beta ends when it has answered its questions, not when it has run for a set time. It
answers them when the same confusion keeps appearing and you have fixed it, or when the
readers say what they came for is not what the site does.

When it ends:

1. **Publish the changelog.** The public record of what changed during the beta is worth more
   than the beta itself.
2. **Switch the build to public.** Remove `SITE_NOINDEX` and rebuild.
3. **Tell the beta users first.** They found the bugs; they get the headline.
4. **Keep the observation sheet.** It is the input to the next version, and the record of what
   the site was before it was public.

---

*Written 2026-10-21. Update it as the beta teaches you things — a kit that describes the
beta you did not run is worse than none.*
