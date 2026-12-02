/**
 * The notes surface: where a GROW-01 publication lands on the site this machine serves.
 *
 * ## Why a directory and not a table
 *
 * A note is written by the publication runtime on this same machine, and read by this server.
 * A file per note is the smallest thing that satisfies both: the runtime writes it, the server
 * lists it, and a withdrawal is a file that is gone — so a reader sees the withdrawal the moment
 * it happens, with no rebuild, no cache and no database write from a second process.
 *
 * The directory is under `server/data/`, which is already gitignored and already excluded from
 * the deployed artefact. Nothing here is a source file and nothing here is committed.
 *
 * ## What a note is
 *
 * A **publication with its evidence**: the text that was written, the source it was read from,
 * the digest of the source bytes, and the claim ids it is bound to. A reader can check the
 * source; the runtime can check the wording. A note without a source is refused.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** The directory the notes live in, relative to the repository root. */
export const NOTES_DIR = join('server', 'data', 'growth-notes');

/** The file extension one note has. */
const NOTE_SUFFIX = '.json';

/** The escape helper for the page and the feed. */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Read one note, or null when it is absent or unreadable.
 *
 * A malformed note is skipped rather than guessed at: a half-written file must not become a
 * page with a hole in it.
 */
function readNote(path) {
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'));
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.id !== 'string' || parsed.id === '') return null;
    if (typeof parsed.title !== 'string' || parsed.title === '') return null;
    if (typeof parsed.source_url !== 'string' || parsed.source_url === '') return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Every note on the surface, newest first.
 *
 * @param {string} rootDir The repository root.
 */
export function listNotes(rootDir) {
  const directory = join(rootDir, NOTES_DIR);
  if (!existsSync(directory)) return [];

  const notes = [];
  for (const name of readdirSync(directory)) {
    if (!name.endsWith(NOTE_SUFFIX)) continue;
    const note = readNote(join(directory, name));
    if (note) notes.push(note);
  }

  notes.sort((a, b) => String(b.published_at ?? '').localeCompare(String(a.published_at ?? '')));
  return notes;
}

/**
 * One note by id, or null.
 *
 * @param {string} rootDir
 * @param {string} id
 */
