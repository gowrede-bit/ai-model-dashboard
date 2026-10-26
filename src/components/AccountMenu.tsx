import React, { useEffect, useRef, useState } from 'react';
import { CreditCard, Download, LogOut, RefreshCw, Trash2, UserRound } from 'lucide-react';

import type { AuthStatus } from '../hooks/useAuth';
import { deleteAccount, exportAccount, type AuthUser } from '../services/authClient';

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
  /** Called after the account has been erased, so the app can drop its signed-in state. */
  onAccountDeleted?: () => void;
  /** The calling user's subscription tier, when signed in. */
  planName?: string | null;
  /** Whether the current plan is Pro. */
  isPro?: boolean;
  /** Open the billing page. */
  onOpenBilling?: () => void;
}

function initialsFor(user: AuthUser): string {
  const source = (user.displayName ?? user.email ?? '').trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 0) return source.slice(0, 1).toUpperCase();
  if (parts.length === 1) return source.slice(0, 2).toUpperCase();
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
  onSyncNow,
  onAccountDeleted,
  planName,
  isPro,
  onOpenBilling
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function runExport() {
    setBusy(true);
    setProblem(null);
    try {
      const exported = await exportAccount();
      const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `modelpulse-account-${exported.account.email.replace(/[^a-z0-9]+/gi, '-')}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not export the account.');
    } finally {
      setBusy(false);
    }
  }

  async function runDelete() {
    setBusy(true);
    setProblem(null);
    try {
      await deleteAccount();
      setMenuOpen(false);
      onAccountDeleted?.();
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not delete the account.');
      setConfirmingDelete(false);
    } finally {
      setBusy(false);
    }
  }

  const open = menuOpen && status === 'signed-in';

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

          {planName && (
            <div className="mp-account__plan">
              <span className="mp-account__plan-badge">
                {isPro ? 'Pro' : 'Free'}
              </span>
              <span className="mp-account__plan-name">{planName}</span>
            </div>
          )}

          {problem && (
            <p className="mp-account__problem" role="alert">
              {problem}
            </p>
          )}

          {confirmingDelete ? (
            <div className="mp-account__confirm">
              <p className="mp-account__confirm-text">
                This erases the account<strong> and everything in it</strong>: the synced
                readings, the alert subscriptions, and every session. It cannot be undone.
              </p>
              <div className="mp-account__actions">
                <button
                  type="button"
                  className="mp-btn mp-btn--sm mp-btn--danger"
                  onClick={() => void runDelete()}
                  disabled={busy}
                  role="menuitem"
                >
                  <Trash2 size={12} />
                  {busy ? 'Deleting…' : 'Yes, delete it'}
                </button>
                <button
                  type="button"
                  className="mp-btn mp-btn--sm mp-btn--ghost"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={busy}
                  role="menuitem"
                >
                  Keep it
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mp-account__actions">
                {onOpenBilling && (
                  <button
                    type="button"
                    className="mp-btn mp-btn--sm mp-btn--ghost"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenBilling();
                    }}
                    role="menuitem"
                  >
                    <CreditCard size={12} />
                    {isPro ? 'Manage billing' : 'Upgrade to Pro'}
                  </button>
                )}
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
                  onClick={() => void runExport()}
                  disabled={busy}
                  role="menuitem"
                  title="Download everything this site holds about your account"
                >
                  <Download size={12} />
                  {busy ? 'Working…' : 'Download my data'}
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

              <div className="mp-account__actions mp-account__actions--danger">
                <button
                  type="button"
                  className="mp-btn mp-btn--sm mp-btn--ghost"
                  onClick={() => setConfirmingDelete(true)}
                  disabled={busy}
                  role="menuitem"
                >
                  <Trash2 size={12} />
                  Delete my account
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
