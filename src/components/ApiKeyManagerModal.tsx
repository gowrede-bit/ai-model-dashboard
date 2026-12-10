import { useEffect, useState } from 'react';
import {
  X,
  Key,
  ShieldCheck,
  Check,
  Lock,
  ExternalLink,
  Eye,
  EyeOff,
  Copy,
  Trash2
} from 'lucide-react';
import { getUserApiKeys, saveUserApiKeys, getKeyStorageMode, maskKey } from '../services/apiProber';
import type { UserApiKeys, KeyStorageMode } from '../services/apiProber';
import { loadVaultKeys, saveVaultKeys } from '../services/keyVault';
import type { ProviderId } from '../types/model';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface ApiKeyManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Whether the local measurement service is running.
   *
   * It is what makes "every browser on this machine" real — without it there is no shared store to
   * write to, so the option is shown as unavailable rather than offered and silently ignored.
   */
  serviceAvailable: boolean;
  /**
   * Called after a successful save, so the app's key state refreshes.
   *
   * Needed because a `storage` event is delivered to *other* tabs, never to the one that wrote —
   * so this tab's own save would otherwise leave the header on the previous key set.
   */
  onSaved: () => void;
}

interface KeyField {
  key: keyof UserApiKeys;
  label: string;
  placeholder: string;
  color: string;
  /** Omitted where we have no verified first-party URL — better than shipping a dead link. */
  helpUrl?: string;
}

/**
 * Every provider whose format this app can actually measure, keyed by `ProviderId`.
 *
 * Driven by the `UserApiKeys` type rather than hand-written JSX: the original version hard-coded
 * four inputs, so the remaining providers could never receive a key and their real-inference code
 * paths were unreachable. The list previously also offered an "OpenCode Zen" field, which had no
 * matching provider and therefore unlocked nothing — removed.
 *
 * Not listed, deliberately:
 *  - `ollama` runs locally and needs no key.
 *  - `amazon` (Bedrock) and `cohere` use request shapes this app cannot speak, so a key would
 *    not make them measurable. Cohere is listed below only because its models are still
 *    catalogue entries; measuring them is not supported.
 *  - `hyperbolic` is not a provider at all any more: its inference endpoint answers 404 with
 *    "This inference endpoint has been decommissioned and is no longer available", so a key
 *    would not make it measurable either.
 *
 * Fireworks and Cerebras joined the list on 2026-12-10, after their chat routes were probed
 * directly: Fireworks answers 404 with "Model not found, inaccessible, and/or not deployed" and
 * Cerebras answers 401 "Wrong API Key" — both are routes that exist and speak the shape this
 * app sends. A rail without a field here could never be measured, whatever its route says.
 */
