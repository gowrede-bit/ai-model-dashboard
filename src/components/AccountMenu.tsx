import React, { useEffect, useRef, useState } from 'react';
import { LogOut, RefreshCw, UserRound } from 'lucide-react';

import type { AuthStatus } from '../hooks/useAuth';
import type { AuthUser } from '../services/authClient';

/**
 * The account control in the top bar.
 *
 * Signed out it is one button, because the bar is already dense and signing in is not the primary
 * action here. Signed in it becomes an identity chip: initials, and a popover that states what is
 * actually stored on the account rather than a vague "profile".
 *
 * `checking` renders a quiet placeholder instead of either state. Flipping "Sign in" → avatar on
 * every load would be a lie for one frame in each direction.
 */
export interface AccountMenuProps {
  status: AuthStatus;
  user: AuthUser | null;
  /** Readings the account holds, or null before the first sync answer. */
  syncedCount: number | null;
  syncing: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
}

function initialsFor(user: AuthUser): string {
  const source = (user.displayName ?? user.email ?? '').trim();
  if (source === '') return '?';

  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 0) return source.slice(0, 1).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'unknown';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export const AccountMenu: React.FC<AccountMenuProps> = ({
  status,
  user,
  syncedCount,
  syncing,
  onSignIn,
  onSignOut,
  onSyncNow
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  /**
   * Derived, not synchronised.
   *
   * A sign-out from another tab flips `status` while this popover is open, and an effect that
   * closed it afterwards would render the menu one frame longer than the account exists. Reading
   * `status` here means the popover simply cannot be open for a signed-out user.
   */
  const open = menuOpen && status === 'signed-in';

  // Close on an outside click and on Escape — the two ways people dismiss a popover.
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // A sign-out from anywhere else must not leave a stale popover open. Handled by deriving
  // `open` above rather than by an effect — see the comment there.

  if (status === 'checking') {
    return (
      <span className="mp-account mp-account--pending" aria-hidden="true">
        <span className="mp-account__avatar mp-account__avatar--ghost" />
      </span>
    );
  }

  if (status === 'signed-out' || !user) {
    return (
      <button
        type="button"
        className="mp-btn mp-btn--sm"
        onClick={onSignIn}
        aria-label="Sign in or create an account"
        title="Sign in — your readings follow you to any machine"
      >
        <UserRound size={13} />
        <span>Sign in</span>
      </button>
    );
  }

  const label = user.displayName ?? user.email.split('@')[0];

  return (
    <div className="mp-account" ref={wrapperRef}>
      <button
        type="button"
        className="mp-account__trigger"
        onClick={() => setMenuOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={user.email}
      >
        <span className="mp-account__avatar" aria-hidden="true">
          {initialsFor(user)}
        </span>
        <span className="mp-account__name">{label}</span>
      </button>

      {open && (
        <div className="mp-account__menu" role="menu" aria-label="Account">
          <div className="mp-account__identity">
            <span className="mp-account__avatar mp-account__avatar--lg" aria-hidden="true">
              {initialsFor(user)}
            </span>
            <div>
              <p className="mp-account__email">{user.email}</p>
              <p className="mp-account__since">Member since {formatDate(user.createdAt)}</p>
            </div>
          </div>

          <dl className="mp-account__stats">
            <div>
              <dt>Readings synced</dt>
              <dd>{syncedCount === null ? '—' : syncedCount}</dd>
            </div>
            <div>
              <dt>Last sign-in</dt>
              <dd>{user.lastLoginAt ? formatDate(user.lastLoginAt) : '—'}</dd>
            </div>
          </dl>

          <p className="mp-account__note">
            API keys stay in this browser. Your account holds the readings they produced.
          </p>

          <div className="mp-account__actions">
            <button
              type="button"
              className="mp-btn mp-btn--sm"
              onClick={onSyncNow}
              disabled={syncing}
              role="menuitem"
            >
              <RefreshCw size={12} style={{ animation: syncing ? 'radar-sweep 1s linear infinite' : 'none' }} />
              {syncing ? 'Syncing…' : 'Sync now'}
            </button>
            <button
              type="button"
              className="mp-btn mp-btn--sm"
              onClick={() => {
                setMenuOpen(false);
                onSignOut();
              }}
              role="menuitem"
            >
              <LogOut size={12} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
