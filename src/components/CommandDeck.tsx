import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AIModel, ProviderId } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { servingProviderId, servingProviderName } from '../services/apiProber';
import { latencyOf } from '../services/metricSelectors';
import { catalogueFreshness, freshnessSummary } from '../services/catalogueFreshness';
import { STALE_AFTER_DAYS } from '../services/modelLifecycle';
import { MODELS_DATA as CURATED_MODELS } from '../data/modelsData';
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
  /**
   * Whether registry discovery has settled.
   *
   * The curated catalogue is usable before this turns true, but its *totals* are not final: the
   * registry and provider discovery append rows asynchronously. Showing the intermediate total
   * and then replacing it a second later is what made the deck look like it had miscounted, so
   * the two total tiles hold an em dash until there is one answer to show.
   */
  catalogueReady: boolean;
  /** Opens the clearly labelled sample measurement. */
  onOpenSample: () => void;
}

/**
 * One gateway as the strip draws it: who it is, whether it answered, and the round trip.
 *
 * `rttMs` is `null` until a probe completes — which is the normal state for the first few
 * seconds of every visit, and for a gateway that cannot be read from the browser at all. It is
 * drawn as an em dash and a neutral dot, and it draws **no bar**: an empty bar and a 0ms bar are
 * the same picture, so a gateway with no reading gets nothing drawn rather than something that
 * reads as a measurement.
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
 * The smallest bar the strip will draw for a gateway that did answer.
 *
 * A bar scaled honestly against a 3.8s sweep gives a 6ms gateway a sub-pixel mark — visually
 * identical to the gateways that never answered, which is the one distinction this strip exists
 * to make. The figure printed beside the bar is the datum; the bar is a relative cue, and a 2px
 * floor keeps "small" and "absent" distinguishable. It never inflates an absent reading, because
 * an absent reading draws no element at all.
 */
const MIN_BAR_PX = 2;

/**
 * A short label for the strip.
 *
 * The catalogue name is "Google AI Studio" and "NVIDIA NIM"; the strip gives the name a fixed
 * column, so the first word is what fits. It is derived at render time rather than added to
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
 * any of these tiles, and no bar for a gateway that did not answer.
 */
