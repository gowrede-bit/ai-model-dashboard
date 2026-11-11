#!/usr/bin/env node
/**
 * Catalogue verifier — is every value the site publishes still true?
 *
 * Run:  node --experimental-strip-types scripts/verify-catalogue.mjs [--json] [--quiet] [--record]
 *       node --experimental-strip-types scripts/verify-catalogue.mjs --self-test   (offline)
 *
 * WHY THIS EXISTS
 * The catalogue is 45 hand-curated model entries across 18 providers. On 2026-10-06 a human
 * sweep found 14 of the then-29 entries were DEAD — retired ids still advertised with
 * live-looking prices. Nothing caught it, because nothing checked. This script is the missing
 * check, and Day 2 added a lifecycle layer so a dead row cannot be recommended even before the
 * verifier runs.
 *
 * THE RULE IT OBEYS
 * This project's premise is *observed vs unknown*, so this verifier mirrors the app's own
 * provenance vocabulary and reports four verdicts:
 *
 *   CONFIRMED   an observation agreed with the catalogue.
 *   DIFFERS     an observation disagreed. A flag for a human, NOT a claim the site is wrong —
 *               the catalogue may correctly describe a different vendor's offering.
 *   REFERENCE   a related but NOT equivalent figure was observed. Informational only. A price
 *               from OpenRouter is OpenRouter's price; putting it beside NVIDIA's own price and
 *               calling that a disagreement is exactly the publisher/gateway conflation
 *               `servingProviderId` exists to prevent.
 *   UNVERIFIED  nothing could be observed. Reported as a COUNT, never as "ok".
 *
 * WHAT IT CANNOT CHECK — and says so
 * `parameterSize`, `freeTierSummary`, `description`, `rateLimits`, `bestFor` and every other
 * prose or hand-transcribed figure have no machine-readable source. They are listed under "not
 * machine-checkable" with a count. Filling those gaps needs cited `reference` values
 * (ROADMAP.md §4.5), not a regex.
 *
 * TWO TIERS, AND WHY THEY ARE NOT THE SAME KIND OF CHECK
 * Tier 1 — the CLAIM audit above: 45 curated entries against independent sources. A claim was
 * written down by hand, so it can be wrong, and a second authority can settle it.
 *
 * Tier 2 — the REGISTRY audit: every listing the registry publishes (~469), checked for
 * SELF-CONTRADICTION. This is not the same thing, and the difference matters:
 *
 *   - Nothing in the registry is a claim. It is a reading. There is no hand-typed assertion to
 *     audit, and for price there is no second authority — OpenRouter IS the authority on
 *     OpenRouter's price. Comparing the registry to itself would report "458 of 458 correct"
 *     every day and prove nothing, which is the same failure as rendering an unmeasured number
 *     as a measured one.
 *   - So tier 2 checks only what needs no second source: a listing that contradicts ITSELF, or
 *     contradicts a rule that cannot be otherwise (a per-token price below zero, a maximum
 *     output larger than the context window that contains it, an expiry date in the past).
 *   - A tier-2 pass therefore means "internally consistent". It does NOT mean "correct", and
 *     the report says so in those words. Do not let the two tiers' counts be added together.
 *
 * Tier 2 exists because tier 1 cannot see the registry's own defects, and one of them reaches
 * the UI: four router listings publish `pricing.prompt = "-1"` as a sentinel, which
 * `apiProber.ts` multiplies by 1e6 and renders as -$1,000,000/1M.
 *
 * WHY AN ENDPOINT IS NOT A LINK
 * `endpointUrl` is an API, not a page. An unauthenticated GET returning 401/403/405 is the
 * endpoint working correctly — the project's own doctrine is "401 is healthy, refused for lack
 * of credentials". Judging API endpoints by page rules produced 20 false alarms on the first
 * run, and a report full of false alarms is how a real one gets ignored.
 *
 * NO SECRETS
 * Uses only keyless public endpoints. It never reads `.env` and never spends API credit, so it
 * is safe to run on a schedule.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { EventEmitter } from 'node:events';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Many short-lived AbortControllers trip undici's listener warning. It is noise, and noise in
// the output of a noise-detector is worse than useless.
EventEmitter.defaultMaxListeners = 0;

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT_DIR = join(ROOT, '.workbuddy-ai', 'verification');

const TIMEOUT_MS = 15_000;
const CONCURRENCY = 6;
const UA = 'ModelPulse-catalogue-verifier/1.0 (+local QA; keyless)';

// ---------------------------------------------------------------------------
// fetching — never throws, always returns a verdict-shaped object
// ---------------------------------------------------------------------------

async function withTimeout(fn, ms = TIMEOUT_MS) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms);
  try {
    return await fn(ac.signal);
  } finally {
    clearTimeout(timer);
  }
}

/** A URL on this machine is expected to refuse when nothing is running locally. */
function isLocalUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '0.0.0.0'
      || host.endsWith('.local');
  } catch {
    return false;
  }
}

/**
 * Follow a URL and report what actually came back.
 *
 * GET rather than HEAD: several provider doc sites answer HEAD with 405, which would be
 * reported as a dead link when the page is alive. The body is cancelled straight after the
 * headers so a 500 KB status page is never read into memory.
 */
async function probe(url) {
  try {
    const res = await withTimeout((signal) =>
      fetch(url, { method: 'GET', redirect: 'follow', signal, headers: { 'user-agent': UA } })
    );
    try { await res.body?.cancel(); } catch { /* already consumed */ }
    return { status: res.status, finalUrl: res.url && res.url !== url ? res.url : undefined };
  } catch (err) {
    const aborted = err?.name === 'AbortError';
    const code = String(err?.cause?.code || err?.code || '');
    return {
      error: aborted ? 'timeout' : (code || err?.name || 'error'),
      // A timeout or an unexplained TypeError is the CLIENT failing, not evidence the server is
      // gone. Only a resolved network-layer failure (DNS NXDOMAIN, refused, bad certificate) is
      // proof the destination does not exist.
      definitive: !aborted && DEFINITIVE_FAILURES.has(code),
      message: aborted ? undefined : String(err?.message || '').slice(0, 160) || undefined
    };
  }
}

