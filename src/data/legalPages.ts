/**
 * The legal and trust pages: one source of content, two renderers.
 *
 * `LegalPage.tsx` renders these pages inside the live app; `scripts/prerender-pages.mjs`
 * writes them as static documents from the same imports, the way it already does for
 * `/models/` and `/compare/`. One module means a crawler-only reader and a browser reader
 * cannot be shown two different policies.
 *
 * The content rules are the site's own: state what the site actually does, never a
 * policy-shaped placeholder, and never a promise the code does not keep. A claim that is
 * not known is left out rather than guessed — including the contact channel, which is the
 * issue tracker the footer already links to.
 */

export const LEGAL_PAGE_SLUGS = [
  'privacy',
  'terms',
  'security',
  'contact',
  'methodology',
  'data-sources',
  'disclaimer',
  'cookies'
] as const;

export type LegalPageSlug = (typeof LEGAL_PAGE_SLUGS)[number];

/** A paragraph or a bullet list — the only two shapes a policy needs. */
export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] };

export interface LegalSection {
  heading: string;
  blocks: LegalBlock[];
}

/** A link out of the page, rendered as a labelled list so both renderers agree. */
export interface LegalLink {
  label: string;
  href: string;
  note?: string;
}

export interface LegalPageContent {
  slug: LegalPageSlug;
  /** The `<h1>`. */
  title: string;
  /** The short form for the footer and the sibling nav — the title can be a sentence. */
  navLabel: string;
  /** The line under the title — what the page is, in one sentence. */
  lead: string;
  /** The `<meta name="description">` the static document gets. */
  metaDescription: string;
  sections: LegalSection[];
  links?: LegalLink[];
}

/** The date every page was last revised. Shown on the page, so a reader can age it. */
export const LEGAL_UPDATED = '2026-10-20';

import { PRIVACY_PAGE } from './legalPages/privacy';
import { TERMS_PAGE } from './legalPages/terms';
import { SECURITY_PAGE } from './legalPages/security';
import { CONTACT_PAGE } from './legalPages/contact';
import { METHODOLOGY_PAGE } from './legalPages/methodology';
import { DATA_SOURCES_PAGE } from './legalPages/dataSources';
import { DISCLAIMER_PAGE } from './legalPages/disclaimer';
import { COOKIES_PAGE } from './legalPages/cookies';

/** Every page, in the order the footer lists them. */
export const LEGAL_PAGES: Record<LegalPageSlug, LegalPageContent> = {
  privacy: PRIVACY_PAGE,
  terms: TERMS_PAGE,
  security: SECURITY_PAGE,
  contact: CONTACT_PAGE,
  methodology: METHODOLOGY_PAGE,
  'data-sources': DATA_SOURCES_PAGE,
  disclaimer: DISCLAIMER_PAGE,
  cookies: COOKIES_PAGE
};

/**
 * The path for a page. No trailing slash — and that is the SEO contract, not a preference:
 * `scripts/verify-seo.mjs` fails a canonical or sitemap URL that ends in one. Do not "fix"
 * this back to `/privacy/`; `readLegalPage` accepts the slashed form, so links written either
 * way resolve, and the static host serves the directory's index.html for both.
 */
export function legalPagePath(slug: LegalPageSlug): string {
  return `/${slug}`;
}

/**
 * Read a pathname into a legal page, or null for anything else.
 *
 * Mirrors `readPathView`'s tolerance: a trailing slash is optional, and an unknown path
 * returns null rather than throwing — the caller falls back to the app, which is what a
 * stale or hand-edited link should land on.
 */
export function readLegalPage(pathname: string): LegalPageSlug | null {
  if (typeof pathname !== 'string' || pathname === '') return null;
  // Both slashes, not just the trailing one: the test for "one plain segment" rejects any
  // remaining slash, and a leading one would fail every valid path.
  const clean = pathname.replace(/^\/+/, '').replace(/\/+$/, '');
  if (clean === '' || clean.includes('/')) return null;
  return (LEGAL_PAGE_SLUGS as readonly string[]).includes(clean)
    ? (clean as LegalPageSlug)
    : null;
}
