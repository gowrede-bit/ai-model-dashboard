/**
 * Accounts, one-time codes, sessions and per-account state — on SQLite, on disk.
 *
 * This is the "cloud service" half of the app: it runs on the machine that hosts the site, and
 * every fact it holds is written to a real file (`server/data/modelpulse.db`) with WAL and
 * `synchronous=FULL`, so a power cut costs at most the last transaction rather than the table.
 * That is the whole point — a login system whose users vanish on restart is worse than none.
 *
 * ## Why a store class rather than free functions
 *
 * Every rule here (a code is single-use, five wrong guesses burn it, a session slides forward)
 * is a *state transition*, and state transitions are what needs testing. Passing the database in
 * means a test can hand it `:memory:` and drive the real SQL, instead of asserting against a
 * mock that agrees with whatever the implementation happens to do.
 *
 * ## What is deliberately not stored
 *
 * Provider API keys. They stay in the browser's vault (or the machine vault for loopback
 * requests). Putting them in this table would make one database dump equal every user's
 * spending credential, and the app's whole key story is that they never leave the machine they
 * were typed on. `STATE_KEYS` below is the allow-list of what *may* be synced, and it holds no
 * secrets.
 */
import {
  createHash,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual
} from 'node:crypto';

/** Code lifetime. Long enough for a slow mail server, short enough to be worth the wait. */
export const CODE_TTL_MS = 10 * 60 * 1000;

/** How long a verified-but-not-yet-registered email may sit before it must request again. */
export const SIGNUP_TICKET_TTL_MS = 15 * 60 * 1000;

/** Session lifetime, refreshed on use so an active reader is never logged out mid-session. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** A session is only extended once a day, so a chatty client cannot write on every request. */
export const SESSION_SLIDE_MS = 24 * 60 * 60 * 1000;

/** Wrong guesses allowed against one code before it is burned. */
export const MAX_CODE_ATTEMPTS = 5;

/** One code per minute per address — the cooldown the UI counts down. */
export const RESEND_COOLDOWN_MS = 60 * 1000;

/** Codes per address per hour, and per client IP per hour. */
export const MAX_CODES_PER_EMAIL_PER_HOUR = 6;
export const MAX_CODES_PER_IP_PER_HOUR = 40;

/**
 * The only state a signed-in user may sync.
 *
 * An allow-list rather than a free-form key/value API, because `user_kv` is reachable from the
 * browser: an open key space invites someone to store a provider key under
 * `key:openai`, which would quietly turn this table into the credential store it must not be.
 */
export const STATE_KEYS = new Set(['profile', 'preferences', 'measurements']);

/** Cap on a single stored document. 30 readings per model × ~50 models is well inside this. */
export const MAX_STATE_BYTES = 512 * 1024;

/**
 * A failure the HTTP layer can turn into a status code.
 *
 * `code` is stable and machine-readable; `message` is what a person reads. Callers branch on
 * `code`, never on the message — the message is allowed to change for tone without breaking a
 * client.
 */
export class AuthError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.status = status;
  }
}

/** Pragmatic address check: one `@`, a dot in the domain, no whitespace. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function assertEmail(value) {
  const email = normalizeEmail(value);
  if (email === '' || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new AuthError('invalid_email', 'That does not look like an email address.', 400);
  }
  return email;
}

/** Six digits, uniformly drawn. `Math.random` is not acceptable for a credential. */
export function generateCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/**
 * The code never touches the database in the clear.
 *
 * Salted with the row id as well as the server pepper, so two people who happen to be sent
 * `123456` in the same minute do not share a stored hash.
 */
export function hashCode(code, id, pepper) {
  return createHash('sha256').update(`${pepper}:${id}:${code}`).digest('hex');
}

export function newId() {
  return randomBytes(12).toString('base64url');
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function scryptHash(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString('base64')}$${derived.toString('base64')}`;
}

function scryptVerify(password, stored) {
  if (typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;

  const [, n, r, p, saltB64, hashB64] = parts;
  try {
    const salt = Buffer.from(saltB64, 'base64');
    const expected = Buffer.from(hashB64, 'base64');
    const derived = scryptSync(password, salt, expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p)
    });
    // Constant-time: a length-dependent early return would leak how much matched.
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/** Minimum that is a rule rather than a nag. Length is the only thing that reliably helps. */
export const MIN_PASSWORD_LENGTH = 8;

export function assertPassword(password) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(
      'weak_password',
      `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.`,
      400
    );
  }
  if (password.length > 200) {
    throw new AuthError('weak_password', 'That password is too long.', 400);
  }
  return password;
}

export function createSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      display_name  TEXT,
      created_at    TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id          TEXT PRIMARY KEY,
      email       TEXT NOT NULL,
      code_hash   TEXT NOT NULL,
      purpose     TEXT NOT NULL,
      attempts    INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL,
      expires_at  TEXT NOT NULL,
      consumed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes (email, created_at DESC);

    CREATE TABLE IF NOT EXISTS signup_tickets (
      token_hash TEXT PRIMARY KEY,
      email      TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash   TEXT PRIMARY KEY,
      user_id      TEXT NOT NULL,
      created_at   TEXT NOT NULL,
      expires_at   TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      user_agent   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

    CREATE TABLE IF NOT EXISTS user_kv (
      owner_id   TEXT NOT NULL,
      key        TEXT NOT NULL,
      value      TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (owner_id, key)
    );
  `);
}

