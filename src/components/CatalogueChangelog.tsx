import React, { useState } from 'react';
import type { CatalogueChange, CatalogueChangeKind } from '../types/catalogue';
import {
  ledger,
  groupByDay,
  summarise,
  lifetimeCounts,
  evidenceLabel,
  SUMMARY_WINDOW_DAYS
} from '../services/catalogueChangelog';
import { drifts, FIELD_LABELS, observationDays } from '../services/catalogueObservations';
import { CATALOGUE_CHECK } from '../data/catalogueCheck';

/**
 * The catalogue changelog: what entered and left the catalogue, and when.
 *
 * Two things this panel is careful about, because both are ways it could mislead:
 *
 * 1. **Scope.** The ledger only covers the hand-curated catalogue file. Registry-sourced models
 *    are merged at runtime and never touch git, so their churn is invisible here. The scope note
 *    is rendered, not buried in a comment.
 * 2. **Evidence.** A change recorded from a git commit and one found in an uncommitted working
 *    tree are not the same claim. The first has a date and an author; the second has a file
 *    mtime. Each row says which it is rather than presenting both as equally solid.
 *
 * Colour is never load-bearing: every row states its kind in words, so the panel still reads
 * correctly in greyscale or to a colour-blind reader.
 */

/** One colour per kind, drawn from the existing status vocabulary. */
const KIND_STYLE: Record<CatalogueChangeKind, { color: string; mark: string; label: string }> = {
  // Emerald for a new option, matching how the app marks anything healthy or available.
  added: { color: 'var(--status-operational)', mark: '+', label: 'added' },
  // A removal is deliberately NOT crimson. Removing a dead entry is a correction, not an outage
  // — the 2026-10-06 sweep removed six dead entries and that was the site improving.
  removed: { color: 'var(--text-secondary)', mark: '−', label: 'removed' },
  'spec-changed': { color: 'var(--status-rate-limited)', mark: '~', label: 'spec changed' }
};

const chip: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'baseline',
  gap: '0.3rem',
  padding: '0.15rem 0.5rem',
  borderRadius: '4px',
  border: '1px solid var(--border-default)',
  background: 'var(--bg-surface-2)',
  fontSize: '0.75rem',
  whiteSpace: 'nowrap'
};

const row: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  /* Wraps instead of overflowing. A row is four pieces of real text, and the evidence span
     is `white-space: nowrap` — so its min-content width is the whole string, and a flex item
     will not shrink below its min-content. At 320px the row could not fit on one line and
     grew its parent instead, which is where the document's horizontal scrollbar came from.
     Wrapping puts the evidence on its own line rather than pushing it off the screen. */
  flexWrap: 'wrap',
  gap: '0.6rem',
  padding: '0.3rem 0',
  borderTop: '1px solid var(--border-divider)'
};

