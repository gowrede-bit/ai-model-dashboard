import { describe, it, expect } from 'vitest';

import { fetchCatalogueJson, usableCatalogueRows } from './catalogueJson';

const row = (overrides: Record<string, unknown> = {}) => ({
  id: 'deepinfra-anthropic-claude-fable-5',
  providerId: 'deepinfra',
  pricing: { freeTier: false, priceSource: 'publisher' },
  metrics: { probed: false },
  ...overrides
});

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('the bulk catalogue rows', () => {
  it('keeps a row that carries the shape the app renders', () => {
    const rows = usableCatalogueRows([row()]);

    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe('deepinfra-anthropic-claude-fable-5');
  });

  it('drops a row that could not be rendered or addressed', () => {
    const rows = usableCatalogueRows([
      row({ id: '' }),
      row({ id: 42 }),
      row({ providerId: undefined }),
      row({ pricing: undefined }),
      row({ metrics: undefined }),
      null,
      'not a row'
    ]);

    expect(rows).toHaveLength(0);
  });

  it('reads the file and returns its rows', async () => {
    const fetchStub = (async () => jsonResponse({ rows: [row()] })) as unknown as typeof fetch;

    const { rows, payload } = await fetchCatalogueJson(fetchStub);

    expect(rows).toHaveLength(1);
    expect(payload).not.toBeNull();
  });

  it('asks the server to revalidate rather than reuse a stale copy', async () => {
    let seen: RequestInit | undefined;
    const fetchStub = (async (_url: unknown, init?: RequestInit) => {
      seen = init;
      return jsonResponse({ rows: [] });
    }) as unknown as typeof fetch;

    await fetchCatalogueJson(fetchStub);

    expect(seen?.cache).toBe('no-cache');
  });

  it('carries on without the file when it is not there', async () => {
    // A missing catalogue file must not be a broken page: the app runs on the curated rows.
    const missing = (async () => new Response('not found', { status: 404 })) as unknown as typeof fetch;
    const broken = (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;

    expect((await fetchCatalogueJson(missing)).rows).toEqual([]);
    expect((await fetchCatalogueJson(broken)).rows).toEqual([]);
  });
});
