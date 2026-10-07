import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { CatalogueChangelog } from './CatalogueChangelog';
import { ledger } from '../services/catalogueChangelog';

/**
 * Renders the panel to HTML and asserts on the output.
 *
 * Same approach as the other component tests here: `renderToString` never runs effects, but the
 * changelog is pure rendering over a committed data module, so the markup is the whole behaviour.
 *
 * SSR splits adjacent text nodes with `<!-- -->`, so assertions run against a stripped string.
 */
const html = (now = new Date('2026-10-07T00:00:00.000Z')) =>
  renderToString(<CatalogueChangelog now={now} />).replace(/<!--\s*-->/g, '');

describe('CatalogueChangelog', () => {
  it('renders the heading and the scope caveat', () => {
    const out = html();
    expect(out).toContain('Catalogue changelog');
    // The scope note is the panel's most important sentence: the ledger covers the hand-curated
    // file only, and a reader who does not know that will assume it tracks every model shown.
    expect(out).toContain('hand-curated');
    expect(out).toContain('not tracked here');
  });

  it('states that an observed row is not yet committed', () => {
    // The ledger currently contains observed entries, so this text must be present. It is the
    // reader's only signal that the date is a file mtime rather than a decision date.
    expect(html()).toContain('not yet committed');
  });

  it('shows the generated file name so the source is traceable', () => {
    expect(html()).toContain('catalogue-changelog.mjs');
  });

  it('renders every day group the ledger holds', () => {
    const out = html();
    const days = new Set(ledger.entries.map((e) => e.at.slice(0, 10)));
    for (const day of days) expect(out).toContain(day);
  });

  it('renders every entry id', () => {
    const out = html();
    for (const entry of ledger.entries) expect(out).toContain(entry.modelId);
  });

  it('labels the kind in words, so colour is not the only signal', () => {
    const out = html();
    expect(out).toContain('added');
    expect(out).toContain('removed');
  });

  it('does not claim the catalogue is complete or current', () => {
    // Guards against a future edit that turns the caveat into a reassurance.
    const out = html().toLowerCase();
    expect(out).not.toContain('all models');
    expect(out).not.toContain('complete history');
  });
});