export const CatalogueChangelog: React.FC<{ now?: Date }> = ({ now: nowProp }) => {
  // The clock is read once per mount, through a lazy `useState` initialiser.
  //
  // `new Date()` in a default parameter is evaluated on **every render**, which makes the
  // component's output depend on when React happened to render it. Two renders a second apart
  // disagree, and React has no way to know why. A lazy initialiser reads the clock once, which
  // is what a changelog wants: the window it describes is the one at the time it opened.
  const [mountedAt] = useState(() => new Date());
  const now = nowProp ?? mountedAt;

  const entries = ledger.entries;
  const days = groupByDay(entries);
  const summary = summarise(entries, now, SUMMARY_WINDOW_DAYS);
  const lifetime = lifetimeCounts(entries);
  const observedDrift = drifts();
  const observedDays = observationDays();

  return (
    <section
      aria-labelledby="catalogue-changelog-heading"
      style={{
        border: '1px solid var(--border-default)',
        borderRadius: '8px',
        background: 'var(--bg-surface)',
        padding: '1rem 1.1rem'
      }}
    >
      <h2
        id="catalogue-changelog-heading"
        style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}
      >
        Catalogue changelog
      </h2>

      {/* The scope note is rendered because the ledger's coverage is narrower than its title
          suggests — a reader would otherwise assume it tracks every model the site shows. */}
      <p style={{ margin: '0.35rem 0 0.75rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
        {ledger.scope}. Registry-sourced models are merged at runtime and are not tracked here.{' '}
        <a href="/rss/changelog.xml" style={{ color: 'var(--accent-blue)' }}>RSS feed</a>
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
        <span style={chip}>
          <strong style={{ color: KIND_STYLE.added.color }}>+{summary.added}</strong>
          <span style={{ color: 'var(--text-secondary)' }}>added</span>
        </span>
        <span style={chip}>
          <strong style={{ color: 'var(--text-primary)' }}>−{summary.removed}</strong>
          <span style={{ color: 'var(--text-secondary)' }}>removed</span>
        </span>
        <span style={chip}>
          <span style={{ color: 'var(--text-secondary)' }}>net</span>
          <strong style={{ color: summary.net < 0 ? 'var(--text-primary)' : KIND_STYLE.added.color }}>
            {summary.net > 0 ? `+${summary.net}` : summary.net}
          </strong>
        </span>
        <span style={chip}>
          <span style={{ color: 'var(--text-secondary)' }}>
            in the last {summary.windowDays} days
          </span>
        </span>
      </div>

      <p style={{ margin: '0 0 0.9rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        {ledger.counts.net} models in the catalogue today · lifetime{' '}
        {lifetime.added ?? 0} added, {lifetime.removed ?? 0} removed
        {lifetime['spec-changed'] ? `, ${lifetime['spec-changed']} spec changes` : ''}.
      </p>

      {days.map(({ day, entries: dayEntries }) => (
        <div key={day} style={{ marginBottom: '0.9rem' }}>
          <h3
            style={{
              margin: '0 0 0.15rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--text-tertiary)',
              letterSpacing: '0.03em'
            }}
          >
            {day}
          </h3>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {dayEntries.map((entry: CatalogueChange) => {
              const style = KIND_STYLE[entry.kind];
              return (
                <li key={`${entry.kind}-${entry.modelId}-${entry.at}`} style={row}>
                  <span
                    aria-hidden="true"
                    style={{ color: style.color, fontWeight: 700, width: '0.7rem', flexShrink: 0 }}
                  >
                    {style.mark}
                  </span>
                  <span style={{ color: style.color, fontSize: '0.75rem', width: '6.5rem', flexShrink: 0 }}>
                    {style.label}
                  </span>
                  <span style={{ color: 'var(--text-primary)', fontSize: '0.8rem', flex: 1, minWidth: 0 }}>
                    {entry.name ?? entry.modelId}
                    <span style={{ color: 'var(--text-tertiary)', marginLeft: '0.4rem', fontSize: '0.72rem' }}>
                      {entry.modelId}
                      {entry.providerId ? ` · ${entry.providerId}` : ''}
                    </span>
                  </span>
                  <span
                    style={{ color: 'var(--text-muted)', fontSize: '0.68rem', whiteSpace: 'nowrap' }}
                    title={
                      entry.evidence === 'commit'
                        ? 'Recorded by a git commit — the date is that commit\u2019s author date'
                        : 'Found in the working tree before it was committed — the date is the file\u2019s last-modified time, which is coarse'
                    }
                  >
                    {evidenceLabel(entry)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {/* Observed drift: readings that disagreed with the catalogue. Separate from the changelog
          above because it is a different kind of claim — nobody decided anything, a source just
          reported a different number. */}
      {observedDays.length > 0 && (
        <div style={{ marginTop: '0.4rem', paddingTop: '0.7rem', borderTop: '1px solid var(--border-default)' }}>
          <h3 style={{ margin: '0 0 0.35rem', fontSize: '0.78rem', color: 'var(--text-primary)' }}>
            Observed drift{' '}
            <span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}>
              ({observedDrift.length})
            </span>
          </h3>
          <p style={{ margin: '0 0 0.5rem', fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
            Values a public source reported differently from the catalogue. A reading, not a
            verdict — the catalogue may be describing a different vendor&rsquo;s offering. Read
            from the registry on {observedDays.slice(0, 3).join(', ')}
            {observedDays.length > 3 ? ` and ${observedDays.length - 3} more day(s)` : ''}.
          </p>
          {observedDrift.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Nothing disagreed today.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {observedDrift.map((d) => (
                <li key={`${d.modelId}-${d.field}-${d.at}`} style={row}>
                  <span style={{ color: 'var(--text-primary)', fontSize: '0.78rem', flex: 1, minWidth: 0 }}>
                    {d.modelId}
                    <span style={{ color: 'var(--text-tertiary)', marginLeft: '0.4rem', fontSize: '0.72rem' }}>
                      {FIELD_LABELS[d.field]}
                    </span>
                  </span>
                  <span style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{d.catalogue}</span>
                    <span style={{ color: 'var(--text-muted)' }}> &rarr; </span>
                    <span style={{ color: 'var(--status-rate-limited)' }}>{d.observed}</span>
                  </span>
                  <span
                    style={{ color: 'var(--text-muted)', fontSize: '0.68rem', whiteSpace: 'nowrap' }}
                    title={d.source}
                  >
                    {d.at}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p style={{ margin: '0.6rem 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
        Last catalogue change {groupByDay(ledger.entries)[0]?.day ?? '—'} &middot; checked daily, most
        recently {CATALOGUE_CHECK.checkedAt.slice(0, 10)} by{' '}
        <code style={{ color: 'var(--text-tertiary)' }}>scripts/catalogue-changelog.mjs</code>. A row
        marked <em>observed</em> predates its commit, so its date is when the file was last written,
        not when the change was decided.
      </p>
    </section>
  );
};
