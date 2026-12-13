import React from 'react';

/**
 * The five section glyphs, drawn as **solid shapes**.
 *
 * The tab bar copies Apple's bar, and Apple's tab icons are filled silhouettes, not outlines.
 * Setting `fill` on the stroke icons the rest of the app uses does not get there — a clock
 * becomes a solid disc with its hands swallowed, a radio becomes a blob — so these are drawn
 * once, as filled paths, and used by both the desktop segments and the phone tab bar.
 *
 * Geometry is 24×24 with the shape inside a 2px inset, so the same component reads correctly
 * at 14px in the desktop header and 24px in the tab bar.
 */
export type TabGlyphName = 'catalog' | 'fallbacks' | 'playground' | 'quota' | 'compare' | 'fastest' | 'changelog' | 'watchlist' | 'stack';

const PATHS: Record<TabGlyphName, React.ReactNode> = {
  // Stacked sheets — the catalogue is a set of layers you filter through.
  catalog: (
    <>
      <path d="M12 2.4 2.6 7.1a.7.7 0 0 0 0 1.2L12 13l9.4-4.7a.7.7 0 0 0 0-1.2L12 2.4Z" />
      <path d="M3.9 12.1 2.6 12.7a.7.7 0 0 0 0 1.2L12 18.6l9.4-4.7a.7.7 0 0 0 0-1.2l-1.3-.6L12 16.3l-8.1-4.2Z" />
      <path d="M3.9 17.3 2.6 17.9a.7.7 0 0 0 0 1.2L12 23.8l9.4-4.7a.7.7 0 0 0 0-1.2l-1.3-.6L12 21.5l-8.1-4.2Z" />
    </>
  ),
  // Flame — the fallback router is the thing that keeps burning when a model dies.
  fallbacks: (
    <path d="M12.6 2c.6 2.7-.3 4.6-1.4 5.8-1.4 1.5-3 2.7-3 5.1a5.7 5.7 0 0 0 11.4 0c0-1.9-.8-3.4-1.7-4.6-.3.8-.9 1.4-1.6 1.5.9-2.7.2-5.7-1.4-8-.4 1-1.1 1.7-2.3 1.6Z" />
  ),
  // Play — a solid triangle: the playground runs a prompt.
  playground: (
    <path d="M8.6 4.4c0-1.2 1.3-1.9 2.3-1.3l10.1 6.4a1.5 1.5 0 0 1 0 2.6l-10.1 6.4c-1 .6-2.3-.1-2.3-1.3V4.4Z" />
  ),
  // Three ascending bars — quota is how much of the allowance is left.
  quota: (
    <>
      <rect x="3.2" y="12.4" width="4.8" height="8.4" rx="1.6" />
      <rect x="9.6" y="8.2" width="4.8" height="12.6" rx="1.6" />
      <rect x="16" y="3.2" width="4.8" height="17.6" rx="1.6" />
    </>
  ),
  // Two solid columns with a ruled gap — the compare tab puts models side by side.
  compare: (
    <>
      <rect x="3" y="4.4" width="7.6" height="15.2" rx="1.8" />
      <rect x="13.4" y="4.4" width="7.6" height="15.2" rx="1.8" />
    </>
  ),
  // A bolt — the fastest-models ranking is the only tab that is pure speed.
  fastest: (
    <path d="M13.5 2.5c.3 2.6-.5 4.4-1.6 5.7-1.3 1.5-2.9 2.6-2.9 4.9a5.2 5.2 0 0 0 10.4 0c0-1.7-.7-3-1.5-4.1-.3.7-.8 1.3-1.5 1.4.8-2.4.2-5.1-1.2-7.2-.4.9-1 1.5-2 1.4l-.5.1c.2-1.6.2-2.9-.2-4.2Z" />
  ),
  // A star — the watchlist is the set of models you are following.
  watchlist: (
    <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9L12 2.6Z" />
  ),
  // Three stacked layers with a base — a stack is a set of models that stand together.
  stack: (
    <>
      <rect x="3" y="4" width="18" height="4.6" rx="1.6" />
      <rect x="3" y="10.2" width="18" height="4.6" rx="1.6" />
      <rect x="3" y="16.4" width="18" height="3.6" rx="1.6" />
    </>
  ),
  // A dated list — the changelog is entries, newest first.
  changelog: (
    <>
      <circle cx="5.6" cy="5.9" r="2.2" />
      <rect x="9.8" y="4.8" width="10.8" height="2.2" rx="1.1" />
      <circle cx="5.6" cy="12" r="2.2" />
      <rect x="9.8" y="10.9" width="10.8" height="2.2" rx="1.1" />
      <circle cx="5.6" cy="18.1" r="2.2" />
      <rect x="9.8" y="17" width="10.8" height="2.2" rx="1.1" />
    </>
  )
};

export const TabGlyph: React.FC<{ name: TabGlyphName; size?: number; className?: string }> = ({
  name,
  size = 24,
  className
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
    focusable="false"
  >
    {PATHS[name]}
  </svg>
);
