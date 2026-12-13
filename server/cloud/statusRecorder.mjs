/**
 * Recording the provider status history.
 *
 * ## Why the server records it
 *
 * The browser measures the gateways, and that is the measurement the dashboard shows — but a
 * browser measurement only exists while somebody is looking. A status page needs the
 * opposite: a record of what was happening on the days nobody was watching.
 *
 * So the server probes the same gateways, on a schedule, and writes one row per provider per
 * day. The number on `/status` is then a measurement of this machine at a known time, not a
 * drawing.
 *
 * ## Why it is one gateway at a time
 *
 * The same rule the live sweep follows. Probing fifty gateways at once would have them
 * competing for the same connections, and the round trips would measure the competition
 * rather than the gateway. Sequential, each figure is a real round trip.
 *
 * ## Why it does not block the boot
 *
 * Fifty gateways take a few seconds. The server has a job to do, and a reader has a page to
 * load, so the first recording runs in the background after the server is already answering.
 */
import { probeGateways } from '../gatewayProbe.mjs';

/** How often the history is recorded. */
export const RECORD_INTERVAL_MS = 6 * 60 * 60 * 1000;

/**
 * Record one round of provider states.
 *
 * @param {object} options
 * @param {ReturnType<import('./statusSnapshots.mjs').createSnapshotStore>} options.snapshots
 * @param {Record<string, string>} options.targets The gateway URLs, by provider.
 * @param {ReturnType<import('../rttHistory.mjs').createRttHistoryStore>} [options.rtt]
 *   The append-only round-trip series the dashboard's chart loads. The same probes feed it, so
 *   the history is written by the instrument that measured it rather than assembled later.
 * @param {(message: string) => void} options.log
 */
export async function recordRound({ snapshots, targets, rtt = null, log = () => {} }) {
  const probes = await probeGateways(targets);

  let recorded = 0;
  for (const [providerId, probe] of Object.entries(probes)) {
    /**
     * A probe that never got an answer is `unknown`, not `degraded`.
     *
     * This is the same distinction the page already makes in words — a timeout is not an
     * outage — applied to the stored value. `degraded` means the gateway answered with
     * something that is not a healthy response; a timeout means nothing came back at all,
     * which can just as easily be this machine's connection as the provider's service.
     *
     * Recording a timeout as `degraded` is how a laptop lid closing overnight becomes
     * fifty provider outages in the history.
     */
    const status =
      probe.statusVerified === false
        ? 'unknown'
        : probe.status === 'operational' || probe.status === 'down'
          ? probe.status
          : 'degraded';
    snapshots.record({
      providerId,
      status,
      latencyMs: typeof probe.latencyMs === 'number' ? probe.latencyMs : null,
      // The repeat over the connection the first request opened. It is the figure that compares
      // with an application in steady state, so it is stored beside the first request's.
      warmLatencyMs: typeof probe.warmLatencyMs === 'number' ? probe.warmLatencyMs : null,
      httpCode: typeof probe.httpCode === 'number' ? probe.httpCode : null,
      detail: probe.errorMessage ?? null
    });
    recorded += 1;
  }

  log(
    `[modelpulse] recorded ${recorded} provider states for ${snapshots.today()}`
  );

  if (rtt) {
    // The chart's series. Only gateways that completed a round trip get a row, so a timeout
    // cannot become a fake fast point — the rule is documented in `rttHistory.mjs`.
    const written = rtt.record(probes);
    const pruned = rtt.prune();
    log(
      `[modelpulse] appended ${written} gateway readings to the RTT history` +
        (pruned > 0 ? ` (aged out ${pruned})` : '')
    );
  }

  return recorded;
}

/**
 * Start recording, in the background.
 *
 * @param {object} options
 * @param {ReturnType<import('./statusSnapshots.mjs').createSnapshotStore>} options.snapshots
 * @param {Record<string, string>} options.targets
 * @param {ReturnType<import('../rttHistory.mjs').createRttHistoryStore>} [options.rtt]
 * @param {(message: string) => void} options.log
 * @param {number} options.intervalMs
 */
export function startStatusRecorder({
  snapshots,
  targets,
  rtt = null,
  log = () => {},
  intervalMs = RECORD_INTERVAL_MS
}) {
  let running = false;

  const round = async () => {
    // A round that is still going does not start another one. Fifty gateways can take
    // longer than the interval on a bad network, and two overlapping rounds would write
    // the same day twice and make the round trip figures mean less.
    if (running) return 0;
    running = true;
    try {
      return await recordRound({ snapshots, targets, rtt, log });
    } catch (err) {
      log(`[modelpulse] the status recording failed: ${err?.message ?? err}`);
      return 0;
    } finally {
      running = false;
    }
  };

  // The first round runs in the background, after the server is already answering.
  const kickoff = setTimeout(() => {
    round().catch(() => {});
  }, 2000);
  kickoff.unref?.();

  const timer = setInterval(() => {
    round().catch(() => {});
  }, intervalMs);
  timer.unref?.();

  return {
    recordNow: round,
    stop() {
      clearTimeout(kickoff);
      clearInterval(timer);
    }
  };
}
