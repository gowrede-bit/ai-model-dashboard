import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

/**
 * The structural subset of Element needed to decide trap eligibility. Narrowing the input
 * this way keeps the decision testable without a DOM.
 */
export interface TrapCandidateLike {
  hasAttribute(name: string): boolean;
  getAttribute(name: string): string | null;
}

/**
 * Whether an element should take part in the focus cycle.
 *
 * Deliberately does NOT test `offsetParent`. That property is null for any element inside a
 * `position: fixed` ancestor, and `.modal-backdrop` is exactly that — an earlier version of
 * this hook filtered on `offsetParent !== null`, matched nothing, and would have left the Tab
 * key doing nothing at all inside every dialog. `getClientRects()` would be correct but
 * returns nothing under jsdom, so explicit hidden markers are used instead.
 */
export function isTrapEligible(el: TrapCandidateLike): boolean {
  return !el.hasAttribute('hidden') && el.getAttribute('aria-hidden') !== 'true';
}

/**
 * Which element should receive focus when Tab is pressed.
 *
 * Returns the element to wrap to when focus sits at a boundary, or null when the browser's
 * default tab order should be left alone. Returning null for the middle of a list matters:
 * intervening there would swallow ordinary tabbing.
 */
export function nextTrapTarget<T>(items: T[], active: T | null, shiftKey: boolean): T | null {
  if (items.length === 0) return null;

  const first = items[0];
  const last = items[items.length - 1];

  if (shiftKey && active === first) return last;
  if (!shiftKey && active === last) return first;
  return null;
}

/**
 * Traps keyboard focus inside a container while `isActive` is true.
 *
 * Modals previously left focus wherever it was, so tabbing moved through the page behind the
 * overlay and a keyboard user could not reach the dialog's own controls. This moves focus in
 * on open, cycles Tab and Shift+Tab within the container, and restores focus to whatever was
 * focused before — so closing a dialog returns you to the card you opened it from.
 *
 * Returns a ref to attach to the container element.
 */
export function useFocusTrap<T extends HTMLElement>(isActive: boolean) {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    if (!isActive) return;

    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusable = () =>
      Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isTrapEligible);

    // Move focus into the dialog. Prefer the first control; fall back to the container so a
    // dialog with no controls is still announced and still holds focus.
    const initial = focusable()[0];
    if (initial) {
      // `preventScroll` matters for dialogs mounted after a long catalogue: without it the
      // browser scrolls the document to the dialog's DOM position before the fixed backdrop
      // paints, so opening a modal from the first screen jumps the page thousands of pixels.
      initial.focus({ preventScroll: true });
    } else {
      container.setAttribute('tabindex', '-1');
      container.focus({ preventScroll: true });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      const items = focusable();

      // With nothing focusable, keep focus pinned rather than letting Tab escape to the
      // page behind the overlay.
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const target = nextTrapTarget(
        items,
        document.activeElement as HTMLElement | null,
        event.shiftKey
      );

      if (target) {
        event.preventDefault();
        target.focus();
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isActive]);

  return containerRef;
}
