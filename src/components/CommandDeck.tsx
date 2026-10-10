import React, { useMemo } from 'react';
import type { AIModel, ProviderId } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { latencyOf } from '../services/metricSelectors';
import type { LocalServiceInfo } from '../services/localMeasureService';

interface CommandDeckProps {
  models: AIModel[];
  /** Distinct models. The catalogue is keyed by model, not by provider listing. */
  modelCount: number;
  /** Real measurements currently held, including any restored from a previous session. */
  measurementCount: number;
  /**
   * Measured wall-clock time between the start of one sweep and the start of the next, or `null`
   * before the first sweep finishes. Shown because it is the only honest source: the sweep is
   * network-bound, so no configured constant states it truthfully.
   */
  sweepCadenceMs: number | null;
  isStreaming: boolean;
  localService: LocalServiceInfo;
}

/**
 * One gateway as the strip draws it: who it is, whether it answered, and the round trip.
 *
 * `rttMs` is `null` until a probe completes — which is the normal state for the first few
 * seconds of every visit, and for a gateway that cannot be read from the browser at all. It is
 * drawn as an em dash and a neutral dot, never as zero and never as a guess.
 */
interface GatewayRow {
  providerId: ProviderId;
  label: string;
  status: AIModel['status'];
  rttMs: number | null;
}

/** Status colour for a gateway dot. Status colours are never reused for chrome elsewhere. */
const DOT_COLOUR: Record<AIModel['status'], string> = {
  operational: 'var(--status-operational)',
  degraded: 'var(--status-degraded)',
  down: 'var(--status-down)',
  rate_limited: 'var(--status-rate-limited)',
  deprecated: 'var(--status-deprecated)'
};

/** A status the map does not cover gets the neutral dot rather than crashing the render. */
const DOT_COLOUR_FALLBACK = 'var(--status-neutral)';

/**
 * A short label for the strip.
 *
 * The catalogue name is "Google AI Studio" and "NVIDIA NIM"; the strip has ~110px per gateway,
 * so the first word is what fits. It is derived at render time rather than added to
 * `providersData` because a display shortening is a view concern, not a data one.
 */
function shortProviderName(name: string): string {
  return name.split(/\s+/)[0] || name;
}

/**
 * The first thing a reader sees.
 *
 * It exists because the fold used to be a 344px incident banner followed by one row of an
 * unranked 456-card grid — so the app's actual claim ("measured, or explicitly unknown, never
 * estimated") was never on screen, and the strongest thing it has to offer — live measurements
 * taken from the reader's own machine — was 55,000px below the fold in a footer.
 *
 * Everything here is either observed or drawn as an em dash. There is no placeholder figure in
 * any of these tiles.
 */
export const CommandDeck: React.FC<CommandDeckProps> = ({
  models,
  modelCount,
  measurementCount,
  sweepCadenceMs,
  isStreaming,
  localService
}) => {
  /**
   * One row per provider gateway, in the order the catalogue lists them.
   *
   * A provider's gateway RTT is a property of the *provider*, not of any model it serves: the
   * sweep probes each gateway once and the reading is applied to every listing under it. So the
   * first listing that carries a reading speaks for the whole gateway — and preferring one that
   * has a reading over one that does not means a gateway shows its real number the moment it
   * answers, rather than waiting for the sweep to finish.
   */
  const gateways = useMemo<GatewayRow[]>(() => {
    const byProvider = new Map<ProviderId, AIModel[]>();
    for (const model of models) {
      const bucket = byProvider.get(model.providerId);
      if (bucket) bucket.push(model);
      else byProvider.set(model.providerId, [model]);
    }

    const rows: GatewayRow[] = [];
    for (const [providerId, listings] of byProvider) {
      const withReading = listings.find((m) => m.metrics.latencyMs !== null);
      const representative = withReading ?? listings[0];
      const provider = PROVIDERS.find((p) => p.id === providerId);
      rows.push({
        providerId,
        label: shortProviderName(provider?.name ?? representative.providerName ?? providerId),
        status: representative.status,
        rttMs: latencyOf(representative).value
      });
    }
    return rows;
  }, [models]);

  const providerCount = gateways.length;
  const answeredCount = gateways.filter((g) => g.rttMs !== null).length;

  const cadenceLabel = sweepCadenceMs === null ? null : `${(sweepCadenceMs / 1000).toFixed(1)}s`;

  return (
    <section className="mp-deck" aria-label="Live system status">
      <div className="mp-deck__top">
        <div className="mp-deck__claim">
          <div className="mp-deck__eyebrow">
            <span
              className={`mp-status-dot ${isStreaming ? 'mp-status-dot--pulse mp-status-dot--live' : 'mp-status-dot--unknown'}`}
              aria-hidden="true"
            />
            <span>
              {isStreaming
                ? `Live · ${answeredCount} of ${providerCount} gateways answered`
                : 'Paused · showing the last sweep'}
            </span>
          </div>

          <h1 className="mp-deck__headline">
            Every number here is measured, or explicitly unknown.
          </h1>

          <p className="mp-deck__sub">
            {providerCount} provider gateways probed one at a time from{' '}
            {localService.available ? 'this machine' : 'your browser'}, because probing them in
            parallel measures the queue instead of the network.
          </p>
        </div>

        <dl className="mp-deck__tiles">
          <div className="mp-deck__tile">
            <dd className="mp-deck__tile-value">{modelCount}</dd>
            <dt className="mp-deck__tile-label">Models</dt>
          </div>
          <div className="mp-deck__tile">
            <dd className="mp-deck__tile-value">{providerCount}</dd>
            <dt className="mp-deck__tile-label">Gateways</dt>
          </div>
          <div className="mp-deck__tile">
            <dd className="mp-deck__tile-value">{measurementCount}</dd>
            <dt className="mp-deck__tile-label">Real calls</dt>
          </div>
          <div className="mp-deck__tile">
            <dd className="mp-deck__tile-value">
              {cadenceLabel ?? <span className="mp-deck__tile-none">—</span>}
            </dd>
            <dt className="mp-deck__tile-label">Sweep</dt>
          </div>
        </dl>
      </div>

      <div className="mp-deck__strip">
        <div className="mp-deck__strip-head">
          <span>Gateway round trip</span>
          <span className="mp-deck__strip-meta">
            {answeredCount === 0
              ? 'first sweep in flight'
              : `${answeredCount}/${providerCount} answered · sequential`}
          </span>
        </div>
        <ul className="mp-deck__strip-list">
          {gateways.map((gw) => (
            <li
              key={gw.providerId}
              className="mp-deck__gw"
              title={
                gw.rttMs === null
                  ? `${gw.label} — no completed round trip yet`
                  : `${gw.label} — ${gw.rttMs.toFixed(0)}ms round trip, status ${gw.status}`
              }
            >
              <span
                className="mp-deck__gw-dot"
                style={{ background: DOT_COLOUR[gw.status] ?? DOT_COLOUR_FALLBACK }}
                aria-hidden="true"
              />
              <span className="mp-deck__gw-name">{gw.label}</span>
              <span className="mp-deck__gw-rtt">
                {gw.rttMs === null ? '—' : `${gw.rttMs.toFixed(0)}ms`}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
