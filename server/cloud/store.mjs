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
/**
 * End of a paid period, in milliseconds. Calendar months/years rather than 30/365 days: a
 * monthly plan bought on 31 January should end on 28 February, not 2 March.
 */
export function addBillingPeriod(startMs, interval = 'monthly') {
  const start = new Date(startMs);
  if (interval === 'yearly') {
    return Date.UTC(
      start.getUTCFullYear() + 1,
      start.getUTCMonth(),
      start.getUTCDate(),
      start.getUTCHours(),
      start.getUTCMinutes(),
      start.getUTCSeconds(),
      start.getUTCMilliseconds()
    );
  }
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth();
  const day = start.getUTCDate();
  // Clamp to the last day of the target month (e.g. 31 Jan + 1 month → 28/29 Feb).
  const lastDayOfTarget = new Date(Date.UTC(year, month + 2, 0)).getUTCDate();
  return Date.UTC(
    year,
    month + 1,
    Math.min(day, lastDayOfTarget),
    start.getUTCHours(),
    start.getUTCMinutes(),
    start.getUTCSeconds(),
    start.getUTCMilliseconds()
  );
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

    CREATE TABLE IF NOT EXISTS alert_subscriptions (
      id         TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL,
      model_id   TEXT,               -- NULL = subscribe to all models (global)
      alert_type TEXT NOT NULL DEFAULT 'all',
      created_at TEXT NOT NULL,
      UNIQUE(user_id, model_id, alert_type)
    );
    CREATE INDEX IF NOT EXISTS idx_alerts_user ON alert_subscriptions (user_id);
    CREATE INDEX IF NOT EXISTS idx_alerts_model ON alert_subscriptions (model_id);

    CREATE TABLE IF NOT EXISTS alert_digests (
      id              TEXT PRIMARY KEY,
      sent_at         TEXT NOT NULL,
      recipient_count INTEGER NOT NULL DEFAULT 0,
      entry_count     INTEGER NOT NULL DEFAULT 0
    );

    -- ── SaaS subscriptions ──────────────────────────────────────────────
    -- Plan definitions: free and paid tiers with their entitlements.
    CREATE TABLE IF NOT EXISTS subscription_plans (
      id                TEXT PRIMARY KEY,           -- 'free' | 'pro'
      name              TEXT NOT NULL,
      description       TEXT NOT NULL,
      price_monthly_inr INTEGER NOT NULL DEFAULT 0,
      price_yearly_inr  INTEGER NOT NULL DEFAULT 0,
      currency          TEXT NOT NULL DEFAULT 'INR',
      features          TEXT NOT NULL,              -- JSON array of feature flags
      history_days      INTEGER NOT NULL DEFAULT 30,
      data_api_access   INTEGER NOT NULL DEFAULT 0,
      export_access     INTEGER NOT NULL DEFAULT 0,
      pro_alerts        INTEGER NOT NULL DEFAULT 0,
      created_at        TEXT NOT NULL
    );

    -- A user's current subscription. One row per user; plan changes update in place.
    CREATE TABLE IF NOT EXISTS user_subscriptions (
      id                 TEXT PRIMARY KEY,
      user_id            TEXT NOT NULL UNIQUE,
      plan_id            TEXT NOT NULL DEFAULT 'free',
      status             TEXT NOT NULL DEFAULT 'active', -- active | past_due | canceled | unpaid
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT UNIQUE,
      current_period_start TEXT NOT NULL,
      current_period_end   TEXT NOT NULL,
      cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
      created_at         TEXT NOT NULL,
      updated_at         TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (plan_id) REFERENCES subscription_plans(id)
    );

    -- API keys for programmatic data access. One user can have many keys.
    CREATE TABLE IF NOT EXISTS api_keys (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      name        TEXT NOT NULL,                  -- caller-chosen label
      key_prefix  TEXT NOT NULL,                  -- first 8 chars, for display only
      key_hash    TEXT NOT NULL UNIQUE,           -- sha256 of the full key
      last_used_at TEXT,
      expires_at   TEXT,                          -- nullable = never
      created_at   TEXT NOT NULL,
      revoked_at    TEXT,                          -- nullable = active
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);
    CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);
    CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON user_subscriptions(user_id);
    -- One row per settled Razorpay payment. The primary key is Razorpay's payment id so a
    -- webhook retry or the browser callback racing the webhook can never activate twice or
    -- extend the period twice. This is also the customer's receipt history.
    CREATE TABLE IF NOT EXISTS billing_payments (
      payment_id       TEXT PRIMARY KEY,
      order_id         TEXT NOT NULL,
      user_id          TEXT NOT NULL,
      plan_id          TEXT NOT NULL,
      billing_interval TEXT NOT NULL DEFAULT 'monthly',
      amount           INTEGER NOT NULL,           -- paise
      currency         TEXT NOT NULL DEFAULT 'INR',
      created_at       TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_billing_payments_user ON billing_payments(user_id, created_at DESC);

    -- Refunds issued against a settled payment. The primary key is Razorpay's refund id so a
    -- retry that re-reads the same provider response cannot double-record or double-revoke.
    CREATE TABLE IF NOT EXISTS billing_refunds (
      refund_id        TEXT PRIMARY KEY,
      payment_id       TEXT NOT NULL,
      user_id          TEXT NOT NULL,
      amount           INTEGER NOT NULL,           -- paise
      currency         TEXT NOT NULL DEFAULT 'INR',
      reason           TEXT NOT NULL DEFAULT '',
      status           TEXT NOT NULL DEFAULT 'created',
      actor            TEXT NOT NULL DEFAULT '',
      created_at       TEXT NOT NULL,
      updated_at       TEXT NOT NULL,
      FOREIGN KEY (payment_id) REFERENCES billing_payments(payment_id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_billing_refunds_payment ON billing_refunds(payment_id);
    CREATE INDEX IF NOT EXISTS idx_billing_refunds_user ON billing_refunds(user_id);

    -- One row per line in an imported Razorpay settlement / recon file. Rows are immutable;
    -- importing the same file twice inserts nothing the second time.
    CREATE TABLE IF NOT EXISTS billing_settlements (
      settlement_key   TEXT NOT NULL,
      payment_id       TEXT NOT NULL,
      order_id         TEXT NOT NULL DEFAULT '',
      refund_id        TEXT NOT NULL DEFAULT '',
      type             TEXT NOT NULL DEFAULT 'payment',
      amount           INTEGER NOT NULL,           -- paise (gross)
      fee              INTEGER NOT NULL DEFAULT 0,
      tax              INTEGER NOT NULL DEFAULT 0,
      net_amount       INTEGER NOT NULL,           -- paise (amount - fee - tax)
      currency         TEXT NOT NULL DEFAULT 'INR',
      settled_at       TEXT NOT NULL DEFAULT '',
      utr              TEXT NOT NULL DEFAULT '',
      imported_at      TEXT NOT NULL,
      PRIMARY KEY (settlement_key, payment_id, type)
    );

    -- Dunning/renewal notices already sent, so a reminder stage fires at most once per period.
    CREATE TABLE IF NOT EXISTS billing_dunning_events (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    TEXT NOT NULL,
      period_end TEXT NOT NULL,
      stage      TEXT NOT NULL,
      channel    TEXT NOT NULL DEFAULT 'email',
      sent_at    TEXT NOT NULL,
      UNIQUE (user_id, period_end, stage)
    );
  `);

  // Seed the default plans if they are not already present. A deployment that has never
  // run this gets free and pro; a redeployment does not overwrite existing plans or
  // touch user subscriptions.
  const existingPlans = db.prepare('SELECT id FROM subscription_plans').all();
  if (existingPlans.length === 0) {
    const now = new Date().toISOString();
    const plans = [
      {
        id: 'free',
        name: 'Free',
        description: 'Read the catalogue, the status page and the price index. One saved stack with five models, and email alerts for the models you follow.',
        price_monthly_inr: 0,
        price_yearly_inr: 0,
        currency: 'INR',
        features: JSON.stringify(['email_alerts', 'status_page', 'price_index', 'stack_basic']),
        history_days: 30,
        data_api_access: 0,
        export_access: 0,
        pro_alerts: 0,
        created_at: now
      },
      {
        id: 'pro',
        name: 'Pro',
        description: 'Everything in Free, plus five saved stacks with 50 models each, Slack and webhook alerts, the data API, CSV/JSON exports, unlimited watched models, and up to a year of history as it accrues.',
        price_monthly_inr: 299,
        price_yearly_inr: 2990,
        currency: 'INR',
        features: JSON.stringify(['email_alerts', 'status_page', 'price_index', 'stack_basic', 'data_api', 'data_export', 'pro_alerts', 'history_365', 'stack_pro', 'alert_channels']),
        history_days: 365,
        data_api_access: 1,
        export_access: 1,
        pro_alerts: 1,
        created_at: now
      }
    ];
    for (const plan of plans) {
      db.prepare(
        `INSERT INTO subscription_plans
           (id, name, description, price_monthly_inr, price_yearly_inr, currency, features,
            history_days, data_api_access, export_access, pro_alerts, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        plan.id, plan.name, plan.description, plan.price_monthly_inr, plan.price_yearly_inr,
        plan.currency, plan.features, plan.history_days, plan.data_api_access, plan.export_access,
        plan.pro_alerts, plan.created_at
      );
    }

    // Every existing user starts on the free plan. New users get it automatically on signup.
    const users = db.prepare('SELECT id FROM users').all();
    for (const user of users) {
      const already = db.prepare('SELECT id FROM user_subscriptions WHERE user_id = ?').get(user.id);
      if (!already) {
        const subId = newId();
        const nowMs = Date.now();
        db.prepare(
          `INSERT INTO user_subscriptions
             (id, user_id, plan_id, status, current_period_start, current_period_end, created_at, updated_at)
           VALUES (?, ?, 'free', 'active', ?, ?, ?, ?)`
        ).run(subId, user.id, new Date(nowMs).toISOString(), new Date(nowMs + 365 * 24 * 60 * 60 * 1000).toISOString(), new Date(nowMs).toISOString(), new Date(nowMs).toISOString());
      }
    }
  }

  // Repricing the Pro plan.
  //
  // The seed above only runs on an empty table, so a deployment that already had the old figure
  // would keep it — and the billing page reads the price from this table, which is exactly why it
  // is in the table. ₹799/₹7,990 → ₹299/₹2,990 on 2026-10-25.
  //
  // The WHERE clause matches the *old* values, not the id alone: this must reprice what was
  // seeded, and never overwrite a price somebody set deliberately later.
  db.prepare(
    `UPDATE subscription_plans
        SET price_monthly_inr = 299, price_yearly_inr = 2990
      WHERE id = 'pro' AND price_monthly_inr = 799 AND price_yearly_inr = 7990`
  ).run();

  // The Pro description promised "priority email alerts", which nothing implemented — there is one
  // digest and it goes to everyone. What Pro actually lifts is the watchlist cap, so the sentence
  // says that instead. Matched on the old text, so an edited description is left alone. Two
  // historical variants shipped, so both are matched: the one that still carried the promise, and
  // the one that had removed it but not the sentence that replaced it.
  db.prepare(
    `UPDATE subscription_plans
        SET description = 'Everything in Free, plus five saved stacks with 50 models each, Slack and webhook alerts, the data API, CSV/JSON exports, unlimited watched models, and up to a year of history as it accrues.'
      WHERE id = 'pro'
        AND (
          description LIKE '%priority email alerts%'
          OR description = 'Everything in Free, plus the data API, CSV/JSON exports, unlimited watched models, and up to a year of history as it accrues.'
        )`
  ).run();
  db.prepare(
    `UPDATE subscription_plans
        SET description = 'Read the catalogue, the status page and the price index. One saved stack with five models, and email alerts for the models you follow.'
      WHERE id = 'free'
        AND description = 'Read the catalogue, the status page and the price index. Email alerts for models you follow.'`
  ).run();

  // Entitlements added after these plans were first seeded. The feature list is copy on the
  // pricing page, but it is also the contract the UI reads, so a deployment that already has rows
  // gets the new ids merged in rather than only new installations seeing them.
  const featureAdditions = {
    free: ['stack_basic'],
    pro: ['stack_basic', 'stack_pro', 'alert_channels']
  };
  for (const [planId, additions] of Object.entries(featureAdditions)) {
    const row = db.prepare('SELECT features FROM subscription_plans WHERE id = ?').get(planId);
    if (!row) continue;
    let features;
    try {
      features = JSON.parse(row.features);
    } catch {
      features = [];
    }
    if (!Array.isArray(features)) continue;
    const merged = [...features];
    for (const addition of additions) if (!merged.includes(addition)) merged.push(addition);
    if (merged.length !== features.length) {
      db.prepare('UPDATE subscription_plans SET features = ? WHERE id = ?').run(JSON.stringify(merged), planId);
    }
  }

  // The status half of a digest.
  //
  // A catalogue change is an event with a timestamp, so `sent_at` is enough to say what has
  // already gone out. A provider outage is an event with a **day** — the status history is
  // one row per provider per day — so the digest needs to remember which day it last
  // reported, or it would send the same outage every morning.
  const digestColumns = db
    .prepare('PRAGMA table_info(alert_digests)')
    .all()
    .map((c) => c.name);
  for (const [column, definition] of [
    ['status_day', 'TEXT'],
    ['outage_count', 'INTEGER NOT NULL DEFAULT 0']
  ]) {
    if (!digestColumns.includes(column)) {
      db.exec(`ALTER TABLE alert_digests ADD COLUMN ${column} ${definition}`);
    }
  }
  // Which checkout interval a paid subscription bought. Rows created before this column existed
  // were all monthly, so the default is truthful for them. Without it the billing page could
  // only show "/month" even to someone who paid for a year.
  const subscriptionColumns = db
    .prepare('PRAGMA table_info(user_subscriptions)')
    .all()
    .map((c) => c.name);
  if (!subscriptionColumns.includes('billing_interval')) {
    db.exec(
      "ALTER TABLE user_subscriptions ADD COLUMN billing_interval TEXT NOT NULL DEFAULT 'monthly'"
    );
  }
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

  /** Tables added after a database was first created may not exist yet. */
  hasTable(name) {
    return Boolean(
      this.db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name)
    );
  }

  /** The one trial row, but only while it is still running. */
  getActiveTrial(userId) {
    if (!this.hasTable('pro_trials')) return null;
    const row = this.db.prepare('SELECT started_at, ends_at FROM pro_trials WHERE user_id = ?').get(userId);
    if (!row) return null;
    return Date.parse(row.ends_at) > this.now() ? row : null;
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

    // Every new account starts on the free plan.
    const subId = newId();
    this.db
      .prepare(
        `INSERT INTO user_subscriptions
           (id, user_id, plan_id, status, current_period_start, current_period_end, created_at, updated_at)
         VALUES (?, ?, 'free', 'active', ?, ?, ?, ?)`
      )
      .run(subId, id, now, new Date(Date.parse(now) + 365 * 24 * 60 * 60 * 1000).toISOString(), now, now);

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

  // ── account export and deletion ───────────────────────────────────────────

  /**
   * Everything the site holds about an account, as one object.
   *
   * ## What is left out, and why
   *
   * Three things are deliberately absent, and each omission is a decision rather than an
   * oversight:
   *
   * - **The password hash.** It is a credential, not information about the account. Handing
   *   it back would make the export a way to log in.
   * - **The session token hashes.** They *are* the session. An export that included them
   *   would let whoever received the file sign in as the account owner.
   * - **The one-time codes.** They are transient, they expire in minutes, and they are
   *   authentication artefacts rather than account data. What is left is a note saying so.
   *
   * Everything else is included: the profile, the session history as metadata, the alert
   * subscriptions, and the synced readings.
   */
  exportAccount(userId) {
    // `toUser` maps the row's snake_case columns onto the shape the API uses. Reading the
    // raw row here would export `display_name` under a `displayName` key that is silently
    // absent, and `created_at` as `createdAt: undefined` — an export that looks empty in
    // the places that matter.
    const user = toUser(this.findUserById(userId));
    if (!user) return null;

    const sessions = this.db
      .prepare(
        `SELECT created_at, expires_at, last_seen_at, user_agent
         FROM sessions WHERE user_id = ? ORDER BY created_at ASC`
      )
      .all(userId);

    const alerts = this.getAlertSubscriptions(userId);

    // Stacks, channels and trial may not exist in a database created before they were added.
    // The export asks the schema rather than assuming, so it still works on a fresh checkout.
    const hasTable = (name) =>
      Boolean(
        this.db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name)
      );
    const stackRows = hasTable('stacks')
      ? this.db.prepare('SELECT * FROM stacks WHERE user_id = ? ORDER BY created_at ASC').all(userId)
      : [];
    const channelRows = hasTable('alert_channels')
      ? this.db
          .prepare('SELECT kind, label, url_hint, created_at, last_sent_at FROM alert_channels WHERE user_id = ?')
          .all(userId)
      : [];
    const trialRow = hasTable('pro_trials')
      ? this.db.prepare('SELECT started_at, ends_at FROM pro_trials WHERE user_id = ?').get(userId)
      : null;
    const paymentRows = hasTable('billing_payments')
      ? this.db
          .prepare(
            `SELECT payment_id, order_id, plan_id, billing_interval, amount, currency, created_at
             FROM billing_payments WHERE user_id = ? ORDER BY created_at ASC`
          )
          .all(userId)
      : [];
    const runRows = hasTable('playground_runs')
      ? this.db
          .prepare('SELECT title, prompt, models, results, is_public, public_slug, created_at FROM playground_runs WHERE user_id = ? ORDER BY created_at ASC')
          .all(userId)
      : [];

    return {
      exportedAt: this.iso(),
      format: 'modelpulse-account-export/1',
      account: {
        id: user.id,
        email: user.email,
        displayName: user.displayName ?? null,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt ?? null,
        hasPassword: user.hasPassword
      },
      sessions: sessions.map((row) => ({
        createdAt: row.created_at,
        expiresAt: row.expires_at,
        lastSeenAt: row.last_seen_at,
        userAgent: row.user_agent ?? null
      })),
      alertSubscriptions: alerts.map((row) => ({
        modelId: row.model_id ?? null,
        alertType: row.alert_type,
        createdAt: row.created_at
      })),
      syncedReadings: this.getAllState(userId),
      stacks: stackRows.map((row) => ({
        name: row.name,
        isPublic: row.is_public === 1,
        publicSlug: row.public_slug ?? null,
        // A public stack is exported by its address, not by its internal id: the id is not
        // anything the owner ever sees, and the slug is the identifier they do see.
        models: (() => {
          try {
            return JSON.parse(row.models);
          } catch {
            return [];
          }
        })(),
        createdAt: row.created_at,
        updatedAt: row.updated_at
      })),
      alertChannels: channelRows.map((row) => ({
        kind: row.kind,
        label: row.label,
        // The URL itself is the credential and is never exported. The hint says which host it
        // posts to, which is enough to identify the channel without handing back the secret.
        hint: row.url_hint,
        createdAt: row.created_at,
        lastSentAt: row.last_sent_at ?? null
      })),
      trial: trialRow ? { startedAt: trialRow.started_at, endsAt: trialRow.ends_at } : null,
      billingPayments: paymentRows.map((row) => ({
        paymentId: row.payment_id,
        orderId: row.order_id,
        planId: row.plan_id,
        interval: row.billing_interval,
        amount: row.amount,
        currency: row.currency,
        createdAt: row.created_at
      })),
      playgroundRuns: runRows.map((row) => ({
        title: row.title,
        prompt: row.prompt,
        models: JSON.parse(row.models),
        results: JSON.parse(row.results),
        isPublic: row.is_public === 1,
        publicSlug: row.public_slug ?? null,
        createdAt: row.created_at
      })),
      notIncluded: [
        'The password hash — it is a credential, not account data.',
        'Session tokens — they are the session, so including them would let the recipient sign in.',
        'One-time sign-in codes — they expire in minutes and are authentication artefacts rather than account data.',
        'Alert channel URLs — the URL is the credential; the export names the channel and its host instead.'
      ]
    };
  }

  /**
   * Erase an account and everything that belongs to it.
   *
   * ## Why it is one transaction
   *
   * The rows live in the account tables and, when they exist, the stack and channel tables. A delete that removed the user first and then failed
   * halfway would leave the account's sessions, readings and alert subscriptions behind with
   * no owner to delete them. A transaction makes it all-or-nothing: either the account is
   * gone, or it is untouched.
   *
   * ## Why the one-time codes and signup tickets go too
   *
   * They are keyed by email, not by user id, so a user who signed in and also requested a
   * reset would leave a code behind. A delete that left it would mean the address is still
   * half-present in the database after the account was erased.
   */
  deleteAccount(userId, { email = null } = {}) {
    const user = this.findUserById(userId);
    if (!user) return { deleted: false, reason: 'no such account' };
    const address = email ?? user.email;

    this.db.exec('BEGIN');
    try {
      this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
      this.db.prepare('DELETE FROM user_kv WHERE owner_id = ?').run(userId);
      this.db.prepare('DELETE FROM alert_subscriptions WHERE user_id = ?').run(userId);
      this.db.prepare('DELETE FROM user_subscriptions WHERE user_id = ?').run(userId);
      this.db.prepare('DELETE FROM api_keys WHERE user_id = ?').run(userId);
      // The stack tables were added after the account store, so a database that predates them
      // must not make deletion fail. They are checked rather than assumed.
      const tableExists = (name) =>
        Boolean(
          this.db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name)
        );
      if (tableExists('stack_notifications') && tableExists('stacks')) {
        this.db
          .prepare(
            'DELETE FROM stack_notifications WHERE stack_id IN (SELECT id FROM stacks WHERE user_id = ?)'
          )
          .run(userId);
      }
      if (tableExists('stack_notifications') && tableExists('alert_channels')) {
        this.db
          .prepare(
            'DELETE FROM stack_notifications WHERE channel_id IN (SELECT id FROM alert_channels WHERE user_id = ?)'
          )
          .run(userId);
      }
      if (tableExists('stacks')) this.db.prepare('DELETE FROM stacks WHERE user_id = ?').run(userId);
      if (tableExists('alert_channels')) {
        this.db.prepare('DELETE FROM alert_channels WHERE user_id = ?').run(userId);
      }
      if (tableExists('pro_trials')) this.db.prepare('DELETE FROM pro_trials WHERE user_id = ?').run(userId);
      if (tableExists('billing_refunds')) {
        this.db.prepare('DELETE FROM billing_refunds WHERE user_id = ?').run(userId);
      }
      if (tableExists('billing_dunning_events')) {
        this.db.prepare('DELETE FROM billing_dunning_events WHERE user_id = ?').run(userId);
      }
      if (tableExists('billing_payments')) {
        this.db.prepare('DELETE FROM billing_payments WHERE user_id = ?').run(userId);
      }
      if (tableExists('playground_runs')) {
        this.db.prepare('DELETE FROM playground_runs WHERE user_id = ?').run(userId);
      }
      this.db.prepare('DELETE FROM otp_codes WHERE email = ?').run(address);
      this.db.prepare('DELETE FROM signup_tickets WHERE email = ?').run(address);
      this.db.prepare('DELETE FROM users WHERE id = ?').run(userId);
      this.db.exec('COMMIT');
      return { deleted: true, email: address };
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  // ── alert subscriptions ───────────────────────────────────────────────────

  subscribeAlert(userId, { modelId, alertType = 'all' }) {
    const id = newId();
    this.db
      .prepare(
        `INSERT INTO alert_subscriptions (id, user_id, model_id, alert_type, created_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (user_id, model_id, alert_type) DO NOTHING`
      )
      .run(id, userId, modelId ?? null, alertType, this.iso());
    return { ok: true };
  }

  unsubscribeAlert(userId, { modelId, alertType = 'all' }) {
    this.db
      .prepare(
        `DELETE FROM alert_subscriptions WHERE user_id = ? AND model_id IS ? AND alert_type = ?`
      )
      .run(userId, modelId ?? null, alertType);
    return { ok: true };
  }

  getAlertSubscriptions(userId) {
    return this.db
      .prepare('SELECT model_id, alert_type, created_at FROM alert_subscriptions WHERE user_id = ?')
      .all(userId);
  }

  getSubscribersForModel(modelId) {
    return this.db
      .prepare(
        `SELECT user_id FROM alert_subscriptions
         WHERE model_id = ? OR model_id IS NULL`
      )
      .all(modelId)
      .map((r) => r.user_id);
  }

  recordDigest({ recipientCount = 0, entryCount = 0, statusDay = null, outageCount = 0 }) {
    const id = newId();
    this.db
      .prepare(
        `INSERT INTO alert_digests (id, sent_at, recipient_count, entry_count, status_day, outage_count)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, this.iso(), recipientCount, entryCount, statusDay, outageCount);
    return { id };
  }

  lastDigestSentAt() {
    const row = this.db.prepare('SELECT sent_at FROM alert_digests ORDER BY sent_at DESC LIMIT 1').get();
    return row ? row.sent_at : null;
  }

  /**
   * The last day of provider status this digest reported.
   *
   * Null when no status has been reported yet, which means every recorded day is new.
   */
  lastStatusDigestDay() {
    const row = this.db
      .prepare('SELECT MAX(status_day) AS day FROM alert_digests WHERE status_day IS NOT NULL')
      .get();
    return row?.day ?? null;
  }

  // ── SaaS subscriptions ──────────────────────────────────────────────────

  /** All subscription plans, free and paid, with their entitlements. */
  getSubscriptionPlans() {
    return this.db
      .prepare(
        `SELECT id, name, description, price_monthly_inr, price_yearly_inr, currency,
                features, history_days, data_api_access, export_access, pro_alerts, created_at
         FROM subscription_plans
         ORDER BY price_monthly_inr ASC`
      )
      .all();
  }

  /**
   * The calling user's current subscription, joined with its plan.
   * Returns null when there is no subscription row (should not happen after seeding).
   */
  getUserSubscription(userId) {
    const row = this.db
      .prepare(
        `SELECT us.id, us.user_id, us.plan_id, us.status, us.stripe_customer_id,
                us.stripe_subscription_id, us.current_period_start, us.current_period_end,
                us.cancel_at_period_end, us.billing_interval, us.created_at, us.updated_at,
                sp.name AS plan_name, sp.description AS plan_description,
                sp.price_monthly_inr, sp.price_yearly_inr, sp.currency, sp.features,
                sp.history_days, sp.data_api_access, sp.export_access, sp.pro_alerts
         FROM user_subscriptions us
         JOIN subscription_plans sp ON us.plan_id = sp.id
         WHERE us.user_id = ?`
      )
      .get(userId);
    if (!row) return null;
    return { ...row, active: this.isSubscriptionActive(row) };
  }

  /**
   * Is this subscription a paid plan that still grants its entitlements right now?
   *
   * The date is the whole point. Checkout creates a one-time order for one month or one year;
   * nothing renews it, so a row whose `current_period_end` has passed is expired even though
   * its stored `status` is still `active` and no billing worker ever came along to change it.
   * Every entitlement check reads this, so a paid plan cannot silently become a lifetime plan.
   */
  isSubscriptionActive(sub) {
    if (!sub || sub.plan_id === 'free') return false;
    if (sub.status !== 'active') return false;
    const end = Date.parse(sub.current_period_end);
    return Number.isFinite(end) && end > this.now();
  }

  /**
   * Create or update a user's subscription. Called by checkout activation and the cancellation
   * routes. `periodStart` and `periodEnd` are ISO strings.
   */
  setUserSubscription({
    userId,
    planId = 'free',
    status = 'active',
    stripeCustomerId = null,
    stripeSubscriptionId = null,
    periodStart,
    periodEnd,
    cancelAtPeriodEnd = 0,
    billingInterval = 'monthly'
  }) {
    const interval = billingInterval === 'yearly' ? 'yearly' : 'monthly';
    const existing = this.db
      .prepare('SELECT id FROM user_subscriptions WHERE user_id = ?')
      .get(userId);
    const now = this.iso();

    if (existing) {
      this.db
        .prepare(
          `UPDATE user_subscriptions
             SET plan_id = ?, status = ?, stripe_customer_id = COALESCE(?, stripe_customer_id),
                 stripe_subscription_id = COALESCE(?, stripe_subscription_id),
                 current_period_start = ?, current_period_end = ?,
                 cancel_at_period_end = ?, billing_interval = ?, updated_at = ?
           WHERE user_id = ?`
        )
        .run(
          planId, status, stripeCustomerId, stripeSubscriptionId,
          periodStart, periodEnd, cancelAtPeriodEnd, interval, now, userId
        );
    } else {
      const id = newId();
      this.db
        .prepare(
          `INSERT INTO user_subscriptions
             (id, user_id, plan_id, status, stripe_customer_id, stripe_subscription_id,
              current_period_start, current_period_end, cancel_at_period_end, billing_interval,
              created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          id, userId, planId, status, stripeCustomerId, stripeSubscriptionId,
          periodStart, periodEnd, cancelAtPeriodEnd, interval, now, now
        );
    }
    return this.getUserSubscription(userId);
  }

  /**
   * Apply one successful payment, exactly once.
   *
   * `paymentId` is Razorpay's payment id and the primary key of `billing_payments`. A duplicate
   * delivery (webhook retry, or the browser callback after the webhook already landed) inserts
   * nothing and returns `{ activated: false, duplicate: true }`, so the period is never extended
   * twice for one payment. A new payment while Pro is still active extends from the current
   * period end rather than discarding the days the customer already paid for.
   */
  activatePaidPlan({
    userId,
    planId,
    interval = 'monthly',
    paymentId,
    orderId,
    amount,
    currency = 'INR',
    periodStart,
    periodEnd
  }) {
    if (!paymentId || !orderId) throw new AuthError('bad_payment', 'Missing payment identifiers.', 400);
    const billingInterval = interval === 'yearly' ? 'yearly' : 'monthly';
    const nowMs = this.now();
    this.db.exec('BEGIN IMMEDIATE');
    let duplicate = false;
    try {
      const inserted = this.db
        .prepare(
          `INSERT OR IGNORE INTO billing_payments
             (payment_id, order_id, user_id, plan_id, billing_interval, amount, currency, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(paymentId, orderId, userId, planId, billingInterval, amount, currency, this.iso(nowMs));
      if (inserted.changes === 0) {
        duplicate = true;
      } else {
        const existing = this.getUserSubscription(userId);
        const existingActive = this.isSubscriptionActive(existing);
        const startMs = existingActive
          ? Math.max(Date.parse(existing.current_period_end), nowMs)
          : nowMs;
        const endMs = Date.parse(periodEnd) || addBillingPeriod(startMs, billingInterval);
        this.setUserSubscription({
          userId,
          planId,
          status: 'active',
          periodStart: periodStart ?? this.iso(startMs),
          periodEnd: this.iso(endMs),
          cancelAtPeriodEnd: 0,
          billingInterval
        });
      }
      this.db.exec('COMMIT');
    } catch (err) {
      try {
        this.db.exec('ROLLBACK');
      } catch {
        // Transaction already closed.
      }
      throw err;
    }
    return {
      activated: !duplicate,
      duplicate,
      subscription: this.getUserSubscription(userId)
    };
  }

  /** A user's settled payments, newest first, for the billing page receipt list. */
  listBillingPayments(userId) {
    return this.db
      .prepare(
        `SELECT payment_id, order_id, plan_id, billing_interval, amount, currency, created_at
         FROM billing_payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`
      )
      .all(userId);
  }

  /** Cancel a subscription at the end of the current period. */
  cancelSubscriptionAtPeriodEnd(userId) {
    this.db
      .prepare(`UPDATE user_subscriptions SET cancel_at_period_end = 1, updated_at = ? WHERE user_id = ?`)
      .run(this.iso(), userId);
    return this.getUserSubscription(userId);
  }

  /** Undo a scheduled cancellation: the plan keeps running to its already-paid end date. */
  resumeSubscription(userId) {
    this.db
      .prepare(`UPDATE user_subscriptions SET cancel_at_period_end = 0, updated_at = ? WHERE user_id = ?`)
      .run(this.iso(), userId);
    return this.getUserSubscription(userId);
  }

  // ── billing operations (refunds, settlements, renewal notices) ──────────

  /** One settled payment by Razorpay's payment id, or null. */
  getBillingPayment(paymentId) {
    return (
      this.db
        .prepare(
          `SELECT payment_id, order_id, user_id, plan_id, billing_interval, amount, currency, created_at
           FROM billing_payments WHERE payment_id = ?`
        )
        .get(String(paymentId ?? '')) ?? null
    );
  }

  /** Every settled payment, oldest first, for reconciliation. */
  listAllBillingPayments() {
    return this.db
      .prepare(
        `SELECT payment_id, order_id, user_id, plan_id, billing_interval, amount, currency, created_at
         FROM billing_payments ORDER BY created_at ASC`
      )
      .all();
  }

  /** Total refunded so far against one payment, in paise. Failed refunds do not count. */
  refundedTotal(paymentId) {
    const row = this.db
      .prepare(
        `SELECT COALESCE(SUM(amount), 0) AS total FROM billing_refunds
         WHERE payment_id = ? AND status != 'failed'`
      )
      .get(String(paymentId ?? ''));
    return Number(row?.total ?? 0);
  }

  /**
   * Record a provider refund once. The refund id is Razorpay's, so a duplicate delivery returns
   * the existing row instead of creating a second refund.
   */
  recordRefund({
    refundId,
    paymentId,
    userId,
    amount,
    currency = 'INR',
    reason = '',
    status = 'created',
    actor = ''
  }) {
    if (!refundId || !paymentId || !userId) {
      throw new AuthError('bad_refund', 'Missing refund identifiers.', 400);
    }
    const now = this.iso();
    const inserted = this.db
      .prepare(
        `INSERT OR IGNORE INTO billing_refunds
           (refund_id, payment_id, user_id, amount, currency, reason, status, actor, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(refundId, paymentId, userId, amount, currency, reason, status, actor, now, now);
    return {
      refund: this.db.prepare('SELECT * FROM billing_refunds WHERE refund_id = ?').get(refundId),
      duplicate: inserted.changes === 0
    };
  }

  /** Apply a provider refund lifecycle event to an already-recorded refund. */
  updateRefundStatus(refundId, status) {
    const changed = this.db
      .prepare('UPDATE billing_refunds SET status = ?, updated_at = ? WHERE refund_id = ?')
      .run(String(status ?? ''), this.iso(), String(refundId ?? ''));
    return {
      updated: changed.changes > 0,
      refund: this.db.prepare('SELECT * FROM billing_refunds WHERE refund_id = ?').get(String(refundId ?? '')) ?? null
    };
  }

  /** Refunds, oldest first; pass a user id for one account's history. */
  listRefunds(userId = null) {
    if (userId) {
      return this.db
        .prepare('SELECT * FROM billing_refunds WHERE user_id = ? ORDER BY created_at ASC')
        .all(userId);
    }
    return this.db.prepare('SELECT * FROM billing_refunds ORDER BY created_at ASC').all();
  }

  /** Put a user back on the free plan immediately (used when a payment is fully refunded). */
  revokePaidPlan(userId, { at = null } = {}) {
    const nowIso = at ? new Date(at).toISOString() : this.iso();
    this.setUserSubscription({
      userId,
      planId: 'free',
      status: 'active',
      periodStart: nowIso,
      periodEnd: nowIso,
      cancelAtPeriodEnd: 0,
      billingInterval: 'monthly'
    });
    return this.getUserSubscription(userId);
  }

  /** Import one settlement line. Returns whether it was new. */
  recordSettlement(row) {
    const settlementKey = String(row.settlement_key ?? '');
    const paymentId = String(row.payment_id ?? '');
    const type = String(row.type ?? 'payment');
    if (!settlementKey || !paymentId) {
      throw new AuthError('bad_settlement', 'Missing settlement identifiers.', 400);
    }
    const inserted = this.db
      .prepare(
        `INSERT OR IGNORE INTO billing_settlements
           (settlement_key, payment_id, order_id, refund_id, type, amount, fee, tax, net_amount,
            currency, settled_at, utr, imported_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        settlementKey,
        paymentId,
        String(row.order_id ?? ''),
        String(row.refund_id ?? ''),
        type,
        Number(row.amount ?? 0),
        Number(row.fee ?? 0),
        Number(row.tax ?? 0),
        Number(row.net_amount ?? 0),
        String(row.currency ?? 'INR'),
        String(row.settled_at ?? ''),
        String(row.utr ?? ''),
        this.iso()
      );
    return { inserted: inserted.changes > 0 };
  }

  /** Every imported settlement line, oldest first. */
  listSettlements() {
    return this.db
      .prepare('SELECT * FROM billing_settlements ORDER BY settled_at ASC, settlement_key ASC, payment_id ASC')
      .all();
  }

  /** Paid subscriptions with their account email, for renewal/dunning notices. */
  listPaidSubscriptions() {
    return this.db
      .prepare(
        `SELECT us.user_id, us.plan_id, us.status, us.current_period_start, us.current_period_end,
                us.cancel_at_period_end, us.billing_interval, u.email
         FROM user_subscriptions us
         JOIN users u ON u.id = us.user_id
         WHERE us.plan_id != 'free' AND us.status = 'active'
         ORDER BY us.current_period_end ASC`
      )
      .all();
  }

  /** Record a dunning notice once per (user, period_end, stage). */
  recordDunningEvent({ userId, periodEnd, stage, channel = 'email', sentAt = null }) {
    const inserted = this.db
      .prepare(
        `INSERT OR IGNORE INTO billing_dunning_events (user_id, period_end, stage, channel, sent_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(userId, String(periodEnd), String(stage), channel, sentAt ?? this.iso());
    return { recorded: inserted.changes > 0 };
  }

  /** Every renewal/dunning notice recorded so far. */
  listDunningEvents() {
    return this.db.prepare('SELECT * FROM billing_dunning_events ORDER BY sent_at ASC, id ASC').all();
  }

  // ── API keys ────────────────────────────────────────────────────────────

  /**
   * Create a new API key for a user. Returns the plaintext key exactly once — it is never
   * stored again, so the caller must copy it now.
   */
  createApiKey({ userId, name, expiresAt = null }) {
    const id = newId();
    const fullKey = `mp_${randomBytes(24).toString('base64url')}`;
    const keyPrefix = fullKey.slice(0, 8);
    const keyHash = hashToken(fullKey);
    const now = this.iso();

    this.db
      .prepare(
        `INSERT INTO api_keys
           (id, user_id, name, key_prefix, key_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, userId, name, keyPrefix, keyHash, expiresAt, now);

    return {
      id,
      key: fullKey,        // shown once, never stored again
      keyPrefix,
      name,
      createdAt: now,
      expiresAt
    };
  }

  /** List a user's API keys, without the secret hashes. Revoked keys are hidden. */
  listApiKeys(userId) {
    return this.db
      .prepare(
        `SELECT id, name, key_prefix AS keyPrefix, last_used_at, expires_at, created_at, revoked_at
         FROM api_keys
         WHERE user_id = ? AND revoked_at IS NULL
         ORDER BY created_at DESC`
      )
      .all(userId);
  }

  /** Revoke (soft-delete) an API key. */
  revokeApiKey({ userId, keyId }) {
    const result = this.db
      .prepare(`UPDATE api_keys SET revoked_at = ? WHERE id = ? AND user_id = ?`)
      .run(this.iso(), keyId, userId);
    return result.changes > 0;
  }

  /**
   * Resolve an API key hash to its user. Returns null when the key is missing, revoked,
   * or expired. Touches `last_used_at` on success.
   */
  resolveApiKey(keyHash) {
    const row = this.db
      .prepare(
        `SELECT ak.id, ak.user_id, ak.revoked_at, ak.expires_at, u.id AS resolved_user_id
         FROM api_keys ak
         JOIN users u ON ak.user_id = u.id
         WHERE ak.key_hash = ?`
      )
      .get(keyHash);

    if (!row) return null;
    if (row.revoked_at !== null) return null;
    if (row.expires_at !== null && Date.parse(row.expires_at) <= this.now()) return null;

    this.db
      .prepare(`UPDATE api_keys SET last_used_at = ? WHERE id = ?`)
      .run(this.iso(), row.id);

    return { userId: row.user_id, user: this.findUserById(row.user_id) };
  }

  // ── feature gating ──────────────────────────────────────────────────────

  /**
   * The plan a user is on, or the free plan when nothing is found.
   */
  getUserPlan(userId) {
    const sub = this.getUserSubscription(userId);
    const paidActive = this.isSubscriptionActive(sub);

    // A trial is an entitlement window, not a subscription row. It must lift every Pro gate,
    // not only the stack gates: the data API, exports, history depth and alert cap all read
    // this method, and a trial that unlocked only saved stacks would be a false promise on the
    // billing page. An expired paid plan falls back to Free (or to an active trial, if one is
    // somehow running), never to the stored Pro row.
    const trial = !paidActive ? this.getActiveTrial(userId) : null;
    if (trial) {
      const pro = this.db.prepare("SELECT * FROM subscription_plans WHERE id = 'pro'").get();
      return {
        ...pro,
        id: sub?.id ?? pro.id,
        plan_id: sub?.plan_id ?? 'free',
        status: sub?.status ?? 'active',
        subscription: sub ?? null,
        trialActive: true,
        trialEndsAt: trial.ends_at
      };
    }
    if (paidActive) {
      return { ...sub, subscription: sub };
    }
    const free = this.db.prepare("SELECT * FROM subscription_plans WHERE id = 'free'").get();
    return {
      ...free,
      id: sub?.id ?? free.id,
      plan_id: 'free',
      status: sub?.status ?? 'active',
      subscription: sub ?? null
    };
  }

  /** Can this user call the data API endpoints? */
  canAccessDataApi(userId) {
    const plan = this.getUserPlan(userId);
    return Boolean(plan.data_api_access);
  }

  /** Can this user request CSV/JSON exports? */
  canExportData(userId) {
    const plan = this.getUserPlan(userId);
    return Boolean(plan.export_access);
  }

  /** How many days of status history this user may see. */
  getHistoryDays(userId) {
    const plan = this.getUserPlan(userId);
    return plan.history_days ?? 30;
  }

  /** Can this user receive priority (pro) alerts? */
  canUseProAlerts(userId) {
    const plan = this.getUserPlan(userId);
    return Boolean(plan.pro_alerts);
  }
}

export function assertStateKey(key) {
  if (!STATE_KEYS.has(key)) {
    throw new AuthError('unknown_state_key', `Unknown state key: ${key}`, 400);
  }
  return key;
}

export { toUser };
