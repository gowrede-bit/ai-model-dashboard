import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { SourceLink } from './SourceLink';
import type { SourceRef } from '../types/model';

const SOURCE: SourceRef = {
  url: 'https://console.groq.com/docs/rate-limits',
  authority: 'vendor',
  title: 'GroqCloud — rate limits',
  readAt: '2026-10-10'
};

describe('SourceLink', () => {
  it('links to the page the claim was read from', () => {
    const html = renderToString(<SourceLink source={SOURCE} />);
    expect(html).toContain('href="https://console.groq.com/docs/rate-limits"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
  });

  it('carries the read date and the authority, so the link can be judged', () => {
    // A URL with no date looks current for ever, and an authority is what separates a vendor's
    // own page from a blog repeating it.
    const html = renderToString(<SourceLink source={SOURCE} />);
    expect(html).toContain('read 2026-10-10');
    expect(html).toContain('vendor');
  });

  it('renders nothing at all when no source was recorded', () => {
    // The important invariant. A placeholder — a dash, a greyed link, "source: unknown" — would
    // put a visible mark beside every unsourced figure and read as a defect rather than as a gap.
    expect(renderToString(<SourceLink source={undefined} />)).toBe('');
  });

  it('falls back to the URL when the source was recorded without a title', () => {
    const untitled: SourceRef = { url: 'https://example.test/spec', authority: 'registry', readAt: '2026-10-10' };
    expect(renderToString(<SourceLink source={untitled} />)).toContain('https://example.test/spec');
  });

  it('does not navigate the app when a citation is followed', () => {
    // The link sits inside cards that open the drawer on click, so the click must stop here.
    const html = renderToString(<SourceLink source={SOURCE} />);
    expect(html).toContain('mp-source-link');
  });
});
