/**
 * Opt-in community measurements.
 *
 * The switch is off until the reader turns it on, and it lives in this browser. A sample carries
 * the model, the provider, the numbers and a coarse region — never a prompt, a key, an account, or
 * an IP. Do Not Track and Global Privacy Control stop the send even when the switch is on.
 */
import { apiFetch } from './authClient';

const OPT_IN_KEY = 'modelpulse_community_opt_in';

export function communityOptIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(OPT_IN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setCommunityOptIn(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) window.localStorage.setItem(OPT_IN_KEY, '1');
    else window.localStorage.removeItem(OPT_IN_KEY);
  } catch {
    // Storage blocked; the switch simply does not persist.
  }
}

function doNotTrack(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    navigator.doNotTrack === '1' ||
    (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

export interface CommunityAggregate {
  sufficient: boolean;
  sampleCount: number;
  requiredSamples: number;
  ttft?: { p50: number | null; p95: number | null };
  tokensPerSec?: { p50: number | null; p10: number | null };
}

export async function submitCommunitySample(sample: {
  modelId: string;
  providerId?: string | null;
  ttftMs?: number | null;
  tokensPerSec?: number | null;
  latencyMs?: number | null;
}): Promise<boolean> {
  if (!communityOptIn() || doNotTrack()) return false;
  const region =
    typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone ?? null : null;
  try {
    const response = await fetch('/measurements-api/sample', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...sample, region, consent: true }),
      keepalive: true
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function fetchCommunityAggregate(modelId: string): Promise<CommunityAggregate | null> {
  try {
    const payload = await apiFetch<Record<string, unknown>>(
      `/api/v1/community/${encodeURIComponent(modelId)}`
    );
    return payload.aggregate as CommunityAggregate;
  } catch {
    return null;
  }
}
