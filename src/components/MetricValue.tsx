import React from 'react';
import type { MetricValue as MetricValueShape } from '../types/model';

interface MetricValueProps {
  metric: MetricValueShape;
  unit: string;
  decimals?: number;
  /** Colour applied to measured values only; estimates are always muted. */
  color?: string;
  unavailableHint?: string;
  referenceHint?: string;
}

/**
 * Renders a metric together with its provenance.
 *
 * A measured reading shows in full colour, an estimate is muted and suffixed "est.", and
 * anything unmeasurable renders an em dash with an explanation. The point is that a reader
 * can never mistake one for another at a glance.
 *
 * Note on the `reference` label: the catalogue's reference figures are hand-written
 * ballpark values, not scraped from vendor documentation. The tooltip says so plainly
 * rather than implying a source that does not exist.
 */
export const MetricValue: React.FC<MetricValueProps> = ({
  metric,
  unit,
  decimals = 0,
  color = '#fff',
  unavailableHint = 'Not measurable without an API key and a real request',
  referenceHint = 'Catalogue estimate — not measured by this client, and not sourced from vendor documentation'
}) => {
  if (metric.source === 'unavailable' || metric.value === null) {
    return (
      <span
        className="mp-metric-none"
        title={unavailableHint}
        style={{ color: 'var(--text-muted)', cursor: 'help' }}
      >
        —
      </span>
    );
  }

  const text = `${metric.value.toFixed(decimals)}${unit}`;

  if (metric.source === 'reference') {
    return (
      <span title={referenceHint} style={{ color: 'var(--text-secondary)', cursor: 'help' }}>
        {text}
        <span style={{
          fontSize: '0.62rem',
          color: 'var(--text-muted)',
          marginLeft: '0.2rem',
          fontWeight: 400,
          letterSpacing: '0.02em'
        }}>
          est.
        </span>
      </span>
    );
  }

  return (
    <span title="Measured by this client this session" style={{ color, cursor: 'help' }}>
      {text}
    </span>
  );
};
