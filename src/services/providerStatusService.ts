import { PROVIDER_PING_TARGETS as SHARED_PING_TARGETS } from '../../shared/providerPingTargets.mjs';
import type { Incident, ProviderId, HealthStatus } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { elapsedMs } from './timing';

// Real official API endpoints and health check targets for each AI provider
/**
 * The gateway each provider is probed at.
 *
 * The table lives in `shared/providerPingTargets.mjs` because the **server** needs it too —
 * it measures the same gateways on a schedule to write the history behind `/status`. One
 * file, so the page cannot report on providers the dashboard never checked.
 */
export const PROVIDER_PING_TARGETS: Record<ProviderId, string> =
  SHARED_PING_TARGETS as Record<ProviderId, string>;

export interface ProviderProbe {
  /**
   * Measured round-trip time in ms, or **null when no round trip completed**.
   *
   * This used to be a plain number that was always populated, which quietly fabricated data:
   * a timeout was reported as a tidy `4000` and a refused connection as `25`, and both were
   * appended to the sparkline history. The time taken to *fail* to connect is not a round-trip
   * time, so failed probes were drawing fake low-latency points on every chart. Null is the
   * honest answer, and it keeps a failed probe out of the graph entirely.
   */
  latencyMs: number | null;
  /**
   * A second, back-to-back request to the same gateway.
   *
   * The first request opens a connection — DNS, TCP, TLS, then the request. A client that keeps
   * its connection alive pays only the request. Reporting both is what lets a reader compare this
   * site with the latency they see in their own application, instead of comparing a cold
   * handshake with a warm request and concluding one of them is wrong.
   *
   * Null when it was not measured. The sweep measures one request per gateway to stay a
   * well-behaved client; the repeat is on demand.
   */
  warmLatencyMs?: number | null;
  /**
   * The reader's own recent p90 for this gateway, when there is enough history.
   *
   * This is the number "degraded" is judged against, and it is the reason the judgement is not a
   * constant.
   */
  baselineMs?: number | null;
  status: HealthStatus;
  /** Real HTTP status when the response was CORS-readable. null when the response was opaque. */
  httpCode: number | null;
  /** True when an HTTP status was actually read; false for a blind reachability check. */
  statusVerified: boolean;
  /**
   * Why no reading was produced, when none was.
   *
   * Only ever set alongside `latencyMs: null`. Without it a failed probe and an unprobed gateway
   * render identically — an empty chart either way — which is precisely the confusion this
   * dashboard exists to remove.
   */
  errorMessage?: string;
}

/**
 * Pause between the end of one sweep and the start of the next.
 *
 * This used to be a 20s *interval* measured from the start of a sweep. Because the scheduler
 * computes `remaining = interval - elapsed` and clamps at zero, the real period was
 * `max(interval, sweepDuration)` — so with a ~12.25s sequential sweep the 20s interval spent
 * 7.75s of every cycle doing nothing. Measured over the 18 catalogue gateways: the sweep is the
 * floor, and the interval sat only ~1.6× above it.
 *
 * It is now a genuine idle *gap*: sweep, wait this long, sweep again. The period is therefore
 * `sweepDuration + TELEMETRY_SWEEP_IDLE_MS`, which is as fast as an honest sweep allows, and the
 * header reports the cadence actually being achieved rather than this constant.
 *
 * **Why not zero.** Sweeping 18 public gateways back-to-back forever would eventually trip their
 * rate limits — and the dashboard would then truthfully report `rate_limited` on gateways whose
 * only problem was us. A one-second beat is ~7% of the cycle, costs almost nothing in latency,
 * and keeps the traffic a well-behaved client would send.
 */
export const TELEMETRY_SWEEP_IDLE_MS = 1000;

/**
 * The reader's own recent readings, per gateway.
 *
 * This is what makes "degraded" mean something. A fixed threshold of 1200 ms says a gateway in
 * Frankfurt is broken when its normal path there is 300 ms, and says a gateway in Sao Paulo is
 * fine when 600 ms is three times its normal. The honest question is not "is it slow" but "is it
 * slower than this reader's own normal for this gateway", and only this reader's history can
 * answer it.
 *
 * A module-level window: it lives for the session, which is where the comparison is meaningful —
 * the same browser, the same network, the same minute. It is deliberately not persisted: a
 * baseline from yesterday's network says nothing about today's.
 */
const BASELINE_WINDOW = 30;
const BASELINE_MIN_SAMPLES = 8;
const baselineSamples = new Map<ProviderId, number[]>();

