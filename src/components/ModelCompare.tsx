import React, { useState } from 'react';
import { GitCompare, Copy, Check, X, Plus } from 'lucide-react';
import type { AIModel, HealthStatus } from '../types/model';
import { BENCHMARKS } from '../data/benchmarksData';
import {
  latencyOf,
  throughputOf,
  ttftOf,
  rateLimitLabel,
  contextWindowLabel,
  priceLabel,
  formatMoney
} from '../services/metricSelectors';
import { benchmarkReadingOf, formatBenchmarkScore } from '../services/benchmarkSelectors';
import {
  MAX_COMPARE_MODELS,
  canAddCompareModel,
  resolveCompareModels,
  withCompareModel,
  withoutCompareModel
} from '../services/compareSelection';
import { buildViewQuery } from '../services/deepLink';
import { MetricValue } from './MetricValue';
import { SourceLink } from './SourceLink';

/**
 * The side-by-side comparison tab.
 *
 * The decision this tab exists for is "which of these models do I call" — the one the
 * scoreboard found competitors (Vellum above all) getting the traffic for. Everything in the
 * table is drawn through the same selectors the cards and the drawer use, so a figure here
 * carries exactly the provenance it carries everywhere else: a measured reading is a measured
 * reading, a published price is qualified as the publisher's or a gateway's, and an unrecorded
 * benchmark score is an absence rather than a zero.
 *
 * The selection is owned by `App` (not here) because the URL is the second source of it — a
 * comparison is meant to be pasted into a PR. This component therefore never writes the URL; it
 * reports the selection it wants and the URL follows.
 */

interface ModelCompareProps {
  /** The whole catalogue, listings as everywhere else — the picker draws from it. */
  models: AIModel[];
  /** The selected listing ids, in column order. */
  compareIds: string[];
  /** Report a new selection — add, remove, or replace. */
  onChange: (ids: string[]) => void;
  /** Open the drawer on a listing, exactly like the catalogue's own Inspect action. */
  onInspectModel: (modelId: string) => void;
}

/** One row of the table. */
interface CompareRow {
  key: string;
  group: string;
  label: string;
  /** What the row means — travels as the row header's tooltip. */
  hint: string;
  render: (model: AIModel) => React.ReactNode;
}

/**
 * Status pill classes, mapped the same way `ModelCard` maps them.
 *
 * A pill name is derived here rather than in CSS from the raw status string because the raw
 * string is snake_case (`rate_limited`) and the class is not.
 */
function statusKind(status: HealthStatus, probed: boolean): string {
  if (status === 'rate_limited') return 'rate-limited';
  if (status === 'deprecated') return 'deprecated';
  if (status === 'down') return 'down';
  if (status === 'degraded') return 'degraded';
  return probed ? 'operational' : '';
}

const GROUPS = ['Identity', 'Cost', 'Scale', 'Measured here', 'Quality', 'Access'] as const;

