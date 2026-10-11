import { useMemo, useId } from 'react';
import type { HealthStatus } from '../types/model';
import { sparklineDomainMax, sparklinePoints, sparklinePointsByTime } from '../services/sparklineScale';

interface LiveSparklineProps {
  /** Measured samples, oldest first. Empty until the first reading exists. */
  data: number[];
  /**
   * Epoch-ms timestamp for each entry in `data`, in the same order.
   *
   * Supplying these makes the horizontal axis proportional to **elapsed time** instead of to
   * sample index, so an idle gap draws as a gap and a burst draws as a burst. Omit them and the
   * series is spaced evenly — the honest fallback for a caller that has no timestamps to plot.
   * Ignored unless it is the same length as `data`.
   */
  times?: number[];
  status: HealthStatus;
  width?: number;
  height?: number;
  isLive?: boolean;
  /**
   * Scale to the container instead of rendering at a fixed pixel size. Used by the detail
   * modal, where a fixed 700px chart previously overflowed and was clipped on narrow screens.
   */
  responsive?: boolean;
  /** Axis rounding step. Defaults suit milliseconds; throughput needs a much smaller step. */
  domainStep?: number;
  /** Axis floor, so a small series does not stretch to fill the box. */
  domainMin?: number;
  /**
   * A fixed axis maximum, shared with a set of sibling charts.
   *
   * Overrides the per-series auto domain. Without it, each chart is scaled to its own peak, so
   * the same reading lands at a different height on every card and a slow gateway can draw below
   * a fast one. Pass one value for a whole grid (see `sharedDomainMax`) and vertical position
   * means the same thing everywhere.
   */
  domainMax?: number;
  /** What this series measures, for the accessible label. */
  label?: string;
  /** Unit suffix for the accessible label. */
  unit?: string;
  /** Shown when there is nothing to plot yet. */
  emptyLabel?: string;
}

export const LiveSparkline: React.FC<LiveSparklineProps> = ({
  data,
  times,
  status,
  width = 130,
  height = 32,
  isLive = true,
  responsive = false,
  domainStep,
  domainMin,
  domainMax,
  label = 'Series',
  unit = '',
  emptyLabel = 'no readings yet'
}) => {
  const uniqueId = useId().replace(/:/g, '');

  // A shared axis wins when one is supplied, so a grid of cards is directly comparable. Otherwise
  // the series is scaled to its own peak.
  const resolvedDomainMax = useMemo(
    () => domainMax ?? sparklineDomainMax(data, domainStep, domainMin),
    [domainMax, data, domainStep, domainMin]
  );

  // Timestamps win when they are usable: they are what turns the horizontal axis into elapsed
  // time. A series that spans no time at all (one reading, or several sharing a timestamp) falls
  // back to even spacing inside `sparklinePointsByTime`, so this needs no special case here.
  const points = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (times && times.length === data.length) {
      return sparklinePointsByTime(
        data.map((value, idx) => ({ at: times[idx], value })),
        width,
        height,
        resolvedDomainMax
      );
    }
    return sparklinePoints(data, width, height, resolvedDomainMax);
  }, [data, times, width, height, resolvedDomainMax]);

  const pathD = useMemo(() => {
    // A line needs two points. One sample is a reading, not a trend, and is drawn as a dot.
    if (points.length < 2) return '';
    return points.reduce(
      (acc, pt, idx) => (idx === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`),
      ''
    );
  }, [points]);

  const areaD = pathD ? `${pathD} L ${width},${height} L 0,${height} Z` : '';
  const lastPoint = points.length > 0 ? points[points.length - 1] : null;
  const singlePoint = points.length === 1 ? points[0] : null;

  const color =
    status === 'operational'
      ? '#10b981'
      : status === 'down'
      ? '#ef4444'
      : status === 'deprecated'
      ? '#a855f7'
      : status === 'rate_limited'
      ? '#f97316'
      : '#f59e0b';

  const gradientId = `grad-${status}-${uniqueId}`;
  const hasLine = pathD !== '';

  const ariaLabel =
    data && data.length > 0
      ? `${label}: ${data.length} sample${data.length === 1 ? '' : 's'}, ` +
        `range ${Math.min(...data)} to ${Math.max(...data)}${unit}`
      : `${label}: no samples yet`;

  const wrapperStyle: React.CSSProperties = responsive
    ? { position: 'relative', width: '100%' }
    : { position: 'relative', width: `${width}px`, height: `${height}px` };

  return (
    <div style={wrapperStyle}>
      <svg
        {...(responsive
          ? { viewBox: `0 0 ${width} ${height}`, style: { display: 'block', width: '100%', height: 'auto' } }
          : { width, height, style: { display: 'block', overflow: 'visible' } })}
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {hasLine ? (
          <>
            <path d={areaD} fill={`url(#${gradientId})`} />
            <path
              d={pathD}
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {isLive && lastPoint && (
              <circle cx={lastPoint.x} cy={lastPoint.y} r="3" fill={color} stroke="#0a0d14" strokeWidth="1.2" />
            )}
          </>
        ) : singlePoint ? (
          <>
            {/* Exactly one reading. Drawn as a single point on a faint level guide rather than a
                line, so it cannot be read as a trend — and so the first measurement is visible
                straight away instead of looking like nothing was recorded. */}
            <line
              x1="0"
              y1={singlePoint.y}
              x2={width}
              y2={singlePoint.y}
              stroke={color}
              strokeWidth="1"
              strokeDasharray="2 4"
              opacity="0.4"
            />
            <circle
              cx={width / 2}
              cy={singlePoint.y}
              r="4"
              fill={color}
              stroke="#0a0d14"
              strokeWidth="1.4"
            />
          </>
        ) : (
          <>
            {/* Nothing measured yet. */}
            <line
              x1="0"
              y1={height / 2}
              x2={width}
              y2={height / 2}
              stroke="var(--border-medium)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x={width / 2}
              y={height / 2 - 5}
              textAnchor="middle"
              fontSize="9"
              fill="var(--text-muted)"
            >
              {emptyLabel}
            </text>
          </>
        )}
      </svg>
    </div>
  );
};
