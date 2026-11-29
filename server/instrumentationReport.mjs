/**
 * What this deployment can and cannot tell you.
 *
 * ## Why this exists
 *
 * The dashboard shows numbers, and a reader who finds a card with none has no way to tell
 * "nothing has been measured" from "the measurement failed", "the provider refused it", or
 * "the model is not callable from here". Those are four different facts, and only one of them
 * is about the model.
 *
 * So the site publishes the state of its own instruments: what each one measures, how much it
 * has measured, and — for every target the schedule calls — what the provider said when it
 * last answered. The provider's own words, not a summary of them.
 *
 * This is the part of the site a technical reader can check: every figure on the page comes
 * from one of the endpoints named at the bottom of it, and those endpoints are public.
 */

/**
 * Assemble the report.
 *
 * @param {object} [input]
 * @param {{ gateways?: Record<string, Array<object>>, sampleCount?: number, oldestAt?: string|null, newestAt?: string|null }} [input.rtt]
 * @param {{ samples?: Record<string, Array<object>>, sampleCount?: number, oldestAt?: string|null, newestAt?: string|null }} [input.inference]
 * @param {Record<string, { status?: string, reason?: string, at?: string }>} [input.outcomes]
 * @returns {{
 *   gateway: { gateways: number, readings: number, since: string|null, latest: string|null },
 *   generation: {
 *     models: number,
 *     readings: number,
 *     since: string|null,
 *     latest: string|null,
 *     measured: Array<{ id: string, readings: number, latestAt: string|null, ttftMs: number|null, tokensPerSec: number|null }>
 *   },
 *   targets: Array<{ id: string, status: string, reason: string, at: string|null }>,
 *   counts: Record<string, number>
 * }}
 */
export function buildInstrumentationReport({ rtt, inference, outcomes } = {}) {
  const gatewaySeries = rtt?.gateways ?? {};
  const gatewayReadings = Object.values(gatewaySeries).reduce(
    (total, samples) => total + samples.length,
    0
  );

  const modelSeries = inference?.samples ?? {};
  const measured = Object.entries(modelSeries)
    .map(([id, samples]) => {
      const latest = samples[samples.length - 1] ?? null;
      return {
        id,
        readings: samples.length,
        latestAt: latest?.at ?? null,
        ttftMs: typeof latest?.ttftMs === 'number' ? latest.ttftMs : null,
        tokensPerSec: typeof latest?.tokensPerSec === 'number' ? latest.tokensPerSec : null
      };
    })
    .sort((a, b) => String(b.latestAt ?? '').localeCompare(String(a.latestAt ?? '')));

  const modelReadings = measured.reduce((total, entry) => total + entry.readings, 0);

  const targets = Object.entries(outcomes ?? {})
    .map(([id, outcome]) => ({
      id,
      status: String(outcome?.status ?? 'unknown'),
      reason: String(outcome?.reason ?? ''),
      at: typeof outcome?.at === 'string' ? outcome.at : null
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const counts = {};
  for (const target of targets) counts[target.status] = (counts[target.status] ?? 0) + 1;

  return {
    gateway: {
      gateways: Object.keys(gatewaySeries).length,
      readings: gatewayReadings,
      since: rtt?.oldestAt ?? null,
      latest: rtt?.newestAt ?? null
    },
    generation: {
      models: measured.length,
      readings: modelReadings,
      since: inference?.oldestAt ?? null,
      latest: inference?.newestAt ?? null,
      measured
    },
    targets,
    counts
  };
}

/**
 * The state of a target, in one word, for the table.
 *
 * `measured` is the only state that means a number exists. The rest are reasons there is not
 * one, and each of them says something different: the provider refused, the provider failed,
 * the listing is no longer free, there is no key, or the target was skipped this round.
 *
 * @param {string} status
 * @returns {string}
 */
export function targetState(status) {
  switch (status) {
    case 'measured':
      return 'measured';
    case 'refused':
      return 'refused';
    case 'failed':
      return 'failed';
    case 'retired':
      return 'retired';
    case 'no_key':
      return 'no key';
    case 'skipped':
      return 'skipped';
    case 'duplicate':
      return 'already recorded';
    default:
      return 'unknown';
  }
}
