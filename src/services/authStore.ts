/**
 * The signed-in identity, as one shared store.
 *
 * ## Why not `useState` inside a hook
 *
 * Two components need the same answer — the header chip and the app shell that syncs readings —
 * and a hook-owned state would give each of them its own copy and its own fetch. Worse, the
 * question "is there a session?" can only be answered by asking the server, which is an effect,
 * and an effect that resolves state on mount is exactly the pattern that produces a frame of
 * "signed out" before the truth arrives.
 *
 * So the state lives here, outside React, and components read it with `useSyncExternalStore`.
 * `bootstrapAuth()` is called once from the entry point; every later change — sign-in, sign-out,
 * another tab — writes the snapshot and notifies.
 */
import {
  AuthRequestError,
  fetchSession,
  readToken,
  signOut as apiSignOut,
  writeToken,
  type AuthSession,
  type AuthUser
} from './authClient';

export type AuthStatus = 'checking' | 'signed-out' | 'signed-in';

export interface AuthSnapshot {
  status: AuthStatus;
  user: AuthUser | null;
  /** Set when a token exists but the server could not answer. Never a sign-out by itself. */
  error: string | null;
}

const TOKEN_KEY = 'modelpulse_auth_token';

/**
 * A token in storage means "maybe signed in", not "signed in".
 *
 * `checking` is the honest answer during that window: showing "Sign in" makes a signed-in reader
 * watch the button flip to their avatar, and showing the avatar optimistically shows an account
 * that may have been revoked.
 */
function initialSnapshot(): AuthSnapshot {
  return {
    status: readToken() ? 'checking' : 'signed-out',
    user: null,
    error: null
  };
}

let snapshot: AuthSnapshot = initialSnapshot();
const listeners = new Set<() => void>();

/** Guards against a late answer from a token that was replaced or cleared meanwhile. */
let generation = 0;
let started = false;

function setSnapshot(next: AuthSnapshot): void {
  snapshot = next;
  for (const listener of [...listeners]) listener();
}

export function getAuthSnapshot(): AuthSnapshot {
  return snapshot;
}

export function subscribeToAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function resolveSession(): Promise<void> {
  const mine = ++generation;
  const token = readToken();

  if (!token) {
    setSnapshot({ status: 'signed-out', user: null, error: null });
    return;
  }

  try {
    const user = await fetchSession(token);
    if (mine !== generation) return;
    setSnapshot(
      user
        ? { status: 'signed-in', user, error: null }
        : { status: 'signed-out', user: null, error: null }
    );
  } catch (err) {
    if (mine !== generation) return;
    // A network failure is not a sign-out: the token is kept, so the session resumes when the
    // service does. For a service running on someone's own machine, that is the common case.
    setSnapshot({
      status: 'signed-out',
      user: null,
      error:
        err instanceof AuthRequestError
          ? err.message
          : 'The account service could not be reached.'
    });
  }
}

/**
 * Called once from the entry point, before the first render.
 *
 * Deliberately not an effect inside a component: this is a module-level resource with a
 * module-level lifetime, and starting it from `main.tsx` means the request is already in flight
 * while React mounts.
 */
export function bootstrapAuth(): void {
  if (started) return;
  started = true;

  if (typeof window !== 'undefined') {
    // Fires only in *other* documents, which is exactly the gap: this tab updates itself when it
    // changes the token.
    window.addEventListener('storage', (event) => {
      if (event.key !== null && event.key !== TOKEN_KEY) return;
      void resolveSession();
    });
  }

  if (snapshot.status === 'checking') void resolveSession();
}

export function applySession(session: AuthSession): void {
  generation += 1;
  writeToken(session.token);
  setSnapshot({ status: 'signed-in', user: session.user, error: null });
}

export async function signOutNow(): Promise<void> {
  generation += 1;
  // Read before clearing: the server needs the token to revoke the row, and after the clear there
  // is nothing left to send.
  const token = readToken();
  // Local first — the button must work even when the service is down.
  writeToken(null);
  setSnapshot({ status: 'signed-out', user: null, error: null });
  await apiSignOut(token).catch(() => {});
}

export function refreshAuth(): Promise<void> {
  return resolveSession();
}
