// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { AuthModal } from './AuthModal';

/**
 * The OTP contract, over a stubbed `fetch`.
 *
 * The failure modes in a code flow are sequence bugs, not rendering bugs: sending a second code
 * while the reader is typing, treating a wrong code as a signup, or silently creating an account
 * with no password. None of those are visible in a screenshot, and all of them are visible here as
 * "which request was made, and in what order".
 *
 * Nothing is sent and no server is contacted. The stub is a faithful little HTTP: a scripted
 * `status` decides `ok`, because the client's behaviour on a 4xx is part of what is being tested.
 */
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Reply = { status?: number; body: Record<string, unknown> };

/** Scripted in call order; the last reply repeats once the list runs out. */
let replies: Reply[] = [];
let calls: Call[] = [];
let signedIn: unknown = null;

interface Call {
  url: string;
  body: Record<string, unknown>;
}

function installFetch() {
  calls = [];
  signedIn = null;
  replies = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    calls.push({
      url: String(url),
      body: init.body ? JSON.parse(String(init.body)) : {}
    });
    const reply = replies.shift() ?? { body: { ok: true } };
    const status = reply.status ?? 200;
    return {
      ok: status < 400,
      status,
      json: async () => reply.body
    } as unknown as Response;
  });
}

const CODE_REPLY: Reply = {
  body: { ok: true, delivery: 'console', devCode: '482913', resendAfterSec: 60, expiresInSec: 600 }
};

const PASSWORD_REQUIRED: Reply = {
  body: { ok: false, code: 'password_required', signupToken: 'ticket-123', email: 'new@example.com' }
};

const WRONG_CODE: Reply = {
  status: 400,
  body: { ok: false, code: 'code_incorrect', message: 'That code is not right. 4 attempts left.' }
};

const SIGNUP_OK: Reply = {
  body: {
    ok: true,
    token: 'token-abc',
    expiresAt: '2026-11-17T00:00:00.000Z',
    user: {
      id: 'u1',
      email: 'new@example.com',
      displayName: null,
      createdAt: '2026-10-17T00:00:00.000Z',
      lastLoginAt: null,
      hasPassword: true
    }
  }
};

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(node: ReactNode): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
  return container;
}

/**
 * Fire inside `act` **and** wait.
 *
 * The click starts an async chain; without the sleep the assertions would run before the response
 * resolves, and without `act` React warns that the resulting state update happened outside it.
 */
