/**
 * Server-side gateway probing.
 *
 * The in-browser probe in `src/services/providerStatusService.ts` is a correct implementation of
 * a fragile idea: it can only report what a *browser* is allowed to observe. Two things get in
 * the way, and neither has anything to do with the provider being up:
 *
 *  - **CORS.** A gateway that answers perfectly but omits `Access-Control-Allow-Origin` is
 *    unreadable from a page, so its status code is invisible and the reading falls back to a
 *    blind `no-cors` ping. That path cannot distinguish "healthy" from "answering 500".
 *  - **The viewing context.** A page inside an embedded webview, behind an extension, or under a
 *    restrictive CSP can have every outbound request blocked. The probe then fails for all
 *    providers at once, which renders as every card reading "Degraded" with an empty chart —
 *    indistinguishable from a real global outage.
 *
 * Running the same probe in Node removes both. There is no origin, so there is no CORS; and the
 * process is the user's own machine, so if the terminal can reach a gateway, the probe can too.
 *
 * What has *not* changed is the honesty contract. A failed request still reports `latencyMs: null`
 * — the time taken to fail is not a round trip — and `statusVerified` is only true when a real
 * HTTP status was read.
 *
 * ## Two figures, because there are two questions
 *
 * A probe reports the **first** request and the **repeat** over the connection it opened. The
 * first pays for DNS, TCP and TLS; the repeat pays only for the request, which is what an
 * application in steady state sees. Publishing only the first made every provider look far
 * slower than it is to a reader whose own client keeps its connections open, so both are
 * recorded and the page says which is which.
 */

/**
 * Per-gateway ceiling.
 *
 * Long enough for a slow transatlantic round trip — Qwen's gateway genuinely takes ~2.8s — and
 * short enough that one dead gateway cannot stall the sweep for long. The cost is higher than it
 * looks now that the sweep is sequential: a gateway that times out is retried once, so it adds up
 * to 16s to the sweep rather than 16s to a single parallel batch. That is the price of measuring
 * the gateway instead of the queue; see `probeGateways`.
 */
export const PROBE_TIMEOUT_MS = 8000;

/**
 * Map a real HTTP status to a health verdict.
 *
 * Mirrors `healthFromHttpStatus` in the client. A 401/403 means the gateway answered and is
 * refusing us for lack of credentials — a healthy gateway, not an outage. Only 5xx is a
 * server-side fault, and 429 means we are being throttled.
 */
export function healthFromHttpStatus(code) {
  if (code === 429) return 'rate_limited';
  if (code >= 500) return 'down';
  return 'operational';
}

function isTimeout(err) {
  const name = err?.name;
  return name === 'TimeoutError' || name === 'AbortError';
}

function describeError(err) {
  if (isTimeout(err)) return `No response within ${PROBE_TIMEOUT_MS}ms.`;
  if (err?.cause?.code) return String(err.cause.code);
  return err?.message ? String(err.message) : 'Unknown network error.';
}

/** One attempt. Resolves with either a reading or the error that prevented one. */
async function attempt(url) {
  const startedAt = performance.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      headers: {
        // Some gateways answer a bare client differently, and identifying ourselves is the
        // polite thing to do when sweeping every 20 seconds.
        'user-agent': 'ModelPulse/1.0 (local measurement service)',
        accept: '*/*'
      },
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
    });

    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    // Reading the body releases the connection. The contents are not used.
    await response.arrayBuffer().catch(() => undefined);

    // The same request again, over the connection that is now open.
    //
    // This is the number that compares with what an application sees in steady state. The first
    // request pays for DNS, TCP and TLS; a client that keeps its connection pays only the
    // request. Measured on this machine, the difference was 480ms → 198ms for OpenAI,
    // 1525ms → 119ms for Anthropic and 2555ms → 316ms for Qwen — so publishing only the first
    // number made every provider look far slower than it is to a reader whose own application
    // holds its connections open.
    //
    // The verdict still comes from the first request: it is the one that says whether the
    // gateway is answering. The repeat is a timing measurement.
    let warmLatencyMs = null;
    try {
      const warmStartedAt = performance.now();
      const warmResponse = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
        headers: {
          'user-agent': 'ModelPulse/1.0 (local measurement service)',
          accept: '*/*'
        },
        signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
      });
      warmLatencyMs = Math.max(1, Math.round(performance.now() - warmStartedAt));
      await warmResponse.arrayBuffer().catch(() => undefined);
    } catch {
      // The repeat did not complete. The first reading stands on its own.
      warmLatencyMs = null;
    }

    return {
      latencyMs,
      warmLatencyMs,
      status: healthFromHttpStatus(response.status),
      httpCode: response.status,
      statusVerified: true
    };
  } catch (err) {
    return { error: err };
  }
}

