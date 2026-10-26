import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from './BrandMark';
import {
  LEGAL_PAGES,
  LEGAL_PAGE_SLUGS,
  LEGAL_UPDATED,
  legalPagePath,
  type LegalPageSlug
} from '../data/legalPages';

/**
 * One legal or trust page, rendered in the app's own material.
 *
 * This is the browser half of the legal pages: the prerender script writes the same
 * content as a static document for crawlers, from the same module. A visitor who loads
 * `/privacy` with JavaScript sees this component instead of the static file — same
 * words, the app's glass surface instead of the plain `pr-*` page style.
 *
 * It deliberately replaces the shell rather than mounting inside it: a policy is not a
 * tab, and hiding a live sweep behind it would pretend measurements are running on a
 * page that is not using them.
 */
export const LegalPage: React.FC<{ slug: LegalPageSlug }> = ({ slug }) => {
  const page = LEGAL_PAGES[slug];

  useEffect(() => {
    // The development server reaches this route through the app shell, which carries the static
    // boot frame. Generated production documents already have it stripped.
    document.getElementById('mp-boot-static')?.remove();
  }, []);

  return (
    <div className="mp-legal">
      <header className="mp-legal__bar">
        <a href="/" className="mp-legal__brand" aria-label="ModelPulse AI home">
          <BrandMark size={24} className="mp-legal__brand-mark" />
          <span className="mp-legal__brand-name">
            <strong>ModelPulse</strong>
            <span>·ai</span>
          </span>
        </a>
        <a href="/app" className="mp-btn mp-btn--sm">
          <ArrowLeft size={13} />
          <span>Back to the dashboard</span>
        </a>
      </header>

      <main className="mp-legal__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Legal &amp; trust</p>
          <h1 className="mp-legal__title">{page.title}</h1>
          <p className="mp-legal__lead">{page.lead}</p>
          <p className="mp-legal__updated">Last updated {LEGAL_UPDATED}</p>

          {page.sections.map((section) => (
            <section key={section.heading} className="mp-legal__section">
              <h2>{section.heading}</h2>
              {section.blocks.map((block, index) =>
                block.kind === 'p' ? (
                  <p key={index}>{block.text}</p>
                ) : (
                  <ul key={index} className="mp-legal__list">
                    {block.items.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                )
              )}
            </section>
          ))}

          {page.links && page.links.length > 0 && (
            <section className="mp-legal__section">
              <h2>Links</h2>
              <ul className="mp-legal__list mp-legal__links">
                {page.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                    {link.note ? <span className="mp-legal__note"> — {link.note}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <nav className="mp-legal__siblings" aria-label="Legal and trust pages">
          {LEGAL_PAGE_SLUGS.filter((sibling) => sibling !== slug).map((sibling) => (
            <a key={sibling} href={legalPagePath(sibling)} className="mp-legal__sibling">
              {LEGAL_PAGES[sibling].navLabel}
            </a>
          ))}
        </nav>
      </main>
    </div>
  );
};
