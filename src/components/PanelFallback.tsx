import { Suspense, type ReactNode } from 'react';

/**
 * The fallback for a lazily-loaded panel.
 *
 * ## Why the panels are split at all
 *
 * The dashboard's first screen is the catalogue, and the catalogue is the cheapest thing on
 * the page to draw. The playground, the quota calculator, the comparison table and the
 * assistant are all heavier, and none of them is on screen when the reader arrives. Loading
 * them with the shell meant every visit paid for the playground — including the readers who
 * never opened it.
 *
 * So each of those panels is loaded when it is first opened, and this is what is drawn in the
 * meantime.
 *
 * ## Why the fallback says what it is doing
 *
 * The alternative is a spinner, which looks like the panel is measuring something. It is not:
 * the panel is a local calculation over a catalogue the browser already has, and the wait is
 * a download. Saying "loading" is the honest description, and a skeleton that resembles the
 * panel it is replacing is the other honest one — it reserves the space so the page does not
 * jump when the panel arrives.
 */
export function PanelFallback({ label }: { label: string }) {
  return (
    <div
      className="mp-panel-fallback"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${label}`}
    >
      <span className="mp-panel-fallback__spinner" aria-hidden="true" />
      <span className="mp-panel-fallback__label">Loading {label}…</span>
    </div>
  );
}

/**
 * Wrap a lazily-loaded panel in a suspense boundary.
 *
 * The boundary is here rather than at each call site so every deferred panel announces
 * itself the same way — a reader who waits for the playground and a reader who waits for the
 * comparison table should not meet two different loading experiences.
 */
export function DeferredPanel({ label, children }: { label: string; children: ReactNode }) {
  return <Suspense fallback={<PanelFallback label={label} />}>{children}</Suspense>;
}
