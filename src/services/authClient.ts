/**
 * The browser's side of the account service.
 *
 * ## Where the token lives, and why
 *
 * In `localStorage`, sent as `Authorization: Bearer`. A cookie would be tidier on one origin, but
 * the deployment this is built for is the awkward one: the site may be published on one hostname
 * while the account service runs on another machine. A cross-site cookie needs `SameSite=None;
 * Secure`, which means HTTPS on the service, which a home server usually does not have — and a
 * cookie that silently fails is worse than a token that visibly works. A bearer token also keeps
 * the account service stateless about the browser: no `SameSite` matrix, no CSRF surface, because
 * nothing is sent automatically.
 *
 * The trade is XSS exposure, which is the same exposure the key vault already has in this app, and
 * the reason the token is opaque, server-revocable and expiring rather than a signed claim.
 *
 * ## Failure is a first-class answer
 *
 * Every call can fail in ways the UI must distinguish — the service is unreachable, the token
 * expired, the code is wrong, the address is already registered. So every failure is an
 * `AuthRequestError` carrying a stable `code`, and callers branch on that, never on the message.
 */

const TOKEN_STORAGE_KEY = 'modelpulse_auth_token';

/**
 * Same origin by default. `VITE_AUTH_BASE` exists for the split deployment — a site published on
 * one hostname talking to an account service on another — and must include the scheme.
 */
const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
export const AUTH_BASE = (meta.env?.VITE_AUTH_BASE ?? '').replace(/\/+$/, '');

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  hasPassword: boolean;
}

export interface AuthSession {
  token: string;
  expiresAt: string;
  user: AuthUser;
}

export type AuthErrorCode =
  | 'network'
  | 'unauthenticated'
  | 'invalid_email'
  | 'invalid_credentials'
  | 'weak_password'
  | 'cooldown'
  | 'rate_limited'
  | 'code_incorrect'
  | 'code_expired'
  | 'code_missing'
  | 'code_burned'
  | 'password_required'
  | 'signup_expired'
  | 'email_taken'
  | 'unknown_state_key'
  | 'state_too_large'
  | 'origin_not_allowed'
  | 'stack_limit'
  | 'stack_model_limit'
  | 'stack_not_found'
  | 'channel_limit'
  | 'channel_url_invalid'
  | 'channel_url_insecure'
  | 'channel_url_blocked'
  | 'channel_url_unresolved'
  | 'channel_url_required'
  | 'channel_kind_invalid'
  | 'channel_not_found'
  | 'pro_required'
  | 'already_pro'
  | 'name_required'
  | 'name_too_long'
  | 'models_required'
  | 'internal_error'
  | 'not_found'
  | 'server_error'
  | 'unknown';

export class AuthRequestError extends Error {
  readonly code: AuthErrorCode;
  readonly status: number;
  /** Seconds the caller must wait, for the two rate-limit codes. */
  readonly retryAfterSec?: number;
  /** Guesses left on this code, so the form can warn before the challenge dies. */
  readonly attemptsLeft?: number;

  constructor(
    code: AuthErrorCode,
    message: string,
    status = 0,
    extra: { retryAfterSec?: number; attemptsLeft?: number } = {}
  ) {
    super(message);
    this.name = 'AuthRequestError';
    this.code = code;
    this.status = status;
    this.retryAfterSec = extra.retryAfterSec;
    this.attemptsLeft = extra.attemptsLeft;
  }
}

/** Storage can be blocked (private mode, a policy); a missing token must not throw. */
export function readToken(): string | null {
  try {
    const value = localStorage.getItem(TOKEN_STORAGE_KEY);
    return value && value.trim() !== '' ? value : null;
  } catch {
    return null;
  }
}

export function writeToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Nothing to do: the session still works for this page view.
  }
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
}