const KEY_FIELDS: KeyField[] = [
  {
    key: 'groq',
    label: 'GroqCloud — free, no card',
    placeholder: 'gsk_...',
    color: '#f97316',
    helpUrl: 'https://console.groq.com/keys'
  },
  {
    key: 'google',
    label: 'Google AI Studio — free, no card',
    placeholder: 'AIzaSy...',
    color: '#3b82f6',
    helpUrl: 'https://aistudio.google.com/app/apikey'
  },
  {
    key: 'openrouter',
    label: 'OpenRouter — free :free models',
    placeholder: 'sk-or-v1-...',
    color: '#a855f7',
    helpUrl: 'https://openrouter.ai/settings/keys'
  },
  {
    key: 'nvidia_nim',
    label: 'NVIDIA NIM — 1,000 free credits (endpoint blocks browser calls)',
    placeholder: 'nvapi-...',
    color: '#76b900',
    helpUrl: 'https://build.nvidia.com/settings/api-keys'
  },
  {
    key: 'deepseek',
    label: 'DeepSeek — 5M free tokens',
    placeholder: 'sk-...',
    color: '#06b6d4',
    helpUrl: 'https://platform.deepseek.com/api_keys'
  },
  {
    key: 'zhipu',
    label: 'Zhipu AI (GLM) — GLM-4-Flash is free',
    placeholder: '...',
    color: '#38bdf8',
    helpUrl: 'https://open.bigmodel.cn/usercenter/apikeys'
  },
  {
    key: 'qwen',
    label: 'Alibaba DashScope (Qwen) — 1M free tokens',
    placeholder: 'sk-...',
    color: '#6366f1',
    helpUrl: 'https://dashscope.console.aliyun.com/apiKey'
  },
  {
    key: 'mistral',
    label: 'Mistral AI — free experimentation tier',
    placeholder: '...',
    color: '#ef4444',
    helpUrl: 'https://console.mistral.ai/api-keys'
  },
  {
    key: 'together',
    label: 'Together AI — $5 free credit',
    placeholder: '...',
    color: '#8b5cf6',
    helpUrl: 'https://api.together.ai/settings/api-keys'
  },
  {
    key: 'minimax',
    label: 'MiniMax — free test credits',
    placeholder: 'eyJ...',
    color: '#ec4899',
    helpUrl: 'https://platform.minimaxi.com/user-center/basic-information/interface-key'
  },
  {
    key: 'xai',
    label: 'xAI (Grok) — $25/mo during beta',
    placeholder: 'xai-...',
    color: '#a855f7',
    helpUrl: 'https://console.x.ai'
  },
  {
    key: 'perplexity',
    label: 'Perplexity — $5/mo for Pro subscribers',
    placeholder: 'pplx-...',
    color: '#22d3ee',
    helpUrl: 'https://www.perplexity.ai/settings/api'
  },
  {
    key: 'openai',
    label: 'OpenAI — $5 trial credit',
    placeholder: 'sk-proj-...',
    color: '#10a37f',
    helpUrl: 'https://platform.openai.com/api-keys'
  },
  {
    key: 'anthropic',
    label: 'Anthropic — $5 trial credit',
    placeholder: 'sk-ant-...',
    color: '#d97706',
    helpUrl: 'https://console.anthropic.com/settings/keys'
  },
  {
    key: 'microsoft',
    label: 'GitHub Models / Azure (Phi)',
    placeholder: 'github_pat_...',
    color: '#0284c7',
    helpUrl: 'https://github.com/settings/tokens'
  },
  {
    key: 'cohere',
    label: 'Cohere — 1,000 calls/mo trial (format not measurable)',
    placeholder: '...',
    color: '#14b8a6',
    helpUrl: 'https://dashboard.cohere.com/api-keys'
  },
  {
    key: 'fireworks',
    label: 'Fireworks AI — serverless inference (key required)',
    placeholder: 'fw_...',
    color: '#f97316',
    helpUrl: 'https://app.fireworks.ai/settings/users/api-keys'
  },
  {
    key: 'cerebras',
    label: 'Cerebras — wafer-scale inference (key required)',
    placeholder: 'csk-...',
    color: '#f59e0b',
    helpUrl: 'https://cloud.cerebras.ai'
  }
];

export const ApiKeyManagerModal: React.FC<ApiKeyManagerModalProps> = ({
  isOpen,
  onClose,
  serviceAvailable,
  onSaved
}) => {
  // Render nothing while closed so the body remounts on every open. That lets the form
  // read localStorage in its useState initializer rather than syncing through an effect,
  // which would trigger a cascading render on each open.
  if (!isOpen) return null;
  return (
    <ApiKeyManagerBody onClose={onClose} serviceAvailable={serviceAvailable} onSaved={onSaved} />
  );
};

