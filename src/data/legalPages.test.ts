import { describe, it, expect } from 'vitest';
import {
  LEGAL_PAGES,
  LEGAL_PAGE_SLUGS,
  LEGAL_UPDATED,
  legalPagePath,
  readLegalPage
} from './legalPages';

describe('readLegalPage', () => {
  it('reads a legal page from its path, with or without the trailing slash', () => {
    // The trailing slash is optional for the same reason it is on the model pages: links
    // are written by hand as often as they are copied, and `/privacy` and `/privacy/`
    // are the same page to a reader.
    expect(readLegalPage('/privacy/')).toBe('privacy');
    expect(readLegalPage('/privacy')).toBe('privacy');
    expect(readLegalPage('/data-sources/')).toBe('data-sources');
  });

  it('returns null for anything that is not one of the eight pages', () => {
    expect(readLegalPage('/')).toBeNull();
    expect(readLegalPage('')).toBeNull();
    expect(readLegalPage('/models/llama-3.3-70b/')).toBeNull();
    expect(readLegalPage('/compare/grok-vs-gemini/')).toBeNull();
    expect(readLegalPage('/privacy/policy/')).toBeNull();
    expect(readLegalPage('/privacypolicy/')).toBeNull();
    expect(readLegalPage('/cookies/')).toBe('cookies');
  });

  it('never throws on input that is not a string', () => {
    // `currentPathname()` returns '' without a DOM, so the guard is reachable in tests
    // even though a browser always supplies a string.
    expect(readLegalPage(undefined as unknown as string)).toBeNull();
    expect(readLegalPage(null as unknown as string)).toBeNull();
  });

  it('round-trips through legalPagePath', () => {
    for (const slug of LEGAL_PAGE_SLUGS) {
      expect(readLegalPage(legalPagePath(slug))).toBe(slug);
    }
  });
});

describe('the eight pages', () => {
  it('cover exactly the slugs the footer and sibling nav render', () => {
    // A slug added to the record without the slug list would be unreachable by URL and
    // missing from the footer; a slug in the list without a page would crash the gate.
    expect(Object.keys(LEGAL_PAGES).sort()).toEqual([...LEGAL_PAGE_SLUGS].sort());
    expect(LEGAL_PAGE_SLUGS).toHaveLength(8);
  });

  it('each carry the fields both renderers need', () => {
    for (const slug of LEGAL_PAGE_SLUGS) {
      const page = LEGAL_PAGES[slug];
      expect(page.slug).toBe(slug);
      expect(page.title.length).toBeGreaterThan(0);
      expect(page.navLabel.length).toBeGreaterThan(0);
      expect(page.lead.length).toBeGreaterThan(0);
      expect(page.metaDescription.length).toBeGreaterThan(0);
      expect(page.sections.length).toBeGreaterThan(0);
      for (const section of page.sections) {
        expect(section.heading.length).toBeGreaterThan(0);
        expect(section.blocks.length).toBeGreaterThan(0);
        for (const block of section.blocks) {
          if (block.kind === 'p') {
            expect(block.text.length).toBeGreaterThan(0);
          } else {
            expect(block.items.length).toBeGreaterThan(0);
            for (const item of block.items) expect(item.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('shortens to a navLabel no longer than the title it stands for', () => {
    // The footer renders eight of these in a row; a label is what that row can afford.
    for (const slug of LEGAL_PAGE_SLUGS) {
      expect(LEGAL_PAGES[slug].navLabel.length).toBeLessThanOrEqual(
        LEGAL_PAGES[slug].title.length
      );
    }
  });

  it('state the revision date the page shows', () => {
    expect(LEGAL_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
