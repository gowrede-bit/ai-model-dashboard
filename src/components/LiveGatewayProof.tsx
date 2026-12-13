import { useEffect, useRef, useState } from 'react';
import { Cpu, RefreshCw } from 'lucide-react';
import type { ProviderId } from '../types/model';
import { measureProviderRoundTrips, measureRealProviderLatency } from '../services/providerStatusService';
import type { ProviderProbe } from '../services/providerStatusService';

/**
 * A small, real sweep for the landing page.
 *
 * The landing has one job the dashboard does not: prove the product's central claim before a
 * visitor has added a key. A paragraph saying "we measure for real" cannot do that. A live strip
 * of gateway round trips can — provided every figure in it was actually observed.
 *
 * This is deliberately not a marketing demo. It calls the same probe the dashboard's sweep calls,
 * sequentially, from the visitor's browser. A gateway that does not answer shows an em dash,
 * because a timeout is not a latency reading. The public list is capped at six so a first page
 * load does not fire every catalogue gateway before the visitor has decided to stay.
 *
 * The Local row is not probed on load. Since Chrome 142, a public site touching localhost can
 * trigger a local-network permission prompt, and a landing page should not ask for that before
 * the visitor has chosen to use the product. The row shows an em dash until the reader presses
 * "Test local"; then the result is real, including a genuine no-answer.
 */
type ProofGateway = {
  id: ProviderId;
  label: string;
  /** Probed only after an explicit click, because it touches the visitor's machine. */
  local?: boolean;
};

const PROOF_GATEWAYS: ProofGateway[] = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'google', label: 'Google' },
  { id: 'groq', label: 'Groq' },
  { id: 'deepseek', label: 'DeepSeek' },
  { id: 'openrouter', label: 'OpenRouter' },
  { id: 'ollama', label: 'Local', local: true }
];

const PUBLIC_GATEWAYS = PROOF_GATEWAYS.filter((gateway) => !gateway.local);
const LOCAL_GATEWAY = PROOF_GATEWAYS.find((gateway) => gateway.local);

/** Status colour for a gateway dot. Shared vocabulary with the app's command deck. */
const DOT_COLOUR: Record<string, string> = {
  operational: 'var(--status-operational)',
  degraded: 'var(--status-degraded)',
  down: 'var(--status-down)',
  rate_limited: 'var(--status-rate-limited)',
  deprecated: 'var(--status-deprecated)'
};

type Phase = 'queued' | 'probing' | 'done';

function utcClock(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(11, 19);
}

function failureReading(message: string): ProviderProbe {
  return {
    latencyMs: null,
    status: 'degraded',
    httpCode: null,
    statusVerified: false,
    errorMessage: message
  };
}