const ApiKeyManagerBody: React.FC<{
  onClose: () => void;
  serviceAvailable: boolean;
  onSaved: () => void;
}> = ({ onClose, serviceAvailable, onSaved }) => {
  const [keys, setKeys] = useState<UserApiKeys>(() => getUserApiKeys());
  const [storageMode, setStorageMode] = useState<KeyStorageMode>(() => getKeyStorageMode());
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  /** Set when the save reached this browser but not the machine vault, so it is never silent. */
  const [saveError, setSaveError] = useState<string | null>(null);
  /** Provider ids currently shown in plain text. Masked by default. */
  const [revealed, setRevealed] = useState<string[]>([]);
  /** Label of whatever was last copied, so the button can confirm it. */
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  /**
   * The mode this dialog opened with.
   *
   * Fixed for the life of the dialog so the vault refresh below can depend on it without
   * re-running — and re-fetching over the user's unsaved edits — every time they toggle the mode.
   */
  const [openedMode] = useState<KeyStorageMode>(() => getKeyStorageMode());

  // Machine-wide storage needs the service. Without it the mode is not merely unavailable, it is
  // meaningless, so the effective mode falls back rather than pretending.
  const effectiveMode: KeyStorageMode =
    storageMode === 'machine' && !serviceAvailable ? 'local' : storageMode;

  /**
   * Refresh from the machine vault on open.
   *
   * A second browser may have added or replaced a key since this tab loaded, and the whole point
   * of the vault is that opening the panel shows what the machine actually holds. Deliberately
   * read-only: this never writes back, so merely opening the dialog cannot change anyone's keys.
   */
  useEffect(() => {
    if (!serviceAvailable || openedMode !== 'machine') return;

    let cancelled = false;
    loadVaultKeys().then((vault) => {
      // `null` means the vault could not be read — keep whatever this browser already has rather
      // than blanking the form over a failed request.
      if (cancelled || vault === null) return;
      setKeys(vault);
    });

    return () => {
      cancelled = true;
    };
  }, [serviceAvailable, openedMode]);

  // Keeps Tab inside the dialog while open and restores focus on close
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  const handleChange = (providerKey: keyof UserApiKeys, val: string) => {
    setKeys((prev) => ({
      ...prev,
      [providerKey]: val
    }));
  };

  /**
   * Save to every store the chosen mode implies, and say so if one of them failed.
   *
   * The browser write is synchronous and cannot really fail loudly; the vault write is a request
   * that can, and a save that only reached one browser while the panel claimed "saved" would be
   * the kind of quiet half-truth this app is supposed to avoid.
   */
  const handleSave = async () => {
    setSaveError(null);

    // An emptied field means "remove this key", so blanks are dropped rather than stored — a
    // stored empty string would read as configured everywhere downstream.
    const cleaned: UserApiKeys = {};
    for (const [providerId, value] of Object.entries(keys)) {
      if (typeof value === 'string' && value.trim() !== '') {
        cleaned[providerId as ProviderId] = value.trim();
      }
    }

    saveUserApiKeys(cleaned, effectiveMode);

    if (effectiveMode === 'machine' && !(await saveVaultKeys(cleaned))) {
      setSaveError(
        'Saved in this browser, but the machine vault could not be written — the local service may have stopped. Other browsers will not see these keys until it is running again and you save once more.'
      );
      // The browser write did land. Report it to the app even though the vault half failed, or
      // the header and the playground would keep showing the previous key set while this tab is
      // demonstrably using the new one.
      onSaved();
      return;
    }

    // Only after both writes have landed, so the header cannot show a key set that was never
    // persisted anywhere.
    onSaved();

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  /** Remove one saved key without disturbing the others. */
  const handleClear = (providerKey: keyof UserApiKeys) => {
    setKeys((prev) => {
      const next = { ...prev };
      delete next[providerKey];
      return next;
    });
    setRevealed((prev) => prev.filter((k) => k !== providerKey));
  };

  const toggleReveal = (providerKey: string) =>
    setRevealed((prev) =>
      prev.includes(providerKey) ? prev.filter((k) => k !== providerKey) : [...prev, providerKey]
    );

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setCopyError(null);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // The clipboard API needs a secure context and can be refused by permissions policy.
      setCopyError('Clipboard access was refused by the browser. Select the field and copy manually.');
    }
  };

  const configuredFields = KEY_FIELDS.filter((f) => (keys[f.key] ?? '').trim() !== '');
  const configuredCount = configuredFields.length;
  const allRevealed =
    configuredFields.length > 0 && configuredFields.every((f) => revealed.includes(f.key));

  const toggleRevealAll = () => setRevealed(allRevealed ? [] : configuredFields.map((f) => f.key));

  /** Copy every saved key as the JSON object `localStorage` holds — for backup, or a new machine. */
  const copyAll = () => {
    const payload: Record<string, string> = {};
    for (const field of configuredFields) payload[field.key] = (keys[field.key] ?? '').trim();
    copyText(JSON.stringify(payload, null, 2), '__all__');
  };

  return (
    <div className="mp-modal-backdrop" onClick={onClose}>
      <div
        className="mp-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-keys-title"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 640 }}
      >
        {/* Modal Header */}
        <div className="mp-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Key size={18} color="var(--accent-blue)" />
            <h2 id="api-keys-title" className="mp-modal__title">Custom API Keys &amp; Live Probing</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mp-btn mp-btn--ghost mp-btn--icon"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="mp-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/*
            Trust banner.

            This used to read "Zero-server storage — there is no AI Model Pulse backend", and that was
            true when it was written: keys lived in `localStorage` and nothing else. It stopped
            being true the moment the machine vault landed, and a security claim that is checkably
            wrong is worse than no claim — it is exactly where a reader goes looking for the real
            mechanism. So the banner states the mechanism instead.

            Every clause below is verifiable from this repo:
              * the vault is `server/keyVault.mjs`, a JSON file at `.modelpulse-keys.json`;
              * it is written only through `PUT /api/keys` on the local service;
              * `.env` is still read as a fallback, and `resolveKey` is the single place that
                decides which of the three a measurement spends.
            Being specific is also the stronger pitch: "here is the exact file" can be checked, and
            a lock emoji cannot.
          */}
          <div className="mp-trust">
            <span className="mp-trust__icon"><Lock size={16} /></span>
            <div className="mp-trust__body">
              <div className="mp-trust__headline">
                {effectiveMode === 'machine'
                  ? 'Stored on this machine — there is no AI Model Pulse cloud account.'
                  : effectiveMode === 'session'
                    ? 'Stored for this tab only — closing it clears the keys.'
                    : 'Stored in this browser only — there is no AI Model Pulse cloud account.'}
              </div>
              <ul className="mp-trust__list">
                <li>
                  {effectiveMode === 'machine' ? (
                    <>
                      Keys are saved to <code>.modelpulse-keys.json</code> on this machine, which
                      is why <strong>every browser on it already has them</strong> — plus a copy in
                      this browser so the app works the moment it loads.
                    </>
                  ) : effectiveMode === 'session' ? (
                    <>
                      Keys live in <code>sessionStorage</code> for this tab and nowhere else.
                      Closing the tab clears them. <strong>Nothing is written to disk.</strong>
                    </>
                  ) : (
                    <>
                      Keys live in <strong>this browser only</strong>: <code>localStorage</code>.
                      Another browser on this machine will not see them.{' '}
                      {serviceAvailable ? (
                        <>Choose <strong>This machine</strong> to share one key set across every browser here.</>
                      ) : (
                        <>
                          Start the app with <code>npm run dev</code> or <code>npm run serve</code>{' '}
                          to share one key set across every browser on this machine.
                        </>
                      )}
                    </>
                  )}
                </li>
                <li>
                  A key is sent <strong>only to the provider it belongs to</strong>, and only when
                  you run a ping, a measurement, or the playground.
                </li>
                <li>
                  When the local measurement service is running, calls route through it — still on
                  this machine. It exists because some providers refuse requests from a browser.
                </li>
              </ul>
              <div className="mp-trust__caveat">
                <strong>Nothing here encrypts the key.</strong> The machine vault is plaintext on
                disk, readable by any process running as your user — that is the price of sharing
                one key set across browsers. Session only writes no file at all. Pick the trade-off
                that matches this machine.
              </div>
            </div>
          </div>

          {/* Storage mode. The keys are plaintext either way — the only question is *where* the
              plaintext sits, so the user decides rather than having it decided for them. */}
          <div className="mp-card" style={{ padding: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Where keys are stored
                </div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginTop: 2 }}>
                  {effectiveMode === 'machine'
                    ? 'This machine — saved to .modelpulse-keys.json, so every browser here shares them.'
                    : effectiveMode === 'session'
                      ? 'Session only — cleared when this tab closes. Nothing is written to disk.'
                      : 'This browser only — survives reload. Readable by any script on this origin.'}
                </div>
              </div>
              <div role="group" aria-label="Key storage mode" style={{ display: 'inline-flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  aria-pressed={effectiveMode === 'machine'}
                  disabled={!serviceAvailable}
                  title={
                    serviceAvailable
                      ? 'Save on this machine, so every browser here has the same keys'
                      : 'Needs the local measurement service — start the app with npm run dev or npm run serve'
                  }
                  onClick={() => setStorageMode('machine')}
                  className={effectiveMode === 'machine' ? 'mp-btn mp-btn--primary mp-btn--sm' : 'mp-btn mp-btn--sm'}
                  style={{ opacity: serviceAvailable ? 1 : 0.45, cursor: serviceAvailable ? 'pointer' : 'not-allowed' }}
                >
                  This machine
                </button>
                <button
                  type="button"
                  aria-pressed={effectiveMode === 'local'}
                  onClick={() => setStorageMode('local')}
                  className={effectiveMode === 'local' ? 'mp-btn mp-btn--primary mp-btn--sm' : 'mp-btn mp-btn--sm'}
                >
                  This browser
                </button>
                <button
                  type="button"
                  aria-pressed={effectiveMode === 'session'}
                  onClick={() => setStorageMode('session')}
                  className={effectiveMode === 'session' ? 'mp-btn mp-btn--primary mp-btn--sm' : 'mp-btn mp-btn--sm'}
                >
                  Session only
                </button>
              </div>
            </div>
            {/*
              Machine mode was previously selected here and the service has since stopped. Say so
              plainly: the stored preference is not being honoured, and silently saving to the
              browser instead would make the app look like it lost the setting.
            */}
            {storageMode === 'machine' && !serviceAvailable && (
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--status-down)', marginTop: 'var(--space-2)' }}>
                Machine-wide storage was selected, but the local service is not running. Saving now
                keeps these keys in this browser only.
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap', fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}>
            <span>
              {configuredCount === 0
                ? 'No keys configured. The playground cannot run live inference without one — each tile reports the block rather than fabricate a response.'
                : `${configuredCount} of ${KEY_FIELDS.length} providers configured. Saved keys are masked — reveal or copy any of them below.`}
            </span>

            {configuredCount > 0 && (
              <span style={{ display: 'inline-flex', gap: 'var(--space-2)', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={toggleRevealAll}
                  className="mp-btn mp-btn--sm"
                >
                  {allRevealed ? <EyeOff size={12} /> : <Eye size={12} />}
                  {allRevealed ? 'Hide all' : 'Reveal all'}
                </button>
                <button
                  type="button"
                  onClick={copyAll}
                  className="mp-btn mp-btn--sm"
                  title="Copy every saved key as a JSON object"
                >
                  {copied === '__all__' ? <Check size={12} /> : <Copy size={12} />}
                  {copied === '__all__' ? 'Copied all' : 'Copy all as JSON'}
                </button>
              </span>
            )}
          </div>

          {copyError && (
            <div className="mp-callout mp-callout--warn">
              <span className="mp-callout__icon"><ShieldCheck size={14} /></span>
              <div>{copyError}</div>
            </div>
          )}

          {/* Key Input Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {KEY_FIELDS.map((field) => {
              const value = keys[field.key] ?? '';
              const hasValue = value.trim() !== '';
              const isRevealed = revealed.includes(field.key);

              return (
                <div key={field.key} className="mp-key-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                    <span className="mp-key-field__label">
                      <span style={{ color: field.color }}>{field.label}</span>
                      {hasValue && !isRevealed && (
                        <span className="mp-key-field__hint">{maskKey(value)}</span>
                      )}
                    </span>
                    {field.helpUrl && (
                      <a
                        href={field.helpUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mp-pill mp-pill--sm"
                        style={{ color: 'var(--accent-blue)', textDecoration: 'none' }}
                      >
                        Get Key <ExternalLink size={10} />
                      </a>
                    )}
                  </div>

                  <div className="mp-key-field__input-row">
                    <input
                      type={isRevealed ? 'text' : 'password'}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder={field.placeholder}
                      value={value}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="mp-key-field__input"
                    />

                    <button
                      type="button"
                      onClick={() => toggleReveal(field.key)}
                      disabled={!hasValue}
                      title={isRevealed ? 'Hide this key' : 'Reveal this key'}
                      aria-label={isRevealed ? `Hide ${field.label} key` : `Reveal ${field.label} key`}
                      className="mp-btn mp-btn--icon"
                      style={{ opacity: hasValue ? 1 : 0.4, cursor: hasValue ? 'pointer' : 'not-allowed' }}
                    >
                      {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText(value.trim(), field.key)}
                      disabled={!hasValue}
                      title="Copy this key"
                      aria-label={`Copy ${field.label} key`}
                      className="mp-btn mp-btn--icon"
                      style={{ opacity: hasValue ? 1 : 0.4, cursor: hasValue ? 'pointer' : 'not-allowed' }}
                    >
                      {copied === field.key ? <Check size={14} /> : <Copy size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleClear(field.key)}
                      disabled={!hasValue}
                      title="Remove this key"
                      aria-label={`Remove ${field.label} key`}
                      className="mp-btn mp-btn--icon"
                      style={{ opacity: hasValue ? 1 : 0.4, cursor: hasValue ? 'pointer' : 'not-allowed', color: hasValue ? 'var(--status-down)' : undefined }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="mp-modal__footer" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {saveError && (
            <div className="mp-callout mp-callout--warn">
              <span className="mp-callout__icon"><ShieldCheck size={14} /></span>
              <div>{saveError}</div>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <button type="button" onClick={onClose} className="mp-btn">Cancel</button>
            <button
              type="button"
              onClick={() => {
                void handleSave();
              }}
              className="mp-btn mp-btn--primary"
            >
              {savedSuccess ? <Check size={14} /> : <Lock size={14} />}
              {savedSuccess ? 'Saved' : 'Save Keys'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
