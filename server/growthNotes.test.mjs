import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { getNote, listNotes, publicNote, renderNotePage, renderNotesFeed, renderNotesPage } from './growthNotes.mjs';

/**
 * The notes surface.
 *
 * The notes are what a GROW-01 publication looks like when it lands on the site this machine
 * serves, so the page has to be honest about them: a note without a source is not a publication,
 * and a note that has been withdrawn must not still be on the page.
 */
function rootWith(notes) {
  const root = mkdtempSync(join(tmpdir(), 'growth-notes-'));
  const directory = join(root, 'server', 'data', 'growth-notes');
  mkdirSync(directory, { recursive: true });
  for (const [name, note] of Object.entries(notes)) {
    writeFileSync(join(directory, name + '.json'), JSON.stringify(note), 'utf8');
  }
  return root;
}

const note = {
  id: 'content-002',
  title: 'We measured 47 model gateways',
  summary: 'The readings are public.',
  body: 'First paragraph.\n\nSecond paragraph.',
  audience: 'ai_engineers',
  source_url: 'https://site.invalid/api/telemetry/history?hours=168',
  source_sha256: 'a'.repeat(64),
  claim_ids: ['claim-gateway-history'],
  published_at: '2026-11-30T02:00:00Z',
  canonical_url: 'https://site.invalid/notes/content-002'
};

describe('the notes surface', () => {
  it('lists the notes newest first', () => {
    const root = rootWith({
      'content-002': note,
      'content-003': { ...note, id: 'content-003', published_at: '2026-11-29T02:00:00Z' }
    });
    try {
      const notes = listNotes(root);
      expect(notes.map((entry) => entry.id)).toEqual(['content-002', 'content-003']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('skips a note it cannot read, rather than showing half of one', () => {
    const root = rootWith({ 'content-002': note });
    try {
      writeFileSync(join(root, 'server', 'data', 'growth-notes', 'broken.json'), '{not json', 'utf8');
      expect(listNotes(root).map((entry) => entry.id)).toEqual(['content-002']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('refuses a note with no source, because it would be a claim and not a measurement', () => {
    const root = rootWith({ 'content-002': { ...note, source_url: '' } });
    try {
      expect(listNotes(root)).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('finds one note by id, and does not read outside the notes directory', () => {
    const root = rootWith({ 'content-002': note });
    try {
      expect(getNote(root, 'content-002')?.title).toBe(note.title);
      expect(getNote(root, '../../secrets')).toBeNull();
      expect(getNote(root, '')).toBeNull();
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('publishes the evidence with the note', () => {
    const shape = publicNote(note);
    expect(shape.source_url).toBe(note.source_url);
    expect(shape.source_sha256).toBe(note.source_sha256);
    expect(shape.claim_ids).toEqual(['claim-gateway-history']);
  });

  it('renders the note with its source and its claims', () => {
    const html = renderNotesPage({ notes: [note], origin: 'https://site.invalid' });
    expect(html).toContain('We measured 47 model gateways');
    expect(html).toContain('api/telemetry/history');
    expect(html).toContain('claim-gateway-history');
    expect(html).toContain('<p>First paragraph.</p>');
  });

  it('escapes the prose it renders', () => {
    const html = renderNotesPage({
      notes: [{ ...note, title: 'A <script>alert(1)</script> title' }],
      origin: 'https://site.invalid'
    });
    // The script tag is escaped, so it is text on the page and not markup.
    // The script tag is escaped, so it is text on the page and not markup.
    // The script tag is escaped, so it is text on the page and not markup.
    const amp = String.fromCharCode(38);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain(amp + 'lt;script' + amp + 'gt;');
  });

  it('says so when there is nothing published, instead of showing an empty page', () => {
    const html = renderNotesPage({ notes: [], origin: 'https://site.invalid' });
    expect(html).toContain('Nothing has been published here yet');
  });

  it('publishes one feed item per note, with the source in it', () => {
    const xml = renderNotesFeed({ notes: [note], origin: 'https://site.invalid' });
    expect(xml).toContain('<title>We measured 47 model gateways</title>');
    expect(xml).toContain('modelpulse-note-content-002');
    expect(xml).toContain('api/telemetry/history');
  });

  it('renders one note on its own page, with its evidence and the brand', () => {
    const html = renderNotePage({ note, origin: 'https://site.invalid' });
    expect(html).toContain('<title>We measured 47 model gateways — AI Model Pulse</title>');
    expect(html).toContain('<link rel="canonical" href="https://site.invalid/notes/content-002" />');
    expect(html).toContain('api/telemetry/history');
    expect(html).toContain('claim-gateway-history');
    expect(html).toContain('<p>First paragraph.</p>');
    expect(html).toContain('AI Model Pulse — notes');
  });

  it('escapes the prose on the single-note page', () => {
    const html = renderNotePage({
      note: { ...note, title: 'A <script>alert(1)</script> title' },
      origin: 'https://site.invalid'
    });
    const amp = String.fromCharCode(38);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain(amp + 'lt;script' + amp + 'gt;');
  });
});
