import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { LegalPage } from './LegalPage';
import { LEGAL_PAGES, LEGAL_PAGE_SLUGS } from '../data/legalPages';

describe('LegalPage', () => {
  it('renders every slug without dropping its content', () => {
    // One test loop over all eight pages: the shape is shared, so a page that failed to
    // render would be a bug in the shared path, not in one page's copy.
    for (const slug of LEGAL_PAGE_SLUGS) {
      const page = LEGAL_PAGES[slug];
      const html = renderToString(<LegalPage slug={slug} />);
      expect(html).toContain(page.title);
      expect(html).toContain(page.lead);
      expect(html).toContain(page.sections[0].heading);
      const last = page.sections[page.sections.length - 1];
      expect(html).toContain(last.heading);
    }
  });

  it('shows the revision date on the page itself', () => {
    // A policy without a date cannot be aged by the reader, and "last updated" that
    // drifts from the data module would be worse than none.
    const html = renderToString(<LegalPage slug="privacy" />);
    expect(html).toContain('Last updated');
    expect(html).toContain('2026-10-20');
  });

  it('links its siblings, but never itself', () => {
    // The canonical path has no trailing slash; the page it opens is
    // the same one, because `readLegalPage` accepts both forms.
    const html = renderToString(<LegalPage slug="security" />);
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/methodology"');
    expect(html).not.toContain('href="/security"');
  });

  it('opens external links safely in a new tab', () => {
    const html = renderToString(<LegalPage slug="contact" />);
    expect(html).toContain('href="https://github.com/gowrede-bit/ai-model-dashboard/issues/new"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
  });

  it('offers a way back to the dashboard', () => {
    const html = renderToString(<LegalPage slug="terms" />);
    expect(html).toContain('href="/app"');
    expect(html).toContain('Back to the dashboard');
  });
});