/**
 * Network-layer failures that are evidence of a dead destination rather than a flaky client.
 *
 * ENOTFOUND is DNS saying the name does not exist; ECONNREFUSED is the host actively refusing.
 * Deliberately absent: timeouts, ECONNRESET, and undici's opaque TypeError — all of which occur
 * against perfectly healthy sites and would produce false "dead link" alarms.
 */
const DEFINITIVE_FAILURES = new Set([
  'ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH',
  'CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN'
]);

/**
 * A browsable page: website, dashboard, docs, pricing.
 *
 * Two classes of non-answer are UNVERIFIED, never DIFFERS, because we genuinely did not observe
 * anything: a 403 (Cloudflare and friends block automated requests on pages a human opens fine)
 * and a timeout or client-side TypeError. Calling either one "dead" would be a false alarm, and
 * a report with false alarms is a report nobody reads.
 */
function verdictForPage({ status, error, definitive, message }) {
  if (error) {
    return definitive
      ? { verdict: 'DIFFERS', reason: error }
      : { verdict: 'UNVERIFIED', reason: `${error}${message ? ` — ${message}` : ''} (client could not complete the request)` };
  }
  if (status >= 200 && status < 400) return { verdict: 'CONFIRMED', status };
  if (status === 401 || status === 403 || status === 429) {
    return { verdict: 'UNVERIFIED', status, reason: 'blocked to automated requests — open it by hand to judge' };
  }
  if (status === 404 || status === 410) return { verdict: 'DIFFERS', status, reason: 'gone' };
  if (status >= 500) return { verdict: 'DIFFERS', status, reason: 'server error' };
  return { verdict: 'UNVERIFIED', status, reason: `unexpected http ${status}` };
}

/**
 * An API endpoint. What a GET can honestly establish is that the HOST is up and answering.
 *
 * It cannot establish that the route exists. Groq, Google, Bedrock and MiniMax all answer a GET
 * on a perfectly valid POST-only endpoint with **404**, not 405 — verified by hand. Judging
 * those as "route gone" produced five false alarms on the first run. Any HTTP response at all
 * proves the host answered, so that is all this claims.
 */
function verdictForEndpoint({ status, error, definitive, message }) {
  if (error) {
    return definitive
      ? { verdict: 'DIFFERS', reason: `host unreachable: ${error}` }
      : { verdict: 'UNVERIFIED', reason: `${error}${message ? ` — ${message}` : ''}` };
  }
  return {
    verdict: 'CONFIRMED', status,
    reason: `host answered http ${status}; a GET cannot validate an API route (POST-only routes answer 404)`
  };
}

/** Atlassian Statuspage's public API. Absent for providers that use something else. */
async function checkStatusFeed(statusPageUrl) {
  if (!statusPageUrl) return { verdict: 'UNVERIFIED', reason: 'no status page url' };
  const api = `${statusPageUrl.replace(/\/+$/, '')}/api/v2/status.json`;
  const r = await probe(api);
  if (r.error) return { verdict: 'UNVERIFIED', reason: `status api ${r.error}` };
  if (r.status !== 200) return { verdict: 'UNVERIFIED', reason: `status api http ${r.status}` };
  try {
    const res = await withTimeout((signal) => fetch(api, { signal, headers: { 'user-agent': UA } }));
    const body = await res.json();
    const indicator = body?.status?.indicator;
    if (typeof indicator !== 'string') return { verdict: 'UNVERIFIED', reason: 'not a Statuspage api' };
    return { verdict: 'CONFIRMED', indicator, description: body.status.description ?? null, observed: indicatorToHealth(indicator) };
  } catch {
    return { verdict: 'UNVERIFIED', reason: 'status api unreadable' };
  }
}

/** Statuspage's four indicators, mapped onto the catalogue's own HealthStatus. */
function indicatorToHealth(indicator) {
  switch (indicator) {
    case 'none': return 'operational';
    case 'minor': return 'degraded';
    case 'major':
    case 'critical': return 'down';
    default: return null;
  }
}

// ---------------------------------------------------------------------------
// model identity — mirrors src/services/modelIdentity.ts
// ---------------------------------------------------------------------------
// Deliberately duplicated rather than imported: modelIdentity.ts pulls in apiProber,
// metricSelectors and offerRanking, which node's type stripper cannot load standalone. The token
// list there is the source of truth; if it changes there, change it here. Matching the app's own
// notion of "same model" matters — a wrong match publishes one model's price as another's, which
// the app's own comments call "far worse than a missed one".
const PACKAGING_TOKENS = new Set([
  'latest', 'preview', 'instruct', 'it', 'versatile', 'turbo', 'nim', 'direct', 'free', 'online',
  'fp8', 'fp16', 'bf16', 'awq', 'gptq', 'gguf', 'int4', 'int8'
]);

function normaliseModelKey(raw) {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/^models\//, '')
    .replace(/:[a-z0-9-]+$/, '')
    .split('/')
    .pop()
    .split(/[^a-z0-9.]+/)
    .filter((t) => t !== '' && !PACKAGING_TOKENS.has(t))
    .join('')
    .replace(/\./g, '');
}

// ---------------------------------------------------------------------------
// the public registry we cross-check against
// ---------------------------------------------------------------------------

/**
 * OpenRouter publishes its full catalogue with no key: ids, context length, per-token pricing,
 * knowledge cutoff, HF id and moderation flag. It is the only keyless source carrying published
 * *values* rather than just an id, which is why it is the cross-check.
 *
 * It is authoritative only for what it serves. For anything else its figures are a REFERENCE,
 * not a verdict — hence the four-verdict scheme above.
 */
async function loadRegistry() {
  try {
    const res = await withTimeout((signal) =>
      fetch('https://openrouter.ai/api/v1/models', { signal, headers: { 'user-agent': UA } })
    );
    if (!res.ok) return { ok: false, reason: `http ${res.status}`, byKey: new Map(), count: 0, list: [] };
    const body = await res.json();
    const list = Array.isArray(body?.data) ? body.data : [];
    const byKey = new Map();
    for (const entry of list) {
      const key = normaliseModelKey(entry.id);
      if (!key) continue;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(entry);
    }
    // `list` is kept alongside `byKey` because tier 2 audits every listing as published, not only
    // the ones a curated entry happened to match.
    return { ok: true, byKey, count: list.length, list };
  } catch (err) {
    return { ok: false, reason: err?.name === 'AbortError' ? 'timeout' : 'unreachable', byKey: new Map(), count: 0, list: [] };
  }
}

