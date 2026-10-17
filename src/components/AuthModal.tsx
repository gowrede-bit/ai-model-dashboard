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

interface AuthModalProps {
  onClose: () => void;
  onSignedIn: (session: AuthSession) => void;
}

const MIN_PASSWORD = 8;

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSignedIn }) => {
  const [tab, setTab] = useState<'code' | 'password'>('code');
  const [step, setStep] = useState<Step>('email');

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [signupToken, setSignupToken] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<'smtp' | 'console'>('smtp');
  /** Only ever set by the service on its own machine — see `shouldEchoCode` in the routes. */
  const [previewCode, setPreviewCode] = useState<string | null>(null);

  const [resendIn, setResendIn] = useState(0);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useFocusTrap<HTMLDivElement>(true);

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

  // ── step 1: ask for a code ──────────────────────────────────────────────────
  const sendCode = useCallback(async () => {
    if (!emailIsValid || busy) return;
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
            <span>ModelPulse·ai</span>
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
