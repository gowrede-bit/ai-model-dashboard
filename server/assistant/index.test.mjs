import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAssistantServices } from './index.mjs';

/**
 * Which instrument the assistant searches with, and where its key came from.
 *
 * The claim pinned here: switching on Google Custom Search is one value in `.env`. Search used to
 * read the environment directly, so a key the machine already had in the vault — where this app
 * writes what the user types in any browser — never reached it, and setting the search-engine id
 * on its own did nothing at all. `resolveKey` is the rule the chat providers already follow, and
 * it applies to search now too.
 *
 * The instrument is asserted through a stubbed `fetch` rather than through `describe`, because
 * which key was used is only visible in the request — and a `describe` that says "google_cse"
 * while sending an empty key would be the same bug wearing a better label.
 */
const tempDirs = [];

function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), 'mp-assistant-index-'));
  tempDirs.push(dir);
  return dir;
}

/** A vault holding `keys`, wired in the way the module supports: the directory is the override. */
function vaultWith(keys) {
  const dir = tempDir();
  writeFileSync(join(dir, '.modelpulse-keys.json'), JSON.stringify(keys));
  vi.stubEnv('MODELPULSE_VAULT_DIR', dir);
}

function services(env = {}, options = {}) {
  return createAssistantServices({
    db: new DatabaseSync(':memory:'),
    env,
    pepper: 'test-pepper',
    rootDir: tempDir(),
    log: () => {},
    ...options
  });
}

/** Every instrument's success shape, so a stub can answer whichever one is reached. */
function stubSearchFetch() {
  const calls = [];
  vi.stubGlobal('fetch', async (url) => {
    const target = String(url);
    calls.push(target);
    if (target.includes('html.duckduckgo.com')) {
      return {
        ok: true,
        text: async () =>
          '<html><body><a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2Fgemma">Gemma 4</a><a class="result__snippet" href="x">Keyless result.</a></body></html>'
      };
    }
    return {
      ok: true,
      text: async () => '<html></html>',
      json: async () => ({
        items: [{ title: 'Gemma 4', link: 'https://ai.google.dev/gemma', snippet: 'Model page.' }],
        web: { results: [] }
      })
    };
  });
  return calls;
}

