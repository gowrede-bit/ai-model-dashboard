import { useState } from 'react';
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
import { useFocusTrap } from '../hooks/useFocusTrap';

interface ApiKeyManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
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
  }
];

export const ApiKeyManagerModal: React.FC<ApiKeyManagerModalProps> = ({ isOpen, onClose }) => {
  // Render nothing while closed so the body remounts on every open. That lets the form
  // read localStorage in its useState initializer rather than syncing through an effect,
  // which would trigger a cascading render on each open.
  if (!isOpen) return null;
  return <ApiKeyManagerBody onClose={onClose} />;
};

const ApiKeyManagerBody: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [keys, setKeys] = useState<UserApiKeys>(() => getUserApiKeys());
  const [storageMode, setStorageMode] = useState<KeyStorageMode>(() => getKeyStorageMode());
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  /** Provider ids currently shown in plain text. Masked by default. */
  const [revealed, setRevealed] = useState<string[]>([]);
  /** Label of whatever was last copied, so the button can confirm it. */
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  // Keeps Tab inside the dialog while open and restores focus on close
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  const handleChange = (providerKey: keyof UserApiKeys, val: string) => {
    setKeys((prev) => ({
      ...prev,
      [providerKey]: val
    }));
  };

  const handleSave = () => {
    saveUserApiKeys(keys, storageMode);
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

            The brief asked for "Zero-Server Storage: keys are stored strictly in localStorage and
            sent directly to provider APIs from your client". Two of those clauses are not true of
            this app, and a security claim that is checkably wrong is worse than none — it is the
            one place a reader will go looking for the real mechanism:

              * There are two storage modes. `sessionStorage` is the whole point of "Session only",
                so "strictly localStorage" would contradict the toggle directly below.
              * When the local measurement service is running, calls do not go straight from the
                browser — they route through it, which is how providers that refuse browser
                requests can still be measured. That service is on this machine, so "never leaves
                your device" holds, but "directly from your client" does not.

            So the banner states the mechanism precisely instead. Being specific is also the
            stronger pitch to an engineer: "there is no backend, here is the exact key it uses"
            is verifiable, and a lock emoji is not.
          */}
          <div className="mp-trust">
            <span className="mp-trust__icon"><Lock size={16} /></span>
            <div className="mp-trust__body">
              <div className="mp-trust__headline">
                Zero-server storage — there is no ModelPulse backend.
              </div>
              <ul className="mp-trust__list">
                <li>
                  Keys live in <strong>this browser only</strong>: <code>localStorage</code> under
                  Persistent, <code>sessionStorage</code> under Session only — your choice, below.
                </li>
                <li>
                  A key is sent <strong>only to the provider it belongs to</strong>, and only when
                  you run a ping, a measurement, or the playground.
                </li>
                <li>
                  When the local measurement service is running (<code>npm run dev</code> or{' '}
                  <code>serve</code>), calls route through that instead — still on this machine. It
                  exists because some providers refuse requests from a browser.
                </li>
              </ul>
              <div className="mp-trust__caveat">
                <strong>Neither mode encrypts the key.</strong> Persistent is readable by any script
                on this origin — an XSS, a compromised dependency, a browser extension. Session only
                is dropped when the tab closes. Pick the trade-off that matches how much you trust
                this browser.
              </div>
            </div>
          </div>

          {/* Storage mode. The keys are plaintext either way — the only question is whether they
              outlive the tab, so the user decides rather than having it decided for them. */}
          <div className="mp-card" style={{ padding: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Where keys are stored
                </div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginTop: 2 }}>
                  {storageMode === 'session'
                    ? 'Session only — cleared when this tab closes. Nothing is written to disk.'
                    : 'Persistent — survives reload. Readable by any script on this origin.'}
                </div>
              </div>
              <div role="group" aria-label="Key storage mode" style={{ display: 'inline-flex', gap: 'var(--space-2)' }}>
                <button
                  type="button"
                  aria-pressed={storageMode === 'session'}
                  onClick={() => setStorageMode('session')}
                  className={storageMode === 'session' ? 'mp-btn mp-btn--primary mp-btn--sm' : 'mp-btn mp-btn--sm'}
                >
                  Session only
                </button>
                <button
                  type="button"
                  aria-pressed={storageMode === 'local'}
                  onClick={() => setStorageMode('local')}
                  className={storageMode === 'local' ? 'mp-btn mp-btn--primary mp-btn--sm' : 'mp-btn mp-btn--sm'}
                >
                  Persistent
                </button>
              </div>
            </div>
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
        <div className="mp-modal__footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
          <button type="button" onClick={onClose} className="mp-btn">Cancel</button>
          <button type="button" onClick={handleSave} className="mp-btn mp-btn--primary">
            {savedSuccess ? <Check size={14} /> : <Lock size={14} />}
            {savedSuccess ? 'Saved' : 'Save Keys'}
          </button>
        </div>
      </div>
    </div>
  );
};
