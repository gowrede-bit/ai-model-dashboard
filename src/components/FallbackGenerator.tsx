import React, { useState } from 'react';
import { 
  Flame, 
  Copy, 
  Check, 
  Terminal, 
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { AIModel } from '../types/model';
import { getFallbackChain, generateDropinConfig } from '../services/fallbackRouter';
import type { ConfigFormat } from '../services/fallbackRouter';

interface FallbackGeneratorProps {
  models: AIModel[];
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  onInspectModel: (modelId: string) => void;
}

export const FallbackGenerator: React.FC<FallbackGeneratorProps> = ({
  models,
  selectedModelId,
  onSelectModel,
  onInspectModel
}) => {
  const targetId = selectedModelId || 'claude-3-5-sonnet';
  const fallbackInfo = getFallbackChain(targetId);
  const [selectedReplacementId, setSelectedReplacementId] = useState<string>('');
  const [activeFormat, setActiveFormat] = useState<ConfigFormat>('openai');
  const [copied, setCopied] = useState<boolean>(false);
  const [activatedSuccess, setActivatedSuccess] = useState<boolean>(false);

  const activeReplacement = models.find(
    (m) => m.id === (selectedReplacementId || fallbackInfo?.primaryFallback.id)
  ) || fallbackInfo?.primaryFallback;

  const currentTarget = models.find((m) => m.id === targetId);

  const handleCopy = () => {
    if (!activeReplacement) return;
    const cfg = generateDropinConfig(activeReplacement, activeFormat);
    navigator.clipboard.writeText(cfg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleActivateFallback = () => {
    setActivatedSuccess(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    setTimeout(() => setActivatedSuccess(false), 3500);
  };

  if (!fallbackInfo || !currentTarget) return null;

  return (
    <section>
      {/* Hero Header */}
      <div className="glass-panel" style={{
        padding: '1.5rem 1.75rem',
        marginBottom: '1.5rem',
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(17, 23, 38, 0.9) 100%)',
        border: '1px solid rgba(239, 68, 68, 0.35)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Flame size={24} color="#ef4444" />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>
            Outage &amp; Smart Fallback Router
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', maxWidth: '850px' }}>
          When an upstream provider experiences outages or rate limits (e.g. OpenRouter <code>HTTP 429 Too Many Requests</code> or OpenAI gateway timeouts), ModelPulse AI computes high-uptime, drop-in replacement models with zero downtime.
        </p>

        {/* Model Selector dropdown */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginTop: '1.25rem',
          flexWrap: 'wrap',
          background: 'rgba(0, 0, 0, 0.4)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)'
        }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            SELECT AFFECTED MODEL:
          </span>
          <select
            value={targetId}
            onChange={(e) => onSelectModel(e.target.value)}
            style={{
              background: '#162035',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              color: '#fff',
              padding: '0.5rem 0.85rem',
              fontSize: '0.875rem',
              fontWeight: 700,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.status === 'down' ? '🔴' : m.status === 'rate_limited' ? '🟠' : '🟢'} {m.name} ({m.providerName})
              </option>
            ))}
          </select>

          <span className={`status-pill ${currentTarget.status}`}>
            <span className={`status-dot ${currentTarget.status}`} />
            Current Status: {currentTarget.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Target Model Problem Box & Fallback Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Left: Original Target Breakdown */}
        <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fca5a5', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Current Model Experiencing Issues
          </div>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>
            {currentTarget.name}
          </h3>
          <div style={{ fontSize: '0.8rem', color: currentTarget.providerBadgeColor, marginBottom: '0.75rem' }}>
            {currentTarget.providerName} · {currentTarget.categoryLabel}
          </div>

          {currentTarget.statusMessage && (
            <div style={{
              background: 'rgba(0, 0, 0, 0.65)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.65rem',
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              color: '#f87171',
              marginBottom: '0.85rem',
              lineHeight: 1.4
            }}>
              {currentTarget.statusMessage}
            </div>
          )}

          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong>Recommendation rationale:</strong> {fallbackInfo.reason}
          </div>
        </div>

        {/* Right: Selected Fallback Summary */}
        {activeReplacement && (
          <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase' }}>
                Active Recommended Replacement
              </div>
              <span className="status-pill operational">
                <span className="status-dot operational pulse-operational" />
                99.9% Uptime
              </span>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>
              {activeReplacement.name}
            </h3>
            <div style={{ fontSize: '0.8rem', color: activeReplacement.providerBadgeColor, marginBottom: '0.75rem' }}>
              {activeReplacement.providerName} · {activeReplacement.freeTierType}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.5rem',
              background: 'rgba(0, 0, 0, 0.35)',
              padding: '0.65rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '0.85rem',
              textAlign: 'center',
              fontSize: '0.75rem'
            }}>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Speed</div>
                <div style={{ fontWeight: 700, color: '#34d399' }}>{activeReplacement.metrics.tokensPerSec} t/s</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Latency</div>
                <div style={{ fontWeight: 700, color: '#fff' }}>{activeReplacement.metrics.ttftMs}ms</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Context</div>
                <div style={{ fontWeight: 700, color: 'var(--brand-cyan)' }}>{(activeReplacement.contextWindow / 1000).toLocaleString()}k</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={handleActivateFallback}
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem' }}
              >
                <Zap size={14} />
                {activatedSuccess ? 'Fallback Activated! 🎉' : 'Test Activate Fallback'}
              </button>

              <button
                onClick={() => onInspectModel(activeReplacement.id)}
                className="btn-secondary"
                style={{ fontSize: '0.8rem' }}
              >
                Inspect
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top 3 Alternative Cards Matrix */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginBottom: '0.85rem' }}>
          Compare Top 3 Drop-in Replacements for {currentTarget.shortName}
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {[fallbackInfo.primaryFallback, fallbackInfo.secondaryFallback, fallbackInfo.tertiaryFallback].map((fb, idx) => {
            const isSelected = activeReplacement?.id === fb.id;
            return (
              <div
                key={fb.id}
                onClick={() => setSelectedReplacementId(fb.id)}
                className="glass-panel"
                style={{
                  padding: '1.1rem',
                  cursor: 'pointer',
                  border: isSelected ? '2px solid var(--brand-cyan)' : '1px solid var(--border-subtle)',
                  background: isSelected ? 'rgba(0, 242, 254, 0.08)' : 'var(--bg-card)',
                  position: 'relative'
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: idx === 0 ? '#10b981' : 'rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.675rem',
                  fontWeight: 800,
                  padding: '0.15rem 0.45rem',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  {idx === 0 ? '★ TOP CHOICE' : `#${idx + 1} ALTERNATIVE`}
                </div>

                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: fb.providerBadgeColor, marginBottom: '0.2rem' }}>
                  {fb.providerName}
                </div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                  {fb.name}
                </h4>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.65rem' }}>
                  <span className="free-badge free-100">{fb.freeTierType}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {fb.rateLimits.rpm ? `${fb.rateLimits.rpm} RPM` : 'Unlimited'}
                  </span>
                </div>

                <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  {fb.description.slice(0, 95)}...
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>Speed: <strong style={{ color: '#34d399' }}>{fb.metrics.tokensPerSec} t/s</strong></span>
                  <span>TTFT: <strong style={{ color: '#fff' }}>{fb.metrics.ttftMs}ms</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Instant Drop-in Configuration Generator */}
      {activeReplacement && (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={18} color="var(--brand-cyan)" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>
                Instant Fallback Configuration for {activeReplacement.name}
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {/* Code Format Selectors */}
              <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(0, 0, 0, 0.4)', padding: '3px', borderRadius: 'var(--radius-sm)' }}>
                {(['openai', 'cursor', 'continue', 'cline', 'python', 'curl'] as ConfigFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setActiveFormat(fmt)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '4px',
                      border: 'none',
                      background: activeFormat === fmt ? 'var(--brand-cyan)' : 'transparent',
                      color: activeFormat === fmt ? '#000' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.725rem',
                      cursor: 'pointer',
                      textTransform: 'uppercase'
                    }}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <button onClick={handleCopy} className="btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}>
                {copied ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                {copied ? 'Copied Config!' : 'Copy Config'}
              </button>
            </div>
          </div>

          <pre style={{
            background: '#0a0e1a',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem',
            color: '#38bdf8',
            fontSize: '0.85rem',
            overflowX: 'auto',
            maxHeight: '260px'
          }}>
            <code>{generateDropinConfig(activeReplacement, activeFormat)}</code>
          </pre>

          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            💡 <strong>Quick tip:</strong> Paste this directly into your IDE/CLI configuration to automatically bypass the <code>{currentTarget.shortName}</code> upstream outage without changing your application code.
          </p>
        </div>
      )}
    </section>
  );
};
