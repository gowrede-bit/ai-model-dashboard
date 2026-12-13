/**
 * Live provider status for the CLI and the MCP server.
 *
 * The catalogue snapshot is bundled and always available; the live half is the site's job. This
 * helper makes the one network call both surfaces share, and it returns a reason rather than a
 * fabricated state when the call fails.
 */
export const DEFAULT_SITE = 'https://aimodeldashboard.com';

export async function fetchLiveStatus(site = DEFAULT_SITE) {
  try {
    const response = await fetch(`${String(site).replace(/\/+$/, '')}/data/status.json?days=1`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(6000)
    });
    if (!response.ok) return { ok: false, error: `HTTP ${response.status}` };
    const payload = await response.json();
    const statusByProvider = {};
    const details = {};
    for (const provider of payload.providers ?? []) {
      if (!provider?.id) continue;
      if (provider?.current?.status) statusByProvider[provider.id] = provider.current.status;
      details[provider.id] = provider?.current ?? null;
    }
    return { ok: true, statusByProvider, details, recordingSince: payload.recordingSince ?? null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
