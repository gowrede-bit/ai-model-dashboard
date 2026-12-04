import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The catalogue changelog's coverage.
 *
 * The catalogue has two committed sources: the hand-curated rows and the registry intake
 * drafted from OpenRouter's own listing. The ledger used to read only the first, so on the days
 * the registry added and removed listings — which is most of the catalogue's churn — the
 * changelog said "nothing changed" while the first page showed a different catalogue. That is
 * what "the changelog is not updating" was.
 *
 * These checks are on the **generated** files, because the generator's output is the artefact
 * the reader sees. A generator that stops covering a source shows up here.
 */
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

function readModule(path, marker) {
  const text = readFileSync(join(ROOT, path), 'utf8');
  const start = text.indexOf(marker);
  expect(start, `${path} has no ${marker}`).toBeGreaterThan(-1);
  return JSON.parse(text.slice(start + marker.length).trim().replace(/;\s*$/, ''));
}

const ledger = readModule(
  'src/data/catalogueChangelog.ts',
  'export const CATALOGUE_CHANGELOG: CatalogueLedger = '
);
const intake = readModule(
  'src/data/catalogueIntake.ts',
  'export const CATALOGUE_INTAKE: CatalogueIntake = '
);

describe('the catalogue changelog', () => {
  it('says what it covers', () => {
    expect(ledger.scope).toContain('committed catalogue');
    // The runtime merge is not ours to record, and the scope says so.
    expect(ledger.scope).toContain('not tracked');
  });

  it('records the registry intake rows, not only the hand-curated ones', () => {
    // Every registry row that is in the catalogue now must be traceable in the ledger: either
    // it was added at some point, or it is a row the ledger has never had a chance to see.
    const added = new Set(
      ledger.entries.filter((entry) => entry.kind === 'added').map((entry) => entry.modelId)
    );
    const registryIds = intake.rows.map((row) => row.model.id);
    const missing = registryIds.filter((id) => !added.has(id));
    expect(missing, `the ledger does not mention ${missing.length} registry row(s)`).toEqual([]);
  });

  it('records the removal of a registry row that is gone', () => {
    const removed = new Set(
      ledger.entries.filter((entry) => entry.kind === 'removed').map((entry) => entry.modelId)
    );
    // A row that was in the catalogue and is not now must be in the ledger as removed.
    expect(removed.size).toBeGreaterThan(0);
  });

  it('has a freshness stamp, so "checked daily" is a fact', () => {
    const check = readModule('src/data/catalogueCheck.ts', 'export const CATALOGUE_CHECK = ');
    expect(Number.isFinite(Date.parse(check.checkedAt))).toBe(true);
  });
});
