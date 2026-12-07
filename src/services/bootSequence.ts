/**
 * The boot sequence.
 *
 * Lives outside `App.tsx` because `App.tsx` may only export the component (React Fast Refresh),
 * and because the boot lines are data that both `App` — which resolves them — and `BootScreen` —
 * which draws them — need.
 *
 * The point of this file is the comment on `BootLineState`. A boot screen is the one place where
 * fake progress is traditional and invisible: a bar that fills to 100% while nothing is known.
 * This app's whole premise is that a reading is either measured or explicitly unknown, so the
 * sequence below is the app's actual startup work, and a line that cannot resolve says so rather
 * than animating towards a conclusion it has not reached.
 */

/** The state of one startup step. */
export type BootLineState =
  /** Started, not finished. The line stays visibly open — no simulated advance. */
  | 'pending'
  /** Finished, and `detail` holds the real number it produced. */
  | 'done'
  /** Attempted and unavailable — offline, blocked, or no key. `detail` says which. */
  | 'unavailable'
  /** Known not to run during boot at all; `detail` says when it happens. */
  | 'queued';

export interface BootLine {
  id: string;
  /** Lowercase, mono, as it appears in the log. */
  label: string;
  state: BootLineState;
  /** The real figure, or the honest reason there is none. Empty while pending. */
  detail: string;
}

/**
 * The startup steps, in the order they are expected to resolve.
 *
 * `restore` resolves during App's first render, before anything is drawn. The rest resolve as
 * their real network calls land, in whatever order that happens to be — the list is an expected
 * order, not a promise, and a line that resolves out of order is shown resolved, not reordered.
 */
export const INITIAL_BOOT_LINES: BootLine[] = [
  { id: 'restore', label: 'restore measurements', state: 'pending', detail: '' },
  { id: 'service', label: 'local service', state: 'pending', detail: '' },
  { id: 'catalogue', label: 'catalogue rows', state: 'pending', detail: '' },
  { id: 'registry', label: 'openrouter registry', state: 'pending', detail: '' },
  { id: 'discovery', label: 'provider discovery', state: 'pending', detail: '' },
  { id: 'status', label: 'status feeds', state: 'pending', detail: '' },
  {
    id: 'sweep',
    label: 'telemetry sweep',
    state: 'queued',
    detail: 'after boot · one gateway at a time'
  }
];

/**
 * How long the boot screen may hold the app, in ms.
 *
 * A hard ceiling, and the most important number in this file. Two things push against each other
 * here, and both were measured rather than guessed:
 *
 *   - The telemetry sweep alone takes ~12s — it is the sum of ~18 real round trips — so waiting
 *     for "everything" would mean a 12-second splash. The sweep is explicitly *not* waited for.
 *   - The **catalogue** is waited for, because the reader's first number must be the final
 *     number. Measured on the live site on 2026-12-06, from mount: the committed catalogue is
 *     104 models, the OpenRouter registry merge lands at ~0.5s (369 models), and the per-gateway
 *     provider discovery lands at ~3s (605 models, 611 with the reader's keys). The old 1100ms
 *     ceiling ended the screen between the second and the third of those, so a reader could
 *     watch the totals move under them — 369, then 605 — and a screenshot caught the middle.
 *
 * 5000ms keeps the worst case inside the owner's budget (a boot of 2–5s) while letting the
 * screen end as soon as the catalogue is synced, which is usually ~3s. If a provider's list is
 * slow or blocked, the screen ends anyway and the rail says the catalogue is still loading.
 */
export const BOOT_TIMEOUT_MS = 5000;

/**
 * The shortest time the boot screen stays up, in ms.
 *
 * An anti-flicker floor, not a delay for effect. On a fast connection the registry answers in a
 * couple of hundred milliseconds, and replacing the screen after 200ms reads as a glitch rather
 * than as a transition — the frame appears and vanishes before it is legible. 600ms is long
 * enough to read the log and short enough that it is over before anyone checks the time.
 *
 * It is a floor, so it can only ever *end* the screen earlier than the network alone would, never
 * later: the screen's duration is `MIN`, unless the sync is slower than `MIN` in which case it is
 * the sync, capped at `BOOT_TIMEOUT_MS`.
 */
export const BOOT_MIN_MS = 600;

/** How long the transformation from boot screen to app takes, in ms. */
export const BOOT_EXIT_MS = 620;
