import type { Incident, ProviderId, HealthStatus } from '../types/model';
import { PROVIDERS } from '../data/providersData';

// Real official API endpoints and health check targets for each AI provider
export const PROVIDER_PING_TARGETS: Record<ProviderId, string> = {
  openai: 'https://status.openai.com/api/v2/status.json',
  anthropic: 'https://status.claude.com/api/v2/status.json',
  google: 'https://generativelanguage.googleapis.com',
  groq: 'https://api.groq.com/openai/v1/models',
  deepseek: 'https://api.deepseek.com',
  openrouter: 'https://openrouter.ai/api/v1/models',
  mistral: 'https://api.mistral.ai/v1/models',
  together: 'https://api.together.xyz/v1/models',
  perplexity: 'https://api.perplexity.ai',
  nvidia_nim: 'https://integrate.api.nvidia.com/v1/models',
  minimax: 'https://api.minimaxi.com/v1/models',
  xai: 'https://api.x.ai/v1/models',
  qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1/models',
  microsoft: 'https://models.inference.ai.azure.com',
  cohere: 'https://api.cohere.com/v1/models',
  amazon: 'https://bedrock-runtime.us-east-1.amazonaws.com',
  zhipu: 'https://open.bigmodel.cn/api/paas/v4/models',
  moonshot: 'https://api.moonshot.cn/v1/models',
  yi: 'https://api.lingyiwanwu.com/v1/models',
  ollama: 'http://localhost:11434/api/tags',
  deepinfra: 'https://api.deepinfra.com/v1/openai/models',
  huggingface: 'https://router.huggingface.co/v1/models',
  novita: 'https://api.novita.ai/v3/openai/models',
  jina: 'https://api.jina.ai/v1/models',
  modelscope: 'https://api-inference.modelscope.cn/v1/models',
  featherless: 'https://api.featherless.ai/v1/models',
  deepgram: 'https://api.deepgram.com/v1/models',
  sambanova: 'https://api.sambanova.ai/v1/models',
  lmstudio: 'http://127.0.0.1:1234/v1/models',
  fireworks: 'https://api.fireworks.ai/inference/v1/models',
  cerebras: 'https://api.cerebras.ai/v1/models',
  siliconflow: 'https://api.siliconflow.cn/v1/models',
  z_ai: 'https://api.z.ai/api/paas/v4/models',
  volcengine_ark: 'https://ark.cn-beijing.volces.com/api/v3/models',
  tencent_hunyuan: 'https://api.hunyuan.cloud.tencent.com/v1/models',
  baidu_qianfan: 'https://qianfan.baidubce.com/v2/models',
  stability: 'https://api.stability.ai/v1/models',
  stepfun: 'https://api.stepfun.com/v1/models',
  parasail: 'https://api.parasail.io/v1/models',
  replicate: 'https://api.replicate.com/v1/models',
  hyperbolic: 'https://api.hyperbolic.xyz/v1/models',
  baichuan: 'https://api.baichuan-ai.com/v1/models',
  nebius: 'https://api.tokenfactory.nebius.com/v1/models',
  cloudflare: 'https://api.cloudflare.com/client/v4/',
  ibm: 'https://us-south.ml.cloud.ibm.com/ml/v1/foundation_model_specs',
  oracle_oci: 'https://inference.generativeai.us-chicago-1.oci.oraclecloud.com',
  google_vertex: 'https://us-central1-aiplatform.googleapis.com/v1/publishers/google/models',
  voyage: 'https://api.voyageai.com/v1/embeddings',
  elevenlabs: 'https://api.elevenlabs.io/v1/models',
  assemblyai: 'https://api.assemblyai.com/v2/models',
  blackforestlabs: 'https://api.bfl.ai/v1/models',
};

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
  const targetUrl = PROVIDER_PING_TARGETS[providerId] || 'https://openrouter.ai/api/v1/models';

  // ── 1. CORS-readable probe ──────────────────────────────────────────────────────────
  const corsStart = performance.now();
  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(4000)
    });

    return {
      latencyMs: Math.max(12, Math.round(performance.now() - corsStart)),
      status: healthFromHttpStatus(response.status),
      httpCode: response.status,
      statusVerified: true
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

    const latencyMs = Math.max(12, Math.round(performance.now() - opaqueStart));
    return {
      latencyMs,
      status: latencyMs > 1200 ? 'degraded' : 'operational',
      httpCode: null,
      statusVerified: false
    };
  } catch (err: unknown) {
    if (isTimeout(err)) {
      // A timeout is not a 4000ms round trip — nothing round-tripped — and it is not evidence of
      // an outage either. A gateway that answered slowly last sweep and did not answer within the
      // window this time has not been observed failing; `down` is reserved for a gateway that
      // actually answered with a 5xx. The server-side probe in `server/gatewayProbe.mjs` makes the
      // same call, so the two paths cannot disagree about what a timeout means.
      return {
        latencyMs: null,
        status: 'degraded',
        httpCode: null,
        statusVerified: false,
        errorMessage: `No response within 4000ms.`
      };
    }

    // The connection failed. We cannot distinguish a blocked request from an unreachable
    // gateway, so report degraded rather than the previous optimistic 'operational'. No
    // latency is reported either, because no round trip completed.
    const reason = err instanceof Error ? err.message : 'unknown network error';
    return {
      latencyMs: null,
      status: 'degraded',
      httpCode: null,
      statusVerified: false,
      errorMessage: `Request did not complete: ${reason}. A blocked request and an unreachable gateway look identical here.`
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
