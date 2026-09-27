/**
 * Sparkline scaling.
 *
 * These live outside the component module so `LiveSparkline.tsx` exports only a component
 * (keeping React Fast Refresh working) and so the scaling maths is testable without a DOM.
 * Same reasoning as `metricSelectors`.
 *
 * The domain is anchored at zero and rounded up to a fixed step, rather than stretched to
 * whatever the current window happens to contain. That matters: with window-relative scaling a
 * 120–140ms series and a 300–1400ms series render as visually identical full-amplitude wiggle,
 * so the chart could not tell you whether anything was actually wrong. Anchoring at zero means
 * vertical position carries real magnitude — a line near the top is a slow gateway.
 *
 * Anchoring alone is not enough, though. A per-series domain still rounds each chart to its own
 * peak, so a *set* of charts is not comparable and the ordering inverts; see `sharedDomainMax`.
 */

export const DOMAIN_STEP_MS = 250;
export const MIN_DOMAIN_MS = 500;

/**
 * How far above the catalogue's median gateway the shared card axis reaches.
 *
 * Two, not more: the axis has to leave room for a genuinely slow gateway without letting one
 * outlier dictate the scale for every other card. See `sharedDomainMax`.
 */
export const OUTLIER_MULTIPLE = 2;

/** Vertical padding inside the plot box, in px. */
export const PAD_Y = 4;

/** Upper bound of the y-axis: the peak sample rounded up to the next step, never below the floor. */
export function sparklineDomainMax(
  data: number[],
  step: number = DOMAIN_STEP_MS,
  min: number = MIN_DOMAIN_MS
): number {
  if (!data || data.length === 0) return min;
  const peak = Math.max(...data);
  return Math.max(min, Math.ceil(peak / step) * step);
}

/**
 * One y-axis for a whole set of charts, so their vertical positions are comparable.
 *
 * The per-series domain above is correct for a single chart and wrong for a grid of them. Because
 * it rounds *each series to its own peak*, every chart ends up filling roughly the same fraction
 * of its box — and worse, the ordering inverts. Measured on a realistic catalogue: a gateway
 * peaking at 500ms draws at y=7.3 (near the top) while one peaking at 2532ms draws at y=8.8,
 * *below* it. The README's promise that "a line near the top is a slow gateway" only holds when
 * the domain is shared, because only then does a given number map to a given height everywhere.
 *
 * The cap is what makes sharing survivable. A single 20× outlier would otherwise squash every
 * other card into a flat line at the bottom; anchoring the axis at `OUTLIER_MULTIPLE` × the
 * median peak instead pins that outlier to the top edge — which reads correctly as "far slower
 * than everything else" — and leaves the rest of the catalogue legible. Values above the axis are
 * clamped by `sparklinePoints`; their true magnitude is still stated in the numeric readout and
 * in the accessible label, so nothing is hidden by the clamp.
 *
 * Empty series contribute nothing, so a catalogue where nothing has been probed yet returns the
 * floor rather than a zero-height axis.
 */
export function sharedDomainMax(
  series: number[][],
  step: number = DOMAIN_STEP_MS,
  min: number = MIN_DOMAIN_MS,
  multiple: number = OUTLIER_MULTIPLE
): number {
  const peaks = series
    .filter((s) => s && s.length > 0)
    .map((s) => Math.max(...s))
    .filter((peak) => Number.isFinite(peak) && peak > 0);

  if (peaks.length === 0) return min;

  const sorted = [...peaks].sort((a, b) => a - b);
  const median = sorted[Math.floor((sorted.length - 1) / 2)];
  return Math.max(min, Math.ceil((median * multiple) / step) * step);
}

/**
 * Map samples to plot coordinates against a fixed zero-anchored domain.
 *
 * Values above the domain clamp to the top edge rather than drawing outside the box. With a
 * per-series domain this was a guard against the peak changing after the domain was computed;
 * with a shared axis it is the intended behaviour for anything past the cap, and keeps the SVG
 * valid either way.
 */
export function sparklinePoints(
  data: number[],
  plotWidth: number,
  height: number,
  domainMax: number
): { x: number; y: number }[] {
  const usable = height - PAD_Y * 2;
  const lastIndex = data.length - 1;
  return data.map((val, idx) => {
    const ratio = val / domainMax;
    const y = height - PAD_Y - ratio * usable;
    return {
      x: lastIndex === 0 ? 0 : (idx / lastIndex) * plotWidth,
      // Invert Y because SVG 0 is at the top; clamp into the padded band.
      y: Math.min(height - PAD_Y, Math.max(PAD_Y, y))
    };
  });
}
