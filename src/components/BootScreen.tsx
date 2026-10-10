import { useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import type { BootLine, BootLineState } from '../services/bootSequence';
import { BrandMark } from './BrandMark';

interface BootScreenProps {
  /** False once the app is ready to be seen. Drives the exit, which this component animates. */
  visible: boolean;
  lines: BootLine[];
  /** Called by the skip affordance. `App` also ends boot on its own timeout. */
  onSkip: () => void;
}

/** What a line's state looks like in the log: a glyph and a colour. */
const GLYPH: Record<BootLineState, { mark: string; className: string }> = {
  pending: { mark: '·', className: 'mp-boot__glyph--pending' },
  done: { mark: '✓', className: 'mp-boot__glyph--done' },
  unavailable: { mark: '–', className: 'mp-boot__glyph--unavailable' },
  queued: { mark: '›', className: 'mp-boot__glyph--queued' }
};

/**
 * The pulse trace — the brand mark's own waveform, tiled across the frame.
 *
 * It is the one piece of motion on this screen that is decorative, and it earns its place
 * because it is not an invention: it is the exact path `BrandMark` draws, repeated. The base
 * path sits underneath at low opacity and a short lit segment travels along it, so the frame
 * reads as a scope already running rather than a progress bar that has not moved yet.
 *
 * Driven by CSS (`stroke-dashoffset`), not by a timer in JS, so it costs one composited
 * element and cannot hold the app up — and it is disabled outright under reduced motion.
 */
const TRACE_D = [
  'M0 24',
  'H40 L56 8 L72 40 L88 24 H125',
  'H165 L181 8 L197 40 L213 24 H250',
  'H290 L306 8 L322 40 L338 24 H375',
  'H415 L431 8 L447 40 L463 24 H500',
  'H540 L556 8 L572 40 L588 24 H625',
  'H665 L681 8 L697 40 L713 24 H750',
  'H790 L806 8 L822 40 L838 24 H875',
  'H915 L931 8 L947 40 L963 24 H1000'
].join(' ');

/**
 * The boot screen: the first painted frame, and the thing that becomes the app.
 *
 * Two design constraints shape everything here.
 *
 * **It shows real work.** Every line is a genuine startup step resolved by `App` from real
 * network calls — see `services/bootSequence.ts`. Nothing advances on a timer. A line whose call
 * has not answered yet is drawn still pending, and one that failed is drawn unavailable with the
 * reason. The progress rule is the ratio of lines that have actually resolved, so it moves in
 * steps as real calls answer rather than sliding smoothly toward a number nobody earned.
 *
 * **It must never hold the app hostage.** `App` ends boot on its own timeout and the sweep
 * continues in the background regardless, so this screen is always short and always skippable —
 * click, or any key.
 *
 * On exit it does not simply disappear. The brand mark flies to its real position in the app
 * header and the rest of the frame fades behind it, so the page reads as this screen *becoming*
 * the app rather than being replaced by it. That is a shared-element transition: the mark is
 * measured in both places and animated between them, which is why the app shell is mounted (but
 * transparent) underneath the whole time — the target has to exist to be measured.
 */
export function BootScreen({ visible, lines, onSkip }: BootScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<'open' | 'exiting' | 'gone'>('open');

  // Begin the exit the moment the app says it is ready. Adjusting state during render is React's
  // sanctioned way to derive from props without a synchronous effect — the same pattern
  // `ModelCatalog` uses to hold grid order during a sweep — and it re-renders before the browser
  // paints, so there is no frame where the app is ready and this screen has not started leaving.
  if (!visible && phase === 'open') setPhase('exiting');

  // Take over from the static frame in index.html. It paints before any JavaScript runs, so the
  // page is never blank; this screen is identical in composition and removes it, and the swap is
  // invisible because the brand, headline and log area occupy the same boxes.
  useEffect(() => {
    document.getElementById('mp-boot-static')?.remove();
  }, []);

  // Skip on any key. Keyboard is how most of this audience dismisses things, and a screen that
  // only responds to a click is a screen that feels stuck.
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = () => onSkip();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, onSkip]);

  // The animation itself. Animating is a side effect, so it belongs here rather than during
  // render; it is keyed on the phase, which was set above.
  useEffect(() => {
    if (phase !== 'exiting') return;

    const root = rootRef.current;
    const mark = markRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reduced motion gets a plain fade: a flying logo is exactly the kind of large, gratuitous
    // movement the setting exists to suppress, and the screen still resolves in ~200ms.
    if (reduced) {
      root
        ?.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: 'linear',
          fill: 'forwards'
        })
        .finished.then(() => setPhase('gone'))
        .catch(() => setPhase('gone'));
      return;
    }

    const FLIGHT_MS = 560;
    const target = document.querySelector('.mp-header__brand-mark');

    if (mark && target) {
      const from = mark.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      // It is a real header element, already laid out, so both rects are valid even though the
      // shell is still transparent underneath this screen.
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const scale = from.width === 0 ? 1 : to.width / from.width;

      mark.animate(
        [
          { transform: 'translate(0px, 0px) scale(1)' },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }
        ],
        { duration: FLIGHT_MS, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
      );
    }

    // Everything except the mark leaves first, so the mark reads as the one thing that survives
    // into the app rather than as decoration clearing away.
    for (const [el, delay] of [
      [logRef.current, 0],
      [copyRef.current, 60]
    ] as const) {
      el?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        delay,
        easing: 'ease-out',
        fill: 'forwards'
      });
    }

    root?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 200,
      delay: FLIGHT_MS - 80,
      easing: 'ease-in',
      fill: 'forwards'
    });

    const timer = window.setTimeout(() => setPhase('gone'), FLIGHT_MS + 120);
    return () => window.clearTimeout(timer);
  }, [visible, phase]);

  if (phase === 'gone') return null;

  // Progress is the ratio of lines that have genuinely resolved. A line that failed counts as
  // resolved — "this provider's feed did not answer" is an answer, and the log says so — because
  // the alternative is a bar that stalls on the one thing that will never come back.
  const resolved = lines.filter((l) => l.state === 'done' || l.state === 'unavailable').length;
  const progress = lines.length === 0 ? 0 : resolved / lines.length;

  return (
    <div
      ref={rootRef}
      className="mp-boot"
      role="status"
      aria-live="polite"
      aria-label="ModelPulse AI is starting"
      onClick={onSkip}
    >
      <div className="mp-boot__frame">
        {/* Instrument strip: the brand on the left, the live log label on the right. */}
        <div className="mp-boot__bar">
          <span ref={markRef} className="mp-boot__mark">
            <BrandMark size={34} />
          </span>
          <span className="mp-boot__wordmark">
            ModelPulse<span>·ai</span>
          </span>

          <span className="mp-boot__bar-meta">
            <Terminal size={11} aria-hidden="true" />
            <span>boot</span>
            <span className="mp-boot__caret" aria-hidden="true" />
          </span>

          <span className="mp-boot__skip">
            <X size={11} aria-hidden="true" /> press any key to skip
          </span>
        </div>

        {/* The trace. Decorative, and the only motion here that is. */}
        <div className="mp-boot__trace" aria-hidden="true">
          <svg viewBox="0 0 1000 48" preserveAspectRatio="none" focusable="false">
            <path className="mp-boot__trace-base" d={TRACE_D} />
            <path className="mp-boot__trace-lit" d={TRACE_D} />
          </svg>
        </div>

        <div ref={copyRef} className="mp-boot__copy">
          <h1 className="mp-boot__headline">
            Real-time AI model status &amp; <em>fallback router</em>
          </h1>
          <p className="mp-boot__sub">
            Live multi-provider latency, free-tier terms and gateway health — measured from your
            machine, never estimated.
          </p>
        </div>

        <div ref={logRef} className="mp-boot__log">
          <ul className="mp-boot__lines">
            {lines.map((line) => {
              const glyph = GLYPH[line.state];
              return (
                <li key={line.id} className={`mp-boot__line mp-boot__line--${line.state}`}>
                  <span className={`mp-boot__glyph ${glyph.className}`} aria-hidden="true">
                    {glyph.mark}
                  </span>
                  <span className="mp-boot__label">{line.label}</span>
                  <span className="mp-boot__leader" aria-hidden="true" />
                  <span className="mp-boot__detail">{line.detail || '…'}</span>
                </li>
              );
            })}
          </ul>

          {/*
            A determinate rule, not an indeterminate shimmer: it reports how many startup steps
            have actually answered. It moves in steps because that is how the work arrives.
          */}
          <div
            className="mp-boot__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={lines.length}
            aria-valuenow={resolved}
            aria-label="Startup steps resolved"
          >
            <span className="mp-boot__progress-fill" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>

        {/*
          The promise, stated as a footer rather than as a slogan. It is here because this screen
          is the first thing anyone reads and the claim is the one the whole app is built on — and
          because the frame is also the social preview, where a line like this does more work than
          a bigger logo would.
        */}
        <div className="mp-boot__foot">
          <span className="mp-boot__promise">
            measured or explicitly unknown — never estimated
          </span>
          <span>modelpulse.ai</span>
        </div>
      </div>
    </div>
  );
}
