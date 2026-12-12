/**
 * Which Google credential an rclone remote is using.
 *
 * ## Why this is a module and not a string comparison
 *
 * rclone's Google Drive backend works with two kinds of credential:
 *
 * - **the shared client id** — rclone's own OAuth application, used when a remote has no
 *   `client_id` of its own. It is retiring during 2026, and rclone prints a NOTICE about it on
 *   every single command. A NOTICE in a log nobody reads is not a deadline anyone will meet.
 * - **the owner's own client id** — a desktop OAuth client the owner created in Google Cloud
 *   Console, with the secret and a fresh token beside it.
 *
 * So the question "is the offsite copy still riding on the shared client?" has to be answerable
 * from the site's own evidence, on demand, without reading a log. This module reads the config
 * and answers it.
 *
 * ## What it never prints
 *
 * The client secret and the OAuth token are secrets. The client id is not a secret, but a
 * fragment of it is still a fragment, so the fingerprint is the **last four characters** — enough
 * to tell two clients apart in a log, not enough to be useful to anyone else. The secret and the
 * token are never read into the result at all.
 */

/**
 * How a remote's credential is set up.
 *
 * @typedef {'own' | 'shared' | 'service-account' | 'unknown'} RcloneClientMode
 */

/**
 * Parse an rclone config into its sections.
 *
 * rclone's config is INI: `[remote]` headers, then `key = value` lines, with `#` comments.
 * This parser reads what it needs and nothing else.
 *
 * @param {string} text
 * @returns {Map<string, Map<string, string>>}
 */
export function parseRcloneConfig(text) {
  const sections = new Map();
  let current = null;
  for (const rawLine of String(text ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#') || line.startsWith(';')) continue;
    const header = line.match(/^\[([^\]]+)\]$/);
    if (header) {
      current = header[1].trim();
      if (!sections.has(current)) sections.set(current, new Map());
      continue;
    }
    const pair = line.match(/^([^=]+?)\s*=\s*(.*)$/);
    if (!pair || !current) continue;
    sections.get(current).set(pair[1].trim().toLowerCase(), pair[2].trim());
  }
  return sections;
}

/**
 * The credential state of one remote.
 *
 * `own` means the config names a client id — the owner's own desktop client. `shared` means the
 * remote has none, so rclone falls back to its shared application. `unknown` means the config
 * could not be read or the remote is not in it, which is a different state from "shared": one is
 * a dated risk, the other is a missing remote.
 *
 * @param {string} configText
 * @param {string} remoteName
 * @returns {{mode: RcloneClientMode, hasClientId: boolean, hasClientSecret: boolean, fingerprint: string | null, scope: string | null}}
 */
export function rcloneClientState(configText, remoteName) {
  const sections = parseRcloneConfig(configText);
  const section = sections.get(remoteName);
  if (!section) {
    return {
      mode: 'unknown',
      hasClientId: false,
      hasClientSecret: false,
      fingerprint: null,
      scope: null
    };
  }
  const clientId = section.get('client_id') ?? '';
  const clientSecret = section.get('client_secret') ?? '';
  const hasClientId = clientId !== '';
  const hasClientSecret = clientSecret !== '';
  // A service account is a third kind of credential, and it is the one that does not expire:
  // no OAuth consent screen, no test users, no refresh token to lose. When the remote names a
  // service-account file, that is what it authenticates with — and the shared client is not
  // involved at all.
  const serviceAccountFile = section.get('service_account_file') ?? '';
  return {
    mode: hasClientId ? 'own' : serviceAccountFile !== '' ? 'service-account' : 'shared',
    hasClientId,
    hasClientSecret,
    serviceAccountFile: serviceAccountFile !== '' ? serviceAccountFile : null,
    fingerprint: hasClientId ? clientId.slice(-4) : null,
    scope: section.get('scope') ?? null
  };
}

/**
 * The sentence the site shows when the shared client is still in use.
 *
 * It states the fact and the date, because that is what the owner has to act on.
 */
export const SHARED_CLIENT_WARNING =
  'the offsite remote still uses rclone’s shared Google client id, which is being retired ' +
  'during 2026 — replace it with your own desktop client before 2026-12-31 ' +
  '(scripts/GOOGLE-DRIVE-OFFSITE.md)';

/** The sentence the site shows when the owner’s own client is in place. */
export const OWN_CLIENT_OK =
  'the offsite remote uses the owner’s own Google client id, so the copy does not depend on ' +
  'rclone’s shared application';