/** Per-token price strings -> USD per 1M tokens, or null. */
function perMillion(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n * 1e6 * 1e6) / 1e6 : null;
}

// ---------------------------------------------------------------------------
// the checks
// ---------------------------------------------------------------------------

async function verifyProvider(provider) {
  const findings = [];
  const links = [
    ['website', provider.website],
    ['dashboardUrl', provider.dashboardUrl],
    ['apiKeyHelpUrl', provider.apiKeyHelpUrl],
    ['statusPageUrl', provider.statusPageUrl],
    ['officialPricingUrl', provider.officialPricingUrl]
  ];
  for (const [field, url] of links) {
    if (!url) { findings.push({ check: `link.${field}`, verdict: 'UNVERIFIED', reason: 'field absent' }); continue; }
    if (isLocalUrl(url)) { findings.push({ check: `link.${field}`, url, verdict: 'UNVERIFIED', reason: 'local endpoint — expected to refuse here' }); continue; }
    const r = await probe(url);
    findings.push({ check: `link.${field}`, url, ...verdictForPage(r) });
  }

  const feed = await checkStatusFeed(provider.statusPageUrl);
  if (feed.verdict === 'CONFIRMED' && feed.observed) {
    // The feed is the provider's OVERALL status; a partial outage elsewhere in the platform may
    // not touch the model endpoints at all. Disclosed rather than glossed.
    const note = 'provider-wide status feed — may not describe the model endpoints';
    findings.push(feed.observed === provider.overallStatus
      ? { check: 'status', verdict: 'CONFIRMED', claimed: provider.overallStatus, observed: feed.observed, note }
      : { check: 'status', verdict: 'DIFFERS', claimed: provider.overallStatus, observed: feed.observed,
          note: `status feed reports "${feed.description}" — ${note}` });
  } else {
    findings.push({ check: 'status', verdict: 'UNVERIFIED', reason: feed.reason });
  }

  return { id: provider.id, name: provider.name, findings };
}

async function verifyModel(model, registry) {
  const findings = [];

  // Endpoints are APIs, not pages.
  if (!model.endpointUrl) {
    findings.push({ check: 'link.endpointUrl', verdict: 'UNVERIFIED', reason: 'field absent' });
  } else if (isLocalUrl(model.endpointUrl)) {
    findings.push({ check: 'link.endpointUrl', url: model.endpointUrl, verdict: 'UNVERIFIED', reason: 'local endpoint — expected to refuse here' });
  } else {
    findings.push({ check: 'link.endpointUrl', url: model.endpointUrl, ...verdictForEndpoint(await probe(model.endpointUrl)) });
  }

  if (model.officialDocUrl) {
    findings.push({ check: 'link.officialDocUrl', url: model.officialDocUrl, ...verdictForPage(await probe(model.officialDocUrl)) });
  }

  if (!registry.ok) {
    findings.push({ check: 'registry', verdict: 'UNVERIFIED', reason: `registry unavailable (${registry.reason})` });
    return { id: model.id, name: model.name, findings, observed: null };
  }

  const key = normaliseModelKey(model.upstreamModelId || model.shortName || model.id);
  const candidates = registry.byKey.get(key) ?? [];
  if (candidates.length === 0) {
    findings.push({ check: 'registry', verdict: 'UNVERIFIED', reason: `no confident match for key "${key}" — not compared` });
    return { id: model.id, name: model.name, findings, observed: null };
  }
  if (candidates.length > 1) {
    findings.push({ check: 'registry', verdict: 'UNVERIFIED', reason: `${candidates.length} registry entries share key "${key}" — ambiguous, not compared` });
    return { id: model.id, name: model.name, findings, observed: null };
  }

  const entry = candidates[0];
  const source = `openrouter:${entry.id}`;

  // ── context window ──────────────────────────────────────────────────────
  // The site's rule is "the widest any provider advertises — it is a property of the model".
  // So a registry value BELOW the claim is consistent with that rule, not a disagreement; only
  // a registry value ABOVE it means the site is under-reporting the widest advertised window.
  if (typeof model.contextWindow === 'number' && typeof entry.context_length === 'number') {
    if (entry.context_length === model.contextWindow) {
      findings.push({ check: 'contextWindow', verdict: 'CONFIRMED', claimed: model.contextWindow, observed: entry.context_length, source });
    } else if (entry.context_length > model.contextWindow) {
      findings.push({ check: 'contextWindow', verdict: 'DIFFERS', claimed: model.contextWindow, observed: entry.context_length,
        note: 'registry advertises a WIDER window than the catalogue — the site may be under-reporting', source });
    } else {
      findings.push({ check: 'contextWindow', verdict: 'REFERENCE', claimed: model.contextWindow, observed: entry.context_length,
        note: 'registry advertises less; consistent with "widest any provider advertises"', source });
    }
  }

  // ── pricing ─────────────────────────────────────────────────────────────
  // Only a genuine comparison when the catalogue entry IS an OpenRouter listing. Otherwise the
  // two figures belong to different vendors and putting them side by side as a disagreement
  // would be the publisher/gateway conflation this codebase explicitly warns about.
  const serving = model.gatewayId || model.providerId;
  const claimedIn = model.pricing?.inputPerMillion;
  const claimedOut = model.pricing?.outputPerMillion;
  const obsIn = perMillion(entry.pricing?.prompt);
  const obsOut = perMillion(entry.pricing?.completion);
  for (const [label, claimed, observed] of [
    ['pricing.inputPerMillion', claimedIn, obsIn],
    ['pricing.outputPerMillion', claimedOut, obsOut]
  ]) {
    if (typeof claimed !== 'number' || typeof observed !== 'number') continue;
    if (serving === 'openrouter') {
      findings.push(claimed === observed
        ? { check: label, verdict: 'CONFIRMED', claimed, observed, source }
        : { check: label, verdict: 'DIFFERS', claimed, observed, note: 'OpenRouter listing price changed', source });
    } else {
      findings.push({ check: label, verdict: 'REFERENCE', claimed, observed,
        note: `not comparable — the catalogue describes ${serving}, the registry price is OpenRouter's`, source });
    }
  }

  // ── retirement: the finding that matters most ───────────────────────────
  if (entry.expiration_date) {
    findings.push({ check: 'availability', verdict: 'DIFFERS', claimed: 'listed as current',
      observed: `registry says this id expires ${entry.expiration_date}`, source });
  } else {
    findings.push({ check: 'availability', verdict: 'CONFIRMED', observed: 'present in the registry', source });
  }

  // The readings this run actually took, handed back for the observation ledger. Kept separate
  // from `findings` because a finding is a verdict and a reading is just a number — the ledger
  // wants the number whether or not it disagreed with anything.
  return {
    id: model.id,
    name: model.name,
    findings,
    observed: {
      source,
      // Whether this entry IS an OpenRouter listing. A price is only comparable when the two
      // figures describe the same vendor; putting NVIDIA's price beside OpenRouter's and calling
      // the difference a drift is the publisher/gateway conflation `servingProviderId` exists to
      // prevent. The observation ledger uses this to decide whether a price is worth recording.
      comparablePrices: serving === 'openrouter',
      contextWindow: typeof entry.context_length === 'number' ? String(entry.context_length) : null,
      catalogueContextWindow: typeof model.contextWindow === 'number' ? String(model.contextWindow) : null,
      availability: entry.expiration_date ? `expires ${entry.expiration_date}` : 'present',
      openrouterPriceInput: perMillion(entry.pricing?.prompt),
      openrouterPriceOutput: perMillion(entry.pricing?.completion),
      cataloguePriceInput: typeof claimedIn === 'number' ? claimedIn : null,
      cataloguePriceOutput: typeof claimedOut === 'number' ? claimedOut : null
    }
  };
}