afterEach(() => {
  while (tempDirs.length) rmSync(tempDirs.pop(), { recursive: true, force: true });
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('the assistant search instrument', () => {
  it('reaches Google with the machine vault’s key, so the search-engine id alone is enough', async () => {
    vaultWith({ google: 'AIzaFromVault' });
    const calls = stubSearchFetch();

    const { web } = services({ GOOGLE_CSE_ID: 'cx-123' });
    expect(web.describe()).toEqual({ provider: 'google_cse', keyless: false });

    await web.search('gemma 4 pricing');
    expect(calls[0]).toContain('https://www.googleapis.com/customsearch/v1');
    expect(calls[0]).toContain('key=AIzaFromVault');
    expect(calls[0]).toContain('cx=cx-123');
  });

  it('lets an explicitly configured key win over the vault’s', async () => {
    vaultWith({ google: 'AIzaFromVault' });
    const calls = stubSearchFetch();

    const { web } = services({ GOOGLE_API_KEY: 'AIzaFromEnv', GOOGLE_CSE_ID: 'cx-123' });
    await web.search('gemma 4 pricing');
    expect(calls[0]).toContain('key=AIzaFromEnv');
  });

  it('prefers a key made for search, so the model key keeps its own restriction', async () => {
    // Measured in this project's console: Google will not put Custom Search API on the same key's
    // restriction list as the Gemini API. The search key is therefore a second credential, and it
    // must win here without becoming the key the measurement service would reach for.
    vaultWith({ google: 'AIzaFromVault' });
    const calls = stubSearchFetch();

    const { web } = services({
      GOOGLE_CSE_KEY: 'AIzaSearchOnly',
      GOOGLE_API_KEY: 'AIzaFromEnv',
      GOOGLE_CSE_ID: 'cx-123'
    });
    await web.search('gemma 4 pricing');
    expect(calls[0]).toContain('key=AIzaSearchOnly');
  });

  it('falls back to the keyless instrument when there is no key anywhere', async () => {
    vaultWith({});
    // "No key anywhere" has to be true in the PROCESS, not just in the vault. Jarvis runs this
    // suite with its own .env loaded, and GEMINI_API_KEY is a Google key to resolveKey — so the
    // host supplied a credential this test assumed absent and the assertion failed on the
    // machine, not in the code. Cleared explicitly: a test about the absence of a key must
    // create that absence.
    for (const name of ['GOOGLE_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_GENERATIVE_AI_API_KEY',
                        'GOOGLE_CSE_KEY']) {
      vi.stubEnv(name, '');
    }
    const calls = stubSearchFetch();

    const { web } = services({ GOOGLE_CSE_ID: 'cx-123' });
    expect(web.describe()).toEqual({ provider: 'duckduckgo', keyless: true });

    // An id with no key behind it is not a half-configured Google — it is no Google at all, and
    // the search happens anyway rather than failing on a credential that is not there.
    const outcome = await web.search('gemma 4 pricing');
    expect(outcome.provider).toBe('duckduckgo');
    expect(calls[0]).toContain('html.duckduckgo.com');
  });
});

describe('evidence stores', () => {
  it('hands the graph the same digest and delegates every history read', async () => {
    const history = {
      readRttHistory: vi.fn(() => ({ gateways: {}, sampleCount: 0, oldestAt: null, newestAt: null })),
      readStatusHistory: vi.fn(() => new Map()),
      readInferenceHistory: vi.fn(() => ({ samples: {} }))
    };
    const { stores } = services({}, { history });

    // No digest and no page catalogue were generated in this temporary root: the graph gets an
    // honest empty list, not a catalogue invented from seeds the assistant cannot import.
    await expect(stores.catalogue()).resolves.toEqual([]);

    expect(stores.rttHistory({ sinceMs: 0, limit: 10 })).toEqual({
      gateways: {},
      sampleCount: 0,
      oldestAt: null,
      newestAt: null
    });
    expect(history.readRttHistory).toHaveBeenCalledWith({ sinceMs: 0, limit: 10 });

    expect(stores.statusHistory({ days: 7 })).toBeInstanceOf(Map);
    expect(history.readStatusHistory).toHaveBeenCalledWith({ days: 7 });

    expect(stores.inferenceHistory({ sinceMs: 0, limit: 10 })).toEqual({ samples: {} });
    expect(history.readInferenceHistory).toHaveBeenCalledWith({ sinceMs: 0, limit: 10 });

    // With no ledger on this machine, the price history is a named absence, never a zero.
    expect(stores.queryHistory('not-a-catalogue-id', { days: 30 })).toMatchObject({ ok: false });
  });

  it('lets the graph read a page-catalogue row the search index does not hold', async () => {
    const root = tempDir();
    mkdirSync(join(root, 'public'), { recursive: true });
    writeFileSync(
      join(root, 'public', 'catalogue.json'),
      JSON.stringify({
        rows: [
          {
            id: 'bulk-model',
            name: 'Bulk Model',
            providerId: 'acme',
            providerName: 'Acme',
            gatewayId: 'acme',
            lifecycle: 'active',
            contextWindow: 8192,
            upstreamModelId: 'bulk-1',
            endpointUrl: 'https://acme.test/v1',
            pricing: {
              inputPerMillion: 1,
              outputPerMillion: 2,
              priceSource: 'reference',
              source: {
                url: 'https://acme.test/pricing',
                readAt: '2026-12-07',
                authority: 'secondary'
              }
            }
          }
        ]
      })
    );

    const { stores } = services({}, { rootDir: root });
    const entries = await stores.catalogue();

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      id: 'bulk-model',
      gatewayId: 'acme',
      upstreamModelId: 'bulk-1',
      endpointUrl: 'https://acme.test/v1',
      inputPerMillion: 1,
      outputPerMillion: 2,
      priceSource: 'reference',
      lastVerified: '2026-12-07',
      origin: 'catalogue'
    });
    expect(entries[0].source).toMatchObject({ url: 'https://acme.test/pricing' });
  });

  it('keeps the digest entry when the page repeats its id', async () => {
    const root = tempDir();
    mkdirSync(join(root, 'server', 'data'), { recursive: true });
    writeFileSync(
      join(root, 'server', 'data', 'assistant-catalogue.json'),
      JSON.stringify({
        counts: { total: 1, curated: 1, registry: 0 },
        entries: [
          { id: 'same-id', name: 'Digest', provider: 'D', providerId: 'd', origin: 'curated' }
        ]
      })
    );
    mkdirSync(join(root, 'public'), { recursive: true });
    writeFileSync(
      join(root, 'public', 'catalogue.json'),
      JSON.stringify({
        rows: [{ id: 'same-id', name: 'Page', providerId: 'p', providerName: 'P', gatewayId: 'p' }]
      })
    );

    const { stores } = services({}, { rootDir: root });
    const entries = await stores.catalogue();

    expect(entries.filter((entry) => entry.id === 'same-id')).toHaveLength(1);
    expect(entries[0].name).toBe('Digest');
  });
});