export async function apiFetch<T>(path: string, { method = 'GET', body, token }: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${AUTH_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    // A published site whose account server is a switched-off PC lands here. Say that, rather
    // than "something went wrong".
    throw new AuthRequestError(
      'network',
      'Cannot reach the account server. If it runs on your own machine, check that it is up.',
      0
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const record = (payload ?? {}) as Record<string, unknown>;

  if (!response.ok) {
    const code = (typeof record.code === 'string' ? record.code : 'unknown') as AuthErrorCode;
    const message =
      typeof record.message === 'string' && record.message !== ''
        ? record.message
        : `The account service refused that request (HTTP ${response.status}).`;
    throw new AuthRequestError(code, message, response.status, {
      retryAfterSec: typeof record.retryAfterSec === 'number' ? record.retryAfterSec : undefined,
      attemptsLeft: typeof record.attemptsLeft === 'number' ? record.attemptsLeft : undefined
    });
  }

  return record as T;
}

function sessionFrom(payload: Record<string, unknown>): AuthSession {
  const token = String(payload.token ?? '');
  // A session without a token is not a session. Storing `""` would make every later request
  // unauthenticated with no visible cause.
  if (token === '') {
    throw new AuthRequestError('server_error', 'The account service returned no session token.', 502);
  }
  const session = {
    token,
    expiresAt: String(payload.expiresAt ?? ''),
    user: payload.user as AuthUser
  };
  writeToken(session.token);
  return session;
}

export interface HealthInfo {
  ok: boolean;
  delivery: 'smtp' | 'console';
  deliveryDetail: string;
  /** Which OAuth providers the server has a client for, so the dialog knows what to offer. */
  google: boolean;
  github: boolean;
  microsoft: boolean;
  accounts: number;
}

export async function fetchHealth(): Promise<HealthInfo> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/health');
  return {
    ok: payload.ok === true,
    delivery: payload.delivery === 'smtp' ? 'smtp' : 'console',
    deliveryDetail: typeof payload.deliveryDetail === 'string' ? payload.deliveryDetail : '',
    google: payload.google === true,
    github: payload.github === true,
    microsoft: payload.microsoft === true,
    accounts: typeof payload.accounts === 'number' ? payload.accounts : 0
  };
}

export type OAuthProvider = 'google' | 'github' | 'microsoft';

export interface OAuthStart {
  /** Where the browser goes to ask for consent. */
  url: string;
  /**
   * The address the provider will send the browser back to. It has to be
   * registered EXACTLY in the provider's console, so the dialog shows it when
   * this is not the published address: an unregistered one is Google's
   * `redirect_uri_mismatch` and nothing else.
   */
  redirectUri: string;
  /** The origin this flow started from. */
  origin: string;
  /** The published origin, when the server knows it. */
  canonicalOrigin: string;
  /**
   * Whether the provider will accept that callback — `false` means the
   * address is not registered in its console yet, `null` means the provider
   * could not be asked. The dialog does not send anyone to a provider that
   * has already said no.
   */
  registered: boolean | null;
  /**
   * The project the client belongs to, as the number in its client id. A
   * console can hold several projects, and the one that is open is often not
   * the one that owns the client.
   */
  projectNumber: string;
}

/**
 * The URL to send the browser to for "Continue with <provider>".
 *
 * A full navigation, not a fetch: the consent screen belongs to the provider and must be able to
 * set its own cookies. The callback comes back to this origin with a session in the fragment.
 */
export async function startOAuthSignIn(provider: OAuthProvider): Promise<OAuthStart> {
  const payload = await apiFetch<Record<string, unknown>>(`/auth-api/${provider}/start`);
  const url = typeof payload.url === 'string' ? payload.url : '';
  if (url === '') {
    throw new AuthRequestError('server_error', 'The account service did not return a sign-in URL.', 502);
  }
  return {
    url,
    redirectUri: typeof payload.redirectUri === 'string' ? payload.redirectUri : '',
    origin: typeof payload.origin === 'string' ? payload.origin : '',
    canonicalOrigin: typeof payload.canonicalOrigin === 'string' ? payload.canonicalOrigin : '',
    registered: payload.registered === true ? true : payload.registered === false ? false : null,
    projectNumber: typeof payload.projectNumber === 'string' ? payload.projectNumber : ''
  };
}

/** Human wording for the `#auth_error=` codes any provider's callback can produce. */
export const OAUTH_ERROR_COPY: Record<string, string> = {
  cancelled: 'Google sign-in was cancelled.',
  bad_state: 'That sign-in link expired or came from somewhere else. Try again.',
  expired_state: 'That sign-in took too long. Try again.',
  missing_code: 'Google did not send an authorisation code. Try again.',
  google_error: 'Google refused the sign-in. Try again, or use an email code.',
  github_error: 'GitHub refused the sign-in. Try again, or use an email code.',
  microsoft_error: 'Microsoft refused the sign-in. Try again, or use an email code.',
  exchange_failed:
    'Google refused the sign-in. If this is a new setup, check the redirect URI in the Google console.',
  bad_token: 'Google returned a token that could not be read.',
  bad_signature: 'That Google token could not be verified.',
  bad_issuer: 'That token did not come from Google.',
  bad_audience: 'That Google token was issued for a different application.',
  expired_token: 'That Google token has expired. Try again.',
  email_unverified: 'That Google account has no verified email address.',
  no_email: 'That Google account did not share an email address.',
  keys_unavailable: 'Google’s signing keys could not be fetched. Try again in a moment.',
  google_failed: 'Google sign-in failed. Try again, or use an email code.',
  github_failed: 'GitHub sign-in failed. Try again, or use an email code.',
  microsoft_failed: 'Microsoft sign-in failed. Try again, or use an email code.',
  profile_unavailable: 'GitHub would not return your profile. Try again.',
  email_unavailable: 'GitHub would not share your email addresses. Try again.'
};

export interface CodeRequestResult {
  delivery: 'smtp' | 'console';
  resendAfterSec: number;
  expiresInSec: number;
  /**
   * Present only when the service is on the caller's own machine with no mail configured. It is
   * a preview convenience, and the dialog labels it as one.
   */
  devCode?: string;
}

export async function requestCode(
  email: string,
  purpose: 'login' | 'reset' = 'login'
): Promise<CodeRequestResult> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/code', {
    method: 'POST',
    body: { email, purpose }
  });
  return {
    delivery: payload.delivery === 'smtp' ? 'smtp' : 'console',
    resendAfterSec: typeof payload.resendAfterSec === 'number' ? payload.resendAfterSec : 60,
    expiresInSec: typeof payload.expiresInSec === 'number' ? payload.expiresInSec : 600,
    devCode: typeof payload.devCode === 'string' ? payload.devCode : undefined
  };
}

