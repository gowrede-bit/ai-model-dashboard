// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { LivePlayground } from './LivePlayground';
import { makeModel } from '../test/makeModel';
import type { UserApiKeys } from '../services/apiProber';

/**
 * The playground must spend the key set the rest of the app is showing.
 *
 * The reported bug: a key was saved, the header knew about it, and the playground still said
 * "Requires an API key". Two things caused it — the tile read storage directly instead of App's
 * adopted set, and a block recorded before the save survived the save. Both are pinned here with
 * clicks, because neither is visible to `renderToString`.
 */

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const noop = () => {};

/** The curated Gemini row the playground selects by default, reduced to what this panel reads. */
const gemini = makeModel({
  id: 'gemini-3.8-flash',
  name: 'Google Gemini 3.8 Flash',
  shortName: 'Gemini 3.8 Flash',
  providerId: 'google',
  providerName: 'Google AI Studio',
  providerBadgeColor: '#3B82F6',
  endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
  apiFormat: 'openai'
});

let container: HTMLDivElement | null = null;
let root: Root | null = null;

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount(userKeys: UserApiKeys): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(
      <LivePlayground
        models={[gemini]}
        userKeys={userKeys}
        onOpenModelDetail={noop}
        onOpenApiKeys={noop}
      />
    );
  });
  return container;
}

function rerender(userKeys: UserApiKeys): void {
  act(() => {
    root!.render(
      <LivePlayground
        models={[gemini]}
        userKeys={userKeys}
        onOpenModelDetail={noop}
        onOpenApiKeys={noop}
      />
    );
  });
}

function clickRunAll(host: HTMLElement): void {
  const button = [...host.querySelectorAll('button')].find((candidate) =>
    candidate.textContent?.includes('Run All Models')
  );
  if (!button) throw new Error('No "Run All Models" button rendered.');
  button.click();
}

describe('LivePlayground key handling', () => {
  it('clears a stale blocked tile when the key arrives', () => {
    const host = mount({});
    act(() => clickRunAll(host));

    expect(host.textContent).toContain('Requires an API key to execute inference.');
    expect(host.textContent).toContain('No API key configured for Google AI Studio.');

    // The save happened in another surface; App hands the new set down. The block is now a
    // statement about a key set that no longer exists, so it must not survive.
    rerender({ google: 'test-key' });

    expect(host.textContent).not.toContain('Requires an API key to execute inference.');
    expect(host.textContent).not.toContain('No API key configured for Google AI Studio.');
    expect(host.textContent).toContain('Key configured for this provider.');
  });

  it('spends the key set passed from the app, not whatever storage happens to hold', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response('{"error":{"message":"upstream unavailable"}}', {
          status: 503,
          headers: { 'content-type': 'application/json' }
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    const host = mount({ google: 'test-key' });
    await act(async () => {
      clickRunAll(host);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(gemini.endpointUrl);
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key');

    // A provider-side failure is a real observation, not a missing key.
    expect(host.textContent).toContain('HTTP 503 upstream error');
    expect(host.textContent).toContain('Failed — HTTP 503');
    expect(host.textContent).not.toContain('Requires an API key to execute inference.');
  });

  it('reports a request that never got a response as failed, not as a missing key', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      })
    );

    const host = mount({ google: 'test-key' });
    await act(async () => {
      clickRunAll(host);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // No HTTP status arrived. The key was not rejected — the call did not complete. Telling the
    // reader to add a key here is the same false block this file exists to prevent.
    expect(host.textContent).toContain('Request failed before a response');
    expect(host.textContent).toContain('Failed — no response');
    expect(host.textContent).not.toContain('Requires an API key to execute inference.');
  });

  it('names the timeout in plain language instead of echoing "signal timed out"', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const timeout = Object.assign(new Error('signal timed out'), { name: 'TimeoutError' });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw timeout;
      })
    );

    const host = mount({ google: 'test-key' });
    await act(async () => {
      clickRunAll(host);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(host.textContent).toContain('did not finish within 30 seconds');
    expect(host.textContent).not.toContain('signal timed out');
    expect(host.textContent).not.toContain('Requires an API key to execute inference.');
  });

  it('still blocks honestly, and calls nobody, when no key exists', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const host = mount({});
    act(() => clickRunAll(host));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(host.textContent).toContain('Requires an API key to execute inference.');
    expect(host.textContent).toContain('Blocked — no key');
  });
});