/** A row's public shape. `password_hash` never leaves the store. */
function toUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name ?? null,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at ?? null,
    hasPassword: Boolean(row.password_hash)
  };
}

export class AuthStore {
  /**
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {{pepper: string, now?: () => number}} options
   */
  constructor(db, { pepper, now = () => Date.now() }) {
    if (!pepper) throw new Error('AuthStore requires a pepper.');
    this.db = db;
    this.pepper = pepper;
    this.now = now;
    createSchema(db);
  }

  /** ISO strings throughout, so the file is readable with any SQLite browser. */
  iso(ms = this.now()) {
    return new Date(ms).toISOString();
  }

  // ── accounts ────────────────────────────────────────────────────────────────

  findUserByEmail(email) {
    return this.db.prepare('SELECT * FROM users WHERE email = ?').get(normalizeEmail(email));
  }

  findUserById(id) {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  }

  countUsers() {
    return this.db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  }

  /**
   * Register an address that has already proved it can read its own mail.
   *
   * Called only from a signup ticket, never from a plain request — the ticket is the proof.
   */
  createUser({ email, password, displayName = null }) {
    const normalized = assertEmail(email);
    assertPassword(password);

    const existing = this.findUserByEmail(normalized);
    if (existing) throw new AuthError('email_taken', 'An account already exists for that email.', 409);

    const id = newId();
    const now = this.iso();
    this.db
      .prepare(
        'INSERT INTO users (id, email, password_hash, display_name, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(id, normalized, scryptHash(password), displayName, now, now);

    return this.findUserById(id);
  }

  setDisplayName(userId, displayName) {
    const clean = typeof displayName === 'string' ? displayName.trim().slice(0, 80) : '';
    this.db
      .prepare('UPDATE users SET display_name = ? WHERE id = ?')
      .run(clean === '' ? null : clean, userId);
    return this.findUserById(userId);
  }

  setPassword(userId, password) {
    assertPassword(password);
    this.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(scryptHash(password), userId);
    // Every other session is now suspect: a password change is what someone does when they think
    // a session leaked. The current one is re-issued by the caller.
    this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
  }

  /** Password sign-in. Deliberately returns the same error for unknown email and bad password. */
  verifyPassword(email, password) {
    const row = this.findUserByEmail(email);
    const ok = row ? scryptVerify(password ?? '', row.password_hash) : false;
    if (!ok) {
      throw new AuthError('invalid_credentials', 'Wrong email or password.', 401);
    }
    this.touchLogin(row.id);
    return row;
  }

  touchLogin(userId) {
    this.db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(this.iso(), userId);
  }

  /**
   * The account for an address Google has already verified — created on first sign-in.
   *
   * `password_hash` stays **NULL**, deliberately: this account was never given a password, so the
   * password form must not be able to sign into it, and `toUser` reports `hasPassword: false` so
   * the UI can say "this account signs in with Google". Creating it with a random password would
   * look tidier and would be a lie.
   *
   * The email is the identity. That means a reader who signs up with a code and later uses Google
   * with the same address lands on the same account — which is what they expect, and is safe
   * because Google only hands us a token for an address it has verified.
   */
  findOrCreateProviderUser({ email, displayName = null }) {
    const normalized = assertEmail(email);

    const existing = this.findUserByEmail(normalized);
    if (existing) {
      // A name from Google is a better label than none, but it must not overwrite a name the
      // reader chose.
      if (displayName && !existing.display_name) {
        return this.setDisplayName(existing.id, displayName);
      }
      return existing;
    }

    const id = newId();
    const now = this.iso();
    const clean = typeof displayName === 'string' ? displayName.trim().slice(0, 80) : '';
    this.db
      .prepare(
        'INSERT INTO users (id, email, password_hash, display_name, created_at, last_login_at) VALUES (?, ?, NULL, ?, ?, ?)'
      )
      .run(id, normalized, clean === '' ? null : clean, now, now);

    return this.findUserById(id);
  }

  // ── one-time codes ──────────────────────────────────────────────────────────

  /** The most recent code for an address, consumed or not — used for cooldowns and counting. */
  lastCode(email) {
    return this.db
      .prepare('SELECT * FROM otp_codes WHERE email = ? ORDER BY created_at DESC LIMIT 1')
      .get(normalizeEmail(email));
  }

  codesSentSince(email, sinceMs) {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM otp_codes WHERE email = ? AND created_at >= ?')
      .get(normalizeEmail(email), this.iso(sinceMs));
    return row.n;
  }

  /**
   * Mint a code.
   *
   * The cooldown is enforced here rather than in the route so that every caller — the login
   * form, the password reset, a future CLI — inherits it. `remainingMs` comes back on the error
   * so the UI can count down honestly instead of guessing "60 seconds".
   */
  issueCode(email, { purpose = 'login' } = {}) {
    const normalized = assertEmail(email);
    const now = this.now();

    const last = this.lastCode(normalized);
    if (last) {
      const sinceLast = now - Date.parse(last.created_at);
      if (sinceLast < RESEND_COOLDOWN_MS) {
        const wait = Math.ceil((RESEND_COOLDOWN_MS - sinceLast) / 1000);
        const error = new AuthError('cooldown', `Wait ${wait}s before asking for another code.`, 429);
        error.retryAfterSec = wait;
        throw error;
      }
    }

    if (this.codesSentSince(normalized, now - 60 * 60 * 1000) >= MAX_CODES_PER_EMAIL_PER_HOUR) {
      throw new AuthError(
        'rate_limited',
        'Too many codes requested for this address. Try again in an hour.',
        429
      );
    }

    const id = newId();
    const code = generateCode();
    this.db
      .prepare(
        'INSERT INTO otp_codes (id, email, code_hash, purpose, attempts, created_at, expires_at) VALUES (?, ?, ?, ?, 0, ?, ?)'
      )
      .run(id, normalized, hashCode(code, id, this.pepper), purpose, this.iso(now), this.iso(now + CODE_TTL_MS));

    return { id, code, email: normalized, purpose, expiresAt: this.iso(now + CODE_TTL_MS) };
  }

  /** Drop every unused code for an address — called once one of them succeeds. */
  consumeCodes(email) {
    this.db
      .prepare('UPDATE otp_codes SET consumed_at = ? WHERE email = ? AND consumed_at IS NULL')
      .run(this.iso(), normalizeEmail(email));
  }

  /**
   * Check a code without side effects beyond the attempt counter.
   *
   * Returns the row on success so the caller can act on `purpose`. Throws on every failure —
   * an "expired" and a "wrong" are different messages because the user's next action differs.
   */
  verifyCode(email, code, { purpose = 'login' } = {}) {
    const normalized = normalizeEmail(email);
    const row = this.db
      .prepare(
        'SELECT * FROM otp_codes WHERE email = ? AND purpose = ? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1'
      )
      .get(normalized, purpose);

    if (!row) {
      throw new AuthError('code_missing', 'Ask for a new code — that one is no longer valid.', 400);
    }
    if (Date.parse(row.expires_at) <= this.now()) {
      throw new AuthError('code_expired', 'That code expired. Ask for a new one.', 400);
    }
    if (row.attempts >= MAX_CODE_ATTEMPTS) {
      throw new AuthError('code_burned', 'Too many wrong attempts. Ask for a new code.', 400);
    }

    const submitted = String(code ?? '').trim();
    const expected = row.code_hash;
    const actual = hashCode(submitted, row.id, this.pepper);
    const matches =
      actual.length === expected.length && timingSafeEqual(Buffer.from(actual), Buffer.from(expected));

    if (!matches) {
      this.db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?').run(row.id);
      const left = MAX_CODE_ATTEMPTS - (row.attempts + 1);
      const error = new AuthError(
        'code_incorrect',
        left > 0
          ? `That code is not right. ${left} attempt${left === 1 ? '' : 's'} left.`
          : 'That code is not right, and the attempts are used up. Ask for a new one.',
        400
      );
      error.attemptsLeft = Math.max(0, left);
      throw error;
    }

    this.consumeCodes(normalized);
    return row;
  }

  // ── signup tickets ──────────────────────────────────────────────────────────

  /**
   * Proof that an address was verified, for the gap between "code accepted" and "password
   * chosen". Without it the signup call would have to trust a client-supplied email, which is
   * the same as having no verification at all.
   */
  issueSignupTicket(email) {
    const token = randomBytes(24).toString('base64url');
    const now = this.now();
    this.db
      .prepare('INSERT INTO signup_tickets (token_hash, email, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(hashToken(token), normalizeEmail(email), this.iso(now), this.iso(now + SIGNUP_TICKET_TTL_MS));
    return { token, expiresAt: this.iso(now + SIGNUP_TICKET_TTL_MS) };
  }

  redeemSignupTicket(token) {
    const row = this.db
      .prepare('SELECT * FROM signup_tickets WHERE token_hash = ?')
      .get(hashToken(String(token ?? '')));

    if (!row || Date.parse(row.expires_at) <= this.now()) {
      throw new AuthError(
        'signup_expired',
        'That signup expired. Verify your email again to finish creating the account.',
        400
      );
    }
    return row;
  }

  /** Single use: a redeemed ticket is deleted, so a replayed signup cannot create a second row. */
  deleteSignupTicket(token) {
    this.db.prepare('DELETE FROM signup_tickets WHERE token_hash = ?').run(hashToken(String(token ?? '')));
  }

  // ── sessions ────────────────────────────────────────────────────────────────

  createSession(userId, { userAgent = null } = {}) {
    const token = randomBytes(32).toString('base64url');
    const now = this.now();
    this.db
      .prepare(
        'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, last_seen_at, user_agent) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(
        hashToken(token),
        userId,
        this.iso(now),
        this.iso(now + SESSION_TTL_MS),
        this.iso(now),
        typeof userAgent === 'string' ? userAgent.slice(0, 200) : null
      );
    return { token, expiresAt: this.iso(now + SESSION_TTL_MS) };
  }

  /**
   * Resolve a bearer token to a user, sliding the expiry forward at most once a day.
   *
   * Sliding rather than fixed because a reader who opens the dashboard every morning should not
   * be logged out on day 31 for no reason they can see.
   */
  resolveSession(token) {
    if (typeof token !== 'string' || token === '') return null;

    const row = this.db
      .prepare('SELECT * FROM sessions WHERE token_hash = ?')
      .get(hashToken(token));
    if (!row) return null;

    const now = this.now();
    if (Date.parse(row.expires_at) <= now) {
      this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(row.token_hash);
      return null;
    }

    if (now - Date.parse(row.last_seen_at) > SESSION_SLIDE_MS) {
      this.db
        .prepare('UPDATE sessions SET last_seen_at = ?, expires_at = ? WHERE token_hash = ?')
        .run(this.iso(now), this.iso(now + SESSION_TTL_MS), row.token_hash);
    }

    const user = this.findUserById(row.user_id);
    if (!user) {
      this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(row.token_hash);
      return null;
    }
    return { user, session: row };
  }

  deleteSession(token) {
    if (typeof token !== 'string' || token === '') return 0;
    const result = this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    return result.changes;
  }

  countSessions(userId) {
    return this.db
      .prepare('SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?')
      .get(userId).n;
  }

  /** Housekeeping, run at boot: expired rows are dead weight, not evidence. */
  pruneExpired() {
    const now = this.iso();
    this.db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
    this.db.prepare('DELETE FROM signup_tickets WHERE expires_at <= ?').run(now);
    this.db.prepare('DELETE FROM otp_codes WHERE expires_at <= ?').run(this.iso(this.now() - 24 * 60 * 60 * 1000));
  }

  // ── per-account state ───────────────────────────────────────────────────────

  getState(userId, key) {
    assertStateKey(key);
    const row = this.db
      .prepare('SELECT value, updated_at FROM user_kv WHERE owner_id = ? AND key = ?')
      .get(userId, key);
    if (!row) return null;
    return { value: JSON.parse(row.value), updatedAt: row.updated_at };
  }

  putState(userId, key, value) {
    assertStateKey(key);
    const serialized = JSON.stringify(value ?? null);
    if (Buffer.byteLength(serialized) > MAX_STATE_BYTES) {
      throw new AuthError('state_too_large', 'That is too much data to sync in one go.', 413);
    }
    this.db
      .prepare(
        `INSERT INTO user_kv (owner_id, key, value, updated_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (owner_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
      .run(userId, key, serialized, this.iso());
    return { updatedAt: this.iso() };
  }

  /** Every synced document for one account, in one round trip. */
  getAllState(userId) {
    const rows = this.db
      .prepare('SELECT key, value, updated_at FROM user_kv WHERE owner_id = ?')
      .all(userId);
    const result = {};
    for (const row of rows) {
      if (!STATE_KEYS.has(row.key)) continue;
      result[row.key] = { value: JSON.parse(row.value), updatedAt: row.updated_at };
    }
    return result;
  }

  deleteState(userId) {
    return this.db.prepare('DELETE FROM user_kv WHERE owner_id = ?').run(userId).changes;
  }
}

export function assertStateKey(key) {
  if (!STATE_KEYS.has(key)) {
    throw new AuthError('unknown_state_key', `Unknown state key: ${key}`, 400);
  }
  return key;
}

export { toUser };