export type VerifyResult =
  | { kind: 'session'; session: AuthSession }
  | { kind: 'signup'; signupToken: string; email: string };

/**
 * Exchange a code for a session.
 *
 * A verified address with no account comes back as `kind: 'signup'` rather than an error: it is
 * the middle of the flow, not a failure. The caller collects a password and calls
 * `completeSignup`.
 */
export async function verifyCode(email: string, code: string): Promise<VerifyResult> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/verify', {
    method: 'POST',
    body: { email, code }
  });

  if (payload.code === 'password_required') {
    return {
      kind: 'signup',
      signupToken: String(payload.signupToken ?? ''),
      email: String(payload.email ?? email)
    };
  }

  // The route answers `200` with `ok: false` for exactly one reason — the new-address case above —
  // but a proxy, a cache or a future change can put any body on a 200. Treating one as a session
  // would sign a reader into an account they never verified.
  if (payload.ok !== true) {
    const code = (typeof payload.code === 'string' ? payload.code : 'unknown') as AuthErrorCode;
    throw new AuthRequestError(
      code,
      typeof payload.message === 'string' && payload.message !== ''
        ? payload.message
        : 'That code could not be verified.',
      400
    );
  }

  return { kind: 'session', session: sessionFrom(payload) };
}

export async function completeSignup(
  signupToken: string,
  password: string,
  displayName?: string
): Promise<AuthSession> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/signup', {
    method: 'POST',
    body: { signupToken, password, displayName }
  });
  return sessionFrom(payload);
}

export async function signInWithPassword(email: string, password: string): Promise<AuthSession> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/password', {
    method: 'POST',
    body: { email, password }
  });
  return sessionFrom(payload);
}

export async function requestPasswordReset(email: string): Promise<CodeRequestResult> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/reset', {
    method: 'POST',
    body: { email }
  });
  return {
    delivery: payload.delivery === 'smtp' ? 'smtp' : 'console',
    resendAfterSec: 60,
    expiresInSec: 600,
    devCode: typeof payload.devCode === 'string' ? payload.devCode : undefined
  };
}

export async function confirmPasswordReset(
  email: string,
  code: string,
  password: string
): Promise<AuthSession> {
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/reset/confirm', {
    method: 'POST',
    body: { email, code, password }
  });
  return sessionFrom(payload);
}

/** The current user for the stored token, or null. A 401 clears the stale token. */
export async function fetchSession(token = readToken()): Promise<AuthUser | null> {
  if (!token) return null;
  try {
    const payload = await apiFetch<Record<string, unknown>>('/auth-api/session', { token });
    return payload.ok === true ? (payload.user as AuthUser) : null;
  } catch (err) {
    if (err instanceof AuthRequestError && err.code === 'unauthenticated') {
      writeToken(null);
      return null;
    }
    throw err;
  }
}

export async function signOut(token = readToken()): Promise<void> {
  try {
    if (token) await apiFetch('/auth-api/signout', { method: 'POST', token });
  } finally {
    // Local state goes first-class: a failed network call must still log this browser out.
    writeToken(null);
  }
}