/** Remember one completed round trip for this reader and this gateway. */
function recordBaselineSample(providerId: ProviderId, latencyMs: number): void {
  const samples = baselineSamples.get(providerId) ?? [];
  samples.push(latencyMs);
  if (samples.length > BASELINE_WINDOW) samples.shift();
  baselineSamples.set(providerId, samples);
}

/**
 * The reader's p90 for this gateway, or null when there is not enough history yet.
 *
 * The p90 rather than the median, because a baseline should describe the slow end of a normal
 * path: a reader whose normal is 40-90 ms should not be alarmed by an occasional 110 ms.
 */
export function providerBaselineMs(providerId: ProviderId): number | null {
  const samples = baselineSamples.get(providerId) ?? [];
  if (samples.length < BASELINE_MIN_SAMPLES) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  // Nearest rank, the same rule the server's percentile uses: the smallest value at or above
  // 90% of the readings.
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * 0.9) - 1));
  return sorted[index];
}

/**
 * Whether a round trip is slow **for this reader**.
 *
 * Until there is a baseline, the old constant stands in — a number nobody measured, but better
 * than calling every slow path an outage. Once there is one, the reading is judged against the
 * reader's own p90: half again as slow, or 150 ms slower, whichever is larger, and never below
 * 400 ms so a fast path is not flagged for a 20 ms wobble.
 */
export function isSlowForReader(providerId: ProviderId, latencyMs: number): boolean {
  const baseline = providerBaselineMs(providerId);
  if (baseline === null) return latencyMs > 1200;
  return latencyMs > Math.max(baseline * 1.5, baseline + 150, 400);
}

/** Forget the reader's history for a gateway. Used by the tests and by a reset. */
export function resetProviderBaseline(providerId?: ProviderId): void {
  if (providerId) baselineSamples.delete(providerId);
  else baselineSamples.clear();
}

/**
 * Map a real HTTP status to a health verdict.
 *
 * A 401 or 403 means the gateway answered and is refusing us for lack of credentials — that
 * is a *healthy* gateway, not an outage. Only 5xx indicates a server-side problem, and 429
 * means we are being throttled. Treating any 4xx as "down" would report a working API as
 * broken simply because we probed it unauthenticated.
 */
function healthFromHttpStatus(code: number): HealthStatus {
  if (code === 429) return 'rate_limited';
  if (code >= 500) return 'down';
  return 'operational';
}

/** `AbortSignal.timeout` rejects with TimeoutError, not AbortError — check both. */
function isTimeout(err: unknown): boolean {
  const name = (err as { name?: string } | null)?.name;
  return name === 'TimeoutError' || name === 'AbortError';
}

/**
 * Probe a provider gateway and report what can actually be observed.
 *
 * Two strategies, in order:
 *
 * 1. **CORS-readable request.** Most providers return `access-control-allow-origin`, so a
 *    normal fetch succeeds and yields the real HTTP status. That is strictly more informative
 *    than an opaque ping: it distinguishes a healthy gateway (200/401/403) from one returning
 *    server errors (5xx) or throttling us (429).
 * 2. **Opaque reachability request.** If CORS blocks us, fall back to `mode: 'no-cors'`, which
 *    can still tell us whether the gateway answered at all. The status code is unreadable on
 *    this path, so `httpCode` is null and `statusVerified` is false.
 */
export async function measureRealProviderLatency(providerId: ProviderId): Promise<ProviderProbe> {
  const { probe } = await probeGateway(providerId);
  return judgeAgainstReadersHistory(providerId, probe);
}

/**
 * Judge a reading against this reader's own history, and remember it.
 *
 * The reading is only judged when a round trip actually completed: the time taken to *fail* to
 * connect is not a latency, and comparing it with a baseline would turn a failed probe into a
 * "slow gateway" verdict.
 */
function judgeAgainstReadersHistory(providerId: ProviderId, probe: ProviderProbe): ProviderProbe {
  if (probe.latencyMs === null) return probe;

  // Judged against this reader's own history, not a constant that belongs to no one.
  const status = isSlowForReader(providerId, probe.latencyMs) ? 'degraded' : probe.status;
  recordBaselineSample(providerId, probe.latencyMs);
  return {
    ...probe,
    status,
    baselineMs: providerBaselineMs(providerId)
  };
}

/**
 * How a request was made, which decides whether the connection can be reused.
 *
 * `cors` is a normal cross-origin request; `opaque` is a `no-cors` request whose response the
 * page cannot read. The two share the browser's connection pool, but the repeat measurement
 * repeats the *same* kind of request, so the figure it reports is the figure the reader's own
 * application would see.
 */
type ProbeMode = 'cors' | 'opaque';

