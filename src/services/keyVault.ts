import type { ProviderId } from '../types/model';
import type { UserApiKeys } from './apiProber';
import {
  API_KEYS_STORAGE_KEY,
  KEY_STORAGE_MODE_KEY,
  getKeyStorageMode,
  getUserApiKeys,
  hasStoredKeyStorageMode,
  saveUserApiKeys,
  setKeyStorageMode
} from './apiProber';

/**
 * Client for the machine key vault.
 *
 * A key typed into `localStorage` belongs to one browser. That is fine until you open the app in
 * a second browser on the same laptop and it has no keys at all — the same credential entered
 * again, once per browser. The vault (`server/keyVault.mjs`, reached over the local measurement
 * service) is the one store every browser on this machine already shares.
 *
 * A key saved once is therefore present everywhere — including in a browser that is *already
 * open*, which is `watchMachineKeys` below rather than a page reload. Adoption alone only ran at
 * boot, and "it works once you reload" is not what anyone means by automatic.
 *
 * Like every other call to that service, this **degrades to `null`** rather than throwing. Opened
 * as a static build, inside a webview, or on a machine where the service was never started, the
 * app keeps working exactly as it did before: browser storage only.
 */

/** Short: the vault is on `127.0.0.1`, so a slow answer means the service is not really there. */
const VAULT_TIMEOUT_MS = 4000;

/**
 * How often an open page asks whether the vault moved.
 *
 * The question is a fingerprint over loopback — a few dozen bytes — so this is cheap, and the
 * alternative is worse than it looks: without it, "every browser has the keys" quietly means
 * "every browser has the keys after you reload it". Five seconds is short enough that saving a key
 * in one browser and switching to another feels immediate, and long enough that the poll is not
 * the busiest thing this app does.
 */
const VAULT_POLL_MS = 5000;

/** Keep only entries shaped like a provider key, so a bad payload cannot poison the store. */
function normaliseKeys(raw: unknown): UserApiKeys {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};

  const keys: UserApiKeys = {};
  for (const [providerId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value !== 'string') continue;
    const trimmed = value.trim();
    if (trimmed === '') continue;
    keys[providerId as ProviderId] = trimmed;
  }
  return keys;
}

function sameKeys(a: UserApiKeys, b: UserApiKeys): boolean {
  const entries = (keys: UserApiKeys) =>
    Object.entries(keys)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, value]) => `${id}=${value}`)
      .join('\n');
  return entries(a) === entries(b);
}

/**
 * The vault and whether it has ever been written.
 *
 * `exists` is not decoration: `keys` is `{}` both for a vault nobody has touched and for one
 * somebody deliberately emptied, and those two need opposite treatment on this side. See
 * `adoptVaultKeys`.
 */
async function fetchVault(): Promise<{ keys: UserApiKeys; exists: boolean } | null> {
  try {
    const response = await fetch('/api/keys', { signal: AbortSignal.timeout(VAULT_TIMEOUT_MS) });
    if (!response.ok) return null;

    const json = (await response.json()) as { ok?: unknown; keys?: unknown; exists?: unknown };
    if (json?.ok !== true) return null;

    return {
      keys: normaliseKeys(json.keys),
      /**
       * An older service does not send this field. Fall back to `false` — "seed it" — because
       * dropping a key the user still has is worse than re-adding one they deleted, and a client
       * this new against a service that old is not a combination that ships.
       */
      exists: json.exists === true
    };
  } catch {
    return null;
  }
}

/**
 * Every key on this machine, or `null` when the vault could not be read.
 *
 * `null` and `{}` mean different things and the callers depend on the difference: `{}` is "the
 * vault answered, and it is empty", `null` is "there is no vault here". Treating an absent
 * service as an empty vault would let the boot-time merge wipe a browser's keys.
 */
export async function loadVaultKeys(): Promise<UserApiKeys | null> {
  const vault = await fetchVault();
  return vault === null ? null : vault.keys;
}

/**
 * Replace the machine vault with `keys`.
 *
 * Replace, not merge: the panel saves the whole set at once, so a key the user deleted has to
 * disappear from the vault too. Returns whether the write landed, so the UI can say so rather
 * than claiming a save that only reached this one browser.
 */
export async function saveVaultKeys(keys: UserApiKeys): Promise<boolean> {
  try {
    const response = await fetch('/api/keys', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ keys }),
      signal: AbortSignal.timeout(VAULT_TIMEOUT_MS)
    });
    if (!response.ok) return false;

    const json = (await response.json()) as { ok?: unknown };
    return json?.ok === true;
  } catch {
    return false;
  }
}

/**
 * Bring this browser in line with the machine's keys, once, at boot.
 *
 * The merge runs in both directions, but **only while the vault has never been written**:
 *
 *  - A vault that does not exist yet is seeded from whatever this browser holds. That is the
 *    upgrade path — anyone who entered keys before the vault existed has them in `localStorage`
 *    and nowhere else, and silently ignoring them would look like the feature losing their keys.
 *  - A vault that exists is the truth, and this browser adopts it wholesale.
 *
 * The second rule is the one that is easy to get wrong, and it is worth stating why. Merging the
 * browser's copy back in *every* time looks generous, but it makes deleting a key impossible to
 * complete: browser A removes it, the vault loses it, and browser B — still holding its old copy,
 * or opening tomorrow — pushes it straight back. The user deletes a key and watches it reappear.
 * Seeding exactly once is what makes a delete stick.
 *
 * Nothing here runs in `session` mode — that mode's whole promise is that nothing touches the
 * disk, so adopting a file of keys into it would break the promise.
 *
 * Returns the adopted set, or `null` when the service was absent or the mode opted out.
 */
