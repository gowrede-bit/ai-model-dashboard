import React from 'react';
import { Zap, Gauge, Play } from 'lucide-react';
import type { AIModel } from '../types/model';
import { rankByThroughput, type SpeedRankEntry } from '../services/speedRanking';
import { latencyOf, ttftOf, priceLabel } from '../services/metricSelectors';
import { MetricValue } from './MetricValue';

/**
 * The "fastest models" ranking — the Wave 1 counterpart to the comparison table.
 *
 * The whole design constraint is coverage, and it is the opposite of what the competitors
 * ship. A ranking that starts full of published throughput figures would be asserting a
 * provenance the catalogue does not have: nobody on this site has measured those models. So
 * the ranking is **measured-only** — a model enters it only when a real stream has been run on
 * this machine (`speedRanking` drops everything else rather than ranking it at zero), and the
 * list grows as measurements arrive.
 *
 * That makes the empty state the normal first visit, so it is written as an explanation
 * rather than an apology: it says what is missing, why it is missing, and the one action that
 * fills it. An unmeasured model is **absent**, not last — ranking it at 0 tok/s would draw the
 * slowest thing in the catalogue, which is a claim about the model that no observation supports.
 *
 * The action lives **in the empty state**, not only in the header. A tab that says "go and press
 * a button somewhere else" is a tab that looks broken on first visit, which is exactly how it
 * read when the ranking first shipped: the measurement control was in the header and the tab
 * was a dead end.
 */

interface FastestModelsProps {
  /** The whole catalogue, listings as everywhere else. */
  models: AIModel[];
  /** Open the drawer on a listing. */
  onInspectModel: (modelId: string) => void;
  /** Run one real inference call per measurable free model. */
  onMeasureAll?: () => void;
  /** A batch measurement is in flight. */
  isMeasuringAll?: boolean;
  /** How many free models are measurable right now — 0 when no key is configured. */
  measurableCount?: number;
}

/** How many real streams stand behind a model's row, or 0 when none were recorded. */
function sampleCount(model: AIModel): number {
  return model.metrics.inferenceSamples?.length ?? 0;
}

/** One row of the ranking. */
const Row: React.FC<{ entry: SpeedRankEntry; onInspect: (id: string) => void }> = ({
  entry,
  onInspect
}) => {
  const { model, tokensPerSec, rank } = entry;
  return (
    <tr>
      <td className="mp-fast__rank">{rank}</td>
      <td className="mp-fast__model">
        <button type="button" className="mp-fast__open" onClick={() => onInspect(model.id)}>
          {model.name}
        </button>
        <div className="mp-fast__provider" style={{ color: model.providerBadgeColor }}>
          {model.providerName}
        </div>
      </td>
      <td className="mp-fast__metric mp-fast__metric--lead">
        <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
          {tokensPerSec.toFixed(1)} t/s
        </strong>
      </td>
      <td className="mp-fast__metric">
        <MetricValue metric={ttftOf(model)} unit="ms" />
      </td>
      <td className="mp-fast__metric">
        <MetricValue metric={latencyOf(model)} unit="ms" />
      </td>
      <td className="mp-fast__metric">{priceLabel(model)}</td>
      <td className="mp-fast__samples" title="Real streams recorded on this machine">
        {sampleCount(model)}
      </td>
    </tr>
  );
};