export async function updateProfile(displayName: string): Promise<AuthUser> {
  const token = readToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/profile', {
    method: 'PATCH',
    body: { displayName },
    token
  });
  return payload.user as AuthUser;
}

/**
 * The account export.
 *
 * The shape the server sends, mirrored so the caller gets a typed object rather than an
 * `unknown`. The `notIncluded` list is part of it deliberately: the export says what it
 * left out and why, so a reader is not left wondering where the password went.
 */
export interface AccountExport {
  exportedAt: string;
  format: string;
  account: {
    id: string;
    email: string;
    displayName: string | null;
    createdAt: string;
    lastLoginAt: string | null;
    hasPassword: boolean;
  };
  sessions: Array<{
    createdAt: string;
    expiresAt: string;
    lastSeenAt: string;
    userAgent: string | null;
  }>;
  alertSubscriptions: Array<{ modelId: string | null; alertType: string; createdAt: string }>;
  syncedReadings: Record<string, { value: unknown; updatedAt: string }>;
  stacks?: Array<{
    name: string;
    isPublic: boolean;
    publicSlug: string | null;
    models: Array<{ id: string; inputTokens: number; outputTokens: number }>;
    createdAt: string;
    updatedAt: string;
  }>;
  alertChannels?: Array<{
    kind: string;
    label: string;
    hint: string;
    createdAt: string;
    lastSentAt: string | null;
  }>;
  trial?: { startedAt: string; endsAt: string } | null;
  playgroundRuns?: Array<{
    title: string;
    prompt: string;
    models: string[];
    results: Array<Record<string, unknown>>;
    isPublic: boolean;
    publicSlug: string | null;
    createdAt: string;
  }>;
  notIncluded: string[];
}

/** Fetch everything the site holds about the signed-in account. */
export async function exportAccount(): Promise<AccountExport> {
  const token = readToken();
  if (!token) throw new AuthRequestError('unauthenticated', 'Sign in to export your account.', 401);
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/export', { token });
  return payload.export as AccountExport;
}

/**
 * Erase the signed-in account and everything belonging to it.
 *
 * There is no undo, so the caller is expected to have confirmed with the person first. The
 * server asks for the same phrase, and refuses without it.
 */
export async function deleteAccount(): Promise<{ deleted: boolean; email: string | null }> {
  const token = readToken();
  if (!token) throw new AuthRequestError('unauthenticated', 'Sign in to delete your account.', 401);
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/delete', {
    method: 'POST',
    body: { confirm: 'delete my account' },
    token
  });
  // The account is gone, so the session token is worthless. Clearing it locally means the
  // browser is signed out even if the network drops on the way back.
  writeToken(null);
  return { deleted: Boolean(payload.deleted), email: (payload.email as string | null) ?? null };
}

export type SyncedState = Record<string, { value: unknown; updatedAt: string }>;

export async function fetchState(): Promise<SyncedState> {
  const token = readToken();
  if (!token) return {};
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/state', { token });
  return (payload.state as SyncedState) ?? {};
}

export async function putState(key: string, value: unknown): Promise<void> {
  const token = readToken();
  if (!token) return;
  await apiFetch(`/auth-api/state/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: { value },
    token
  });
}

export interface AlertSubscription {
  modelId: string | null;
  alertType: string;
  createdAt: string;
}

export async function fetchAlertSubscriptions(): Promise<AlertSubscription[]> {
  const token = readToken();
  if (!token) return [];
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/alerts', { token });
  const raw = payload.subscriptions as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(raw)) return [];
  return raw.map((r) => ({
    modelId: (r.model_id as string | null) ?? null,
    alertType: String(r.alert_type ?? 'all'),
    createdAt: String(r.created_at ?? '')
  }));
}

export async function subscribeAlert(modelId: string | null): Promise<void> {
  const token = readToken();
  if (!token) throw new AuthRequestError('unauthenticated', 'Sign in to subscribe.', 401);
  await apiFetch('/auth-api/alerts', {
    method: 'POST',
    body: { modelId, alertType: 'all' },
    token
  });
}

export async function unsubscribeAlert(modelId: string | null): Promise<void> {
  const token = readToken();
  if (!token) throw new AuthRequestError('unauthenticated', 'Sign in to unsubscribe.', 401);
  await apiFetch('/auth-api/alerts', {
    method: 'DELETE',
    body: { modelId, alertType: 'all' },
    token
  });
}
