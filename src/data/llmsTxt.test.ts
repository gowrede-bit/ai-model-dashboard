import { describe, expect, it } from 'vitest';

import { renderLlmsTxt } from './llmsTxt';
import { BEST_TOPICS, PROVIDER_PAGES, bestPagePath, providerPagePath } from './directoryPages';
import { legalPagePath } from './legalPages';

/**
 * The llms.txt file.
 *
 * The convention says two things about the file that matter to a machine reading it: it
 * must be **small** enough to sit in a context window, and every link in it must be a
 * **real page** rather than a route the site has not built. A link that 404s costs an
 * agent a round trip and teaches it that this site's links are unreliable — which is the
 * opposite of what the file is for.
 */
const ORIGIN = 'https://modelpulse.ai';
const TEXT = renderLlmsTxt(ORIGIN);

describe('the llms.txt file', () => {
  it('starts with the name and the summary the convention asks for', () => {
    const lines = TEXT.split('\n');
    expect(lines[0]).toBe('# AI Model Pulse');
    // The blockquote summary is the second section, and it is what an agent reads first.
    expect(lines[2].startsWith('> ')).toBe(true);
    expect(lines[2].length).toBeGreaterThan(80);
  });

  it('is small enough to fit in a context window', () => {
    // The whole point of the file is that it is a summary rather than a sitemap. A file
    // that grew to a few hundred kilobytes would be a sitemap with a different name.
    expect(TEXT.length).toBeLessThan(16_000);
  });

  it('links only pages this site actually builds', () => {
    const paths = [...TEXT.matchAll(/\]\((https:\/\/modelpulse\.ai[^)]*)\)/g)].map((m) =>
      m[1].replace(ORIGIN, '')
    );
    expect(paths.length).toBeGreaterThan(20);

    const known = new Set([
      '/',
      '/deprecations',
      '/free-tiers',
      '/known-models',
      '/status',
      '/price-index',
      '/audit',
      '/api',
      // Machine-readable files. They are built artifacts rather than pages, but they are
      // real: the sitemap is written by the build, the changelog feed by the build, and the
      // status feed by the server. A link to any of them resolves.
      '/sitemap.xml',
      '/rss/changelog.xml',
      '/status/rss.xml',
      ...BEST_TOPICS.map((t) => bestPagePath(t.slug)),
      ...PROVIDER_PAGES.map((p) => providerPagePath(p.provider.id)),
      ...['methodology', 'privacy', 'data-sources', 'terms', 'security', 'contact', 'cookies', 'disclaimer'].map(
        (slug) => legalPagePath(slug as never)
      )
    ]);

    for (const path of paths) {
      expect(known.has(path), `llms.txt links ${path}, which is not a page this site builds`).toBe(
        true
      );
    }
  });

  it('carries the origin it was written for', () => {
    // The file is written at build time with the real origin, so a link in it is a link
    // that works rather than one that points at a placeholder.
    expect(TEXT).toContain(`](${ORIGIN}/deprecations)`);
    expect(TEXT).not.toContain('modelpulse.ai/PLACEHOLDER');
  });

  it('points at the pages that answer the questions a reader arrives with', () => {
    for (const path of [
      '/methodology',
      '/data-sources',
      '/deprecations',
      '/free-tiers',
      '/status',
      '/price-index',
      '/audit',
      '/status/rss.xml'
    ]) {
      expect(TEXT, `llms.txt does not link ${path}`).toContain(`](${ORIGIN}${path})`);
    }
  });

  it('says which kind of number each thing is', () => {
    // The distinction the whole site turns on: a measurement, a citation, and a judgement
    // that is not published.
    expect(TEXT).toMatch(/measurement/);
    expect(TEXT).toMatch(/citation/);
    expect(TEXT).toMatch(/not published/);
  });

  it('is a valid link list — every entry has a title and a URL', () => {
    const entries = [...TEXT.matchAll(/^- \[([^\]]+)\]\(([^)]+)\)/gm)];
    expect(entries.length).toBeGreaterThan(20);
    for (const [, title, url] of entries) {
      expect(title.trim().length).toBeGreaterThan(0);
      expect(url.startsWith('https://')).toBe(true);
    }
  });
});
