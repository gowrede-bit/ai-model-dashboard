import type { AIModel, InferenceSample, ProviderId } from '../types/model';
import type { ProviderProbe } from './providerStatusService';
import type { MeasurementOutcome } from './inferenceProbe';
import { PROVIDER_MODELS_URLS } from './modelIdResolver';
import { servingProviderId } from './apiProber';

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
}

const UNAVAILABLE: LocalServiceInfo = { available: false, envKeyProviders: [] };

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
        const json = (await response.json()) as { service?: unknown; envKeyProviders?: unknown };
        if (json?.service !== 'modelpulse-local-measurement') return UNAVAILABLE;
        return {
          available: true,
          envKeyProviders: Array.isArray(json.envKeyProviders)
            ? (json.envKeyProviders.filter((id) => typeof id === 'string') as ProviderId[])
            : []
        };
      })
      .catch(() => UNAVAILABLE);
  }
  return cachedHealth;
}

/** Sweep every gateway server-side. Returns null when the service is not available. */
export async function probeProvidersViaService(
  targets: Partial<Record<ProviderId, string>>
): Promise<Partial<Record<ProviderId, ProviderProbe>> | null> {
  const { available } = await detectLocalService();
  if (!available) return null;

  try {
    const response = await fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ targets }),
      signal: AbortSignal.timeout(TELEMETRY_TIMEOUT_MS)
    });
    if (!response.ok) return null;

    const json = (await response.json()) as {
      ok?: boolean;
      probes?: Record<string, Partial<ProviderProbe>>;
    };
    if (!json?.ok || !json.probes) return null;

    const probes: Partial<Record<ProviderId, ProviderProbe>> = {};
    for (const [providerId, probe] of Object.entries(json.probes)) {
      probes[providerId as ProviderId] = {
        latencyMs: typeof probe.latencyMs === 'number' ? probe.latencyMs : null,
        status: probe.status ?? 'degraded',
        httpCode: typeof probe.httpCode === 'number' ? probe.httpCode : null,
        statusVerified: probe.statusVerified === true,
        errorMessage: typeof probe.errorMessage === 'string' ? probe.errorMessage : undefined
      };
    }
    return probes;
  } catch {
    return null;
  }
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
            typeof json.sample.upstreamModelId === 'string' ? json.sample.upstreamModelId : undefined
        }
      };
    }

    const kind = json?.kind;
    if (kind === 'no-key' || kind === 'unsupported' || kind === 'failed') {
      return { kind, reason: json?.reason ?? 'The measurement service could not measure this model.' };
    }

    // An unrecognised shape is not something to guess at; fall back to the browser path.
    return null;
  } catch {
    return null;
  }
}
