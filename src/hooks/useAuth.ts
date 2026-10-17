import { useSyncExternalStore } from 'react';

import {
  applySession,
  getAuthSnapshot,
  refreshAuth,
  signOutNow,
  subscribeToAuth,
  type AuthSnapshot
} from '../services/authStore';
import type { AuthSession } from '../services/authClient';

export type { AuthStatus, AuthSnapshot } from '../services/authStore';

export interface AuthState extends AuthSnapshot {
  signIn(session: AuthSession): void;
  signOut(): Promise<void>;
  refresh(): Promise<void>;
}

/**
 * Read the shared account state.
 *
 * A thin binding over `services/authStore` — the state itself lives outside React so that the
 * header, the app shell and anything added later see one answer and one fetch. There is no effect
 * here: the initial resolution is started by `bootstrapAuth()` in the entry point.
 */
export function useAuth(): AuthState {
  const snapshot = useSyncExternalStore(subscribeToAuth, getAuthSnapshot, getAuthSnapshot);

  return {
    ...snapshot,
    signIn: applySession,
    signOut: signOutNow,
    refresh: refreshAuth
  };
}
