/**
 * The server's copy of the catalogue.
 *
 * The source of truth is TypeScript under `src/data`, which the server cannot import. The build
 * projects it into `server/data/assistant-catalogue.json`, and the assistant, data API, stack
 * pages and open-data endpoints all read that one generated file. A missing digest is reported as
 * missing rather than replaced with an empty catalogue, because an empty catalogue would mark
 * every model in every stack as unknown and look like an outage.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const caches = new Map();

export async function loadCatalogueDigest(rootDir) {
  const path = join(rootDir, 'server', 'data', 'assistant-catalogue.json');
  if (caches.has(path)) return caches.get(path);
  const promise = readFile(path, 'utf8')
    .then((raw) => {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed?.entries)) return null;
      return {
        generatedAt: typeof parsed.generatedAt === 'string' ? parsed.generatedAt : null,
        generatedBy: typeof parsed.generatedBy === 'string' ? parsed.generatedBy : null,
        entries: parsed.entries
      };
    })
    .catch(() => null);
  caches.set(path, promise);
  return promise;
}

/** Only for tests that need to rebuild the digest in one process. */
export function clearCatalogueCache() {
  caches.clear();
}