const ROWS: CompareRow[] = [
  // ── Identity ──────────────────────────────────────────────────────────
  {
    key: 'provider',
    group: 'Identity',
    label: 'Provider',
    hint: 'The provider serving this listing',
    render: (m) => (
      <span style={{ color: m.providerBadgeColor, fontWeight: 600 }}>{m.providerName}</span>
    )
  },
  {
    key: 'category',
    group: 'Identity',
    label: 'Category',
    hint: 'The catalogue’s own classification — an editorial judgement, not a measurement',
    render: (m) => m.categoryLabel
  },
  {
    key: 'status',
    group: 'Identity',
    label: 'Status',
    hint: 'Reported status. A probe measures reachability; a provider status feed reports the provider’s own verdict',
    render: (m) => (
      <span className="mp-compare__status">
        <span
          className={`mp-status-dot mp-status-dot--${statusKind(m.status, m.metrics.probed) || 'unknown'}`}
          aria-hidden="true"
        />
        <span className={`mp-pill mp-pill--${statusKind(m.status, m.metrics.probed)}`}>
          {m.metrics.probed ? m.status.replace('_', ' ') : 'Not probed'}
        </span>
      </span>
    )
  },
  {
    key: 'apiFormat',
    group: 'Identity',
    label: 'API format',
    hint: 'The request shape this listing speaks — what decides if it is a drop-in',
    render: (m) => m.apiFormat
  },
  {
    key: 'modality',
    group: 'Identity',
    label: 'Modality',
    hint: 'As published by the provider’s model list, e.g. text+image->text',
    render: (m) =>
      m.modality ?? (
        <span className="mp-compare__absent" title="The provider’s model list did not report a modality for this listing">
          —
        </span>
      )
  },

  // ── Cost ──────────────────────────────────────────────────────────────
  {
    key: 'freeTier',
    group: 'Cost',
    label: 'Free tier',
    hint: 'The provider’s published free-tier terms for this listing',
    render: (m) => m.freeTierType
  },
  {
    key: 'price',
    group: 'Cost',
    label: 'Price per 1M tokens',
    hint: 'Published price, in and out. A gateway listing is qualified as one — an aggregator sets its own margin, so it is not the publisher’s rate',
    render: (m) =>
      m.pricing.inputPerMillion === undefined && m.pricing.outputPerMillion === undefined ? (
        <span className="mp-compare__absent" title="This listing publishes no price — which is not the same as free">
          Not published
        </span>
      ) : (
        priceLabel(m)
      )
  },
  {
    key: 'input',
    group: 'Cost',
    label: 'Input per 1M',
    hint: 'Cost of reading one million tokens, or Not published',
    render: (m) =>
      m.pricing.inputPerMillion === undefined ? (
        <span className="mp-compare__absent">Not published</span>
      ) : (
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatMoney(m.pricing.inputPerMillion)}</span>
      )
  },
  {
    key: 'output',
    group: 'Cost',
    label: 'Output per 1M',
    hint: 'Cost of writing one million tokens, or Not published',
    render: (m) =>
      m.pricing.outputPerMillion === undefined ? (
        <span className="mp-compare__absent">Not published</span>
      ) : (
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatMoney(m.pricing.outputPerMillion)}</span>
      )
  },
  {
    key: 'creditCard',
    group: 'Cost',
    label: 'Credit card',
    hint: 'Whether signing up for this provider requires a payment method',
    render: (m) => (m.requiresCreditCard ? 'Required' : 'Not required')
  },

  // ── Scale ─────────────────────────────────────────────────────────────
  {
    key: 'context',
    group: 'Scale',
    label: 'Context window',
    hint: 'Maximum context in tokens as published. An em dash means no provider advertises one',
    render: (m) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{contextWindowLabel(m, 'exact')}</span>
  },
  {
    key: 'maxOutput',
    group: 'Scale',
    label: 'Max output tokens',
    hint: 'The most the provider advertises generating in one response',
    render: (m) =>
      typeof m.maxOutputTokens === 'number' ? (
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{m.maxOutputTokens.toLocaleString('en-US')}</span>
      ) : (
        <span className="mp-compare__absent" title="The provider’s model list did not report a maximum output length">
          —
        </span>
      )
  },
  {
    key: 'parameters',
    group: 'Scale',
    label: 'Parameters',
    hint: 'Model size as published, e.g. 70B or 671B MoE',
    render: (m) =>
      m.parameterSize ?? (
        <span className="mp-compare__absent" title="No parameter count was recorded for this listing">
          —
        </span>
      )
  },
  {
    key: 'cutoff',
    group: 'Scale',
    label: 'Knowledge cutoff',
    hint: 'Training-data cutoff as reported by the provider’s registry',
    render: (m) =>
      m.knowledgeCutoff ?? (
        <span className="mp-compare__absent" title="The provider’s registry did not report a training-data cutoff">
          —
        </span>
      )
  },

  // ── Measured here ─────────────────────────────────────────────────────
  {
    key: 'rtt',
    group: 'Measured here',
    label: 'Gateway RTT',
    hint: 'Round trip to the gateway, probed from this browser this session',
    render: (m) => <MetricValue metric={latencyOf(m)} unit="ms" />
  },
  {
    key: 'ttft',
    group: 'Measured here',
    label: 'Time to first token',
    hint: 'Measured from a real inference call. Never derived — without a key the honest answer is unknown',
    render: (m) => <MetricValue metric={ttftOf(m)} unit="ms" />
  },
  {
    key: 'throughput',
    group: 'Measured here',
    label: 'Output throughput',
    hint: 'Tokens per second measured from a real stream',
    render: (m) => <MetricValue metric={throughputOf(m)} unit=" t/s" />
  },

  // ── Access ────────────────────────────────────────────────────────────
  {
    key: 'rateLimits',
    group: 'Access',
    label: 'Rate limits',
    hint: 'Published request and token limits. “Not published” is a sourced statement — a provider that publishes none is not the same as one that imposes none',
    render: (m) => rateLimitLabel(m)
  }
];

