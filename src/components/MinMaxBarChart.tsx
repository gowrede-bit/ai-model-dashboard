import React, { useMemo, useId } from 'react';
import type { HealthStatus } from '../types/model';
import { sparklineDomainMax } from '../services/sparklineScale';

/**
 * One bucket's worth of data: a time-aligned window with a min and max.
 * Matches the output shape of `bucketByMinute`.
 */
export interface MinMaxBucket {
  /** Start of the bucket, epoch ms (always aligned to the bucket size). */
  t: number;
  min: number;
  max: number;
}

interface MinMaxBarChartProps {
  /** One bucket per minute (or per whatever interval the caller chose). */
  data: MinMaxBucket[];
  /** Status colour drives the bar tint. */
  status: HealthStatus;
  /** SVG viewBox width. Defaults suit the detail-drawer chart slot. */
  width?: number;
  /** SVG viewBox height. */
  height?: number;
  /** Make the SVG fill its parent (uses viewBox + width 100%). */
  responsive?: boolean;
  /** Floor on the y-axis. */
  domainFloor?: number;
  /** Hard ceiling for the y-axis. Auto-derived from the data when omitted. */
  domainMax?: number;
  /** Step size used when auto-deriving the domain (ms for latency, t/s for throughput). */
  domainStep?: number;
  /** Accessible label describing what the chart shows. */
  label?: string;
  /** Unit suffix for the readable label (e.g. "ms", " t/s"). */
  unit?: string;
  /** Text shown when there is no data. */
  emptyLabel?: string;
}

/**
 * Apple Health-style range bar chart.
 *
 * Each bucket is rendered as a thin vertical line whose top is the bucket's
 * max and whose bottom is the bucket's min. The whole chart shares a single
 * y-axis so vertical position is comparable across cards and a reader can
 * spot both the global min and the global max at a glance — those two
 * numbers are printed in the chart's top-right and bottom-right corners so
 * they do not need a second legend to be read.
 *
 * The shape was lifted from the system heart-rate panel on watchOS, which
 * compresses ~400 minutes of 1Hz samples into a viewport-sized strip
 * without losing the worst and best readings in each minute. Same idea here:
 * collapse a stream of model measurements into one bar per bucket so the
 * sparkline no longer flattens away the real range. The bucket is the
 * caller's choice, and the chart neither knows nor assumes its size.
 *
 * Each bar sits at its bucket's own timestamp, so the horizontal axis is
 * elapsed time. Laying the buckets out by index instead — one equal slot
 * each — drew a session measured once a minute for ten minutes identically
 * to one measured once, then again an hour later, and hid the hour.
 */
