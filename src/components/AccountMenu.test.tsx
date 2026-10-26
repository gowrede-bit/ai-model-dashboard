// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { AccountMenu } from './AccountMenu';
import type { AuthUser } from '../services/authClient';

/**
 * The account menu, and the two things in it that a click cannot be allowed to do by
 * accident.
 *
 * The export and the delete are the account holder's own, and both are two-step. The tests
 * are about the two-stepping: a single click that erases an account is a bug whether or not
 * the server would have honoured it.
 *
 * Nothing is sent and no server is contacted. The stub is a faithful little HTTP.
 */
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const USER: AuthUser = {
  id: 'user-1',
  email: 'ada@example.com',
  displayName: 'Ada',
  createdAt: '2026-01-02T00:00:00.000Z',
  lastLoginAt: '2026-10-01T00:00:00.000Z',
  hasPassword: true
};

interface Call {
  url: string;
  body: Record<string, unknown>;
}

let calls: Call[] = [];

function installFetch() {
  calls = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    calls.push({
      url: String(url),
      body: init.body ? JSON.parse(String(init.body)) : {}
    });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        export: {
          exportedAt: '2026-10-22T00:00:00.000Z',
          format: 'modelpulse-account-export/1',
          account: { ...USER, hasPassword: true },
          sessions: [],
          alertSubscriptions: [],
          syncedReadings: {},
          notIncluded: ['The password hash — it is a credential, not account data.']
        }
      })
    } as unknown as Response;
  });
}

/** The text of every button in the document, in order. */
function buttonTexts(container: HTMLElement): string[] {
  return [...container.querySelectorAll('button')].map((b) => (b.textContent ?? '').trim());
}

function findButton(container: HTMLElement, pattern: RegExp): HTMLButtonElement | undefined {
  return [...container.querySelectorAll('button')].find((b) =>
    pattern.test((b.textContent ?? '').trim())
  );
}

describe('the account menu', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  function mount(overrides: Partial<React.ComponentProps<typeof AccountMenu>> = {}) {
    installFetch();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    const props = {
      status: 'signed-in' as const,
      user: USER,
      syncedCount: 3,
      syncing: false,
      onSignIn: () => {},
      onSignOut: () => {},
      onSyncNow: () => {},
      ...overrides
    };
    act(() => root.render(<AccountMenu {...props} />));
    return props;
  }

  it('offers the export and the delete once the menu is open', () => {
    mount();
    expect(findButton(container, /Download my data/i)).toBeUndefined();

    const trigger = container.querySelector('.mp-account__trigger') as HTMLButtonElement;
    act(() => trigger.click());

    expect(findButton(container, /Download my data/i)).toBeDefined();
    expect(findButton(container, /Delete my account/i)).toBeDefined();
  });

  it('asks before it deletes, and says what will go', () => {
    mount();
    const trigger = container.querySelector('.mp-account__trigger') as HTMLButtonElement;
    act(() => trigger.click());

    act(() => findButton(container, /Delete my account/i)?.click());

    // The consequences are spelled out, not implied.
    expect(container.textContent ?? '').toMatch(/cannot be undone/i);
    expect(container.textContent ?? '').toMatch(/readings/i);
    // And the delete itself is not what the first click triggered.
    expect(findButton(container, /Yes, delete it/i)).toBeDefined();
  });

  it('can be backed out of', () => {
    mount();
    const trigger = container.querySelector('.mp-account__trigger') as HTMLButtonElement;
    act(() => trigger.click());
    act(() => findButton(container, /Delete my account/i)?.click());

    act(() => findButton(container, /Keep it/i)?.click());

    expect(findButton(container, /Yes, delete it/i)).toBeUndefined();
    expect(findButton(container, /Delete my account/i)).toBeDefined();
    // Nothing was sent.
    expect(calls).toHaveLength(0);
  });

  it('does not offer either one when nobody is signed in', () => {
    // Signed out there is no popover at all — just a "Sign in" button — so there is nothing
    // that could offer the export or the delete.
    mount({ status: 'signed-out', user: null, syncedCount: null });
    const text = buttonTexts(container).join(' ');
    expect(text).not.toMatch(/Download my data/i);
    expect(text).not.toMatch(/Delete my account/i);
    expect(container.querySelector('.mp-account__menu')).toBeNull();
  });
});