/**
 * One row per benchmark in the closed catalogue.
 *
 * A fixed set of rows rather than "whichever benchmarks appear in the selection" — a row that
 * appears only for some pairs of columns invites the reader to compare across different rows
 * without noticing. An unrecorded score renders as an em dash with the reason in the tooltip:
 * no score recorded is not a zero.
 */
const BENCHMARK_ROWS: CompareRow[] = BENCHMARKS.map((definition) => ({
  key: definition.id,
  group: 'Quality',
  label: definition.label,
  hint: definition.measures,
  render: (model: AIModel) => {
    const reading = benchmarkReadingOf(model, definition.id);
    if (!reading) {
      return (
        <span
          className="mp-compare__absent"
          title="No score recorded for this model on this benchmark. An absence is not a zero"
        >
          —
        </span>
      );
    }
    return (
      <span className="mp-compare__score">
        <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatBenchmarkScore(reading.score)}
        </strong>
        <SourceLink source={reading.source} />
      </span>
    );
  }
}));

const ALL_ROWS: CompareRow[] = [...ROWS, ...BENCHMARK_ROWS];

export const ModelCompare: React.FC<ModelCompareProps> = ({
  models,
  compareIds,
  onChange,
  onInspectModel
}) => {
  const [pickerValue, setPickerValue] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  /**
   * The columns: the selection resolved against the catalogue as it stands.
   *
   * Resolved on every render rather than stored, because the catalogue is a living thing — the
   * registry merges in after boot — so a selection made before a listing appeared has to find
   * it when it does. The same resolution drops ids the catalogue no longer holds.
   */
  const selected = resolveCompareModels(compareIds, models);
  const full = !canAddCompareModel(compareIds);

  const handleAdd = () => {
    if (!pickerValue) return;
    // The cap is enforced in the selection itself, so a second click landing before the disable
    // re-renders cannot overflow the table.
    onChange(withCompareModel(compareIds, pickerValue));
    setPickerValue('');
  };

  /**
   * Copy the comparison as a link.
   *
   * Built from the same writer the URL bar uses, so the copied link and the address bar can
   * never disagree. Guarded on `window` because the component renders during SSR in the test
   * suite, where there is no location to read.
   */
  const handleCopyLink = () => {
    if (typeof window === 'undefined' || selected.length === 0) return;
    const query = buildViewQuery({ tab: 'compare', model: null, compare: compareIds });
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    navigator.clipboard.writeText(url).then(
      () => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      },
      () => {
        /* clipboard refused — the URL bar already holds the same link */
      }
    );
  };

  return (
    <div className="mp-compare">
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <GitCompare size={18} color="var(--accent-blue)" />
            Side-by-Side Model Comparison
          </h2>
        </div>
        {selected.length > 0 && (
          <button type="button" className="mp-btn mp-btn--sm" onClick={handleCopyLink}>
            {copiedLink ? <Check size={13} /> : <Copy size={13} />}
            <span>{copiedLink ? 'Link copied' : 'Copy compare link'}</span>
          </button>
        )}
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--space-4)' }}>
        Pick up to {MAX_COMPARE_MODELS} listings and compare the dimensions that decide a call —
        price, context, measured speed, status and published benchmarks. Every figure keeps the
        provenance it has everywhere else on the site: measured readings were taken by this
        browser this session, prices are qualified as the publisher&rsquo;s or a gateway&rsquo;s, and a
        benchmark no one has recorded renders as an absence rather than a zero. The selection is
        the URL — copy the link and the comparison survives being pasted anywhere.
      </p>

      {/* Picker */}
      <div className="mp-card mp-compare__picker">
        <div className="mp-compare__picker-row">
          <select
            className="mp-rail-select"
            style={{ flex: 1, minWidth: 240 }}
            value={pickerValue}
            onChange={(e) => setPickerValue(e.target.value)}
            disabled={full}
            aria-label="Model to add to the comparison"
          >
            <option value="">
              {full
                ? `Comparison is full — remove a column to add another`
                : 'Choose a model to compare…'}
            </option>
            {models.map((m) => (
              <option key={m.id} value={m.id} disabled={compareIds.includes(m.id)}>
                {m.name} ({m.providerName})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="mp-btn mp-btn--primary"
            onClick={handleAdd}
            disabled={full || pickerValue === ''}
          >
            <Plus size={13} />
            <span>Add to compare</span>
          </button>
        </div>

        {selected.length > 0 && (
          <ul className="mp-compare__chips" aria-label="Models in the comparison">
            {selected.map((m) => (
              <li key={m.id} className="mp-compare__chip">
                <button
                  type="button"
                  className="mp-compare__chip-open"
                  onClick={() => onInspectModel(m.id)}
                  title={`Open the details drawer for ${m.name}`}
                >
                  {m.shortName}
                </button>
                <button
                  type="button"
                  className="mp-compare__chip-remove"
                  onClick={() => onChange(withoutCompareModel(compareIds, m.id))}
                  aria-label={`Remove ${m.name} from the comparison`}
                  title={`Remove ${m.name}`}
                >
                  <X size={11} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {selected.length === 0 && (
          <p className="mp-compare__picker-hint">
            Nothing compared yet. The catalogue has {models.length} listings — start with the two
            you are deciding between.
          </p>
        )}
      </div>

      {/* Table */}
      {selected.length > 0 && (
        <div className="mp-card mp-compare__panel">
          <div className="mp-compare__scroll">
            <table className="mp-compare__grid">
              <thead>
                <tr>
                  <th className="mp-compare__rowhead mp-compare__corner" scope="col">
                    Spec
                  </th>
                  {selected.map((m) => (
                    <th key={m.id} className="mp-compare__modelhead" scope="col">
                      <div className="mp-compare__modeltop">
                        <span className="mp-compare__modelname">{m.name}</span>
                        <button
                          type="button"
                          className="mp-compare__remove"
                          onClick={() => onChange(withoutCompareModel(compareIds, m.id))}
                          aria-label={`Remove ${m.name} from the comparison`}
                          title={`Remove ${m.name}`}
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <div className="mp-compare__modelmeta">
                        <span style={{ color: m.providerBadgeColor }}>{m.providerName}</span>
                        <span className="mp-compare__modelcat">{m.categoryLabel}</span>
                      </div>
                      <button
                        type="button"
                        className="mp-compare__inspect"
                        onClick={() => onInspectModel(m.id)}
                      >
                        Inspect
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GROUPS.map((group) => {
                  const rows = ALL_ROWS.filter((row) => row.group === group);
                  if (rows.length === 0) return null;
                  return (
                    <React.Fragment key={group}>
                      <tr className="mp-compare__grouprow">
                        <th colSpan={selected.length + 1} scope="colgroup">
                          {group === 'Measured here' ? 'Measured here — this browser, this session' : group}
                        </th>
                      </tr>
                      {rows.map((row) => (
                        <tr key={row.key}>
                          <th className="mp-compare__rowhead" scope="row" title={row.hint}>
                            {row.label}
                          </th>
                          {selected.map((m) => (
                            <td key={m.id} className="mp-compare__cell">
                              {row.render(m)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mp-compare__footnote">
            Benchmarks are percentages as the benchmark publisher&rsquo;s own leaderboard reports them —
            the comparison sites quote figures that disagree by more than ten points on some of
            these, so nothing here displays a score without the citation beside it. Measured rows
            are empty until you have run a real probe or inference call on this machine; an em
            dash there means nobody has measured it yet, not that it is slow.
          </p>
        </div>
      )}
    </div>
  );
};

export default ModelCompare;
