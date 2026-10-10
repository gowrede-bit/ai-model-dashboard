import React from 'react';
import type { SourceRef } from '../types/model';

interface SourceLinkProps {
  source?: SourceRef;
  /** The visible text. Kept short — the drawer is ~390px wide. */
  label?: string;
}

/**
 * The page a claim was read from.
 *
 * Renders **nothing** when there is no source, and that is the whole point of the component. A
 * placeholder — "source: unknown", a greyed-out link, a dash — would put a visible mark beside
 * every unsourced figure and read as a defect rather than as a gap. An absent source is an
 * absence, and the way to show an absence is to show nothing.
 *
 * The read date goes in the tooltip rather than the label: a URL with no date looks current for
 * ever, but repeating "read 2026-10-10" beside thirty figures would drown the figures.
 *
 * `stopPropagation` because this is used inside a card that opens the drawer on click — following
 * a citation must not also navigate the app.
 */
export const SourceLink: React.FC<SourceLinkProps> = ({ source, label = 'source' }) => {
  if (!source) return null;

  const title = `${source.title ?? source.url} · ${source.authority} · read ${source.readAt}`;

  return (
    <a
      className="mp-source-link"
      href={source.url}
      target="_blank"
      rel="noreferrer"
      title={title}
      onClick={(event) => event.stopPropagation()}
    >
      {label} <span aria-hidden="true">↗</span>
    </a>
  );
};