export function getNote(rootDir, id) {
  const safe = String(id ?? '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (safe === '') return null;
  const path = join(rootDir, NOTES_DIR, safe + NOTE_SUFFIX);
  if (!existsSync(path)) return null;
  return readNote(path);
}

/**
 * The public JSON shape of one note.
 *
 * The evidence travels with it: the source it was read from and the digest of the bytes that
 * were read, so a reader can check the wording against the source.
 */
export function publicNote(note) {
  return {
    id: note.id,
    title: note.title,
    summary: note.summary ?? '',
    body: note.body ?? '',
    audience: note.audience ?? null,
    source_url: note.source_url,
    source_sha256: note.source_sha256 ?? null,
    claim_ids: Array.isArray(note.claim_ids) ? note.claim_ids : [],
    published_at: note.published_at ?? null,
    canonical_url: note.canonical_url ?? null
  };
}

/**
 * The notes page.
 *
 * Server-rendered, like `/status`: a note is a thing a crawler and a person should both be
 * able to read without running the app.
 */
export function renderNotesPage({ notes, origin, noindex = false }) {
  const items = notes
    .map((note) => {
      const body = String(note.body ?? '')
        .split(/\n{2,}/)
        .map((paragraph) => `<p>${esc(paragraph)}</p>`)
        .join('\n');
      const claims = (Array.isArray(note.claim_ids) ? note.claim_ids : [])
        .map((claim) => `<code>${esc(claim)}</code>`)
        .join(' · ');
      return `
      <article class="nt-note">
        <h2 class="nt-h2"><a href="${esc(note.canonical_url ?? origin + '/notes/' + note.id)}">${esc(note.title)}</a></h2>
        <p class="nt-meta">${esc(note.published_at ?? '')}${note.audience ? ` · ${esc(note.audience)}` : ''}</p>
        <p class="nt-summary">${esc(note.summary ?? '')}</p>
        ${body}
        <p class="nt-source">Source: <a href="${esc(note.source_url)}" rel="noreferrer noopener">${esc(note.source_url)}</a>${note.source_sha256 ? ` · <code>${esc(String(note.source_sha256).slice(0, 16))}…</code>` : ''}</p>
        ${claims ? `<p class="nt-claims">Bound claims: ${claims}</p>` : ''}
      </article>`;
    })
    .join('\n');

  const empty = `
      <p class="nt-empty">Nothing has been published here yet. The runtime refuses to publish
        without a source-bound claim, an activated channel and a recorded rollback drill — so an
        empty page is the honest state, not a missing feature.</p>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Notes — AI Model Pulse</title>
  ${noindex ? '<meta name="robots" content="noindex,nofollow" />' : ''}
  <meta name="description" content="Measured notes from the machine this site runs on: every one bound to the source it was read from and the digest of the bytes that were read." />
  <link rel="canonical" href="${esc(origin)}/notes" />
  <link rel="alternate" type="application/rss+xml" title="AI Model Pulse notes" href="${esc(origin)}/notes/rss.xml" />
  <style>
    :root { color-scheme: dark; --bg: #07090e; --panel: #0d111a; --line: rgba(255,255,255,.09);
      --text: #e8ebf2; --dim: #9ba3b4; --faint: #767e90; --link: #7fb2ff; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text);
      font: 15px/1.65 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .nt-wrap { max-width: 760px; margin: 0 auto; padding: 40px 22px 72px; }
    .nt-eyebrow { color: var(--faint); font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing: .16em; text-transform: uppercase; }
    h1 { font-size: clamp(26px, 4vw, 36px); line-height: 1.15; margin: 10px 0 8px; letter-spacing: -.02em; }
    .nt-lede { color: var(--dim); max-width: 62ch; margin: 0 0 26px; }
    .nt-note { border: 1px solid var(--line); background: var(--panel); border-radius: 12px;
      padding: 18px 20px; margin: 0 0 16px; }
    .nt-h2 { font-size: 19px; margin: 0 0 4px; }
    .nt-h2 a { color: var(--text); text-decoration: none; }
    .nt-h2 a:hover { text-decoration: underline; }
    .nt-meta { color: var(--faint); font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
      margin: 0 0 10px; }
    .nt-summary { color: var(--dim); margin: 0 0 10px; }
    .nt-note p { margin: 0 0 10px; }
    .nt-source, .nt-claims { color: var(--faint); font-size: 13px; }
    .nt-source a, .nt-claims code { color: var(--link); }
    .nt-empty { color: var(--dim); }
    .nt-foot { margin-top: 26px; color: var(--faint); font-size: 13px; border-top: 1px solid var(--line);
      padding-top: 16px; }
    .nt-foot a { color: var(--link); }
  </style>
</head>
<body>
  <main class="nt-wrap">
    <p class="nt-eyebrow">Notes</p>
    <h1>Measured here, and published with its source.</h1>
    <p class="nt-lede">Every note on this page was written by the publication runtime on this
      machine and is bound to the source it was read from, with the digest of the bytes that were
      read. Nothing here is written from memory, and a note whose source expired is withdrawn
      rather than left standing.</p>
    ${notes.length > 0 ? items : empty}
    <p class="nt-foot">The readings behind these notes are public and take no key:
      <a href="/api/telemetry/history">/api/telemetry/history</a>,
      <a href="/api/inference/history">/api/inference/history</a> and
      <a href="/api/status">/api/status</a>. There is a feed at
      <a href="/notes/rss.xml">/notes/rss.xml</a>.</p>
  </main>
</body>
</html>
`;
}

/**
 * One note, on its own page.
 *
 * The notes index lists every note, but a published note has a **canonical URL** —
 * `<origin>/notes/<id>` — and that URL has to resolve to the note, not to a 404. The
 * page carries the same evidence the index does: the source it was read from, the digest of
 * the bytes that were read, and the claim ids it is bound to.
 */
export function renderNotePage({ note, origin, noindex = false }) {
  const body = String(note.body ?? '')
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${esc(paragraph)}</p>`)
    .join('\n');
  const claims = (Array.isArray(note.claim_ids) ? note.claim_ids : [])
    .map((claim) => `<code>${esc(claim)}</code>`)
    .join(' · ');
  const url = esc(note.canonical_url ?? `${origin}/notes/${note.id}`);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(note.title)} — AI Model Pulse</title>
  ${noindex ? '<meta name="robots" content="noindex,nofollow" />' : ''}
  <meta name="description" content="${esc(note.summary ?? note.title)}" />
  <link rel="canonical" href="${url}" />
  <link rel="alternate" type="application/rss+xml" title="AI Model Pulse notes" href="${esc(origin)}/notes/rss.xml" />
  <style>
    :root { color-scheme: dark; --bg: #07090e; --panel: #0d111a; --line: rgba(255,255,255,.09);
      --text: #e8ebf2; --dim: #9ba3b4; --faint: #767e90; --link: #7fb2ff; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text);
      font: 15px/1.65 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .nt-wrap { max-width: 760px; margin: 0 auto; padding: 40px 22px 72px; }
    .nt-eyebrow { color: var(--faint); font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing: .16em; text-transform: uppercase; }
    h1 { font-size: clamp(24px, 4vw, 34px); line-height: 1.15; margin: 10px 0 8px; letter-spacing: -.02em; }
    .nt-meta { color: var(--faint); font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
      margin: 0 0 18px; }
    .nt-note { border: 1px solid var(--line); background: var(--panel); border-radius: 12px;
      padding: 18px 20px; margin: 0 0 16px; }
    .nt-note p { margin: 0 0 10px; }
    .nt-summary { color: var(--dim); }
    .nt-source, .nt-claims { color: var(--faint); font-size: 13px; }
    .nt-source a, .nt-claims code { color: var(--link); }
    .nt-foot { margin-top: 26px; color: var(--faint); font-size: 13px; border-top: 1px solid var(--line);
      padding-top: 16px; }
    .nt-foot a { color: var(--link); }
  </style>
</head>
<body>
  <main class="nt-wrap">
    <p class="nt-eyebrow"><a href="${esc(origin)}/notes">AI Model Pulse — notes</a></p>
    <h1>${esc(note.title)}</h1>
    <p class="nt-meta">${esc(note.published_at ?? '')}${note.audience ? ` · ${esc(note.audience)}` : ''}</p>
    <article class="nt-note">
      <p class="nt-summary">${esc(note.summary ?? '')}</p>
      ${body}
      <p class="nt-source">Source: <a href="${esc(note.source_url)}" rel="noreferrer noopener">${esc(note.source_url)}</a>${note.source_sha256 ? ` · <code>${esc(String(note.source_sha256).slice(0, 16))}…</code>` : ''}</p>
      ${claims ? `<p class="nt-claims">Bound claims: ${claims}</p>` : ''}
    </article>
    <p class="nt-foot">The readings behind this note are public and take no key:
      <a href="/api/telemetry/history">/api/telemetry/history</a>,
      <a href="/api/inference/history">/api/inference/history</a> and
      <a href="/api/status">/api/status</a>. There is a feed at
      <a href="/notes/rss.xml">/notes/rss.xml</a>.</p>
  </main>
</body>
</html>
`;
}

/**
 * The notes feed.
 *
 * One item per note, with the source in the item: a reader who reads the feed can follow it
 * back to the measurement it rests on.
 */
export function renderNotesFeed({ notes, origin }) {
  const items = notes
    .map(
      (note) => `    <item>
      <title>${esc(note.title)}</title>
      <link>${esc(note.canonical_url ?? origin + '/notes/' + note.id)}</link>
      <guid isPermaLink="false">modelpulse-note-${esc(note.id)}</guid>
      <pubDate>${esc(note.published_at ?? '')}</pubDate>
      <description>${esc(note.summary ?? '')}</description>
      <source url="${esc(note.source_url)}">${esc(note.source_url)}</source>
    </item>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AI Model Pulse — notes</title>
    <link>${esc(origin)}/notes</link>
    <atom:link href="${esc(origin)}/notes/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Measured notes, each bound to the source it was read from.</description>
${items}
  </channel>
</rss>
`;
}