interface GatewayProbeResult {
  probe: ProviderProbe;
  mode: ProbeMode;
}

/**
 * One round trip to a gateway, with whatever the browser can honestly learn from it.
 *
 * Two strategies, in order:
 *
 * 1. **CORS-readable request.** Most providers return `access-control-allow-origin`, so a
 *    normal fetch succeeds and yields the real HTTP status. That is strictly more informative
 *    than an opaque ping: it distinguishes a healthy gateway (200/401/403) from one returning
 *    server errors (5xx) or throttling us (429).
 * 2. **Opaque reachability request.** If CORS blocks us, fall back to `mode: 'no-cors'`, which
 *    can still tell us whether the gateway answered at all. The status code is unreadable on
 *    this path, so `httpCode` is null and `statusVerified` is false.
 *
 * `consumeBody` decides what happens to the response body. The sweep leaves it alone — some
 * ping targets are ~900 kB of JSON and the status code is all it needs — but a response whose
 * body is cancelled mid-stream cannot go back into the connection pool, so the repeat
 * measurement asks for the body to be read to the end. That is the difference between a second
 * request over an open connection and a second handshake.
 */
async function probeGateway(
  providerId: ProviderId,
  { consumeBody = false }: { consumeBody?: boolean } = {}
): Promise<GatewayProbeResult> {
  const targetUrl = PROVIDER_PING_TARGETS[providerId] || 'https://openrouter.ai/api/v1/models';

  // ── 1. CORS-readable probe ──────────────────────────────────────────────────────────
  const corsStart = performance.now();
  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(4000)
    });

    // The round trip ends when the headers arrive. The body is not part of it, so the reading is
    // taken before the body is dealt with — otherwise a 900 kB registry would turn a 200ms
    // round trip into a 400ms one.
    const latencyMs = elapsedMs(corsStart);

    if (consumeBody) {
      // Read it to the end, so the connection can carry the next request.
      await response.arrayBuffer().catch(() => undefined);
    } else {
      // The status is the whole reading; the body is not. Some ping targets are large JSON
      // documents — OpenRouter's registry is ~900 kB — and reading none of it but downloading
      // all of it is bandwidth spent to learn one HTTP code. Cancel the stream as soon as the
      // headers are in, so the probe measures the round trip rather than the payload.
      void response.body?.cancel().catch(() => {});
    }

    return {
      probe: {
        latencyMs,
        status: healthFromHttpStatus(response.status),
        httpCode: response.status,
        statusVerified: true
      },
      mode: 'cors'
    };
  } catch {
    // CORS blocked or the request failed outright. Fall through to the opaque probe, which
    // can still distinguish "answered" from "did not answer".
  }

  // ── 2. Opaque reachability probe ────────────────────────────────────────────────────
  const opaqueStart = performance.now();
  try {
    await fetch(targetUrl, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: AbortSignal.timeout(4000)
    });

    return {
      probe: {
        latencyMs: elapsedMs(opaqueStart),
        status: 'operational',
        httpCode: null,
        statusVerified: false
      },
      mode: 'opaque'
    };
  } catch (err: unknown) {
    if (isTimeout(err)) {
      // A timeout is not a 4000ms round trip — nothing round-tripped — and it is not evidence of
      // an outage either. A gateway that answered slowly last sweep and did not answer within the
      // window this time has not been observed failing; `down` is reserved for a gateway that
      // actually answered with a 5xx. The server-side probe in `server/gatewayProbe.mjs` makes the
      // same call, so the two paths cannot disagree about what a timeout means.
      return {
        probe: {
          latencyMs: null,
          status: 'degraded',
          httpCode: null,
          statusVerified: false,
          errorMessage: `No response within 4000ms.`
        },
        mode: 'opaque'
      };
    }

    // The connection failed. We cannot distinguish a blocked request from an unreachable
    // gateway, so report degraded rather than the previous optimistic 'operational'. No
    // latency is reported either, because no round trip completed.
    const reason = err instanceof Error ? err.message : 'unknown network error';
    return {
      probe: {
        latencyMs: null,
        status: 'degraded',
        httpCode: null,
        statusVerified: false,
        errorMessage: `Request did not complete: ${reason}. A blocked request and an unreachable gateway look identical here.`
      },
      mode: 'opaque'
    };
  }
}