export const FastestModels: React.FC<FastestModelsProps> = ({
  models,
  onInspectModel,
  onMeasureAll,
  isMeasuringAll = false,
  measurableCount = 0
}) => {
  const ranking = rankByThroughput(models);

  /**
   * The measure action, rendered in both states.
   *
   * The label states the count rather than just "Measure", because "Measure 0 free" is the
   * signal that the blocker is a missing key — not a slow network, not a bug. When the count is
   * zero the button stays enabled so pressing it explains why, which is more useful than a dead
   * control with no reason attached.
   */
  const measureButton = onMeasureAll ? (
    <button
      type="button"
      className="mp-btn mp-btn--sm mp-fast__measure"
      onClick={onMeasureAll}
      disabled={isMeasuringAll}
      title={
        measurableCount > 0
          ? `Run one real inference call per free model (${measurableCount} available) — free tiers only, so this spends no credit`
          : 'No free model is measurable yet — add a provider key under API Keys'
      }
    >
      <Play size={13} />
      <span>
        {isMeasuringAll
          ? 'Measuring…'
          : measurableCount > 0
            ? `Measure ${measurableCount} free models`
            : 'Measure free models'}
      </span>
    </button>
  ) : null;

  return (
    <div className="mp-fast">
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Zap size={18} color="var(--accent-blue)" />
            Fastest Models — Measured Output Speed
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span className="mp-pill" title="A real streamed inference call, run on this machine with your own key">
            <Gauge size={12} />
            {ranking.length} measured
          </span>
          {/* The top-up action only appears once the table exists — in the empty state the same
              button is rendered inside the explanation, where the reader actually is. */}
          {ranking.length > 0 && measureButton}
        </div>
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--space-4)' }}>
        Output tokens per second, taken from real inference calls made on this machine with your
        own keys — not from any vendor&rsquo;s advertised figure. A model appears here only after
        it has actually been measured, so the list grows as you use the site; a model with no
        reading is absent from the ranking rather than ranked last at zero.
      </p>

      {ranking.length === 0 ? (
        <div className="mp-state mp-fast__empty">
          <span className="mp-state__icon"><Gauge size={20} /></span>
          <h3 className="mp-state__title">Nothing measured yet</h3>
          <p className="mp-state__body">
            Output speed can only come from a real inference call, and none has run on this
            machine yet — a gateway probe measures reachability, not how fast a model writes.
            {measurableCount > 0 ? (
              <>
                {' '}
                <strong>{measurableCount} free models are ready to measure right now</strong> — one
                real call each, free tiers only, so this spends no credit.
              </>
            ) : (
              <>
                {' '}
                Add a provider key under <strong>API Keys</strong> first: with no key, there is
                nothing this page can call.
              </>
            )}
          </p>
          {measureButton && (
            <div className="mp-fast__empty-action">{measureButton}</div>
          )}
          <p className="mp-state__body" style={{ marginTop: 'var(--space-3)' }}>
            The published throughput figures other sites show are vendor marketing, not
            measurements — this ranking will not quote them as if they were ours.
          </p>
        </div>
      ) : (
        <div className="mp-card mp-fast__panel">
          <div className="mp-fast__scroll">
            <table className="mp-fast__grid">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Model</th>
                  <th scope="col">Output speed</th>
                  <th scope="col">First token</th>
                  <th scope="col">Gateway RTT</th>
                  <th scope="col">Price per 1M</th>
                  <th scope="col" title="Real streams recorded on this machine behind this row">
                    Streams
                  </th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((entry) => (
                  <Row key={entry.model.id} entry={entry} onInspect={onInspectModel} />
                ))}
              </tbody>
            </table>
          </div>
          <p className="mp-fast__footnote">
            Output speed is tokens per second over the decode window of a real response — the
            same figure the model cards show. First token and RTT are measured per listing;
            an em dash there means this browser has not taken that reading for it. Price is the
            published figure, qualified as the publisher&rsquo;s or a gateway&rsquo;s, and it is
            deliberately <em>beside</em> the speed rather than merged into it: how much a model
            costs per million tokens and how fast it writes are two separate facts, and merging
            them into one score would invent a weighting nobody chose. A quality-weighted
            ranking — cost per point of benchmark score — needs recorded benchmark scores, and
            none are recorded yet; that column stays absent rather than estimated.
          </p>
        </div>
      )}

      {/* The speed ranking also answers "which models are worth measuring" — the measure-all
          action is free-tier only, so paid models are measured one at a time from the drawer. */}
      <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginTop: 'var(--space-4)' }}>
        Measurements are yours: they live in this browser (and sync to your account when signed
        in), so the ranking you see is the one your keys actually produced.
      </p>
    </div>
  );
};

export default FastestModels;