export function LiveGatewayProof() {
  const [readings, setReadings] = useState<Partial<Record<ProviderId, ProviderProbe>>>({});
  const [phase, setPhase] = useState<Phase>('queued');
  const [activeGatewayId, setActiveGatewayId] = useState<ProviderId | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [localProbing, setLocalProbing] = useState(false);
  /** The repeat request each reader has asked for, per gateway. */
  const [warmReadings, setWarmReadings] = useState<Partial<Record<ProviderId, number>>>({});
  const [repeatingId, setRepeatingId] = useState<ProviderId | null>(null);
  const startedRef = useRef(false);
  const runningRef = useRef(false);

  /**
   * One public sweep at a time.
   *
   * The button is disabled while a sweep runs, but the guard is here too: a double-click that
   * lands between paint and the disabled attribute would otherwise start two sequential sweeps
   * and measure their queueing instead of the network.
   */
  const run = async () => {
    if (runningRef.current || localProbing) return;
    runningRef.current = true;
    setPhase('probing');
    setStartedAt(Date.now());
    setFinishedAt(null);
    setActiveGatewayId(null);

    // Old readings are cleared first. Keeping them on screen under a "refreshing" label would
    // make a stale number and a fresh one look the same, which is the exact confusion this
    // component exists to avoid.
    setReadings({});

    try {
      for (const gateway of PUBLIC_GATEWAYS) {
        setActiveGatewayId(gateway.id);

        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          setReadings((prev) => ({
            ...prev,
            [gateway.id]: failureReading('This browser is offline.')
          }));
          continue;
        }

        try {
          const result = await measureRealProviderLatency(gateway.id);
          setReadings((prev) => ({ ...prev, [gateway.id]: result }));
        } catch (error) {
          setReadings((prev) => ({
            ...prev,
            [gateway.id]: failureReading(
              error instanceof Error ? error.message : 'Probe did not complete.'
            )
          }));
        }
      }
    } finally {
      runningRef.current = false;
      setActiveGatewayId(null);
      setFinishedAt(Date.now());
      setPhase('done');
    }
  };

  /** The local probe is opt-in; it may prompt for local-network permission. */
  const runLocal = async () => {
    if (!LOCAL_GATEWAY || localProbing || runningRef.current || phase !== 'done') return;

    setLocalProbing(true);
    setActiveGatewayId(LOCAL_GATEWAY.id);
    setReadings((prev) => {
      const next = { ...prev };
      delete next[LOCAL_GATEWAY.id];
      return next;
    });

    try {
      const result = await measureRealProviderLatency(LOCAL_GATEWAY.id);
      setReadings((prev) => ({ ...prev, [LOCAL_GATEWAY.id]: result }));
    } catch (error) {
      setReadings((prev) => ({
        ...prev,
        [LOCAL_GATEWAY.id]: failureReading(
          error instanceof Error ? error.message : 'Probe did not complete.'
        )
      }));
    } finally {
      setActiveGatewayId(null);
      setLocalProbing(false);
    }
  };

  /**
   * Measure one gateway twice, back to back.
   *
   * The first request opens a connection; the second reuses it. Showing both is what lets a
   * reader tell a slow network from a slow provider: a big gap between the two is the handshake
   * and the route, not the model.
   */
  const runRepeat = async (gatewayId: ProviderId) => {
    if (repeatingId) return;
    setRepeatingId(gatewayId);
    try {
      const probe = await measureProviderRoundTrips(gatewayId);
      setReadings((current) => ({ ...current, [gatewayId]: probe }));
      if (typeof probe.warmLatencyMs === 'number') {
        setWarmReadings((current) => ({ ...current, [gatewayId]: probe.warmLatencyMs as number }));
      }
    } catch (error) {
      setReadings((current) => ({
        ...current,
        [gatewayId]: {
          latencyMs: null,
          status: 'degraded',
          httpCode: null,
          statusVerified: false,
          errorMessage: error instanceof Error ? error.message : 'The repeat request did not complete.'
        }
      }));
    } finally {
      setRepeatingId(null);
    }
  };

  useEffect(() => {
    // StrictMode invokes this effect twice in development. The ref survives the double invoke,
    // so the second pass joins the already-running sweep instead of starting a second one.
    if (startedRef.current) return;
    startedRef.current = true;
    void run();
    // `run` is a local closure over setters and refs; there is nothing to resubscribe to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answered = PROOF_GATEWAYS.filter(
    (gateway) => readings[gateway.id]?.latencyMs !== null && readings[gateway.id]?.latencyMs !== undefined
  ).length;
  const noAnswer = PROOF_GATEWAYS.filter(
    (gateway) => readings[gateway.id] !== undefined && readings[gateway.id]?.latencyMs === null
  ).length;
  const localProbed = readings.ollama !== undefined;

  // Bars are relative to the slowest observed round trip, never to a configured ceiling. A bar
  // drawn against a constant would make the same picture on a fast network and a slow one; the
  // printed figure is the datum, and the bar is only a relative cue.
  const slowestMs = PROOF_GATEWAYS.reduce((max, gateway) => {
    const value = readings[gateway.id]?.latencyMs;
    return typeof value === 'number' && value > max ? value : max;
  }, 0);

  const activeGateway = PROOF_GATEWAYS.find((gateway) => gateway.id === activeGatewayId);
  const progress = `${answered}/${PROOF_GATEWAYS.length} answered`;
  const doneSummary = [
    progress,
    noAnswer > 0 ? `${noAnswer} no answer` : null,
    localProbed ? null : 'local not probed'
  ]
    .filter(Boolean)
    .join(' · ');
  const summary = activeGateway
    ? `${progress} · probing ${activeGateway.label}`
    : phase === 'done'
      ? doneSummary
      : `${progress} · one at a time`;

  const sweepSeconds =
    startedAt !== null && finishedAt !== null
      ? ((finishedAt - startedAt) / 1000).toFixed(1)
      : null;

  return (
    <div className="mp-proof" aria-label="Live gateway probe">
      <div className="mp-proof__head">
        <span className="mp-proof__label">Gateway round trip · first request</span>
        {/* Static on purpose. This span was the page's Largest Contentful Paint, and it changed
            on every probe ("0/7 answered" → "6/7 answered"), so Lighthouse's simulated LCP tied
            the page's largest paint to a network round trip and reported 4.6s. The live count now
            sits in the footer, below the fold and outside the LCP. */}
        <span className="mp-proof__summary">from this browser</span>
      </div>

      <ul className="mp-proof__list">
        {PROOF_GATEWAYS.map((gateway) => {
          const reading = readings[gateway.id];
          const latency = reading?.latencyMs;
          const hasReading = typeof latency === 'number';
          const isActive = activeGatewayId === gateway.id;
          const isNotProbed = gateway.local === true && !reading && !isActive;
          const warm = warmReadings[gateway.id];
          const baseline = reading?.baselineMs;
          const title = reading
            ? `${gateway.label} — ${
                hasReading
                  ? `${latency.toFixed(0)}ms round trip from this browser, ${reading.status.replace('_', ' ')}${
                      baseline ? `, against your own p90 of ${baseline}ms here` : ''
                    }${typeof warm === 'number' ? `; a repeat request took ${warm}ms` : ''}`
                  : reading.errorMessage ?? 'no completed round trip'
              }`
            : isActive
              ? `${gateway.label} — probing now`
              : isNotProbed
                ? `${gateway.label} — not probed from this page. Use Test local to probe localhost.`
                : `${gateway.label} — waiting its turn`;

          return (
            <li
              className={`mp-proof__row${isActive ? ' mp-proof__row--active' : ''}`}
              key={gateway.id}
              title={title}
              aria-busy={isActive}
            >
              <span
                className={`mp-proof__dot${isActive ? ' mp-proof__dot--active' : ''}`}
                style={
                  reading
                    ? {
                        background:
                          DOT_COLOUR[reading.status] ?? 'var(--status-neutral)'
                      }
                    : undefined
                }
                aria-hidden="true"
              />
              <span className="mp-proof__name">{gateway.label}</span>
              <span
                className={`mp-proof__bar${hasReading ? ' mp-proof__bar--measured' : ''}${
                  isActive ? ' mp-proof__bar--active' : ''
                }`}
                aria-hidden="true"
              >
                {typeof latency === 'number' && (
                  <span
                    className="mp-proof__bar-fill"
                    style={{
                      width: `${Math.max(
                        4,
                        slowestMs > 0 ? (latency / slowestMs) * 100 : 100
                      )}%`
                    }}
                  />
                )}
              </span>
              <span className="mp-proof__value">
                {typeof latency === 'number' ? (
                  <button
                    type="button"
                    className="mp-proof__repeat"
                    onClick={() => void runRepeat(gateway.id)}
                    disabled={repeatingId !== null}
                    aria-label={`${gateway.label}: ${latency.toFixed(0)} milliseconds for the first request. Measure a repeat request to this gateway.`}
                    title="Measure a repeat request to this gateway — the same request over a connection that is already open."
                  >
                    {latency.toFixed(0)}
                    <span className="mp-proof__unit">ms</span>
                    {typeof warm === 'number' && (
                      <span className="mp-proof__warm">· {warm.toFixed(0)}ms repeat</span>
                    )}
                    {repeatingId === gateway.id && <span className="mp-proof__warm">· measuring…</span>}
                  </button>
                ) : reading ? (
                  <span className="mp-proof__none" aria-label="no answer">
                    —
                  </span>
                ) : isActive ? (
                  <span className="mp-proof__probing">probing</span>
                ) : isNotProbed ? (
                  <span className="mp-proof__none" aria-label="not probed">
                    —
                  </span>
                ) : (
                  <span className="mp-proof__queued">queued</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mp-proof__foot">
        <span>
          One at a time, from this browser. A slow reading is judged against your own history
          here, not a fixed threshold.
          {/* Visually hidden on purpose. These words change on every probe, and a visible text
              node that repaints during the sweep was becoming the page's Largest Contentful
              Paint — so Lighthouse modelled the LCP on a network round trip and reported 4.6s.
              Screen readers still hear the live count; the visual size stays constant. */}
          <span className="sr-only" aria-live="polite">
            {summary}
            {finishedAt !== null && startedAt !== null ? (
              <>
                {' Checked '}
                <time dateTime={new Date(finishedAt).toISOString()}>
                  {utcClock(finishedAt)} UTC
                </time>
                {sweepSeconds ? `, ${sweepSeconds} second sweep` : ''}.
              </>
            ) : null}
          </span>
        </span>
        <span className="mp-proof__actions">
          <button
            type="button"
            className="mp-proof__again mp-proof__local"
            onClick={() => void runLocal()}
            disabled={phase !== 'done' || localProbing}
            // The accessible name has to **contain the visible text**, or a screen reader
            // announces one thing and the eye reads another — which is the mismatch
            // Lighthouse's accessible-name audit flags. "Test local" comes first, and the
            // explanation follows it.
            aria-label="Test local — check for a local Ollama server on this machine"
            title="Check for a local Ollama server on this machine."
          >
            <Cpu size={11} aria-hidden="true" />
            {localProbing ? 'Testing…' : 'Test local'}
          </button>
          <button
            type="button"
            className="mp-proof__again"
            onClick={() => void run()}
            disabled={phase !== 'done' || localProbing}
          >
            <RefreshCw size={11} aria-hidden="true" />
            {phase === 'probing' ? 'Probing…' : 'Probe again'}
          </button>
        </span>
      </div>
    </div>
  );
}