// ---------------------------------------------------------------------------
// tier 2 — the registry audit: self-contradiction only, no second source
// ---------------------------------------------------------------------------

/** `created` is unix seconds; the rest of the registry dates are ISO days. */
const isoDay = (unixSeconds) => new Date(unixSeconds * 1000).toISOString().slice(0, 10);

/**
 * Each check returns:
 *   undefined  not applicable — nothing was examined, so it is neither a pass nor a failure.
 *   null       examined and consistent.
 *   {observed, note}  examined and self-contradictory.
 *
 * The three-way return is the whole point. A listing that publishes no `hugging_face_id` has not
 * passed an HF check — it has not been checked, and `examined` must not count it.
 */
function registryChecks(today, now) {
  const sameSet = (a, b) => a.size === b.size && [...a].every((v) => b.has(v));
  const asSet = (x) => new Set(String(x).split('+').filter(Boolean));

  return [
    {
      id: 'registry.idShape',
      label: 'id is vendor/model',
      run: (e) => {
        const parts = String(e.id ?? '').split('/');
        return parts.length === 2 && parts[0] && parts[1]
          ? null
          : { observed: String(e.id), note: 'id is not in vendor/model form' };
      }
    },
    {
      id: 'registry.contextPositive',
      label: 'context window is a positive integer',
      run: (e) => {
        const c = e.context_length;
        if (c === null || c === undefined) return { observed: 'absent', note: 'no context window published' };
        return Number.isInteger(c) && c > 0
          ? null
          : { observed: String(c), note: 'context window is not a positive integer' };
      }
    },
    {
      id: 'registry.maxOutputWithinContext',
      label: 'maximum output fits inside the context window',
      run: (e) => {
        const mc = e.top_provider?.max_completion_tokens;
        const c = e.context_length;
        if (!Number.isFinite(mc) || !Number.isFinite(c)) return undefined;
        return mc <= c
          ? null
          : { observed: `${mc} > ${c}`, note: 'a model cannot emit more tokens than its window holds' };
      }
    },
    {
      id: 'registry.priceNotNegative',
      label: 'per-token price is not negative',
      run: (e) => {
        const pairs = [['prompt', e.pricing?.prompt], ['completion', e.pricing?.completion]]
          .filter(([, v]) => v !== null && v !== undefined && v !== '');
        if (pairs.length === 0) return undefined;
        const bad = pairs.filter(([, v]) => Number(v) < 0);
        return bad.length === 0
          ? null
          : {
              observed: bad.map(([k, v]) => `${k}=${v}`).join(', '),
              note: 'a negative per-token price is a sentinel, not a price — these are router '
                + 'listings with no single rate. The app treats it as unpublished; the registry '
                + 'still publishes a figure no reader can use'
            };
      }
    },
    {
      id: 'registry.expiryNotPast',
      label: 'listing is not expired',
      run: (e) => {
        if (!e.expiration_date) return undefined;
        return e.expiration_date >= today
          ? null
          : { observed: e.expiration_date, note: 'expired but still listed' };
      }
    },
    {
      id: 'registry.expiryAfterRelease',
      label: 'expiry does not precede release',
      run: (e) => {
        if (!e.expiration_date || !e.created) return undefined;
        const released = isoDay(e.created);
        return e.expiration_date >= released
          ? null
          : { observed: `${e.expiration_date} < ${released}`, note: 'expires before it was released' };
      }
    },
    {
      id: 'registry.releaseNotFuture',
      label: 'release date is not in the future',
      run: (e) => {
        if (!e.created) return undefined;
        return e.created * 1000 <= now
          ? null
          : { observed: isoDay(e.created), note: 'release date is in the future' };
      }
    },
    {
      id: 'registry.knowledgeCutoffNotFuture',
      label: 'knowledge cutoff is not in the future',
      run: (e) => {
        if (!e.knowledge_cutoff) return undefined;
        return e.knowledge_cutoff <= today
          ? null
          : { observed: e.knowledge_cutoff, note: 'knowledge cutoff is in the future' };
      }
    },
    {
      id: 'registry.modalityMatchesModalities',
      label: 'modality agrees with input/output modalities',
      run: (e) => {
        const a = e.architecture ?? {};
        const { modality, input_modalities: ins, output_modalities: outs } = a;
        if (!modality || !ins?.length || !outs?.length) return undefined;
        const parts = String(modality).split('->');
        if (parts.length !== 2) {
          return { observed: String(modality), note: 'modality is not in "inputs->outputs" form' };
        }
        // Order is presentation, not meaning: the registry writes "text+image" while
        // input_modalities lists ["image","text"]. Compared as sets, or this is 128 false alarms.
        return sameSet(asSet(parts[0]), new Set(ins)) && sameSet(asSet(parts[1]), new Set(outs))
          ? null
          : {
              observed: `${modality} vs ${ins.join('+')}->${outs.join('+')}`,
              note: 'modality disagrees with the modality arrays beside it'
            };
      }
    },
    {
      id: 'registry.huggingFaceIdShape',
      label: 'Hugging Face id is owner/name',
      run: (e) => {
        if (!e.hugging_face_id) return undefined;
        const parts = String(e.hugging_face_id).split('/');
        return parts.length === 2 && parts[0] && parts[1]
          ? null
          : { observed: String(e.hugging_face_id), note: 'Hugging Face id is not owner/name' };
      }
    },
    {
      id: 'registry.reasoningFlagHasParameter',
      label: 'declared reasoning is exposed as a parameter',
      run: (e) => {
        if (!e.reasoning) return undefined;
        const params = e.supported_parameters;
        if (!Array.isArray(params) || params.length === 0) return undefined;
        return params.includes('reasoning')
          ? null
          : {
              observed: JSON.stringify(e.reasoning),
              note: 'listing declares reasoning but exposes no reasoning parameter'
            };
      }
    }
  ];
}

