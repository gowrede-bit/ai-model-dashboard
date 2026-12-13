/**
 * Alert channels: the Slack webhook, Discord webhook or generic HTTPS endpoint a stack reports to.
 *
 * ## Secrets
 *
 * A webhook URL *is* the credential: anyone holding the Slack URL can post to the channel. It is
 * encrypted at rest with AES-256-GCM under a key derived from the account service's existing
 * pepper, so the SQLite file does not contain a working webhook in plain text. It is decrypted
 * only when a delivery is made.
 *
 * ## Where it may post
 *
 * HTTPS only, and never to a private address. An alert channel is a URL supplied by an account
 * holder and fetched by the server, which is the exact shape of a server-side request forgery
 * bug. Hostnames are resolved before delivery and every answer must be public; redirects are
 * refused rather than followed, so a public URL cannot bounce the server into the metadata
 * service.
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { lookup } from 'node:dns/promises';

import { StackError } from './stacks.mjs';

export const CHANNEL_KINDS = ['slack', 'discord', 'webhook'];

const MAX_URL_LENGTH = 2048;

function keyFor(pepper) {
  if (typeof pepper !== 'string' || pepper.length < 8) {
    throw new Error('Alert channel encryption requires the account pepper.');
  }
  return scryptSync(pepper, 'modelpulse/alert-channel/v1', 32);
}

export function encryptSecret(value, pepper) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFor(pepper), iv);
  const ciphertext = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ['v1', iv.toString('base64url'), tag.toString('base64url'), ciphertext.toString('base64url')].join(':');
}

export function decryptSecret(payload, pepper) {
  const [version, iv, tag, ciphertext] = String(payload ?? '').split(':');
  if (version !== 'v1' || !iv || !tag || !ciphertext) {
    throw new Error('Unrecognised alert channel secret.');
  }
  const decipher = createDecipheriv('aes-256-gcm', keyFor(pepper), Buffer.from(iv, 'base64url'));
  decipher.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64url')),
    decipher.final()
  ]).toString('utf8');
}

function isPrivateIpv4(address) {
  const parts = address.split('.').map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return true;
  }
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

function isPrivateIpv6(address) {
  const value = address.toLowerCase().split('%')[0];
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(value);
  if (mapped) return isPrivateIpv4(mapped[1]);
  return (
    value === '::' ||
    value === '::1' ||
    value.startsWith('fc') ||
    value.startsWith('fd') ||
    value.startsWith('fe8') ||
    value.startsWith('fe9') ||
    value.startsWith('fea') ||
    value.startsWith('feb')
  );
}

export function isPrivateAddress(address) {
  return address.includes(':') ? isPrivateIpv6(address) : isPrivateIpv4(address);
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata',
  'metadata.google.internal',
  'host.docker.internal',
  'gateway.docker.internal',
  'kubernetes.default',
  'instance-data'
]);

/**
 * Check a webhook URL before it is stored.
 *
 * `resolve` is injectable so tests do not depend on DNS. In production it is `dns.lookup`.
 */
export async function assertSafeChannelUrl(value, { resolve = lookup } = {}) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (raw === '') throw new StackError('channel_url_required', 'A channel needs a URL.');
  if (raw.length > MAX_URL_LENGTH) throw new StackError('channel_url_too_long', 'That URL is too long.');

  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new StackError('channel_url_invalid', 'That is not a valid URL.');
  }
  if (url.protocol !== 'https:') {
    throw new StackError('channel_url_insecure', 'A channel URL must use HTTPS.');
  }
  if (url.username || url.password) {
    throw new StackError('channel_url_credentials', 'Remove the username and password from the URL.');
  }
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (hostname === '' || BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost') || hostname.endsWith('.internal')) {
    throw new StackError('channel_url_blocked', 'That host is not reachable from this service.');
  }

  const literal = hostname.startsWith('::') || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname);
  let addresses;
  if (literal) {
    addresses = [hostname];
  } else {
    try {
      addresses = (await resolve(hostname, { all: true })).map((entry) => entry.address);
    } catch {
      throw new StackError('channel_url_unresolved', 'That host could not be resolved.');
    }
  }
  if (addresses.length === 0) {
    throw new StackError('channel_url_unresolved', 'That host could not be resolved.');
  }
  if (addresses.some(isPrivateAddress)) {
    throw new StackError('channel_url_blocked', 'That host resolves to a private address.');
  }
  return { url: url.toString(), hint: `${url.protocol}//${url.host}/…` };
}

function payloadFor(kind, message) {
  if (kind === 'slack') return { text: message.text };
  if (kind === 'discord') return { content: message.text };
  return {
    source: 'modelpulse',
    text: message.text,
    stack: message.stack ?? null,
    url: message.url ?? null,
    generatedAt: message.generatedAt ?? new Date().toISOString()
  };
}

/**
 * Post one message. Returns a result rather than throwing, because a failed channel must not stop
 * the next channel, and the stored `last_error` is more useful than a stack trace in a cron log.
 */
export async function deliverToChannel({ kind, url, message, fetchImpl = fetch, timeoutMs = 10_000 }) {
  try {
    // Re-check the destination at delivery time. Validation at creation cannot see a DNS record
    // that changed afterwards; a host that now resolves privately must not be posted to.
    await assertSafeChannelUrl(url);
    const payload = payloadFor(kind, message);
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'ModelPulse/1.0 (+https://aimodeldashboard.com)'
      },
      body: JSON.stringify(payload),
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      return {
        ok: false,
        status: response.status,
        error: `The endpoint answered ${response.status}${body ? `: ${body.slice(0, 160)}` : ''}`
      };
    }
    return { ok: true, status: response.status };
  } catch (err) {
    return { ok: false, status: 0, error: err instanceof Error ? err.message : String(err) };
  }
}

