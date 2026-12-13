import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, Timer } from 'lucide-react';
import { APP_PATH } from '../services/siteRoutes';

/**
 * How long a first-time visitor gets on the landing before the dashboard takes over.
 *
 * Twelve seconds is deliberate. The hero is written to be understood in a couple of seconds, and
 * the live probe needs a few more to show that the numbers are real rather than a mock-up. The
 * old twenty-second window was long enough to feel like a second homepage.
 *
 * The timer also pauses the moment the reader scrolls. Someone who starts reading or exploring
 * has made a decision to stay; the page should not interrupt them mid-sentence. The control below
 * lets a reader stop it immediately as well.
 *
 * The duration lives here rather than in an environment variable because it is a copy decision,
 * not a deployment setting. Change it in one place and the component and its test follow.
 */
export const LANDING_AUTO_OPEN_MS = 12_000;

/** The page-level exit animation, then navigation. Matches the CSS keyframes below. */
export const LANDING_HANDOFF_MS = 720;

/** Reduced-motion visitors get a short fade instead of the full exit choreography. */
export const LANDING_REDUCED_HANDOFF_MS = 160;

/** How often the remaining time is recomputed. The countdown only displays whole seconds. */
const TICK_MS = 250;

interface LandingAutoOpenProps {
  /** Test seam. Production uses `LANDING_AUTO_OPEN_MS`. */
  durationMs?: number;
  /**
   * Start with the deadline held. Reserved for automated audits and screenshots that must not
   * navigate mid-run; a normal visit, including `?intro=1`, always starts the timer immediately.
   */
  startPaused?: boolean;
  /** True while the page is already animating out, which stops the timer and the controls. */
  leaving: boolean;
  /** Called exactly once when the countdown reaches zero. */
  onExpire: () => void;
}

/**
 * The first-visit handoff strip.
 *
 * This is a real timer with a visible, pauseable deadline, not a hidden `setTimeout` that
 * surprises the reader. It also pauses when the tab is hidden: coming back to a page that
 * navigated away while it was in the background is the worst version of this feature.
 *
 * The counter is deliberately not an `aria-live` region while it is running — announcing every
 * second would make the page unusable with a screen reader. The instructions are present in
 * `sr-only` text, and only state changes (paused, opening) are announced.
 */
export function LandingAutoOpen({
  durationMs = LANDING_AUTO_OPEN_MS,
  startPaused = false,
  leaving,
  onExpire
}: LandingAutoOpenProps) {
  const [remainingMs, setRemainingMs] = useState(durationMs);
  // Hydration-safe initial state: the server renders `paused = false`, so a `?hold=1` request is
  // applied after mount instead of in the initial render. Otherwise the server and client markup
  // would disagree and React would discard the prerendered hero.
  const [paused, setPaused] = useState(false);
  const expiredRef = useRef(false);

  useEffect(() => {
    // Hydration: the server cannot know `?hold=1`, so the first client render must match its
    // unpaused markup and the pause is applied immediately after. A setState in an effect is the
    // point here, not an accident.
    // eslint-disable-next-line react/set-state-in-effect
    if (startPaused) setPaused(true);
  }, [startPaused]);

  // A hidden tab pauses the countdown. We do not auto-resume when the visitor comes back: the
  // deadline they saw is no longer trustworthy, so the strip says it is paused and offers Resume.
  useEffect(() => {
    const pauseIfHidden = () => {
      if (document.hidden) setPaused(true);
    };

    document.addEventListener('visibilitychange', pauseIfHidden);
    pauseIfHidden();
    return () => document.removeEventListener('visibilitychange', pauseIfHidden);
  }, []);

  // Scrolling is a signal that the visitor is reading, not waiting to be handed off. Pause once.
  // A reader who explicitly presses Resume has opted back in, so later scroll events do not keep
  // fighting the control.
  useEffect(() => {
    let pausedForScroll = false;

    const pauseOnScroll = () => {
      if (pausedForScroll) return;
      const offset =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      if (offset <= 0) return;
      pausedForScroll = true;
      setPaused(true);
    };

    // Deliberately not evaluated on mount. A browser-restored scroll position is not a decision
    // to stay, and every visit must start with a running timer rather than a Resume prompt.
    // Scrolling after the page has loaded still pauses the handoff.
    window.addEventListener('scroll', pauseOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', pauseOnScroll);
  }, []);

  // A fixed decrement rather than wall-clock arithmetic: the timer is a UX affordance, and this
  // keeps it accurate under tests and immune to a suspended tab's clock jumping forward.
  useEffect(() => {
    if (paused || leaving) return;

    const id = window.setInterval(() => {
      setRemainingMs((current) => Math.max(0, current - TICK_MS));
    }, TICK_MS);

    return () => window.clearInterval(id);
  }, [paused, leaving]);

  // Expiry is derived state, not a side effect inside the interval updater: React may invoke an
  // updater more than once, and navigating twice would be the one bug this feature cannot have.
  useEffect(() => {
    if (remainingMs > 0 || expiredRef.current) return;
    expiredRef.current = true;
    onExpire();
  }, [remainingMs, onExpire]);

  const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const progress = durationMs > 0 ? Math.max(0, Math.min(1, remainingMs / durationMs)) : 0;
  const announce = paused || leaving ? 'polite' : 'off';

  return (
    <div className="mp-landing__timer" role="region" aria-label="Automatic dashboard handoff">
      <span className="mp-landing__timer-progress" aria-hidden="true">
        <span style={{ width: `${progress * 100}%` }} />
      </span>

      <div className="mp-landing__timer-inner">
        <span className="mp-landing__timer-status" aria-live={announce}>
          <Timer size={12} aria-hidden="true" />
          {leaving ? (
            <span className="mp-landing__timer-copy">Opening dashboard…</span>
          ) : paused ? (
            <span className="mp-landing__timer-copy">Auto-open paused</span>
          ) : (
            <span className="mp-landing__timer-copy">
              <span className="mp-landing__timer-prefix">First visit · </span>
              dashboard opens in <strong>{seconds}s</strong>
            </span>
          )}
        </span>

        <span className="mp-landing__timer-actions">
          <button
            type="button"
            className="mp-landing__timer-toggle"
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
            aria-label={
              paused
                ? 'Resume automatic dashboard opening'
                : 'Pause automatic dashboard opening'
            }
            disabled={leaving}
          >
            {paused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <a href={APP_PATH} className="mp-landing__timer-open">
            Open now
            <ArrowRight size={11} aria-hidden="true" />
          </a>
        </span>
      </div>

      <span className="sr-only">
        This page opens the dashboard automatically after{' '}
        {Math.max(1, Math.round(durationMs / 1000))} seconds. Pause automatic opening to stay, or
        open the dashboard now.
      </span>
    </div>
  );
}
