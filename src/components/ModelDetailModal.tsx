import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Zap, 
  Copy, 
  Check, 
  Code2, 
  ShieldAlert, 
  ArrowRight, 
  ExternalLink
} from 'lucide-react';
import type { AIModel, ProbeResult } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { probeModelEndpoint } from '../services/apiProber';
import { generateDropinConfig } from '../services/fallbackRouter';
import type { ConfigFormat } from '../services/fallbackRouter';
import { LiveSparkline } from './LiveSparkline';

interface ModelDetailModalProps {
  model: AIModel | null;
  models: AIModel[];
  onClose: () => void;
  onSelectFallback: (modelId: string) => void;
}

export const ModelDetailModal: React.FC<ModelDetailModalProps> = ({
  model,
  models,
  onClose,
  onSelectFallback
}) => {
  const [activeCodeTab, setActiveCodeTab] = useState<ConfigFormat>('openai');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);

  if (!model) return null;

  const provider = PROVIDERS.find((p) => p.id === model.providerId);
  const codeSnippet = generateDropinConfig(model, activeCodeTab);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handlePing = async () => {
    setIsProbing(true);
    try {
      const result = await probeModelEndpoint(model);
      setProbeResult(result);
    } catch {
      // ignore
    } finally {
      setIsProbing(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div style={{
          padding: '1.5rem 1.75rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          position: 'sticky',
          top: 0,
          background: '#111726',
          zIndex: 10
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: model.providerBadgeColor,
                background: `${model.providerBadgeColor}18`,
                border: `1px solid ${model.providerBadgeColor}40`,
                padding: '0.2rem 0.6rem',
                borderRadius: 'var(--radius-sm)'
              }}>
                {model.providerName}
              </span>

              <span className={`status-pill ${model.status}`}>
                <span className={`status-dot ${model.status}`} />
                {model.status.replace('_', ' ')}
              </span>

              <span className="free-badge free-100">
                <Sparkles size={11} />
                {model.freeTierType}
              </span>
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff' }}>
              {model.name}
            </h2>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Outage Banner if Down */}
          {model.status === 'down' && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.45)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              color: '#fca5a5'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.3rem', color: '#f87171' }}>
                <ShieldAlert size={16} />
                Critical Upstream Outage Detected
              </div>
              <div style={{
                background: 'rgba(0, 0, 0, 0.5)',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'monospace',
                fontSize: '0.775rem',
                color: '#f87171',
                margin: '0.5rem 0'
              }}>
                {model.statusMessage}
              </div>
              <p style={{ fontSize: '0.8rem' }}>
                We recommend switching to an active fallback immediately below.
              </p>
            </div>
          )}

          {/* Description & Best For */}
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '0.75rem' }}>
              {model.description}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>BEST FOR:</span>
              {model.bestFor.map((item, idx) => (
                <span
                  key={idx}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.2rem 0.55rem',
                    fontSize: '0.75rem',
                    color: '#fff'
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Key Specifications Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.85rem'
          }}>
            <div className="glass-panel" style={{ padding: '0.85rem' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                Context Window
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--brand-cyan)', marginTop: '0.2rem' }}>
                {model.contextWindow.toLocaleString()} tokens
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                ~{Math.round(model.contextWindow * 0.75 / 1000)}k words capacity
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '0.85rem' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                Free Tier Limits
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399', marginTop: '0.2rem' }}>
                {model.rateLimits.rpm ? `${model.rateLimits.rpm} RPM` : 'Unlimited'}
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                {model.rateLimits.tpm ? `${(model.rateLimits.tpm / 1000).toLocaleString()}k TPM` : 'No hard throttle'}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '0.85rem' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                Performance &amp; Speed
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginTop: '0.2rem' }}>
                {model.metrics.tokensPerSec} tokens/sec
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                {model.metrics.ttftMs}ms TTFT latency
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '0.85rem' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                Credit Card Required?
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: model.requiresCreditCard ? '#f59e0b' : '#34d399', marginTop: '0.2rem' }}>
                {model.requiresCreditCard ? 'Yes (Card needed)' : 'No (100% Free)'}
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                {model.pricing.creditsOnSignup || 'Direct developer access'}
              </div>
            </div>
          </div>

          {/* Real-time Oscilloscope Telemetry Card */}
          <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(10, 15, 26, 0.8)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className={`status-dot ${model.status} ${model.status === 'down' ? 'pulse-down' : 'pulse-operational'}`} />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>
                  Live Telemetry Oscilloscope (60-second window)
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                Latest: <strong style={{ color: model.status === 'down' ? '#f87171' : '#34d399' }}>{model.metrics.latencyMs}ms ({model.metrics.uptime24h}% Uptime)</strong>
              </span>
            </div>

            <div style={{ width: '100%', overflow: 'hidden' }}>
              <LiveSparkline
                data={model.metrics.sparklineHistory}
                status={model.status}
                width={700}
                height={55}
                isLive={true}
              />
            </div>
          </div>

          {/* Live Ping Probe Console */}
          <div className="glass-panel" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>
                <Zap size={16} color="var(--brand-cyan)" />
                Live Endpoint Health Probe
              </div>
              <button
                onClick={handlePing}
                disabled={isProbing}
                className="btn-primary"
                style={{ padding: '0.35rem 0.8rem', fontSize: '0.775rem' }}
              >
                {isProbing ? 'Sending HTTP Probe...' : 'Send Live Ping'}
              </button>
            </div>

            {probeResult ? (
              <div style={{
                background: 'rgba(0, 0, 0, 0.6)',
                border: `1px solid ${probeResult.status === 'operational' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem',
                fontFamily: 'monospace',
                fontSize: '0.8rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', color: probeResult.status === 'operational' ? '#34d399' : '#f87171' }}>
                  <span>HTTP {probeResult.httpCode} {probeResult.status.toUpperCase()}</span>
                  <span>Latency: {probeResult.latencyMs}ms</span>
                </div>
                {probeResult.responseSnippet && (
                  <div style={{ color: 'var(--text-primary)' }}>
                    {probeResult.responseSnippet}
                  </div>
                )}
                {probeResult.errorMessage && (
                  <div style={{ color: '#fca5a5' }}>
                    {probeResult.errorMessage}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                Click "Send Live Ping" to test roundtrip response time and HTTP status for {model.endpointUrl}.
              </div>
            )}
          </div>

          {/* Interactive Code Configuration Generator */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.95rem' }}>
                <Code2 size={18} color="var(--brand-cyan)" />
                Drop-in IDE &amp; CLI Configuration
              </div>

              <button onClick={handleCopy} className="btn-primary" style={{ padding: '0.35rem 0.8rem', fontSize: '0.775rem' }}>
                {copiedCode ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                {copiedCode ? 'Copied to Clipboard!' : 'Copy Config'}
              </button>
            </div>

            {/* Code Tabs */}
            <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
              {(['openai', 'cursor', 'continue', 'cline', 'python', 'curl'] as ConfigFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setActiveCodeTab(fmt)}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid',
                    borderColor: activeCodeTab === fmt ? 'var(--brand-cyan)' : 'var(--border-subtle)',
                    background: activeCodeTab === fmt ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    color: activeCodeTab === fmt ? 'var(--brand-cyan)' : 'var(--text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.775rem',
                    cursor: 'pointer',
                    textTransform: 'uppercase'
                  }}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Code Block */}
            <pre style={{
              background: 'rgba(0, 0, 0, 0.75)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              color: '#38bdf8',
              fontSize: '0.825rem',
              overflowX: 'auto',
              maxHeight: '220px'
            }}>
              <code>{codeSnippet}</code>
            </pre>
          </div>

          {/* Recommended Fallback Alternatives */}
          {model.recommendedFallbacks.length > 0 && (
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.6rem' }}>
                Recommended Fallback Replacements (If {model.shortName} goes down)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.65rem' }}>
                {model.recommendedFallbacks.map((fbId) => {
                  const fb = models.find((m) => m.id === fbId);
                  if (!fb) return null;
                  return (
                    <div
                      key={fb.id}
                      onClick={() => onSelectFallback(fb.id)}
                      style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.75rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--brand-cyan)')}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.85rem' }}>{fb.name}</div>
                        <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                          {fb.providerName} · {fb.metrics.latencyMs}ms · {fb.freeTierType}
                        </div>
                      </div>
                      <ArrowRight size={14} color="var(--brand-cyan)" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Provider External Links & Real Data Sources */}
          {provider && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.825rem',
              color: 'var(--text-muted)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span>Official Provider Source: <strong style={{ color: '#fff' }}>{provider.name}</strong></span>
                <span style={{ fontSize: '0.75rem', color: '#10b981' }}>● Live API Data Verified</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {provider.statusPageUrl && (
                  <a href={provider.statusPageUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.775rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#38bdf8' }}>
                    🌐 Official Live Status Page <ExternalLink size={12} />
                  </a>
                )}
                {provider.officialPricingUrl && (
                  <a href={provider.officialPricingUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.775rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#34d399' }}>
                    💰 Official Pricing & Quotas <ExternalLink size={12} />
                  </a>
                )}
                <a href={provider.dashboardUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.775rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  ⚡ Developer Console <ExternalLink size={12} />
                </a>
                <a href={provider.apiKeyHelpUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.775rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  🔑 Get API Key <ExternalLink size={12} />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
