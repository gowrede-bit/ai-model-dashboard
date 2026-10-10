/**
 * The ModelPulse brand mark.
 *
 * One component so the header, the boot screen, the static pre-JavaScript frame and the social
 * card cannot drift apart — the mark was previously written out as a raw `<svg>` in three places
 * plus a fourth inside the favicon's data URI, and they were already disagreeing.
 *
 * What it draws, and why:
 *
 *   - **The pulse peak** (the tall spike on the upper lane) is live telemetry — the thing the app
 *     measures, and the thing the name promises.
 *   - **The dimmer lower lane** is the standby path the signal transfers onto when the first one
 *     fails. That is the failover router, which is what this product actually *does* rather than
 *     what it observes.
 *
 * A plain heartbeat line would have been the obvious mark and the wrong one: an EKG spike says
 * "monitoring" and nothing more, and monitoring alone is commodity. The transfer onto a second
 * lane is the one idea here that a generic status-monitor icon cannot carry, and it is drawn so
 * it still reads at 18px in the header — two lanes, one spike, no detail that needs a second look.
 *
 * The second lane is dimmed by opacity rather than dashed, because at 18px a dash pattern turns
 * into noise; opacity keeps the lane unmistakably secondary while holding one clean stroke.
 */

interface BrandMarkProps {
  /** Tile size in px. The mark inside is 60% of it, which matches every current usage. */
  size?: number;
  /**
   * Extra class for the tile. The header passes `mp-header__brand-mark`, which is also the
   * element the boot screen flies into — that class has to survive for the transition to find its
   * target.
   */
  className?: string;
}

/**
 * The live lane: baseline, pulse peak, baseline — ending where the transfer begins.
 *
 * The peak rises 6.5 of the box's 24 units, which is what keeps the mark reading as a pulse at
 * 18px: a shallow spike disappears at that size and the mark becomes two unrelated lines.
 */
const LIVE_LANE = 'M2 11.5h3.4l2.2-6.5 2.2 6.5H13';

/**
 * The standby lane the signal transfers onto: down from the junction, then away.
 *
 * The drop travels 6.5 down over 4 across rather than stepping straight down, so it reads as a
 * route changing rather than a value falling — in a status dashboard a near-vertical drop reads as
 * degradation, which is the opposite of what this lane means.
 */
const STANDBY_LANE = 'M13 11.5l4 6.5H22';

/** How far the standby lane is dimmed. Low enough to read as inactive, high enough to be seen. */
const STANDBY_OPACITY = 0.38;

export function BrandMark({ size = 30, className }: BrandMarkProps) {
  const mark = Math.round(size * 0.6);

  return (
    <span
      className={`mp-brand-mark ${className ?? ''}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={mark}
        height={mark}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={LIVE_LANE} />
        <path d={STANDBY_LANE} strokeOpacity={STANDBY_OPACITY} />
      </svg>
    </span>
  );
}
