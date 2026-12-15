import { describe, it, expect } from 'vitest';

import {
  describeCatalogueFileIssue,
  fetchCatalogueJson,
  usableCatalogueRows
} from './catalogueJson';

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

  /**
   * The failure is named, not swallowed.
   *
   * Without the file the page lists a few hundred models instead of ~1,200. That used to be
   * silent, and the reader saw a catalogue that had "lost" most of its models. Each failure
   * mode therefore carries its own status, so the page can say which one happened.
   */
  it('names why the file did not load', async () => {
    const missing = (async () => new Response('not found', { status: 404 })) as unknown as typeof fetch;
    const brokenServer = (async () =>
      new Response('boom', { status: 500 })) as unknown as typeof fetch;
    const notJson = (async () =>
      new Response('<html>hello</html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html' }
      })) as unknown as typeof fetch;
    const offline = (async () => {
      throw new Error('Failed to fetch');
    }) as unknown as typeof fetch;

    expect(await fetchCatalogueJson(missing)).toMatchObject({ status: 'missing', detail: 'HTTP 404' });
    expect(await fetchCatalogueJson(brokenServer)).toMatchObject({ status: 'error', detail: 'HTTP 500' });
    expect(await fetchCatalogueJson(notJson)).toMatchObject({
      status: 'error',
      detail: 'the response was not JSON'
    });
    expect(await fetchCatalogueJson(offline)).toMatchObject({ status: 'offline' });
  });

  it('reports a healthy load as healthy', async () => {
    const fetchStub = (async () => jsonResponse({ rows: [row()] })) as unknown as typeof fetch;

    expect(await fetchCatalogueJson(fetchStub)).toMatchObject({ status: 'ok', detail: null });
  });
});

/**
 * The notice the reader gets when the catalogue is incomplete.
 *
 * It has to do two things at once: name the reason, and name the count the reader is looking
 * at — otherwise the number still reads as a catalogue that lost models.
 */
describe('the incomplete-catalogue notice', () => {
  it('says nothing when the file loaded', () => {
    expect(describeCatalogueFileIssue('ok', null, 1241)).toBeNull();
    expect(describeCatalogueFileIssue('pending', null, 1241)).toBeNull();
  });

  it('names the reason and the count the reader can see', () => {
    const notice = describeCatalogueFileIssue('missing', 'HTTP 404', 676);

    expect(notice).toContain('not being served');
    expect(notice).toContain('HTTP 404');
    expect(notice).toContain('676 models');
    expect(notice).toContain('Reload');
  });

  it('reads as one model when one model is listed', () => {
    expect(describeCatalogueFileIssue('offline', 'Failed to fetch', 1)).toContain('1 model it could');
  });
});