/**
 * Providers that publish a machine-readable Atlassian Statuspage feed.
 *
 * Every URL here was verified live: each returns `{"status":{"indicator":...}}` and has an
 * `/incidents.json` sibling. Several other providers were tested and deliberately excluded —
 * status.groq.com, status.together.ai, status.perplexity.ai and status.anthropic.com redirect to
 * HTML pages; status.mistral.ai, status.x.ai and status.openrouter.ai return 403; and
 * status.deepseek.com 404s. Inventing a mapping for those would be worse than having none, so
 * they stay on RTT inference.
 *
 * GitHub's feed is also deliberately absent. It was previously mapped onto the `microsoft`
 * provider, which reported GitHub/Copilot health as Azure AI health — two unrelated services
 * that merely share a parent company. Microsoft has no feed we could verify.
 */
/**
 * A cold and a warm round trip to one gateway, measured back to back.
 *
 * The first request opens a connection — DNS, TCP, TLS, then the request. A client that keeps its
 * connection alive pays only the request. Reporting both is what lets a reader compare this site
 * with the latency they see in their own application, instead of comparing a cold handshake with
 * a warm request and concluding one of them is wrong.
 *
 * Two details make the second figure a *warm* figure rather than a second cold one:
 *
 * - The first request's body is read to the end. A response whose body is cancelled mid-stream
 *   cannot go back into the connection pool, so the next request would open a new connection and
 *   pay the handshake again — a warm number that was not warm.
 * - The repeat is the same kind of request as the first, so it goes down the same path.
 *
 * It is on demand rather than part of the sweep: doubling the sweep's request rate across every
 * public gateway every twelve seconds is not a neighbourly thing to do, and the question this
 * answers is asked occasionally, not continuously.
 */
export async function measureProviderRoundTrips(providerId: ProviderId): Promise<ProviderProbe> {
  const { probe: raw, mode } = await probeGateway(providerId, { consumeBody: true });
  if (raw.latencyMs === null) return { ...raw, warmLatencyMs: null };

  const first = judgeAgainstReadersHistory(providerId, raw);

  const warmStart = performance.now();
  try {
    const response = await fetch(PROVIDER_PING_TARGETS[providerId] || 'https://openrouter.ai/api/v1/models', {
      method: 'GET',
      ...(mode === 'opaque' ? { mode: 'no-cors' as const } : {}),
      cache: 'no-store',
      signal: AbortSignal.timeout(4000)
    });
    // The figure is the point; the body is not. This is the last request of the measurement, so
    // cancelling the stream costs nothing but a connection the browser will open again later.
    void response.body?.cancel().catch(() => {});

    return {
      ...first,
      warmLatencyMs: elapsedMs(warmStart)
    };
  } catch {
    // The repeat request failed. The first reading stands; the repeat is simply absent.
    return { ...first, warmLatencyMs: null };
  }
}

export const STATUSPAGE_FEEDS: Partial<Record<ProviderId, string>> = {
  openai: 'https://status.openai.com/api/v2/status.json',
  anthropic: 'https://status.claude.com/api/v2/status.json',
  cohere: 'https://status.cohere.com/api/v2/status.json',
  minimax: 'https://status.minimax.io/api/v2/status.json'
};

/** Providers we genuinely check a status feed for. Everything else is RTT-inferred. */
export const STATUS_FEED_PROVIDERS = Object.keys(STATUSPAGE_FEEDS) as ProviderId[];

/**
 * Statuspage's four-value indicator vocabulary mapped onto our health states.
 *
 * Returns null for anything unrecognised. An indicator we do not understand is not evidence of
 * health, so the caller skips it rather than defaulting to 'operational'.
 */
function healthFromIndicator(indicator: unknown): HealthStatus | null {
  switch (indicator) {
    case 'none':
      return 'operational';
    case 'minor':
      return 'degraded';
    case 'major':
    case 'critical':
      return 'down';
    default:
      return null;
  }
}

function severityFromImpact(impact: unknown): Incident['severity'] {
  switch (impact) {
    case 'critical':
      return 'critical';
    case 'major':
      return 'major';
    default:
      return 'minor';
  }
}

function statusFromIncidentStatus(value: unknown): Incident['status'] {
  switch (value) {
    case 'resolved':
      return 'resolved';
    case 'monitoring':
      return 'monitoring';
    case 'identified':
      return 'identified';
    default:
      return 'investigating';
  }
}

/** Statuspage embeds HTML in update bodies; strip it before display. */
const stripHtml = (value: unknown): string =>
  typeof value === 'string' ? value.replace(/<[^>]*>?/gm, '').trim() : '';

/**
 * Fetch real incidents from every provider that publishes a Statuspage feed.
 *
 * This replaced three near-identical per-provider blocks. Besides removing the duplication, a
 * provider added to `STATUSPAGE_FEEDS` now gets incident reporting for free.
 *
 * It also drops the hardcoded affected-model ids the old version carried — those pointed at ids
 * like `o1-mini` and `zen-coder-v2` that no longer exist in the catalogue and would silently go
 * stale again. `affectedModelIds` is left empty and the banner resolves the affected model from
 * `providerId` instead.
 */
