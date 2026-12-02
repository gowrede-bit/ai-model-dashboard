import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, KeyRound, Loader2, Mail, ShieldCheck, X } from 'lucide-react';

import { BrandMark } from './BrandMark';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  AuthRequestError,
  completeSignup,
  confirmPasswordReset,
  requestCode,
  requestPasswordReset,
  signInWithPassword,
  startOAuthSignIn,
  type OAuthProvider,
  type OAuthStart,
  verifyCode,
  type AuthSession
} from '../services/authClient';

/**
 * Sign in, sign up and password reset — one dialog, four steps.
 *
 * ## Why the code path is the default
 *
 * A code is one field and one click, and it works for an address that has never been here before:
 * verify, choose a password, done. The password tab exists because a reader who comes back every
 * morning should not have to open their inbox — but it is the second tab, not the first, because
 * it cannot create an account on its own.
 *
 * ## What this dialog refuses to do
 *
 * It never says whether an address is registered. "Wrong email or password" covers both, and a
 * new address is only revealed as new *after* the code proves the person can read its mail —
 * at which point the fact is no longer a leak.
 */

type Step = 'email' | 'code' | 'choose-password' | 'reset-email' | 'reset-code';

/**
 * Google's own mark, drawn inline.
 *
 * Four paths rather than an icon font: the brand colours are what make the button recognisable as
 * Google, and a monochrome glyph in a dark UI reads as a generic "sign in with something".
 */
const GoogleGlyph: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path
      fill="#4285F4"
      d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
    />
    <path
      fill="#34A853"
      d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
    />
    <path
      fill="#FBBC05"
      d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"
    />
    <path
      fill="#EA4335"
      d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
    />
  </svg>
);

/** Microsoft's four squares. The colours are the brand; a monochrome version reads as a grid. */
const MicrosoftGlyph: React.FC = () => (
  <svg width="15" height="15" viewBox="0 0 23 23" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="10" height="10" fill="#F25022" />
    <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
    <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
    <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
  </svg>
);

/**
 * GitHub's mark, which is deliberately monochrome — the brand is one silhouette, not a colour.
 * `currentColor` lets it sit at the same weight as the text beside it in a dark dialog.
 */
const GitHubGlyph: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
    />
  </svg>
);

interface AuthModalProps {
  onClose: () => void;
  onSignedIn: (session: AuthSession) => void;
  /** True when the server has a client for that provider; the button is not drawn otherwise. */
  googleEnabled?: boolean;
  githubEnabled?: boolean;
  microsoftEnabled?: boolean;
  /** A reason to show on open — used when the Google callback comes back with `#auth_error=`. */
  initialError?: string | null;
}