/**
 * Examine every listing the registry publishes, for self-contradiction only.
 *
 * Deliberately reports `examined` per check rather than one verdict per listing: "this listing
 * passed 11 checks" and "this listing is correct" are different sentences, and the report must
 * not be able to imply the second.
 */
function auditRegistry(list, ranAt) {
  const now = Date.parse(ranAt);
  const today = ranAt.slice(0, 10);
  const checks = registryChecks(today, now);

  const stats = new Map(checks.map((c) => [c.id, { id: c.id, label: c.label, examined: 0, violations: 0 }]));
  const violations = [];
  const seen = new Set();
  const duplicateIds = [];

  for (const e of list) {
    if (seen.has(e.id)) duplicateIds.push(String(e.id));
    seen.add(e.id);
  }

  for (const entry of list) {
    for (const check of checks) {
      const result = check.run(entry);
      if (result === undefined) continue;      // not applicable — not examined
      const stat = stats.get(check.id);
      stat.examined++;
      if (result === null) continue;
      stat.violations++;
      violations.push({ id: entry.id, check: check.id, observed: result.observed, note: result.note });
    }
  }

  return {
    listings: list.length,
    uniqueIds: seen.size,
    duplicateIds,
    checks: [...stats.values()],
    violations,
    violatedListings: new Set(violations.map((v) => v.id)).size
  };
}

/**
 * Prove the tier-2 checks are not vacuous.
 *
 * A check that never fires looks exactly like a check that passes, and this whole script exists
 * because "nothing caught it, because nothing checked". So each check is fed an entry that
 * violates it and must fire, plus one clean entry that must fire nothing. Keyless, offline,
 * no network — it tests the rules, not the world.
 */
function selfTest() {
  const released = Date.parse('2026-01-01T00:00:00Z') / 1000;
  const clean = {
    id: 'vendor/model',
    created: released,
    context_length: 1000,
    pricing: { prompt: '0.000001', completion: '0.000002' },
    top_provider: { max_completion_tokens: 500 },
    architecture: { modality: 'text+image->text', input_modalities: ['text', 'image'], output_modalities: ['text'] },
    hugging_face_id: 'org/name',
    supported_parameters: ['reasoning'],
    reasoning: { mandatory: false },
    knowledge_cutoff: '2024-01-01',
    expiration_date: '2099-01-01'
  };
  const mutate = (over) => ({ ...clean, ...over });

  const cases = [
    ['registry.idShape', mutate({ id: 'noslash' })],
    ['registry.contextPositive', mutate({ context_length: 0 })],
    ['registry.maxOutputWithinContext', mutate({ top_provider: { max_completion_tokens: 2000 } })],
    ['registry.priceNotNegative', mutate({ pricing: { prompt: '-1', completion: '-1' } })],
    ['registry.expiryNotPast', mutate({ expiration_date: '2000-01-01' })],
    ['registry.expiryAfterRelease', mutate({ expiration_date: '2025-01-01' })],
    ['registry.releaseNotFuture', mutate({ created: Date.now() / 1000 + 315360000 })],
    ['registry.knowledgeCutoffNotFuture', mutate({ knowledge_cutoff: '2099-01-01' })],
    ['registry.modalityMatchesModalities', mutate({
      architecture: { modality: 'text->text', input_modalities: ['image'], output_modalities: ['text'] }
    })],
    ['registry.huggingFaceIdShape', mutate({ hugging_face_id: 'noslash' })],
    ['registry.reasoningFlagHasParameter', mutate({ supported_parameters: ['tools'] })]
  ];

  const ranAt = new Date().toISOString();
  const failures = [];

  const firedFor = (entry) => {
    const a = auditRegistry([entry], ranAt);
    return new Set(a.violations.map((v) => v.check));
  };

  // The clean entry is the important half: it catches a check that fires on everything, which is
  // how a new rule turns into 458 rows of noise nobody reads.
  const cleanFired = firedFor(clean);
  if (cleanFired.size > 0) failures.push(`clean entry fired: ${[...cleanFired].join(', ')}`);

  for (const [expected, entry] of cases) {
    const fired = firedFor(entry);
    if (!fired.has(expected)) failures.push(`${expected} did not fire on its violating entry`);
  }

  // Duplicate ids are a list-level check, not a per-entry one.
  const dupes = auditRegistry([clean, clean], ranAt).duplicateIds;
  if (dupes.length !== 1) failures.push(`duplicate-id detection found ${dupes.length}, expected 1`);

  // Not-applicable must be skipped, not silently counted as a pass.
  const noHf = auditRegistry([mutate({ hugging_face_id: null })], ranAt);
  const hf = noHf.checks.find((c) => c.id === 'registry.huggingFaceIdShape');
  if (hf.examined !== 0) failures.push(`absent Hugging Face id counted as examined (${hf.examined})`);

  console.log(`registry audit self-test — ${cases.length + 3} assertions`);
  if (failures.length === 0) {
    console.log(`  all ${cases.length} checks fire on a violating entry; the clean entry fires none`);
    console.log('  duplicate ids detected; a non-applicable check is skipped, not passed');
    return 0;
  }
  for (const f of failures) console.error(`  FAIL ${f}`);
  return 1;
}