export function createChannelSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS alert_channels (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL,
      kind          TEXT NOT NULL,
      label         TEXT NOT NULL,
      secret_enc    TEXT NOT NULL,
      url_hint      TEXT NOT NULL,
      created_at    TEXT NOT NULL,
      last_sent_at  TEXT,
      last_error    TEXT,
      failures      INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_channels_user ON alert_channels(user_id);

    CREATE TABLE IF NOT EXISTS stack_notifications (
      id         TEXT PRIMARY KEY,
      stack_id   TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      signature  TEXT NOT NULL,
      sent_at    TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_stack ON stack_notifications(stack_id, sent_at DESC);
  `);
}

export function createChannelStore(db, { pepper, now = () => Date.now() } = {}) {
  if (!pepper) throw new Error('createChannelStore requires the account pepper.');
  createChannelSchema(db);
  const iso = (ms = now()) => new Date(ms).toISOString();

  function toChannel(row) {
    if (!row) return null;
    return {
      id: row.id,
      kind: row.kind,
      label: row.label,
      hint: row.url_hint,
      createdAt: row.created_at,
      lastSentAt: row.last_sent_at,
      lastError: row.last_error,
      failures: row.failures
    };
  }

  function listChannels(userId) {
    return db
      .prepare('SELECT * FROM alert_channels WHERE user_id = ? ORDER BY created_at ASC')
      .all(userId)
      .map(toChannel);
  }

  function countChannels(userId) {
    return db.prepare('SELECT COUNT(*) AS n FROM alert_channels WHERE user_id = ?').get(userId).n;
  }

  async function createChannel(userId, { kind, label, url } = {}) {
    if (!CHANNEL_KINDS.includes(kind)) {
      throw new StackError('channel_kind_invalid', 'Choose Slack, Discord or a webhook.');
    }
    const safe = await assertSafeChannelUrl(url);
    const id = `ch_${randomBytes(12).toString('base64url')}`;
    const cleanLabel =
      typeof label === 'string' && label.trim() !== ''
        ? label.trim().slice(0, 60)
        : kind === 'slack'
          ? 'Slack'
          : kind === 'discord'
            ? 'Discord'
            : 'Webhook';
    db.prepare(
      `INSERT INTO alert_channels
         (id, user_id, kind, label, secret_enc, url_hint, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, userId, kind, cleanLabel, encryptSecret(safe.url, pepper), safe.hint, iso());
    return toChannel(db.prepare('SELECT * FROM alert_channels WHERE id = ?').get(id));
  }

  function getChannel(userId, id) {
    return db.prepare('SELECT * FROM alert_channels WHERE user_id = ? AND id = ?').get(userId, id);
  }

  function deleteChannel(userId, id) {
    const removed = db.prepare('DELETE FROM alert_channels WHERE user_id = ? AND id = ?').run(userId, id).changes > 0;
    if (removed) db.prepare('DELETE FROM stack_notifications WHERE channel_id = ?').run(id);
    return removed;
  }

  function secretFor(row) {
    return decryptSecret(row.secret_enc, pepper);
  }

  function markDelivery(channelId, { ok, error = null } = {}) {
    if (ok) {
      db.prepare(
        'UPDATE alert_channels SET last_sent_at = ?, last_error = NULL, failures = 0 WHERE id = ?'
      ).run(iso(), channelId);
    } else {
      db.prepare(
        'UPDATE alert_channels SET last_error = ?, failures = failures + 1 WHERE id = ?'
      ).run(String(error ?? 'Delivery failed').slice(0, 300), channelId);
    }
  }

  /** One channel per account, for the digest script, without exposing the secrets. */
  function channelsForUser(userId) {
    return db
      .prepare('SELECT * FROM alert_channels WHERE user_id = ? ORDER BY created_at ASC')
      .all(userId)
      .map((row) => ({ ...toChannel(row), url: secretFor(row) }));
  }

  function lastNotification(stackId, channelId) {
    return db
      .prepare(
        'SELECT * FROM stack_notifications WHERE stack_id = ? AND channel_id = ? ORDER BY sent_at DESC LIMIT 1'
      )
      .get(stackId, channelId);
  }

  function recordNotification({ stackId, channelId, signature }) {
    // The record exists to suppress duplicate alerts, not to be a permanent log. Six months is
    // longer than any alert suppression needs and short enough to keep the table bounded.
    db.prepare('DELETE FROM stack_notifications WHERE sent_at < ?').run(
      new Date(now() - 180 * 24 * 60 * 60 * 1000).toISOString()
    );
    db.prepare(
      'INSERT INTO stack_notifications (id, stack_id, channel_id, signature, sent_at) VALUES (?, ?, ?, ?, ?)'
    ).run(`sn_${randomBytes(12).toString('base64url')}`, stackId, channelId, signature, iso());
  }

  /** Users that have at least one channel. Used by the digest job, never by a request. */
  function usersWithChannels() {
    return db
      .prepare('SELECT DISTINCT user_id FROM alert_channels ORDER BY user_id')
      .all()
      .map((row) => row.user_id);
  }

  return {
    listChannels,
    countChannels,
    createChannel,
    getChannel,
    deleteChannel,
    markDelivery,
    channelsForUser,
    lastNotification,
    recordNotification,
    usersWithChannels
  };
}