const MIN_PASSWORD = 8;

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onSignedIn,
  googleEnabled = false,
  githubEnabled = false,
  microsoftEnabled = false,
  initialError = null
}) => {
  const [tab, setTab] = useState<'code' | 'password'>('code');
  const [step, setStep] = useState<Step>('email');

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [busy, setBusy] = useState(false);
  const [oauthBusy, setOauthBusy] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(initialError);
  const [notice, setNotice] = useState<string | null>(null);

  const [signupToken, setSignupToken] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<'smtp' | 'console'>('smtp');
  /** Only ever set by the service on its own machine — see `shouldEchoCode` in the routes. */
  const [previewCode, setPreviewCode] = useState<string | null>(null);

  const [resendIn, setResendIn] = useState(0);
  /**
   * What each provider was told to use as its callback, and where that
   * callback lives. It is fetched when the dialog opens so the reader is told
   * the one line a provider's console needs BEFORE they leave for a consent
   * screen that would otherwise answer with `redirect_uri_mismatch`.
   */
  const [oauthSetup, setOauthSetup] = useState<Partial<Record<OAuthProvider, OAuthStart>>>({});
  const codeInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useFocusTrap<HTMLDivElement>(true);

  useEffect(() => {
    const providers = (['google', 'github', 'microsoft'] as const).filter((provider) =>
      provider === 'google' ? googleEnabled : provider === 'github' ? githubEnabled : microsoftEnabled
    );
    if (providers.length === 0) return;
    let cancelled = false;
    for (const provider of providers) {
      void startOAuthSignIn(provider)
        .then((start) => {
          if (cancelled) return;
          setOauthSetup((current) => ({ ...current, [provider]: start }));
        })
        .catch(() => {
          // A provider that cannot even produce a URL is not worth a warning:
          // its button fails with the server's own message when it is used.
        });
    }
    return () => {
      cancelled = true;
    };
  }, [googleEnabled, githubEnabled, microsoftEnabled]);

  /**
   * The one thing a reader on a test address needs to know: the callback each
   * provider has to have registered. One line per provider, so a note about
   * Google is not read as a note about GitHub, and so a provider that has
   * already said "not registered" is marked as such rather than guessed at.
   */
  const consoleHints = useMemo(() => {
    const labels: Record<OAuthProvider, string> = {
      google: 'Google',
      github: 'GitHub',
      microsoft: 'Microsoft'
    };
    const entries = (Object.entries(oauthSetup) as [OAuthProvider, OAuthStart | undefined][])
      .filter(([, entry]) => Boolean(entry && entry.redirectUri))
      .map(([provider, entry]) => {
        const published = Boolean(
          entry!.canonicalOrigin && entry!.origin === entry!.canonicalOrigin
        );
        if (published && entry!.registered !== false) return null;
        const project = entry!.projectNumber ? ` (project ${entry!.projectNumber})` : '';
        const where =
          provider === 'github'
            ? 'the GitHub OAuth app'
            : provider === 'microsoft'
              ? 'the Microsoft app registration'
              : `the Google console${project}`;
        const state =
          entry!.registered === false
            ? ` — ${labels[provider]} says it is not registered yet`
            : '';
        return {
          provider,
          text: `${labels[provider]} sign-in on this address needs one line in ${where}: ${entry!.redirectUri}${state}.`
        };
      })
      .filter((entry): entry is { provider: OAuthProvider; text: string } => entry !== null);
    if (entries.length === 0) return [];
    return [
      ...entries,
      {
        provider: 'google' as OAuthProvider,
        text: 'Until that is added, use the email code below — it works now.'
      }
    ];
  }, [oauthSetup]);

  /** The provider whose button was just pressed and is not set up here. */
  const [hintAttention, setHintAttention] = useState<OAuthProvider | null>(null);

  const emailIsValid = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), [email]);

  // Countdown for "resend". Ticks only while there is something to count.
  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // Escape closes. Bound here rather than on the backdrop so it works wherever focus sits.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [busy, onClose]);

  const fail = useCallback((err: unknown) => {
    if (err instanceof AuthRequestError) {
      setError(err.message);
      if (err.code === 'cooldown' && err.retryAfterSec) setResendIn(err.retryAfterSec);
    } else {
      setError('Something went wrong. Try again.');
    }
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setNotice(null);
    setCode('');
    setPassword('');
  }, []);

  /**
   * Leave the page for Google's consent screen.
   *
   * A full navigation rather than a popup: the consent page is Google's, it sets its own cookies,
   * and a popup blocker turns a popup into a button that silently does nothing. The callback
   * returns to this origin with the session in the fragment.
   *
   * If the server has already asked the provider and the provider said the
   * callback is not registered, the reader is NOT sent there: the provider's
   * answer would be an error page with nothing to act on. The address to
   * register is shown instead, and the email code — which needs no console —
   * is right there.
   */
  const startOAuth = useCallback(
    async (provider: OAuthProvider) => {
      if (oauthBusy) return;
      setOauthBusy(provider);
      setError(null);
      try {
        const start = await startOAuthSignIn(provider);
        setOauthSetup((current) => ({ ...current, [provider]: start }));
        if (start.registered === false) {
          // The provider would answer with an error page and nothing to act
          // on. The note above already says what to do, so it is pointed at
          // rather than repeated.
          setOauthBusy(null);
          setHintAttention(provider);
          return;
        }
        window.location.href = start.url;
      } catch (err) {
        setOauthBusy(null);
        fail(err);
      }
    },
    [fail, oauthBusy]
  );

  // ── step 1: ask for a code ──────────────────────────────────────────────────
  const sendCode = useCallback(async () => {    if (!emailIsValid || busy) return;
    setBusy(true);
    reset();
    try {
      const result = await requestCode(email.trim());
      setDelivery(result.delivery);
      setPreviewCode(result.devCode ?? null);
      setResendIn(result.resendAfterSec);
      setStep('code');
      // A preview code is auto-filled: it exists only because this browser is on the server's own
      // machine, and making the reader retype six digits from a callout would be theatre.
      if (result.devCode) setCode(result.devCode);
      setNotice(
        result.delivery === 'smtp'
          ? `Code sent to ${email.trim()}. It expires in 10 minutes.`
          : null
      );
      setTimeout(() => codeInputRef.current?.focus(), 0);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [busy, email, emailIsValid, fail, reset]);

  // ── step 2: exchange the code ───────────────────────────────────────────────
  const submitCode = useCallback(async () => {
    if (code.trim().length < 6 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await verifyCode(email.trim(), code.trim());
      if (result.kind === 'session') {
        onSignedIn(result.session);
        return;
      }
      setSignupToken(result.signupToken);
      setStep('choose-password');
      setNotice('That address is verified. Choose a password to finish creating the account.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [busy, code, email, fail, onSignedIn]);

  // ── step 3: finish signup ───────────────────────────────────────────────────
  const submitSignup = useCallback(async () => {
    if (!signupToken || busy) return;
    if (password.length < MIN_PASSWORD) {
      setError(`Use at least ${MIN_PASSWORD} characters.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await completeSignup(signupToken, password, displayName.trim() || undefined);
      onSignedIn(session);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [busy, displayName, fail, onSignedIn, password, signupToken]);

  // ── password sign-in ────────────────────────────────────────────────────────
  const submitPassword = useCallback(async () => {
    if (!emailIsValid || password === '' || busy) return;
    setBusy(true);
    reset();
    try {
      const session = await signInWithPassword(email.trim(), password);
      onSignedIn(session);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [busy, email, emailIsValid, fail, onSignedIn, password, reset]);

  // ── password reset ──────────────────────────────────────────────────────────
  const sendReset = useCallback(async () => {
    if (!emailIsValid || busy) return;
    setBusy(true);
    reset();
    try {
      const result = await requestPasswordReset(email.trim());
      setDelivery(result.delivery);
      setPreviewCode(result.devCode ?? null);
      setResendIn(60);
      setStep('reset-code');
      if (result.devCode) setCode(result.devCode);
      setNotice(`If an account exists for ${email.trim()}, a reset code is on its way.`);
      setTimeout(() => codeInputRef.current?.focus(), 0);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [busy, email, emailIsValid, fail, reset]);

  const submitReset = useCallback(async () => {
    if (code.trim().length < 6 || busy) return;
    if (password.length < MIN_PASSWORD) {
      setError(`Use at least ${MIN_PASSWORD} characters for the new password.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await confirmPasswordReset(email.trim(), code.trim(), password);
      onSignedIn(session);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }, [busy, code, email, fail, onSignedIn, password]);

  const title =
    step === 'choose-password'
      ? 'Create your account'
      : step === 'reset-email' || step === 'reset-code'
        ? 'Reset your password'
        : tab === 'code'
          ? 'Sign in or sign up'
          : 'Sign in';

  const subtitle =
    step === 'code'
      ? `Enter the six digits sent to ${email.trim()}.`
      : step === 'choose-password'
        ? 'One password, and this account is yours on any machine.'
        : step === 'reset-code'
          ? 'Enter the code and pick a new password.'
          : googleEnabled || githubEnabled || microsoftEnabled
            ? 'One click with a provider, or a six-digit code by email.'
            : 'No password to remember — we email you a six-digit code.';

  const showTabs = step === 'email';

  return (
    <div
      className="mp-modal-backdrop mp-auth-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="mp-auth"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-auth-title"
        aria-describedby="mp-auth-subtitle"
        ref={containerRef}
      >
        <div className="mp-auth__head">
          <div className="mp-auth__brand">
            <BrandMark size={26} />
            <span>AI Model Pulse</span>
          </div>
          <button
            type="button"
            className="mp-btn mp-btn--ghost mp-btn--icon"
            onClick={onClose}
            disabled={busy}
            aria-label="Close sign-in dialog"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mp-auth__intro">
          <h2 id="mp-auth-title" className="mp-auth__title">
            {title}
          </h2>
          <p id="mp-auth-subtitle" className="mp-auth__subtitle">
            {subtitle}
          </p>
        </div>

        {(googleEnabled || githubEnabled || microsoftEnabled) && step === 'email' && (
          <>
            <div className="mp-auth__oauth">
              {googleEnabled && (
                <button
                  type="button"
                  className="mp-auth__oauth-btn"
                  onClick={() => void startOAuth('google')}
                  disabled={oauthBusy !== null || busy}
                >
                  <GoogleGlyph />
                  <span>{oauthBusy === 'google' ? 'Opening Google…' : 'Continue with Google'}</span>
                </button>
              )}
              {githubEnabled && (
                <button
                  type="button"
                  className="mp-auth__oauth-btn"
                  onClick={() => void startOAuth('github')}
                  disabled={oauthBusy !== null || busy}
                >
                  <GitHubGlyph />
                  <span>{oauthBusy === 'github' ? 'Opening GitHub…' : 'Continue with GitHub'}</span>
                </button>
              )}
              {microsoftEnabled && (
                <button
                  type="button"
                  className="mp-auth__oauth-btn"
                  onClick={() => void startOAuth('microsoft')}
                  disabled={oauthBusy !== null || busy}
                >
                  <MicrosoftGlyph />
                  <span>
                    {oauthBusy === 'microsoft' ? 'Opening Microsoft…' : 'Continue with Microsoft'}
                  </span>
                </button>
              )}
            </div>
            {consoleHints.length > 0 && (
              <div className="mp-auth__setup-hints" role="note">
                {consoleHints.map((hint) => (
                  <p
                    key={hint.text}
                    className={`mp-auth__setup-hint${
                      hintAttention === hint.provider ? ' mp-auth__setup-hint--on' : ''
                    }`}
                  >
                    {hint.text}
                  </p>
                ))}
              </div>
            )}
            <div className="mp-auth__or" aria-hidden="true">
              <span>or use an email code</span>
            </div>
          </>
        )}

        {showTabs && (
          <div className="mp-auth__tabs" role="tablist" aria-label="Sign-in method">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'code'}
              className="mp-auth__tab"
              onClick={() => {
                setTab('code');
                reset();
              }}
            >
              <Mail size={13} /> Email code
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'password'}
              className="mp-auth__tab"
              onClick={() => {
                setTab('password');
                reset();
              }}
            >
              <KeyRound size={13} /> Password
            </button>
          </div>
        )}

        <form
          className="mp-auth__form"
          onSubmit={(event) => {
            event.preventDefault();
            if (step === 'email') {
              if (tab === 'code') void sendCode();
              else void submitPassword();
            } else if (step === 'code') {
              void submitCode();
            } else if (step === 'choose-password') {
              void submitSignup();
            } else if (step === 'reset-email') {
              void sendReset();
            } else {
              void submitReset();
            }
          }}
        >
          {/* Email — present on every first step */}
          {(step === 'email' || step === 'reset-email') && (
            <label className="mp-auth__field">
              <span className="mp-auth__label">Email</span>
              <input
                type="email"
                className="mp-auth__input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
                spellCheck={false}
                disabled={busy}
                required
              />
            </label>
          )}

          {/* Code */}
          {(step === 'code' || step === 'reset-code') && (
            <label className="mp-auth__field">
              <span className="mp-auth__label">Six-digit code</span>
              <input
                ref={codeInputRef}
                type="text"
                className="mp-auth__input mp-auth__input--code"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                disabled={busy}
                required
              />
            </label>
          )}

          {/* Password — sign-in, new account, and reset all reuse the same field */}
          {(step === 'choose-password' || step === 'reset-code' || (step === 'email' && tab === 'password')) && (
            <label className="mp-auth__field">
              <span className="mp-auth__label">
                {step === 'choose-password' || step === 'reset-code' ? 'New password' : 'Password'}
              </span>
              <input
                type="password"
                className="mp-auth__input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={`At least ${MIN_PASSWORD} characters`}
                autoComplete={step === 'email' ? 'current-password' : 'new-password'}
                disabled={busy}
                required
                minLength={MIN_PASSWORD}
              />
            </label>
          )}

          {step === 'choose-password' && (
            <label className="mp-auth__field">
              <span className="mp-auth__label">
                Display name <span className="mp-auth__optional">optional</span>
              </span>
              <input
                type="text"
                className="mp-auth__input"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="How your account is labelled"
                autoComplete="nickname"
                maxLength={80}
                disabled={busy}
              />
            </label>
          )}

          {/* The code that never left this machine.
              The digits are only repeated here when the field no longer holds them — showing the
              same six numbers twice reads as a rendering bug, and the field is the one place the
              reader is looking. */}
          {previewCode && (step === 'code' || step === 'reset-code') && (
            <div className="mp-auth__preview">
              <span className="mp-auth__preview-tag">Preview</span>
              <p>
                No mail server is configured, so this code was printed in the account server's
                terminal instead of emailed.{' '}
                {code.trim() === previewCode
                  ? 'It is filled in for you.'
                  : 'It is shown below in case you need it again.'}
              </p>
              {code.trim() !== previewCode && <code>{previewCode}</code>}
            </div>
          )}

          {delivery === 'console' && !previewCode && (step === 'code' || step === 'reset-code') && (
            <div className="mp-auth__preview">
              <span className="mp-auth__preview-tag mp-auth__preview-tag--warn">No mail server</span>
              <p>
                This account service has no SMTP settings, so the code was printed in its terminal
                and written to <code>server/data/outbox.log</code>. Add SMTP settings to send real
                email.
              </p>
            </div>
          )}

          {notice && !error && (
            <p className="mp-auth__notice" role="status">
              <Check size={13} /> {notice}
            </p>
          )}

          {error && (
            <p className="mp-auth__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="mp-btn mp-btn--primary mp-auth__submit" disabled={busy}>
            {busy ? (
              <>
                <Loader2 size={14} className="mp-auth__spin" /> Working…
              </>
            ) : step === 'email' ? (
              tab === 'code' ? (
                'Email me a code'
              ) : (
                'Sign in'
              )
            ) : step === 'code' ? (
              'Verify code'
            ) : step === 'choose-password' ? (
              'Create account'
            ) : step === 'reset-email' ? (
              'Send reset code'
            ) : (
              'Set new password'
            )}
          </button>

          <div className="mp-auth__meta">
            {(step === 'code' || step === 'reset-code') && (
              <button
                type="button"
                className="mp-auth__link"
                disabled={busy || resendIn > 0}
                onClick={() => {
                  if (step === 'code') void sendCode();
                  else void sendReset();
                }}
              >
                {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}
              </button>
            )}

            {(step === 'code' || step === 'reset-code' || step === 'choose-password') && (
              <button
                type="button"
                className="mp-auth__link"
                disabled={busy}
                onClick={() => {
                  reset();
                  setPreviewCode(null);
                  setSignupToken(null);
                  setStep('email');
                  setTab('code');
                }}
              >
                <ArrowLeft size={12} /> Use a different email
              </button>
            )}

            {step === 'email' && tab === 'password' && (
              <button
                type="button"
                className="mp-auth__link"
                disabled={busy}
                onClick={() => {
                  reset();
                  setStep('reset-email');
                }}
              >
                Forgot password?
              </button>
            )}

            {(step === 'reset-email' || step === 'reset-code') && (
              <button
                type="button"
                className="mp-auth__link"
                disabled={busy}
                onClick={() => {
                  reset();
                  setPreviewCode(null);
                  setStep('email');
                  setTab('password');
                }}
              >
                Back to sign in
              </button>
            )}
          </div>
        </form>

        <p className="mp-auth__foot">
          <ShieldCheck size={12} />
          Your API keys never leave this machine. Only your email, readings and preferences are
          stored on the account.
        </p>
      </div>
    </div>
  );
};
