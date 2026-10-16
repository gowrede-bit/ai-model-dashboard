import type { AIModel, InferenceSample, ProviderId } from '../types/model';
import type { ProviderProbe } from './providerStatusService';
import type { MeasurementOutcome } from './inferenceProbe';
import { PROVIDER_MODELS_URLS } from './modelIdResolver';
import { servingProviderId } from './apiProber';
import { parseKeyRateLimit } from './keyRateLimit';

/**
 * Client for the local measurement service.
 *
 * Everything here is written to **degrade to `null`**, never to throw. The dashboard has to keep
 * working as a purely client-side app — opened as a static build, inside an embedded webview, or
 * on a machine where the service was never started — so every call answers "the service is not
 * here" and the caller falls back to the in-browser path it already had.
 *
 * What the service buys when it *is* present:
 *  - Gateway RTT that no longer depends on a gateway sending CORS headers, or on the viewing
 *    context permitting outbound requests at all.
 *  - Real inference measurement for providers the browser cannot read a response from — NVIDIA
 *    NIM being the concrete case.
 *  - Keys held in `.env` instead of `localStorage`, for hands-free measurement.
 *  - The machine key vault (`keyVault.ts`), so a key saved in one browser is present in every
 *    other browser on this laptop.
 */

/** Kept short: a missing service should cost a moment, not a stall on first paint. */
const HEALTH_TIMEOUT_MS = 1500;
/**
 * Generous, because a server-side sweep is **sequential**.
 *
 * It used to fire every gateway at once and finish in under a second, so 15s was ample. Probing
 * one at a time is what makes the readings real — see `probeGateways` — and a sweep of ~20
 * gateways now takes ~12s, with a timing-out gateway adding up to 16s on its own. A short timeout
 * here would abandon the service mid-sweep and silently fall back to the browser path, which would
 * then run a second, equally slow sweep.
 */
const TELEMETRY_TIMEOUT_MS = 60000;
const MEASURE_TIMEOUT_MS = 45000;

export interface LocalServiceInfo {
  available: boolean;
  /** Providers with a key in `.env`. Names only — the key itself never leaves the server. */
  envKeyProviders: ProviderId[];
  /**
   * Providers with a key in the machine vault. Names only, and separate from `.env` on purpose:
   * "I wrote this into a file by hand" and "the app saved this on this machine" are different
   * facts, and the header says which.
   */
  vaultKeyProviders: ProviderId[];
}

const UNAVAILABLE: LocalServiceInfo = { available: false, envKeyProviders: [], vaultKeyProviders: [] };

let cachedHealth: Promise<LocalServiceInfo> | null = null;

/** Test hook — the cache would otherwise leak between cases. */
export function resetLocalServiceCache(): void {
  cachedHealth = null;
}

/**
 * Is the service running? Cached for the session.
 *
 * The service is started and stopped with the dev/serve process, so re-probing on every sweep
 * would only add a round trip. The health check also identifies itself by name, so a dev server
 * that happens to answer `/api/health` with something else is not mistaken for ours.
 */
export function detectLocalService(): Promise<LocalServiceInfo> {
  if (!cachedHealth) {
    cachedHealth = fetch('/api/health', { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) })
      .then(async (response) => {
        if (!response.ok) return UNAVAILABLE;
        const json = (await response.json()) as {
          service?: unknown;
          envKeyProviders?: unknown;
          vaultKeyProviders?: unknown;
        };
        if (json?.service !== 'modelpulse-local-measurement') return UNAVAILABLE;

        const providerIds = (value: unknown): ProviderId[] =>
          Array.isArray(value) ? (value.filter((id) => typeof id === 'string') as ProviderId[]) : [];

        return {
          available: true,
          envKeyProviders: providerIds(json.envKeyProviders),
          vaultKeyProviders: providerIds(json.vaultKeyProviders)
        };
      })
      .catch(() => UNAVAILABLE);
  }
  return cachedHealth;
}

