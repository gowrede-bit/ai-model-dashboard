import { describe, it, expect } from 'vitest';
import {
  INITIAL_BOOT_LINES,
  BOOT_TIMEOUT_MS,
  BOOT_MIN_MS,
  type BootLine
} from './bootSequence';

/**
 * The boot screen is the one place where fake progress is traditional: a bar that advances on a
 * timer while nothing is known. These tests hold the line that it does not happen here — the
 * assertions are about what a line may *start* as, because that is what stops a line from ever
 * being shown as finished when nothing finished it.
 */

describe('boot sequence', () => {
  it('starts every resolvable line pending, with no detail', () => {
    // A line that starts with a number is a number nobody measured.
    for (const line of INITIAL_BOOT_LINES) {
      if (line.id === 'sweep') continue;
      expect(line.state, line.id).toBe('pending');
      expect(line.detail, line.id).toBe('');
    }
  });

  it('starts the sweep as queued rather than pending', () => {
    // The sweep does not run during boot — it is ~12s of real round trips — so it must never be
    // able to look like a step that is in progress and about to complete. `queued` says when it
    // happens instead.
    const sweep = INITIAL_BOOT_LINES.find((l: BootLine) => l.id === 'sweep');
    expect(sweep?.state).toBe('queued');
    expect(sweep?.detail).toMatch(/after boot/);
  });

  it('gives every line an id and a label', () => {
    for (const line of INITIAL_BOOT_LINES) {
      expect(line.id, 'every line needs an id').toBeTruthy();
      expect(line.label, `${line.id} needs a label`).toBeTruthy();
    }
    const ids = INITIAL_BOOT_LINES.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps the anti-flicker floor shorter than the ceiling', () => {
    // If the floor ever exceeded the ceiling, the screen would keep waiting for the floor after
    // it had already timed out — the one case where it would hold the app for no reason.
    expect(BOOT_MIN_MS).toBeLessThan(BOOT_TIMEOUT_MS);
    // And the ceiling must stay inside the owner's boot budget (2–5s): long enough for the
    // catalogue to finish syncing — the reader's first number has to be the final number — and
    // short enough that a slow provider list is never the thing holding the app.
    expect(BOOT_TIMEOUT_MS).toBeLessThanOrEqual(5000);
    expect(BOOT_TIMEOUT_MS).toBeGreaterThanOrEqual(2000);
  });
});
