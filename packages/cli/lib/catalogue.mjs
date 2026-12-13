/**
 * The CLI's catalogue, loaded from the snapshot that ships with the binary.
 *
 * A command-line checker that needs the network to answer is a command-line checker that fails
 * exactly when your build is failing because a provider is down. The snapshot is dated, the
 * report prints that date, and live status remains the site's job.
 */
import { readFileSync } from 'node:fs';

import { createCatalogueIndex } from './stack.mjs';

const DATA_URL = new URL('../data/catalogue.json', import.meta.url);

let cached = null;

/** The whole snapshot: entries plus the date they were generated. */
export function loadSnapshot() {
  if (cached) return cached;
  const raw = JSON.parse(readFileSync(DATA_URL, 'utf8'));
  const entries = Array.isArray(raw?.entries) ? raw.entries : [];
  cached = {
    generatedAt: typeof raw?.generatedAt === 'string' ? raw.generatedAt : null,
    source: typeof raw?.source === 'string' ? raw.source : 'https://aimodeldashboard.com',
    // The licence the snapshot is published under, so a tool that ships it can credit it.
    license: typeof raw?.license === 'string' ? raw.license : 'CC BY 4.0',
    licenseUrl:
      typeof raw?.licenseUrl === 'string'
        ? raw.licenseUrl
        : 'https://creativecommons.org/licenses/by/4.0/',
    entries
  };
  return cached;
}

export function loadCatalogue() {
  return loadSnapshot().entries;
}

let index = null;

export function catalogueIndex() {
  index ??= createCatalogueIndex(loadCatalogue());
  return index;
}

/**
 * Resolve a user-supplied model reference.
 *
 * Accepts a catalogue id, a provider's upstream id, and the common `provider:model` spelling a
 * config file or a chat message tends to use. It returns null rather than a nearest match: a
 * checker that silently checks a different model is worse than one that says it did not find it.
 */
export function resolveModel(value, entries = null) {
  const search = entries ? createCatalogueIndex(entries) : catalogueIndex();
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (raw === '') return null;
  const candidates = [raw];
  const colon = raw.indexOf(':');
  if (colon > 0) candidates.push(raw.slice(colon + 1));
  if (raw.startsWith('models/')) candidates.push(raw.slice('models/'.length));
  for (const candidate of candidates) {
    const found = search.get(candidate);
    if (found) return found;
  }
  return null;
}