/**
 * Probe one provider gateway and report only what was observed.
 *
 * `performance.now()` brackets the fetch so the figure is a real round trip from this machine,
 * not a derived number.
 *
 * **A timeout is retried once, and never reported as `down`.** Both choices come from the same
 * observation: gateways are variable. Qwen's answered in 2.8s on one sweep and exceeded the
 * window on the next, and treating that as an outage put a red "Critical Upstream Outage" banner
 * on a gateway that was serving traffic. `down` is reserved for a gateway that actually answered
 * with a 5xx — the one verdict that is evidence rather than absence of evidence. A probe that
 * received no answer reports `degraded` and says so.
 */
export async function probeGateway(providerId, url) {
  let result = await attempt(url);

  // The only failure worth retrying. One slow response should not read as an outage.
  if (result.error && isTimeout(result.error)) {
    result = await attempt(url);
  }

  if (!result.error) return { providerId, ...result };

  const timedOut = isTimeout(result.error);
  return {
    providerId,
    latencyMs: null,
    status: 'degraded',
    httpCode: null,
    statusVerified: false,
    errorMessage: timedOut
      ? `No response within ${PROBE_TIMEOUT_MS}ms, on two attempts.`
      : describeError(result.error)
  };
}

/**
 * Sweep every supplied gateway, **one at a time**.
 *
 * `targets` is passed in by the caller rather than duplicated here, so the browser and the server
 * cannot drift apart about which URL a provider is probed at — there is exactly one list, and it
 * lives in `src/services/providerStatusService.ts`.
 *
 * ## Why this is sequential, not concurrent
 *
 * It used to fire every gateway at once with `Promise.allSettled`, on the reasoning that sampling
 * them at the same instant made the readings comparable. Measured, it does the opposite: the
 * readings collapse onto each other, and that is what made every provider's chart look identical.
 *
 * Fifteen gateways, four rounds each, same code path:
 *
 * | in flight | spread between fastest and slowest | the slow gateway (qwen, truly ~2.8s) |
 * |---|---|---|
 * | 1 | 3122ms | 2825ms |
 * | 2 | 415ms | 443ms |
 * | 3 | 357ms | 390ms |
 * | 15 | 355ms | 390ms |
 *
 * Two in flight is already enough to destroy it. The cause is that concurrent requests contend for
 * one outbound path, so each round trip is dominated by queueing rather than by the gateway — and
 * every gateway waits in the same queue, so every gateway reports the same number. A gateway that
 * genuinely takes 2.8 seconds was being published as 390ms.
 *
 * The cost is honest and bounded: a sweep of ~20 gateways now takes ~12s instead of ~0.4s, which
 * still fits inside the sweep interval. The caller must therefore not let two sweeps overlap —
 * see the self-scheduling loop in `src/App.tsx`.
 *
 * ## `onProbe` — publishing each reading as it lands
 *
 * The sweep still takes ~12s, and that is the floor: probing sequentially is what makes the
 * numbers real. But the *sweep* duration and the *time to first reading* are different things.
 * Without `onProbe` a caller can only see the result once all ~20 gateways have answered, so a
 * gateway that replied in 133ms is not published until 12s later. Passing `onProbe` hands each
 * reading over the moment it resolves, which lets the grid fill in across the sweep instead of
 * updating everything at once — same probes, same order, same numbers, just no artificial wait.
 *
 * An `onProbe` that throws is swallowed rather than propagated. The realistic case is a client
 * that navigated away mid-sweep and left the response socket closed; aborting the sweep there
 * would be a worse outcome than finishing it and dropping the writes.
 */
export async function probeGateways(targets, onProbe) {
  const entries = Object.entries(targets ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('http')
  );

  const probes = {};

  const publish = (probe) => {
    if (typeof onProbe !== 'function') return;
    try {
      onProbe(probe);
    } catch {
      // A closed stream must not abort a sweep that is already in flight.
    }
  };

  for (const [providerId, url] of entries) {
    try {
      probes[providerId] = await probeGateway(providerId, url);
    } catch (err) {
      // `probeGateway` resolves with a failure verdict rather than throwing, so reaching here is a
      // bug in it. Recording the provider as an unknown keeps the sweep alive and the card honest.
      probes[providerId] = {
        providerId,
        latencyMs: null,
        status: 'degraded',
        httpCode: null,
        statusVerified: false,
        errorMessage: String(err?.message ?? err ?? 'Probe threw unexpectedly.')
      };
    }

    publish(probes[providerId]);
  }

  return probes;
}