async function run(fn: () => void, ms = 40) {
  await act(async () => {
    fn();
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

function submit() {
  container!.querySelector('.mp-auth__form button[type="submit"]')!.dispatchEvent(
    new MouseEvent('click', { bubbles: true })
  );
}

function set(selector: string, value: string) {
  const el = container!.querySelector(selector)!;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

const $$ = (selector: string) => container!.querySelector(selector);

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  container = null;
  root = null;
});

describe('AuthModal email-code flow', () => {
  it('sends a code, verifies it, then requires a password for a new address', async () => {
    installFetch();
    replies = [CODE_REPLY, PASSWORD_REQUIRED, SIGNUP_OK];

    mount(<AuthModal onClose={() => {}} onSignedIn={(s) => (signedIn = s)} />);

    await run(() => set('input[type="email"]', 'new@example.com'));
    await run(() => submit());

    // Exactly one send, carrying the trimmed address.
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain('/auth-api/code');
    expect(calls[0].body).toMatchObject({ email: 'new@example.com' });

    // The step changed, and the preview code was filled in rather than left to be retyped.
    expect($$('.mp-auth__input--code') as HTMLInputElement).toMatchObject({ value: '482913' });

    await run(() => submit());
    await run(() => set('input[autocomplete="new-password"]', 'correct horse'));
    await run(() => submit());

    // Three requests, in this order: send, verify, signup.
    expect(calls.map((c) => c.url.replace(/^.*\/auth-api/, ''))).toEqual([
      '/code',
      '/verify',
      '/signup'
    ]);
    expect(calls[2].body).toMatchObject({ signupToken: 'ticket-123', password: 'correct horse' });
    expect(signedIn).toBeTruthy();
  });

  it('never sends a second code while the reader is typing into the first', async () => {
    installFetch();
    replies = [CODE_REPLY];

    mount(<AuthModal onClose={() => {}} onSignedIn={(s) => (signedIn = s)} />);
    await run(() => set('input[type="email"]', 'a@example.com'));
    await run(() => submit());

    // Six keystrokes, then two submits. Each keystroke re-renders; none of it may touch the wire.
    for (const digits of ['4', '48', '482', '4829', '48291', '482913']) {
      await run(() => set('.mp-auth__input--code', digits), 5);
    }
    await run(() => submit(), 5);

    expect(calls.filter((c) => c.url.includes('/auth-api/code'))).toHaveLength(1);
    expect(signedIn).toBeNull();
  });

  it('a wrong code leaves the user signed out and does not create an account', async () => {
    installFetch();
    replies = [CODE_REPLY, WRONG_CODE, SIGNUP_OK];

    mount(<AuthModal onClose={() => {}} onSignedIn={(s) => (signedIn = s)} />);
    await run(() => set('input[type="email"]', 'a@example.com'));
    await run(() => submit());

    await run(() => set('.mp-auth__input--code', '000000'));
    await run(() => submit());

    expect($$('.mp-auth__error')?.textContent).toContain('not right');
    // Still on the code step: no password field, no account, no session.
    expect($$('.mp-auth__input--code')).not.toBeNull();
    expect($$('input[autocomplete="new-password"]')).toBeNull();
    expect(calls.filter((c) => c.url.includes('/auth-api/signup'))).toHaveLength(0);
    expect(signedIn).toBeNull();
  });

  it('disables resend while the cooldown runs, and refuses a password that is too short', async () => {
    installFetch();
    replies = [CODE_REPLY, PASSWORD_REQUIRED, SIGNUP_OK];

    mount(<AuthModal onClose={() => {}} onSignedIn={(s) => (signedIn = s)} />);
    await run(() => set('input[type="email"]', 'b@example.com'));
    await run(() => submit());

    const resend = [...container!.querySelectorAll<HTMLButtonElement>('.mp-auth__link')].find((b) =>
      /Resend/.test(b.textContent ?? '')
    )!;
    expect(resend.textContent).toMatch(/Resend in \d+s/);
    expect(resend.disabled).toBe(true);

    // A click while it is disabled must not reach the network.
    await run(() => resend.dispatchEvent(new MouseEvent('click', { bubbles: true })), 5);
    expect(calls.filter((c) => c.url.includes('/auth-api/code'))).toHaveLength(1);

    // Finish the flow so the password step is on screen.
    await run(() => submit());
    expect($$('.mp-auth__title')?.textContent).toBe('Create your account');

    await run(() => set('input[autocomplete="new-password"]', 'short'));
    await run(() => submit());

    // Refused client-side: no request at all, and the reason is stated.
    expect(calls.filter((c) => c.url.includes('/auth-api/signup'))).toHaveLength(0);
    expect($$('.mp-auth__error')?.textContent).toContain('8 characters');
  });
});

describe('AuthModal Google sign-in on an address that is not the published one', () => {
  /**
   * A redirect URI that is not registered in Google's console is Google's
   * `redirect_uri_mismatch` and nothing else, so the reader is told the exact
   * address to register BEFORE they leave for a consent screen that would
   * answer with an error page.
   */
  it('names the callback that has to be registered', async () => {
    installFetch();
    replies = [
      {
        body: {
          ok: true,
          url: 'https://accounts.google.com/o/oauth2/v2/auth?state=x',
          redirectUri: 'https://box.tail8fb3df.ts.net/auth-api/google/callback',
          origin: 'https://box.tail8fb3df.ts.net',
          canonicalOrigin: 'https://aimodeldashboard.com'
        }
      }
    ];

    mount(
      <AuthModal
        onClose={() => {}}
        onSignedIn={(s) => (signedIn = s)}
        googleEnabled
      />
    );

    await run(() => {}, 80);

    const hint = $$('.mp-auth__setup-hints');
    expect(hint).not.toBeNull();
    expect(hint!.textContent).toContain(
      'https://box.tail8fb3df.ts.net/auth-api/google/callback'
    );
    expect(hint!.textContent).toContain('email code');
  });

  it('says nothing when this IS the published address', async () => {
    installFetch();
    replies = [
      {
        body: {
          ok: true,
          url: 'https://accounts.google.com/o/oauth2/v2/auth?state=x',
          redirectUri: 'https://aimodeldashboard.com/auth-api/google/callback',
          origin: 'https://aimodeldashboard.com',
          canonicalOrigin: 'https://aimodeldashboard.com'
        }
      }
    ];

    mount(
      <AuthModal
        onClose={() => {}}
        onSignedIn={(s) => (signedIn = s)}
        googleEnabled
      />
    );

    await run(() => {}, 80);

    expect($$('.mp-auth__setup-hint')).toBeNull();
  });

  it('does not send the reader to a provider that has already said no', async () => {
    // Google answers an unregistered callback with an error page and nothing
    // to act on. The dialog stays, and the note that was already there is
    // pointed at rather than repeated.
    installFetch();
    const refused = {
      body: {
        ok: true,
        url: 'https://accounts.google.com/o/oauth2/v2/auth?state=x',
        redirectUri: 'https://box.tail8fb3df.ts.net/auth-api/google/callback',
        origin: 'https://box.tail8fb3df.ts.net',
        canonicalOrigin: 'https://aimodeldashboard.com',
        registered: false
      }
    };
    // One for the dialog opening, one for the click.
    replies = [refused, refused];

    mount(
      <AuthModal
        onClose={() => {}}
        onSignedIn={(s) => (signedIn = s)}
        googleEnabled
      />
    );

    await run(() => {}, 80);
    const before = $$('.mp-auth__setup-hint')?.textContent ?? '';
    expect(before).toContain('https://box.tail8fb3df.ts.net/auth-api/google/callback');

    await run(() => {
      container!
        .querySelector('.mp-auth__oauth-btn')!
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, 80);

    // The note is highlighted, not repeated as a second message.
    expect($$('.mp-auth__setup-hint--on')).not.toBeNull();
    expect($$('.mp-auth__notice')).toBeNull();
    expect($$('.mp-auth__error')).toBeNull();
  });

  it('names each provider separately, so a note about Google is not read as a note about GitHub', async () => {
    installFetch();
    const payload = (provider: string, host: string) => ({
      body: {
        ok: true,
        url: `https://example.invalid/${provider}`,
        redirectUri: `${host}/auth-api/${provider}/callback`,
        origin: host,
        canonicalOrigin: 'https://aimodeldashboard.com',
        registered: provider === 'google' ? false : null,
        projectNumber: '983941660926'
      }
    });
    replies = [payload('google', 'https://box.tail8fb3df.ts.net'), payload('github', 'https://box.tail8fb3df.ts.net')];

    mount(
      <AuthModal
        onClose={() => {}}
        onSignedIn={(s) => (signedIn = s)}
        googleEnabled
        githubEnabled
      />
    );

    await run(() => {}, 120);

    const hints = Array.from(document.querySelectorAll('.mp-auth__setup-hint')).map(
      (node) => node.textContent ?? ''
    );
    expect(hints.some((text) => text.includes('Google console'))).toBe(true);
    expect(hints.some((text) => text.includes('GitHub OAuth app'))).toBe(true);
    expect(hints.some((text) => text.includes('email code below'))).toBe(true);
    // The project the client lives in, so a console holding several is
    // navigable instead of a guessing game.
    expect(hints.some((text) => text.includes('project 983941660926'))).toBe(true);
  });
});