export const MinMaxBarChart: React.FC<MinMaxBarChartProps> = ({
  data,
  status,
  width = 380,
  height = 110,
  responsive = false,
  domainFloor,
  domainMax,
  domainStep,
  label = 'Series',
  unit = '',
  emptyLabel = 'no readings yet'
}) => {
  const uniqueId = useId().replace(/:/g, '');

  // Global min/max are drawn as labels in the chart corners. Compute once.
  const { globalMin, globalMax } = useMemo(() => {
    if (!data || data.length === 0) return { globalMin: null, globalMax: null };
    let mn = Infinity;
    let mx = -Infinity;
    for (const b of data) {
      if (b.min < mn) mn = b.min;
      if (b.max > mx) mx = b.max;
    }
    return {
      globalMin: mn === Infinity ? null : mn,
      globalMax: mx === -Infinity ? null : mx
    };
  }, [data]);

  // The y-axis: the highest value across all min/max pairs, with the optional
  // shared-domain override for cross-card comparability (same logic as the
  // sparkline so a fast gateway can't read slower than a slow one).
  const resolvedDomainMax = useMemo(
    () => {
      if (domainMax !== undefined) return domainMax;
      const peaks = (data ?? []).map((b) => b.max);
      return sparklineDomainMax(peaks, domainStep, domainFloor);
    },
    [domainMax, data, domainStep, domainFloor]
  );

  // Top and bottom padding leave room for the MAX / MIN labels without
  // colliding with the bars. 16px on each side is enough for a 9px text label.
  const topPad = 16;
  const bottomPad = 16;
  const plotH = Math.max(1, height - topPad - bottomPad);

  // Map a value to its y coordinate, mirroring the sparkline formula: 0 sits
  // at the baseline (topPad + plotH), resolvedDomainMax sits at the top.
  const yFor = (val: number): number => {
    if (resolvedDomainMax <= 0) return topPad + plotH;
    return topPad + plotH - (val / resolvedDomainMax) * plotH;
  };

  // Status → colour. A neutral grey covers the unprobed / unknown case.
  const color =
    status === 'operational' ? '#10b981' :
    status === 'down' ? '#ef4444' :
    status === 'deprecated' ? '#a855f7' :
    status === 'rate_limited' ? '#f97316' :
    status === 'degraded' ? '#f59e0b' :
    '#94a3b8';

  const wrapperStyle: React.CSSProperties = responsive
    ? { position: 'relative', width: '100%' }
    : { position: 'relative', width: `${width}px`, height: `${height}px` };

  const svgProps = responsive
    ? { viewBox: `0 0 ${width} ${height}`, style: { display: 'block', width: '100%', height: 'auto' as const } }
    : { width, height, style: { display: 'block', overflow: 'visible' as const } };

  const hasData = data && data.length > 0;

  const ariaLabel = hasData && globalMin !== null && globalMax !== null
    ? `${label}: ${data.length} bar${data.length === 1 ? '' : 's'}, range ${Math.round(globalMin)} to ${Math.round(globalMax)}${unit}`
    : `${label}: ${emptyLabel}`;

  return (
    <div style={wrapperStyle}>
      <svg {...svgProps} aria-label={ariaLabel} role="img">
        {/* Baseline. Just visible enough to anchor the bottom of the chart. */}
        <line
          x1="0" y1={topPad + plotH}
          x2={width} y2={topPad + plotH}
          stroke="var(--border-subtle)" strokeWidth="1"
        />

        {!hasData && (
          <g>
            <line
              x1="0" y1={topPad + plotH / 2}
              x2={width} y2={topPad + plotH / 2}
              stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3"
            />
            <text
              x={width / 2}
              y={topPad + plotH / 2 - 4}
              textAnchor="middle"
              fontSize="10"
              fill="var(--text-muted)"
            >
              {emptyLabel}
            </text>
          </g>
        )}

        {hasData && (() => {
          // Bars are placed by their bucket's own timestamp, so a gap in the measurements draws
          // as a gap. Buckets sharing one timestamp have no span to lay out against, so they fall
          // back to equal slots rather than stacking on one x.
          const ordered = [...data].sort((a, b) => a.t - b.t);
          const slotW = width / ordered.length;
          // Bar width tapers as more buckets arrive. Floor 1px so a single tick
          // is still drawn; ceiling 4px so 20 buckets don't crowd each other.
          const barW = Math.max(1, Math.min(4, slotW * 0.45));
          const first = ordered[0].t;
          const span = ordered[ordered.length - 1].t - first;
          // Half a bar of inset keeps the outermost bars inside the box instead of clipped
          // against its edge, where half of each would be cut off.
          const bandW = Math.max(0, width - barW);
          const xFor = (bucket: MinMaxBucket, idx: number): number => {
            if (span > 0) return barW / 2 + ((bucket.t - first) / span) * bandW;
            if (ordered.length === 1) return width / 2;
            return slotW * (idx + 0.5);
          };
          const gradientId = `grad-range-${uniqueId}`;

          return (
            <>
              {/* Soft fill behind every bar, so the bar reads as a "thick" stroke
                  rather than a hairline. Two stacked strokes (background fill +
                  foreground tint) avoid any per-bar <rect> and stay cheap. */}
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={color} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={color} stopOpacity="0.15" />
                </linearGradient>
              </defs>

              {ordered.map((b, i) => {
                const x = xFor(b, i);
                const yTop = yFor(b.max);
                const yBottom = yFor(b.min);
                // Force at least 2px of vertical extent so a bucket whose
                // min and max collide (one sample) still reads as a bar.
                const yLow = Math.min(yTop, yBottom);
                const yHigh = Math.max(yTop, yBottom);
                return (
                  <g key={b.t}>
                    {/* Faint fill behind the bar */}
                    <line
                      x1={x} x2={x}
                      y1={yLow} y2={yHigh}
                      stroke={`url(#${gradientId})`}
                      strokeWidth={barW + 1.5}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                    {/* Sharp bar on top */}
                    <line
                      x1={x} x2={x}
                      y1={yLow} y2={yHigh}
                      stroke={color}
                      strokeWidth={barW}
                      strokeLinecap="round"
                    />
                    {/* Tiny max-marker. Helps when a bucket is one sample and
                        collapses to a dot — the reader still sees where it sits. */}
                    <circle cx={x} cy={yTop} r={Math.max(1, barW * 0.5)} fill={color} />
                  </g>
                );
              })}
            </>
          );
        })()}

        {/* MAX / MIN labels in the chart's top-right and bottom-right corners,
            so the reader gets the answer without consulting a legend. */}
        {globalMax !== null && (
          <text
            x={width - 6}
            y={topPad - 4}
            textAnchor="end"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="var(--text-tertiary)"
            letterSpacing="0.04em"
          >
            <tspan fill="var(--text-muted)">MAX </tspan>
            {Math.round(globalMax)}{unit}
          </text>
        )}
        {globalMin !== null && (
          <text
            x={width - 6}
            y={height - 4}
            fontFamily="var(--font-mono)"
            fontSize="9"
            fill="var(--text-tertiary)"
            textAnchor="end"
            letterSpacing="0.04em"
          >
            <tspan fill="var(--text-muted)">MIN </tspan>
            {Math.round(globalMin)}{unit}
          </text>
        )}
      </svg>
    </div>
  );
};