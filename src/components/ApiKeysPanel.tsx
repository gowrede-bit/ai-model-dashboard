/**
 * API keys — the thing a Pro plan is bought for.
 *
 * The section said "create keys below" for as long as the section existed, and there was never
 * anything below it. That is the same failure the rest of this page has been fixed out of: a
 * sentence promising something the page does not do. This panel is the "below".
 *
 * ## Why the plaintext key is shown once
 *
 * The server stores a SHA-256 hash and returns only an 8-character prefix for display, so a key
 * cannot be recovered after creation — not from this panel, not from the database, not by support.
 * The create response is therefore the only moment the full key exists in a browser, and the panel
 * says so instead of letting a reader assume they can come back for it later.
 */
import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Plus, Trash2 } from 'lucide-react';

import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
  writeApiKey,
  type ApiKey
} from '../services/dataApiClient';

interface ApiKeysPanelProps {
  /** Only mounted for an active Pro subscription; the page shows a locked note otherwise. */
  onChanged?: () => void;
}

/** A key as the reader sees it: shown once, then only by its prefix. */
interface CreatedKey {
  name: string;
  key: string;
}

function formatWhen(iso: string | null): string {
  if (!iso) return 'never';
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return 'never';
  return at.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function ApiKeysPanel({ onChanged }: ApiKeysPanelProps) {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<CreatedKey | null>(null);
  const [copied, setCopied] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setKeys(await listApiKeys());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your API keys.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);

  const handleCreate = async () => {
    setCreating(true);
    setError(null);
    try {
      const result = await createApiKey({ name: name.trim() || 'Untitled key' });
      setCreated({ name: result.name, key: result.key });
      setCopied(false);
      setName('');
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create that key.');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (keyId: string) => {
    setBusyId(keyId);
    setError(null);
    try {
      await revokeApiKey(keyId);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not revoke that key.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.key);
      setCopied(true);
    } catch {
      // A clipboard without permission is not worth an error banner; the key is on screen and
      // can be selected by hand.
      setCopied(false);
    }
  };

  if (loading) return <div className="mp-billing__skeleton" />;

  return (
    <div className="mp-api-keys">
      {error && (
        <div className="mp-callout mp-callout--error" role="alert">
          <span className="mp-callout__icon">
            <KeyRound size={14} className="mp-callout__icon--warn" />
          </span>
          <div>{error}</div>
        </div>
      )}

      {created && (
        <div className="mp-callout mp-callout--success">
          <span className="mp-callout__icon">
            <Check size={14} className="mp-callout__icon--warn" />
          </span>
          <div>
            <strong>{created.name} is ready.</strong> This is the only time the full key is shown —
            the server keeps a hash, so it cannot be recovered later. Copy it now.
            <div className="mp-api-keys__secret">
              <code>{created.key}</code>
              <button type="button" className="mp-btn mp-btn--ghost" onClick={() => void handleCopy()}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                className="mp-btn mp-btn--ghost"
                onClick={() => {
                  writeApiKey(created.key);
                  onChanged?.();
                }}
              >
                Use in this browser
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mp-api-keys__create">
        <input
          type="text"
          className="mp-input"
          placeholder="Key name — prod, staging, laptop…"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={64}
        />
        <button
          type="button"
          className="mp-btn mp-btn--primary"
          onClick={() => void handleCreate()}
          disabled={creating}
        >
          <Plus size={14} /> {creating ? 'Creating…' : 'Create key'}
        </button>
      </div>

      {keys.length === 0 ? (
        <p className="mp-plan__note">
          No keys yet. Create one to call <code>/auth-api/data/*</code> with
          <code>Authorization: Bearer &lt;key&gt;</code>.
        </p>
      ) : (
        <ul className="mp-api-keys__list">
          {keys.map((key) => (
            <li key={key.id} className="mp-api-key">
              <div className="mp-api-key__main">
                <span className="mp-api-key__name">{key.name}</span>
                <code className="mp-api-key__prefix">{key.keyPrefix}…</code>
                <span className="mp-api-key__meta">
                  created {formatWhen(key.createdAt)} · last used {formatWhen(key.lastUsedAt)}
                </span>
              </div>
              <button
                type="button"
                className="mp-btn mp-btn--ghost"
                onClick={() => void handleRevoke(key.id)}
                disabled={busyId === key.id}
                aria-label={`Revoke ${key.name}`}
              >
                <Trash2 size={12} /> {busyId === key.id ? 'Revoking…' : 'Revoke'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