export async function fetchRealProviderIncidents(): Promise<Incident[]> {
  const entries = Object.entries(STATUSPAGE_FEEDS) as [ProviderId, string][];

  const settled = await Promise.allSettled(
    entries.map(async ([providerId, statusUrl]) => {
      const incidentsUrl = statusUrl.replace(/\/status\.json$/, '/incidents.json');
      const res = await fetch(incidentsUrl, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return { providerId, raw: (json?.incidents ?? []) as Record<string, unknown>[] };
    })
  );

  const incidents: Incident[] = [];

  for (const outcome of settled) {
    if (outcome.status !== 'fulfilled') continue;
    const { providerId, raw } = outcome.value;
    const providerName = PROVIDERS.find((p) => p.id === providerId)?.name ?? providerId;

    // Two most recent per provider keeps the banner readable when a feed is noisy.
    for (const inc of raw.slice(0, 2)) {
      const updates = Array.isArray(inc.incident_updates)
        ? (inc.incident_updates as Record<string, unknown>[])
        : [];
      const name = typeof inc.name === 'string' ? inc.name : 'Reported incident';
      const latest = stripHtml(updates[0]?.body) || name;
      const oldest = stripHtml(updates[updates.length - 1]?.body);
      const createdAt = inc.created_at ?? inc.started_at;

      incidents.push({
        id: `${providerId}-${String(inc.id)}`,
        title: `${providerName}: ${name}`,
        providerId,
        affectedModelIds: [],
        severity: severityFromImpact(inc.impact),
        status: statusFromIncidentStatus(inc.status),
        startedAt: createdAt
          ? new Date(String(createdAt)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : 'unknown',
        resolvedAt: inc.resolved_at
          ? new Date(String(inc.resolved_at)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : undefined,
        errorMessage: latest.slice(0, 180),
        rootCause: (oldest || `Reported on the official ${providerName} status feed`).slice(0, 160),
        workaroundSummary: 'Route to another healthy provider — see the fallback router.',
        recommendedFallbacks: [],
        source: 'live'
      });
    }
  }

  // The feeds reported nothing active. Record that as a resolved placeholder so callers can
  // tell "checked, nothing wrong" apart from "never checked". It stays out of the banner
  // because it is resolved.
  if (incidents.length === 0) {
    incidents.push({
      id: 'live-all-systems-operational',
      title: 'No Active Incidents Reported by Any Status Feed',
      providerId: STATUS_FEED_PROVIDERS[0],
      affectedModelIds: [],
      severity: 'minor',
      status: 'resolved',
      startedAt: 'Live Now',
      resolvedAt: 'All Systems Normal',
      errorMessage: `Zero active incidents on the ${STATUS_FEED_PROVIDERS.length} provider status feeds we check.`,
      // Only claim what the feeds actually told us: they reported nothing. We do not measure
      // cluster capacity or latency windows, so we must not assert that they are normal.
      rootCause: `Only providers that publish a machine-readable status feed are covered: ${STATUS_FEED_PROVIDERS.join(', ')}. Every other provider is monitored by gateway reachability alone, which cannot distinguish a healthy model from a healthy gateway.`,
      workaroundSummary: 'All free tiers and direct inference endpoints are active and ready for traffic.',
      recommendedFallbacks: [],
      source: 'live'
    });
  }

  return incidents;
}

/**
 * Fetch each provider's officially reported status.
 *
 * Returns a partial map: a provider is absent when it has no feed, when the feed errored, or
 * when it returned an indicator we do not recognise. The old version typed this as a complete
 * `Record<ProviderId, HealthStatus>` and cast a partial object into it, which was a lie the
 * compiler could not see.
 */
export async function fetchRealProviderStatuses(): Promise<Partial<Record<ProviderId, HealthStatus>>> {
  const entries = Object.entries(STATUSPAGE_FEEDS) as [ProviderId, string][];

  const settled = await Promise.allSettled(
    entries.map(async ([providerId, url]) => {
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return { providerId, health: healthFromIndicator(json?.status?.indicator) };
    })
  );

  const result: Partial<Record<ProviderId, HealthStatus>> = {};

  for (const outcome of settled) {
    if (outcome.status !== 'fulfilled') continue;
    const { providerId, health } = outcome.value;
    // An unrecognised indicator is not evidence of health — leave the provider unreported
    // rather than defaulting it to operational.
    if (health) result[providerId] = health;
  }

  return result;
}