export async function adoptVaultKeys(): Promise<UserApiKeys | null> {
  // An unchosen mode means nobody has expressed a preference yet. With a vault reachable, the
  // useful default is the shared one; a mode the user actually picked is never overridden.
  if (!hasStoredKeyStorageMode()) setKeyStorageMode('machine');
  if (getKeyStorageMode() !== 'machine') return null;

  const vault = await fetchVault();
  if (vault === null) return null;

  if (!vault.exists) {
    const merged: UserApiKeys = { ...getUserApiKeys(), ...vault.keys };
    if (!sameKeys(merged, vault.keys)) await saveVaultKeys(merged);

    saveUserApiKeys(merged, 'machine');
    return merged;
  }

  saveUserApiKeys(vault.keys, 'machine');
  return vault.keys;
}

/**
 * The vault's fingerprint, or `null` when it could not be read.
 *
 * Deliberately does not return the keys. The caller is polling; the whole point is that the
 * frequent question does not carry the secret.
 */
export async function loadVaultRevision(): Promise<string | null> {
  try {
    const response = await fetch('/api/keys/revision', {
      signal: AbortSignal.timeout(VAULT_TIMEOUT_MS)
    });
    if (!response.ok) return null;

    const json = (await response.json()) as { ok?: unknown; revision?: unknown };
    if (json?.ok !== true || typeof json.revision !== 'string') return null;

    return json.revision;
  } catch {
    return null;
  }
}

/**
 * Keep this page's keys in step with every other client on the machine.
 *
 * Two channels, because they cover different gaps and neither is sufficient alone:
 *
 *  1. **`storage` events** — another *tab of this browser* saved. Free, instant, and delivered by
 *     the browser itself. Note it fires only in the *other* tabs, which is why a save in this tab
 *     also has to report back through the caller (see `onSaved` in the key panel).
 *  2. **Polling the vault revision** — another *browser on this machine* saved. There is no shared
 *     event channel between browsers, so this has to be asked for. Only the fingerprint is polled;
 *     the full key set is fetched when, and only when, it actually moved.
 *
 * Adoption goes through `adoptVaultKeys` rather than a bare overwrite so the merge semantics live
 * in exactly one place: a key this browser has and the vault does not still gets pushed up, and an
 * unchanged vault writes nothing at all.
 *
 * Paused while the page is hidden, and checked immediately when it becomes visible again — a
 * background tab polling forever is traffic nobody asked for, and the user switching back to it is
 * precisely the moment a stale key set would be noticed.
 *
 * Returns a stop function, so it drops straight into an effect's cleanup.
 */
export function watchMachineKeys(
  onKeysChanged: (keys: UserApiKeys) => void,
  { pollVault = true }: { pollVault?: boolean } = {}
): () => void {
  let stopped = false;
  /**
   * The fingerprint this page last acted on, or `null` before the first reading.
   *
   * `null` deliberately means "adopt", not "record and wait" — see the note in `check`.
   */
  let revision: string | null = null;
  let inFlight = false;

  // `document` is absent outside a browser, and this module is imported by node-environment
  // tests, so it is looked up rather than assumed. `document?.x` would still throw a
  // ReferenceError on an undeclared global — the optional chain guards the value, not the name.
  const doc = typeof document === 'undefined' ? null : document;
  const win = typeof window === 'undefined' ? null : window;

  /** Same-browser tabs. Available even with no service running, so it is always wired up. */
  const handleStorage = (event: StorageEvent) => {
    if (stopped) return;
    // `key === null` means the whole store was cleared, which is also a change worth reflecting.
    if (event.key !== null && event.key !== API_KEYS_STORAGE_KEY && event.key !== KEY_STORAGE_MODE_KEY) {
      return;
    }
    onKeysChanged(getUserApiKeys());
  };

  const check = async () => {
    if (stopped || inFlight) return;
    // Session mode's promise is that this browser touches no file. Adopting from the vault here
    // would break it in the other direction, so the poll simply does not run.
    if (getKeyStorageMode() !== 'machine') return;
    if (doc?.visibilityState === 'hidden') return;

    inFlight = true;
    try {
      const next = await loadVaultRevision();
      // A `null` answer means the service is not there right now. Keep the last known revision
      // rather than resetting it, so a brief outage does not cause a needless re-adopt on recovery.
      if (stopped || next === null) return;

      /**
       * `revision` starts as `null`, so the **first** check always adopts.
       *
       * That is deliberate, and it is the fix for a case that looks like an edge and is not: a page
       * opened while the service was down, or in a background tab, takes its first reading *after*
       * another browser may already have saved. Recording a baseline instead of adopting would
       * leave that page ignoring the very change it just detected, and the key would only appear on
       * the *next* edit — the same "reload and it works" bug in a new place.
       *
       * Re-adopting is safe because `adoptVaultKeys` merges rather than overwrites and writes
       * nothing when the two already agree. The cost is one extra read at subscribe time.
       */
      if (next === revision) return;

      revision = next;
      const keys = await adoptVaultKeys();
      if (stopped || keys === null) return;
      onKeysChanged(keys);
    } finally {
      inFlight = false;
    }
  };

  const handleVisibility = () => {
    // Switching back to a tab is exactly when a stale key set would be noticed, so it is also
    // when the wait for the next poll is least acceptable.
    if (doc?.visibilityState === 'visible') void check();
  };

  win?.addEventListener('storage', handleStorage);
  doc?.addEventListener('visibilitychange', handleVisibility);

  let timer: ReturnType<typeof setInterval> | null = null;
  if (pollVault && win !== null) {
    timer = setInterval(() => void check(), VAULT_POLL_MS);
    void check();
  }

  return () => {
    stopped = true;
    if (timer !== null) clearInterval(timer);
    win?.removeEventListener('storage', handleStorage);
    doc?.removeEventListener('visibilitychange', handleVisibility);
  };
}