// ---------------------------------------------------------------------------
// report
// ---------------------------------------------------------------------------

/** Fields with no keyless machine-readable source. Counted, never silently treated as verified. */
const UNCHECKABLE_MODEL_FIELDS = [
  'parameterSize', 'description', 'bestFor', 'recommendedFallbacks', 'rateLimits',
  'freeTierType', 'pricing.freeTierDescription', 'creditsOnSignup', 'statusMessage',
  'category', 'tags', 'upstreamModelId', 'releaseDate', 'modality', 'knowledgeCutoff'
];
const UNCHECKABLE_PROVIDER_FIELDS = [
  'description', 'freeTierSummary', 'creditCardRequired'
];

function tally(findings) {
  const t = { CONFIRMED: 0, DIFFERS: 0, REFERENCE: 0, UNVERIFIED: 0 };
  for (const f of findings) t[f.verdict] = (t[f.verdict] ?? 0) + 1;
  return t;
}

function fmt(v) {
  if (v === undefined || v === null) return '—';
  return typeof v === 'string' ? v : JSON.stringify(v);
}

/**
 * Tier 2's section, rendered FIRST.
 *
 * Violations lead because they are the only part of this report that is actionable by someone who
 * did not run it. A tier-1 DIFFERS row needs the catalogue's context to judge whether it matters;
 * "this listing publishes a negative price" needs none. Burying that under four tables of curated
 * audit is how a real finding gets skipped — and these are the findings nothing else can see.
 */
function registrySection(a) {
  const L = [];
  L.push('## Registry integrity — every listing, self-consistency only');
  L.push('');
  if (a.violations.length === 0) {
    L.push(`_No listing contradicted itself today, across ${a.listings} listings._`);
    L.push('');
  } else {
    L.push(`**${a.violations.length} violation${a.violations.length === 1 ? '' : 's'} across ${a.violatedListings} of ${a.listings} listings.** Each is a listing contradicting itself, or a rule that cannot be otherwise — no second source is involved, so none of these is a matter of interpretation.`);
    L.push('');
    L.push('| Listing | Check | Observed | Why it cannot be true |');
    L.push('|---|---|---|---|');
    for (const v of a.violations) {
      L.push(`| \`${v.id}\` | \`${v.check}\` | ${v.observed} | ${v.note} |`);
    }
    L.push('');
  }
  if (a.duplicateIds.length > 0) {
    L.push(`**Duplicate ids (${a.duplicateIds.length}):** ${a.duplicateIds.join(', ')}`);
    L.push('');
  }
  L.push('| Check | Examined | Violations |');
  L.push('|---|---|---|');
  for (const c of a.checks) {
    L.push(`| \`${c.id}\` — ${c.label} | ${c.examined} | ${c.violations === 0 ? '0' : `**${c.violations}**`} |`);
  }
  L.push('');
  L.push('_`Examined` is per check, not the listing count: a check that does not apply — a listing with no Hugging Face id, no expiry date — is skipped, not counted as a pass._');
  L.push('');
  L.push('These checks need **no second source**: they look for a listing that contradicts itself. A pass means **internally consistent** — it does **not** mean the values are correct, because OpenRouter is the authority on its own data. **Nothing here is compared to the catalogue**, and these counts must not be added to the verdict table below.');
  L.push('');
  return L;
}

