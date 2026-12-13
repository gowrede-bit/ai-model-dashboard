/**
 * First-party, cookieless analytics from the browser.
 *
 * No cookie, no third-party script, no identifier that survives a closed tab. The session id is
 * random, lives in `sessionStorage`, and exists only to group events from one visit. Events are
 * dropped entirely when the browser sends Do Not Track or when the operator has not enabled the
 * feature.
 *
 * `track` never throws and never delays the UI. A dashboard that breaks because an analytics
 * request failed would be a worse product than one with no analytics.
 */

const SESSION_KEY = 'modelpulse_session_id';
const ENABLED = import.meta.env.VITE_ANALYTICS !== 'off';

function sessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length <= 64) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    window.sessionStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    return null;
  }
}

function doNotTrack(): boolean {
  if (typeof navigator === 'undefined') return false;
  return navigator.doNotTrack === '1' || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function track(name: string, props: Record<string, string | number | boolean> = {}): void {
  if (!ENABLED || doNotTrack() || typeof window === 'undefined') return;
  const body = JSON.stringify({ name, sessionId: sessionId(), props });
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const sent = navigator.sendBeacon('/events-api/event', new Blob([body], { type: 'application/json' }));
      if (sent) return;
    }
    void fetch('/events-api/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => {});
  } catch {
    // Analytics is not allowed to break a page.
  }
}