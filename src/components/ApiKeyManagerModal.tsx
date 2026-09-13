import { useState } from 'react';
import { X, Key, ShieldCheck, Check, Lock, ExternalLink } from 'lucide-react';
import { getUserApiKeys, saveUserApiKeys } from '../services/apiProber';
import type { UserApiKeys } from '../services/apiProber';

interface ApiKeyManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyManagerModal: React.FC<ApiKeyManagerModalProps> = ({
  isOpen,
  onClose
}) => {
  const [keys, setKeys] = useState<UserApiKeys>(() => getUserApiKeys());
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleChange = (providerKey: keyof UserApiKeys, val: string) => {
    setKeys((prev) => ({
      ...prev,
      [providerKey]: val
    }));
  };

  const handleSave = () => {
    saveUserApiKeys(keys);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.5rem 1.75rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#111726'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Key size={20} color="var(--brand-cyan)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
              Custom API Keys &amp; Live Probing
            </h2>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div style={{ padding: '1.5rem 1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
            fontSize: '0.825rem',
            color: '#34d399'
          }}>
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>100% Client-Side Privacy:</strong> API keys are stored exclusively in your browser's <code>localStorage</code>. Keys are only used when you click "Send Live Ping" or run the playground directly against provider endpoints.
            </div>
          </div>

          {/* Key Input Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* NVIDIA NIM Key */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.825rem' }}>
                <span style={{ fontWeight: 700, color: '#76b900' }}>🟢 NVIDIA NIM API Key (build.nvidia.com)</span>
                <a href="https://build.nvidia.com/settings/api-keys" target="_blank" rel="noreferrer" style={{ color: 'var(--brand-cyan)', textDecoration: 'none', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  Get Key <ExternalLink size={11} />
                </a>
              </div>
              <input
                type="password"
                placeholder="nvapi-..."
                value={keys.nvidia_nim || ''}
                onChange={(e) => handleChange('nvidia_nim', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.85rem',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  outline: 'none'
                }}
              />
            </div>

            {/* Groq Key */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.825rem' }}>
                <span style={{ fontWeight: 700, color: '#f97316' }}>⚡ Groq API Key (console.groq.com)</span>
                <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" style={{ color: 'var(--brand-cyan)', textDecoration: 'none', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  Get Key <ExternalLink size={11} />
                </a>
              </div>
              <input
                type="password"
                placeholder="gsk_..."
                value={keys.groq || ''}
                onChange={(e) => handleChange('groq', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.85rem',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  outline: 'none'
                }}
              />
            </div>

            {/* OpenRouter Key */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.825rem' }}>
                <span style={{ fontWeight: 700, color: '#a855f7' }}>🔀 OpenRouter Key (openrouter.ai)</span>
                <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noreferrer" style={{ color: 'var(--brand-cyan)', textDecoration: 'none', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  Get Key <ExternalLink size={11} />
                </a>
              </div>
              <input
                type="password"
                placeholder="sk-or-v1-..."
                value={keys.openrouter || ''}
                onChange={(e) => handleChange('openrouter', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.85rem',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  outline: 'none'
                }}
              />
            </div>

            {/* Google AI Studio Key */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.825rem' }}>
                <span style={{ fontWeight: 700, color: '#3b82f6' }}>🔷 Google AI Studio Key (aistudio.google.com)</span>
                <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: 'var(--brand-cyan)', textDecoration: 'none', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  Get Key <ExternalLink size={11} />
                </a>
              </div>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={keys.google || ''}
                onChange={(e) => handleChange('google', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.85rem',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleSave} className="btn-primary">
              {savedSuccess ? <Check size={14} color="#34d399" /> : <Lock size={14} />}
              {savedSuccess ? 'Saved Securely!' : 'Save Keys to LocalStorage'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
