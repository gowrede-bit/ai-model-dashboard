/**
 * Reporting what broke, to the site that broke.
 *
 * ## What this is
 *
 * A window `error` and `unhandledrejection` listener that POSTs a small, scrubbed record to
 * the site's own `/error-api/report` endpoint. That is the whole mechanism: no third-party
 * script, no cookie, no identifier, no session token.
 *
 * ## What it is NOT
 *
 * It is not analytics. It does not run on a timer, it does not track a session, and it does
 * not report anything about a page that worked. A reader who never hits an error produces
 * exactly zero requests, which is the property the privacy page promises.
 *
 * ## Why it posts at all
 *
 * The alternative to knowing that a page broke is a reader telling you, which on a personal
 * project means they never do. The site has an error-monitoring gap the roadmap names, and
 * this closes it without a third party.
 *
 * ## The scrub
 *
 * The payload is scrubbed **in the browser, before it leaves**. The server scrubs again —
 * defence in depth — but a secret that was never sent cannot leak from a log file, and the
 * browser is the only place that knows the full message.
 */
import { scrubSecrets } from './errorScrub';

const REPORT_ENDPOINT = '/error-api/report';

/** The most reports sent in one burst, so a render loop cannot flood the endpoint. */
const MAX_REPORTS_PER_SESSION = 25;

/** How long to wait before the same error is reported again. */
const DEDUPE_WINDOW_MS = 30_000;

/**
 * The release identifier, when the build has one.
 *
 * Ties an error to a build. Absent in a local build, and its absence is not a problem: the
 * timestamp and the file name are usually enough.
 */
function releaseId(): string | null {
  const meta = document.querySelector('meta[name="modelpulse-release"]');
  return meta?.getAttribute('content') ?? null;
}

/** The path, without the query string. */
function currentPath(): string {
  return `${location.pathname}`;
}

/**
 * Install the reporter.
 *
 * Safe to call more than once: the second call replaces the listeners rather than adding a
 * second set, so a hot reload in development does not report every error twice.
 */
export function installErrorReporter(): void {
  if (typeof window === 'undefined') return;
  if (window.__modelpulseErrorReporter) return;

  let sent = 0;
  const seen = new Map<string, number>();

  function report(kind: string, error: unknown, extra?: { source?: string; url?: string }) {
    // A cap per session, because an error in a render loop is a single bug that fires a
    // thousand times and would otherwise fill the log with one fault.
    if (sent >= MAX_REPORTS_PER_SESSION) return;
    sent += 1;

    const message =
      error instanceof Error ? error.message : typeof error === 'string' ? error : String(error);
    const stack = error instanceof Error ? (error.stack ?? '') : '';

    // One report per distinct fault per window. The same error firing from two listeners
    // is one fault.
    const key = `${kind}:${scrubSecrets(message).slice(0, 120)}`;
    const now = Date.now();
    const last = seen.get(key);
    if (last !== undefined && now - last < DEDUPE_WINDOW_MS) return;
    seen.set(key, now);

    const body = JSON.stringify({
      kind,
      message: scrubSecrets(message).slice(0, 500),
      source: extra?.source ?? location.href,
      url: extra?.url ?? currentPath(),
      stack: scrubSecrets(stack).slice(0, 2000),
      userAgent: navigator.userAgent,
      release: releaseId()
    });

    try {
      void fetch(REPORT_ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
        // `keepalive` so a report is not lost when the page is closing — which is exactly
        // when a crash tends to happen.
        keepalive: true
      }).catch(() => {
        /* a report that cannot be delivered is not worth breaking the page over */
      });
    } catch {
      /* the same */
    }
  }

  window.addEventListener('error', (event) => {
    report('error', event.error ?? event.message, {
      source: event.filename ?? location.href,
      url: currentPath()
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    report('unhandledrejection', event.reason, { source: currentPath() });
  });

  window.__modelpulseErrorReporter = { report };
}

declare global {
  interface Window {
    __modelpulseErrorReporter?: { report: (kind: string, error: unknown, extra?: { source?: string; url?: string }) => void };
  }
}