export const CommandDeck: React.FC<CommandDeckProps> = ({
  models,
  modelCount,
  measurementCount,
  sweepCadenceMs,
  isStreaming,
  localService,
  catalogueReady,
  onOpenSample
}) => {
  /**
   * One row per provider gateway, in the order the catalogue lists them.
   *
   * A provider's gateway RTT is a property of the *provider*, not of any model it serves: the
   * sweep probes each gateway once and the reading is applied to every listing under it. So the
   * first listing that carries a reading speaks for the whole gateway — and preferring one that
   * has a reading over one that does not means a gateway shows its real number the moment it
   * answers, rather than waiting for the sweep to finish.
   *
   * The order is deliberately the catalogue's and not the ranking. The strip re-renders on every
   * sweep, and a list that reshuffles itself every thirteen seconds cannot be read — the bar is
   * what carries "faster or slower", so position is free to stay stable.
   */
  const gateways = useMemo<GatewayRow[]>(() => {
    const byProvider = new Map<ProviderId, AIModel[]>();
    for (const model of models) {
      // `providerId` is the publisher, not necessarily the endpoint that served the request.
      // A registry listing can name Anthropic while being served through OpenRouter; grouping
      // on the publisher put Anthropic's reading under an OpenRouter card. The gateway is the
      // unit the sweep measures, so it is the unit this strip draws.
      const gatewayId = servingProviderId(model);
      const bucket = byProvider.get(gatewayId);
      if (bucket) bucket.push(model);
      else byProvider.set(gatewayId, [model]);
    }

    const rows: GatewayRow[] = [];
    for (const [providerId, listings] of byProvider) {
      const withReading = listings.find((m) => m.metrics.latencyMs !== null);
      const representative = withReading ?? listings[0];
      const provider = PROVIDERS.find((p) => p.id === providerId);
      rows.push({
        providerId,
        label: shortProviderName(provider?.name ?? servingProviderName(representative)),
        status: representative.status,
        rttMs: latencyOf(representative).value
      });
    }
    return rows;
  }, [models]);

  const providerCount = gateways.length;
  const answeredCount = gateways.filter((g) => g.rttMs !== null).length;

  /**
   * The slowest round trip in the current sweep, and the 100% end of every bar.
   *
   * Scaled to the observed maximum rather than to a fixed ceiling: a fixed one would be a
   * configured constant masquerading as a measurement, and the strip would then draw the same
   * picture whether the network was fast or slow. Zero when nothing has answered yet, which is
   * also the condition under which no bar is drawn at all.
   */
  const slowestMs = useMemo(
    () => gateways.reduce((max, g) => (g.rttMs !== null && g.rttMs > max ? g.rttMs : max), 0),
    [gateways]
  );

  const cadenceLabel = sweepCadenceMs === null ? null : `${(sweepCadenceMs / 1000).toFixed(1)}s`;

  /**
   * The freshness count, over the **curated** catalogue only.
   *
   * `models` here is the live catalogue, which also carries the registry listings the app
   * discovers at runtime. Those are observed fresh by definition — they were just read from a
   * provider's own model list — so counting them would turn a check-date question into a
   * "how many did we just download" question. The check dates belong to the hand-curated rows,
   * so those are what gets counted.
   */
  const freshness = useMemo(() => catalogueFreshness(CURATED_MODELS), []);
  const freshnessText = freshnessSummary(freshness);
  const freshnessTitle =
    freshness.newestChecked === null
      ? 'No curated row carries a check date yet.'
      : `Newest catalogue check: ${freshness.newestChecked}. ` +
        `Oldest: ${freshness.oldestChecked}. ` +
        `${freshness.staleChecked} checked more than ${STALE_AFTER_DAYS} days ago, ` +
        `${freshness.unchecked} never checked.`;

  return (
    <section className="mp-deck" aria-label="Live system status">
      <div className="mp-deck__top">
        <div className="mp-deck__claim">
          <div
            className={`mp-deck__eyebrow ${
              isStreaming ? 'mp-deck__eyebrow--live' : 'mp-deck__eyebrow--paused'
            }`}
          >
            <span
              className={`mp-status-dot ${isStreaming ? 'mp-status-dot--pulse mp-status-dot--live' : 'mp-status-dot--unknown'}`}
              aria-hidden="true"
            />
            <span>
              {!catalogueReady
                ? 'Syncing catalogue · probes start next'
                : isStreaming
                  ? `Live · ${answeredCount} of ${providerCount} gateways answered`
                  : 'Paused · showing the last sweep'}
            </span>
          </div>

          <h1 className="mp-deck__headline">
            Measure real latency and cost across AI providers.
          </h1>

          <p className="mp-deck__sub">
            Probe provider gateways one at a time from{' '}
            {localService.available ? 'this machine' : 'your browser'}, measure TTFT and
            throughput with your own key, and get a fallback config when one fails. Every number
            is measured, or explicitly unknown.
          </p>

          {/* The empty first screen used to read as "nothing works yet": zero calls and a wall of
              em dashes. This gives a first-time reader the shape of a completed result without
              pretending an invented number is live. It is removed as soon as they hold a real
              measurement of their own. */}
          {measurementCount === 0 && (
            <button type="button" className="mp-deck__sample" onClick={onOpenSample}>
              <span className="mp-pill mp-pill--sample">Sample</span>
              <span className="mp-deck__sample-copy">
                <strong>See a complete measurement</strong>
                <span>Illustrative numbers, clearly labelled — no key needed.</span>
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Label above value: the label names the row, the figure is the payload. `dt` before
            `dd` is also the only order the element permits. */}
        <dl className="mp-deck__tiles">
          <div className="mp-deck__tile">
            <dt className="mp-deck__tile-label">Models</dt>
            <dd
              className="mp-deck__tile-value"
              title={
                catalogueReady
                  ? 'Current models. Retired rows stay in the catalogue but are hidden until you reveal them.'
                  : 'Catalogue syncing — the total will settle once discovery finishes'
              }
            >
              {catalogueReady ? modelCount : <span className="mp-deck__tile-none">—</span>}
            </dd>
          </div>
          <div className="mp-deck__tile">
            <dt className="mp-deck__tile-label">Gateways</dt>
            <dd
              className="mp-deck__tile-value"
              title={catalogueReady ? undefined : 'Catalogue syncing — the gateway total will settle once discovery finishes'}
            >
              {catalogueReady ? providerCount : <span className="mp-deck__tile-none">—</span>}
            </dd>
          </div>
          <div className="mp-deck__tile">
            <dt className="mp-deck__tile-label">Real calls</dt>
            <dd className="mp-deck__tile-value">{measurementCount}</dd>
          </div>
          <div className="mp-deck__tile">
            <dt className="mp-deck__tile-label">Sweep</dt>
            <dd className="mp-deck__tile-value">
              {cadenceLabel ?? <span className="mp-deck__tile-none">—</span>}
            </dd>
          </div>
        </dl>

        {/* The catalogue's own freshness, counted.
            Each row carries its own check date and the drawer shows it, but a reader on the
            first screen cannot tell whether the rows in front of them are the checked ones.
            The count answers that, and it says which kind of gap it is — an unverified row is
            "we do not know", an aged one is "we looked in March", and a retired one is a fact
            rather than a gap. */}
        <p className="mp-deck__freshness" title={freshnessTitle}>
          <span className="mp-deck__freshness-label">Catalogue freshness</span>
          <span className="mp-deck__freshness-value">{freshnessText}</span>
        </p>
      </div>

      <div className="mp-deck__strip">
        <div className="mp-deck__strip-head">
          <span>Gateway round trip</span>
          <span className="mp-deck__strip-meta">
            <span>
              {answeredCount === 0
                ? 'first sweep in flight'
                : `${answeredCount}/${providerCount} answered · sequential`}
            </span>
            {/* The bars are relative, so the scale they are relative to is stated rather than
                left to be inferred. It drops out first when the row runs out of width. */}
            {slowestMs > 0 && (
              <span className="mp-deck__strip-scale">
                bar scale 0–{slowestMs.toFixed(0)}ms
              </span>
            )}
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
              {/* In the grid either way, so the name and the number keep their columns; the
                  rail and the fill are drawn only when there is a reading to place on them. */}
              <span
                className={`mp-deck__gw-meter${
                  gw.rttMs === null ? '' : ' mp-deck__gw-meter--measured'
                }`}
                aria-hidden="true"
              >
                {gw.rttMs !== null && slowestMs > 0 && (
                  <span
                    className="mp-deck__gw-meter-fill"
                    style={{
                      width: `max(${MIN_BAR_PX}px, ${((gw.rttMs / slowestMs) * 100).toFixed(2)}%)`
                    }}
                  />
                )}
              </span>
              <span className="mp-deck__gw-rtt">
                {gw.rttMs === null ? (
                  <span className="mp-deck__gw-none">—</span>
                ) : (
                  <>
                    <span className="mp-deck__gw-num">{gw.rttMs.toFixed(0)}</span>
                    <span className="mp-deck__gw-unit">ms</span>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