/**
 * Normalise one probe from the service into the client shape.
 *
 * Shared by the batched and the streamed path so the two cannot drift apart about what a missing
 * field means. `latencyMs` is only accepted when it is a number: a null stays null, because null
 * is the honest answer for "no round trip completed" and a defaulted 0 would draw a fabricated
 * instant reading on the chart.
 */
function normaliseProbe(raw: Partial<ProviderProbe> | null | undefined): ProviderProbe {
  return {
    latencyMs: typeof raw?.latencyMs === 'number' ? raw.latencyMs : null,
    status: raw?.status ?? 'degraded',
    httpCode: typeof raw?.httpCode === 'number' ? raw.httpCode : null,
    statusVerified: raw?.statusVerified === true,
    errorMessage: typeof raw?.errorMessage === 'string' ? raw.errorMessage : undefined
  };
}

/**
 * Publish every probe from a single buffered `{ ok, probes }` body.
 *
 * The fallback shape for a service that did not stream. It used to be its own exported entry
 * point; folding it in here means there is exactly one client path to the sweep endpoint, so the
 * two cannot disagree about payload mapping — and a caller can never accidentally run the sweep
 * twice by asking for a stream and then asking for a batch.
 */
async function publishBufferedProbes(
  response: Response,
  onProbe: (providerId: ProviderId, probe: ProviderProbe) => void
): Promise<boolean> {
  try {
    const json = (await response.json()) as {
      ok?: boolean;
      probes?: Record<string, Partial<ProviderProbe>>;
    };
    if (!json?.ok || !json.probes) return false;

    for (const [providerId, probe] of Object.entries(json.probes)) {
      onProbe(providerId as ProviderId, normaliseProbe(probe));
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Sweep every gateway server-side, handing each reading over the moment it lands.
 *
 * The sweep is sequential on purpose — ~12s for ~20 gateways — because concurrent probes contend
 * for one outbound path and collapse every gateway onto the same number. What the caller does not
 * have to accept is waiting for the *last* gateway to see the *first*: the service streams one
 * NDJSON line per gateway, so a gateway that answered in ~130ms is on screen in ~130ms instead of
 * after the full ~12s. The probes, their order, and their values are identical to a batched call;
 * only the delivery is earlier.
 *
 * Returns `false` when the service is absent or the payload was unusable, so the caller falls back
 * to the in-browser sweep. This can only ever be an optimisation.
 */
export async function streamProvidersViaService(
  targets: Partial<Record<ProviderId, string>>,
  onProbe: (providerId: ProviderId, probe: ProviderProbe) => void
): Promise<boolean> {
  const { available } = await detectLocalService();
  if (!available) return false;

  let response: Response;
  try {
    response = await fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/x-ndjson' },
      body: JSON.stringify({ targets }),
      signal: AbortSignal.timeout(TELEMETRY_TIMEOUT_MS)
    });
  } catch {
    return false;
  }

  if (!response.ok) return false;

  // The service answered with a single body rather than a stream — an older build, or something
  // buffering the response. Every reading is still there; take it rather than re-probing.
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('ndjson') || !response.body) {
    return publishBufferedProbes(response, onProbe);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let applied = false;
  let sawServerMessage = false;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let newline = buffer.indexOf('\n');
      while (newline !== -1) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf('\n');
        if (line === '') continue;

        let message: unknown;
        try {
          message = JSON.parse(line);
        } catch {
          // Only reachable if the stream ended mid-write. Skip the fragment rather than
          // abandoning the readings that did arrive intact.
          continue;
        }

        sawServerMessage = true;

        const probe = (message as { probe?: unknown } | null)?.probe;
        if (!probe || typeof probe !== 'object') continue;

        const providerId = (probe as { providerId?: unknown }).providerId;
        if (typeof providerId !== 'string') continue;

        onProbe(providerId as ProviderId, normaliseProbe(probe as Partial<ProviderProbe>));
        applied = true;
      }
    }
  } catch {
    // A dropped stream is not a failed sweep: whatever was delivered has already been applied,
    // and re-running the sweep would measure the gateways a second time for no reason.
    return applied;
  }

  // Nothing at all came back — not even the opening line. Treat that as "no usable stream" so the
  // caller falls back, rather than reporting a successful sweep that produced no readings.
  return sawServerMessage;
}

