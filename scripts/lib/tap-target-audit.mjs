/**
 * The tap-target audit, as browser-side source.
 *
 * ## Why this is a string
 *
 * The audit runs **inside the browser**, through WebDriver's `execute/sync` or through the
 * DevTools Protocol's `Runtime.evaluate`. Both take a script, not a function. So the audit
 * is written once here and injected by every check that needs it — the Firefox check and
 * the mobile Chrome check — rather than copied into each and left to drift.
 *
 * ## The rule it implements
 *
 * WCAG 2.2 SC 2.5.8 (Target Size, Minimum) asks for 24×24 CSS pixels, and it has an
 * exception for a target that is smaller:
 *
 * > the undersized target's spacing is such that a 24 CSS pixel diameter circle centred on
 * > the bounding box of the undersized target does not intersect any other target or the
 * > bounding box of another undersized target.
 *
 * That exception is what stops a dense card footer from failing: a 15px "Status" link with
 * nothing near it is perfectly usable, and a blanket 24px rule would call it a failure
 * anyway.
 *
 * A blanket rule is also wrong in the other direction. It reports links that are fine, and
 * a check that cries wolf is a check people stop reading.
 *
 * So the audit applies the real rule: a target fails when it is under 24px **and** the
 * 24px circle around it touches another target.
 *
 * ## What it returns
 *
 * `{ failing: [...], total: n, under: n }` — the failures, the number of targets, and how
 * many of them are under 24px (which is not a failure on its own).
 */

/** The browser-side audit. Injected as a string, so it must be self-contained. */
export const TAP_TARGET_AUDIT = `
(() => {
  const SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  const targets = [];
  for (const el of document.querySelectorAll(SELECTOR)) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') continue;
    if (style.opacity === '0') continue;
    targets.push({
      el,
      label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
      x: rect.left,
      y: rect.top,
      w: rect.width,
      h: rect.height
    });
  }

  const MIN = 24;
  const RADIUS = MIN / 2;

  // Does the 24px circle around \`t\` touch another target?
  const crowded = (t) => {
    const cx = t.x + t.w / 2;
    const cy = t.y + t.h / 2;
    for (const other of targets) {
      if (other === t) continue;
      // The closest point on the other target's box to the circle's centre.
      const nx = Math.max(other.x, Math.min(cx, other.x + other.w));
      const ny = Math.max(other.y, Math.min(cy, other.y + other.h));
      const dx = cx - nx;
      const dy = cy - ny;
      if (dx * dx + dy * dy < RADIUS * RADIUS) return true;
    }
    return false;
  };

  const under = targets.filter((t) => t.h < MIN || t.w < MIN);
  const failing = under.filter((t) => crowded(t));

  return JSON.stringify({
    failing: failing.map((t) => ({
      label: t.label,
      w: Math.round(t.w),
      h: Math.round(t.h)
    })),
    total: targets.length,
    under: under.length
  });
})()
`;
