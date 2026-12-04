import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { CatalogueChangelog } from './CatalogueChangelog';
import { ledger } from '../services/catalogueChangelog';
import type { CatalogueChange } from '../types/catalogue';

/**
 * Renders the panel to HTML and asserts on the output.
 *
 * Same approach as the other component tests here: `renderToString` never runs effects, but the
 * changelog is pure rendering over a committed data module, so the markup is the whole behaviour.
 *
 * SSR splits adjacent text nodes with `<!-- -->`, so assertions run against a stripped string.
 */

/**
 * The real ledger is generated, so whether it happens to hold an `observed` row depends entirely
 * on whether `modelsData.ts` is currently dirty — one assertion used to rely on it being dirty,
 * and broke the moment everything got committed. The observed path is part of the component's
 * contract, not a property of today's file, so it is pinned with a fixture instead: the ledger
 * below is the real one plus one observed entry, which keeps every other test honest about real
 * data while making this one independent of the working tree.
 */
const { OBSERVED } = vi.hoisted(() => ({
  OBSERVED: {
    at: '2026-10-06T12:00:00.000Z',
    kind: 'added',
    modelId: 'observed-fixture',
    name: 'Observed Fixture',
    providerId: 'groq',
    evidence: 'observed'
  } as CatalogueChange
}));

vi.mock('../services/catalogueChangelog', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/catalogueChangelog')>();
  return {
    ...actual,
    ledger: { ...actual.ledger, entries: [...actual.ledger.entries, OBSERVED] }
  };
});

const html = (now = new Date('2026-10-07T00:00:00.000Z')) =>
  renderToString(<CatalogueChangelog now={now} />).replace(/<!--\s*-->/g, '');

describe('CatalogueChangelog', () => {
  it('renders the heading and the scope caveat', () => {
    const out = html();
    expect(out).toContain('Catalogue changelog');
    // The scope note is the panel's most important sentence: the ledger covers the catalogue's
    // two **committed** sources, and a reader who does not know that will assume it tracks every
    // model the page shows.
    expect(out).toContain('committed catalogue');
    expect(out).toContain('not tracked');
  });

  it('states that an observed row is not yet committed', () => {
    // Pinned against the fixture rather than against whatever the generated file holds today.
    // It is the reader's only signal that the date is a file mtime rather than a decision date,
    // so it has to be tested even when nothing in the catalogue is currently uncommitted.
    expect(html()).toContain('not yet committed');
    expect(html()).toContain(OBSERVED.modelId);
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