/**
 * Measure one model with a real streaming call made by the service.
 *
 * `apiKey` may be empty — the server falls back to `.env`, which is what makes measurement work
 * without the key ever entering the browser.
 */
export async function measureModelViaService(
  model: AIModel,
  apiKey: string
): Promise<MeasurementOutcome | null> {
  const { available } = await detectLocalService();
  if (!available) return null;

  try {
    const response = await fetch('/api/measure', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        apiKey: apiKey.trim() === '' ? undefined : apiKey,
        // The serving provider's list, so the id is matched in the id space the endpoint will
        // actually receive. See `servingProviderId`.
        modelsUrl: PROVIDER_MODELS_URLS[servingProviderId(model)],
        model: {
          id: model.id,
          shortName: model.shortName,
          providerId: model.providerId,
          gatewayId: model.gatewayId,
          providerName: model.providerName,
          endpointUrl: model.endpointUrl,
          apiFormat: model.apiFormat,
          upstreamModelId: model.upstreamModelId,
          outputPerMillion: model.pricing.outputPerMillion
        }
      }),
      signal: AbortSignal.timeout(MEASURE_TIMEOUT_MS)
    });
    if (!response.ok) return null;

    const json = (await response.json()) as {
      ok?: boolean;
      kind?: string;
      reason?: string;
      rateLimit?: unknown;
      sample?: Partial<InferenceSample>;
    };

    if (json?.ok && json.sample && typeof json.sample.ttftMs === 'number') {
      return {
        kind: 'measured',
        sample: {
          at: typeof json.sample.at === 'string' ? json.sample.at : new Date().toISOString(),
          ttftMs: json.sample.ttftMs,
          totalMs: typeof json.sample.totalMs === 'number' ? json.sample.totalMs : json.sample.ttftMs,
          outputTokens: typeof json.sample.outputTokens === 'number' ? json.sample.outputTokens : 0,
          tokensEstimated: json.sample.tokensEstimated === true,
          // Null is meaningful here: the provider delivered the completion in one burst, so no
          // decode window existed to measure a rate over.
          tokensPerSec: typeof json.sample.tokensPerSec === 'number' ? json.sample.tokensPerSec : null,
          decodeWindowMs:
            typeof json.sample.decodeWindowMs === 'number' ? json.sample.decodeWindowMs : undefined,
          costUsd: typeof json.sample.costUsd === 'number' ? json.sample.costUsd : null,
          modelId: typeof json.sample.modelId === 'string' ? json.sample.modelId : model.id,
          upstreamModelId:
            typeof json.sample.upstreamModelId === 'string' ? json.sample.upstreamModelId : undefined,
          // Omitted by the service whenever the provider published no rate-limit headers, which is
          // the common case. The sanitizer keeps that distinction instead of inventing a reading.
          rateLimit: parseKeyRateLimit(json.sample.rateLimit)
        }
      };
    }

    const kind = json?.kind;
    if (kind === 'no-key' || kind === 'unsupported' || kind === 'failed') {
      const reason = json?.reason ?? 'The measurement service could not measure this model.';
      // A refusal still carries the headers when the provider sends them, and a 429 is the moment
      // the remaining quota is worth the most. It rides on the failure rather than being dropped.
      if (kind === 'failed') return { kind, reason, rateLimit: parseKeyRateLimit(json.rateLimit) };
      return { kind, reason };
    }

    // An unrecognised shape is not something to guess at; fall back to the browser path.
    return null;
  } catch {
    return null;
  }
}