function renderMarkdown(report) {
  const L = [];
  L.push(`# Catalogue verification — ${report.ranAt}`);
  L.push('');
  L.push(`Repo: \`${report.repo}\``);
  L.push('');
  L.push(`Catalogue: **${report.counts.models} models / ${report.counts.providers} providers** · cross-check registry: ${report.registry.ok ? `${report.registry.count} entries (OpenRouter, keyless)` : `**UNAVAILABLE (${report.registry.reason})**`}`);
  L.push('');
  // Tier 2 leads. A self-contradiction is actionable without any context, and it is the part no
  // other check in this project can see; a tier-1 DIFFERS row needs the catalogue to judge.
  const audit = report.registryAudit;
  if (audit) {
    const v = audit.violations.length;
    L.push(`**Today: ${v} registry violation${v === 1 ? '' : 's'} · ${report.totals.DIFFERS} catalogue disagreement${report.totals.DIFFERS === 1 ? '' : 's'} · ${report.totals.UNVERIFIED} unchecked.**`);
    L.push('');
    L.push(...registrySection(audit));
  }
  L.push('## Verdicts');
  L.push('');
  L.push('| Verdict | Count | Meaning |');
  L.push('|---|---|---|');
  L.push(`| CONFIRMED | ${report.totals.CONFIRMED} | an observation agreed with the catalogue |`);
  L.push(`| DIFFERS | ${report.totals.DIFFERS} | an observation disagreed — **a flag for review, not a claim the site is wrong** |`);
  L.push(`| REFERENCE | ${report.totals.REFERENCE} | a related but **not equivalent** figure — informational only |`);
  L.push(`| UNVERIFIED | ${report.totals.UNVERIFIED} | nothing could be observed — **not** a pass |`);
  L.push('');

  const flat = report.providers.flatMap((p) => p.findings.map((f) => ({ ...f, owner: p.name, kind: 'provider' })))
    .concat(report.models.flatMap((m) => m.findings.map((f) => ({ ...f, owner: m.name, kind: 'model' }))));

  const diffs = flat.filter((f) => f.verdict === 'DIFFERS');
  L.push(`## Needs review (${diffs.length})`);
  L.push('');
  if (diffs.length === 0) {
    L.push('_Nothing disagreed with an observation today._');
  } else {
    // The "matched against" column is not decoration. A value comparison is only as good as the
    // identity match behind it, so the reader has to be able to see WHICH registry entry the
    // catalogue row was compared to — and disagree with it.
    L.push('| What | Claimed | Observed | Matched against | Note |');
    L.push('|---|---|---|---|---|');
    for (const d of diffs) {
      L.push(`| ${d.owner} · \`${d.check}\` | ${fmt(d.claimed)} | ${fmt(d.observed ?? d.reason ?? d.status)} | ${d.source ?? '—'} | ${d.note ?? ''} |`);
    }
  }
  L.push('');

  const refs = flat.filter((f) => f.verdict === 'REFERENCE');
  L.push(`## Informational — related figures, not equivalents (${refs.length})`);
  L.push('');
  L.push('_These are **not** disagreements. Read the note on each row._');
  L.push('');
  L.push('| What | Catalogue | Registry | Note |');
  L.push('|---|---|---|---|');
  for (const r of refs) {
    L.push(`| ${r.owner} · \`${r.check}\` | ${fmt(r.claimed)} | ${fmt(r.observed)} | ${r.note ?? ''} |`);
  }
  L.push('');

  L.push('## Providers');
  L.push('');
  for (const p of report.providers) {
    const t = tally(p.findings);
    L.push(`### ${p.name} — ${t.CONFIRMED} ok · ${t.DIFFERS} differ · ${t.REFERENCE} ref · ${t.UNVERIFIED} unverified`);
    L.push('');
    for (const f of p.findings) {
      if (f.verdict === 'CONFIRMED') continue;
      L.push(`- \`${f.verdict}\` ${f.check}${f.status ? ` (http ${f.status})` : ''} — ${f.reason ?? f.note ?? `claimed ${fmt(f.claimed)}, observed ${fmt(f.observed)}`}`);
    }
    L.push('');
  }

  L.push('## Models needing attention');
  L.push('');
  L.push('_Only entries with a DIFFERS or UNVERIFIED finding are listed; everything else came back clean._');
  L.push('');
  for (const m of report.models) {
    const t = tally(m.findings);
    if (t.DIFFERS === 0 && t.UNVERIFIED === 0) continue;
    L.push(`### ${m.name} (\`${m.id}\`) — ${t.CONFIRMED} ok · ${t.DIFFERS} differ · ${t.REFERENCE} ref · ${t.UNVERIFIED} unverified`);
    L.push('');
    for (const f of m.findings) {
      if (f.verdict === 'CONFIRMED' || f.verdict === 'REFERENCE') continue;
      L.push(`- \`${f.verdict}\` ${f.check}${f.status ? ` (http ${f.status})` : ''} — ${f.reason ?? `claimed ${fmt(f.claimed)}, observed ${fmt(f.observed)}`}${f.note ? ` (${f.note})` : ''}`);
    }
    L.push('');
  }

  L.push('## Not machine-checkable — reported, never assumed correct');
  L.push('');
  L.push('These have no keyless machine-readable source, so this run says nothing about them. **Do not read their absence from the review list as confirmation.**');
  L.push('');
  L.push(`- **Per model (${report.counts.models} entries):** ${UNCHECKABLE_MODEL_FIELDS.join(', ')}`);
  L.push(`- **Per provider (${report.counts.providers} entries):** ${UNCHECKABLE_PROVIDER_FIELDS.join(', ')}`);
  L.push('');
  L.push("Filling these with cited values is ROADMAP.md §4.5 (`MetricSource = 'reference'`), not a regex.");
  L.push('');
  return L.join('\n');
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// the observation ledger — what the world told us, as opposed to what we decided
// ---------------------------------------------------------------------------

const OBSERVATIONS = join(ROOT, 'src', 'data', 'catalogueObservations.ts');
const OBS_MARKER = 'export const CATALOGUE_OBSERVATIONS: ObservationLedger = ';

/** Read the existing ledger, or an empty one. Anchored on the export, never on a bare brace. */
async function readObservations() {
  let text;
  try {
    text = await readFile(OBSERVATIONS, 'utf8');
  } catch (err) {
    // Absent is expected on the first run. Anything else is a real problem and must not be
    // swallowed — a bare `catch {}` here once hid a missing import, which made every run think
    // the ledger was empty and re-append all 20 rows. The file looked stable; the counter lied.
    if (err?.code !== 'ENOENT') throw err;
    return { scope: '', generatedAt: '', observations: [] };
  }
  const start = text.indexOf(OBS_MARKER);
  if (start === -1) throw new Error(`${OBSERVATIONS} exists but has no export to merge into`);
  return JSON.parse(text.slice(start + OBS_MARKER.length).trim().replace(/;\s*$/, ''));
}

/**
 * Append the readings taken this run, but only where one has MOVED.
 *
 * Recording all 45 models every day would produce a file that grows forever while telling nobody
 * anything — the interesting fact is when a value changed, not that it stayed put. So each
 * (model, field) is compared against its last recorded value and written only on a difference.
 *
 * The first run seeds a baseline: with nothing recorded yet, every field is written once. That is
 * intended, and it is why the scope note says the ledger starts at its first run rather than
 * pretending to know history it was not present for.
 */
async function recordObservations(models, ranAt) {
  const prior = await readObservations();
  const day = ranAt.slice(0, 10);

  const lastByField = new Map();
  for (const o of prior.observations ?? []) lastByField.set(`${o.modelId}|${o.field}`, o);

  const fresh = [];
  for (const model of models) {
    const o = model.observed;
    if (!o) continue;                       // no confident registry match — nothing was read
    const candidates = [
      ['contextWindow', o.contextWindow, o.catalogueContextWindow],
      ['availability', o.availability, 'listed as current'],
      // Prices only when the entry is an OpenRouter listing. For anything else the registry price
      // belongs to a different vendor, and recording it against the catalogue would manufacture a
      // drift out of two numbers that were never measuring the same thing. Verified in a browser:
      // without this guard the drift list was 13 rows, 10 of them this false kind.
      ...(o.comparablePrices ? [
        ['openrouterPriceInput', o.openrouterPriceInput === null ? null : String(o.openrouterPriceInput),
          o.cataloguePriceInput === null ? null : String(o.cataloguePriceInput)],
        ['openrouterPriceOutput', o.openrouterPriceOutput === null ? null : String(o.openrouterPriceOutput),
          o.cataloguePriceOutput === null ? null : String(o.cataloguePriceOutput)]
      ] : [])
    ];
    for (const [field, value, catalogue] of candidates) {
      if (value === null || value === undefined) continue;
      const previous = lastByField.get(`${model.id}|${field}`);
      if (previous && previous.value === String(value)) continue;
      fresh.push({ at: day, modelId: model.id, field, value: String(value), source: o.source, catalogue: catalogue ?? null });
    }
  }

  if (fresh.length === 0) return 0;

  const payload = {
    scope: 'Values observed by scripts/verify-catalogue.mjs from keyless public sources. Only '
      + 'changes are appended, so the ledger begins at its first run and records movement rather '
      + 'than state. openrouterPrice* is OpenRouter\'s own listing price, not the publisher\'s.',
    generatedAt: ranAt,
    observations: [...(prior.observations ?? []), ...fresh]
  };

  const header = [
    '/**',
    ' * Catalogue observations — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/verify-catalogue.mjs --record',
    ' *',
    ' * A reading, not a decision. Each row is a value a public source reported on a given day,',
    ' * with the registry entry it came from so it can be checked or disputed. Only changes are',
    ' * appended: the ledger records movement, not state, and begins at its first run.',
    ' */',
    "import type { ObservationLedger } from '../types/catalogue';",
    '',
    OBS_MARKER + JSON.stringify(payload, null, 2) + ';',
    ''
  ].join('\n');

  await writeFile(OBSERVATIONS, header, 'utf8');
  return fresh.length;
}

/** A small pool so a scheduled run stays polite to the providers. */
async function pooled(items, limit, worker) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      for (;;) {
        const i = next++;
        if (i >= items.length) return;
        out[i] = await worker(items[i]);
      }
    })
  );
  return out;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const ranAt = new Date().toISOString();

  // Offline and first, so it can never be the network that decides whether the rules work.
  if (args.has('--self-test')) {
    process.exitCode = selfTest();
    return;
  }

  // A source module is imported by URL, never by bare path: on Windows `join(ROOT, ...)` is
  // `C:\...`, and the default ESM loader reads `c:` as a URL scheme and refuses it
  // (ERR_UNSUPPORTED_ESM_URL_SCHEME). POSIX paths happen to survive, which is why this only
  // broke the 24/7 Windows node — and there it silently killed the whole daily catalogue pass.
  const { MODELS_DATA } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href);
  const { PROVIDERS } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'providersData.ts')).href);

  const registry = await loadRegistry();
  const providers = await pooled(PROVIDERS, CONCURRENCY, verifyProvider);
  const models = await pooled(MODELS_DATA, CONCURRENCY, (m) => verifyModel(m, registry));

  const totals = tally([...providers, ...models].flatMap((x) => x.findings));
  // Tier 2. Kept OUT of `totals` on purpose: the two tiers measure different things, and a
  // combined number would read as "565 checks, mostly passing" when 458 of them never had a
  // second source to pass against.
  const registryAudit = registry.ok ? auditRegistry(registry.list, ranAt) : null;
  const report = {
    ranAt,
    repo: ROOT,
    registry: { ok: registry.ok, count: registry.count, reason: registry.reason, source: 'openrouter (keyless)' },
    counts: { models: models.length, providers: providers.length },
    totals,
    providers,
    models,
    registryAudit,
    uncheckable: { modelFields: UNCHECKABLE_MODEL_FIELDS, providerFields: UNCHECKABLE_PROVIDER_FIELDS }
  };

  await mkdir(OUT_DIR, { recursive: true });
  const stamp = ranAt.slice(0, 10);
  const md = renderMarkdown(report);
  const json = JSON.stringify(report, null, 2);
  await writeFile(join(OUT_DIR, `verify-${stamp}.md`), md, 'utf8');
  await writeFile(join(OUT_DIR, `verify-${stamp}.json`), json, 'utf8');
  await writeFile(join(OUT_DIR, 'latest.md'), md, 'utf8');
  await writeFile(join(OUT_DIR, 'latest.json'), json, 'utf8');

  if (!args.has('--quiet')) {
    console.log(`catalogue verify — ${stamp}`);
    console.log(`  registry:   ${registry.ok ? `${registry.count} entries (OpenRouter, keyless)` : `UNAVAILABLE (${registry.reason})`}`);
    console.log(`  checked:    ${models.length} models, ${providers.length} providers`);
    console.log(`  CONFIRMED:  ${totals.CONFIRMED}`);
    console.log(`  DIFFERS:    ${totals.DIFFERS}   <- needs review`);
    console.log(`  REFERENCE:  ${totals.REFERENCE}   <- informational, not disagreements`);
    console.log(`  UNVERIFIED: ${totals.UNVERIFIED}  <- not a pass`);
    if (registryAudit) {
      const v = registryAudit.violations.length;
      console.log(`  integrity:  ${registryAudit.listings} listings audited for self-contradiction `
        + `— ${v} violation${v === 1 ? '' : 's'}${v ? ` across ${registryAudit.violatedListings} listing(s)` : ''}`);
      console.log('              (self-consistency only — no second source exists, so this is NOT "verified")');
    }
    console.log(`  report:     ${join(OUT_DIR, `verify-${stamp}.md`)}`);
  }

  // Recording is opt-in so a read-only check never writes to the repository by accident.
  if (args.has('--record')) {
    const recorded = await recordObservations(models, ranAt);
    if (!args.has('--quiet')) {
      console.log(recorded === 0
        ? '  observations: no value moved since the last run'
        : `  observations: ${recorded} value(s) moved — wrote src/data/catalogueObservations.ts`);
    }
  }

  if (args.has('--json')) console.log(JSON.stringify(totals));
}

main().catch((err) => {
  // A crash must be loud: a verifier that silently stops verifying is worse than none.
  console.error(`catalogue verify FAILED: ${err?.stack || err}`);
  process.exitCode = 1;
});
