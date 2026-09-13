import { useState } from 'react';
import { 
  Zap, 
  Copy, 
  Check, 
  ArrowUpRight, 
  Sparkles, 
  Terminal, 
  ShieldAlert,
  ExternalLink,
  Globe
} from 'lucide-react';
import type { AIModel, ProbeResult } from '../types/model';
import { probeModelEndpoint } from '../services/apiProber';
import { PROVIDERS } from '../data/providersData';
import { LiveSparkline } from './LiveSparkline';

interface ModelCardProps {
  model: AIModel;
  onInspect: (modelId: string) => void;
  onCopyConfig: (model: AIModel) => void;
  onFallbackClick: (modelId: string) => void;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  model,
  onInspect,
  onCopyConfig,
  onFallbackClick
}) => {
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const provider = PROVIDERS.find((p) => p.id === model.providerId);
  const officialSourceUrl = provider?.officialPricingUrl || provider?.website || provider?.dashboardUrl || 'https://openrouter.ai';
  const officialStatusUrl = provider?.statusPageUrl || provider?.website || 'https://openrouter.ai/activity';

  const handlePing = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCopyConfig(model);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFreeBadgeClass = () => {
    switch (model.freeTierType) {
      case '100% Free':
        return 'free-100';
      case 'Free Daily Quota':
        return 'free-quota';
      case 'Free Trial Credits':
        return 'free-credits';
      default:
        return 'freemium';
    }
  };

  return (
    <div
      className="glass-panel"
      onClick={() => onInspect(model.id)}
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: 'pointer',
        position: 'relative',
        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        borderLeft: `4px solid ${model.status === 'down' ? '#ef4444' : model.providerBadgeColor}`
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 12px 30px rgba(0, 0, 0, 0.5)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
    >
      {/* Top Header Row: Provider Badge + Free Tier Badge */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <a
            href={provider?.website || officialSourceUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            title={`Open official ${model.providerName} website`}
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: model.providerBadgeColor,
              background: `${model.providerBadgeColor}15`,
              border: `1px solid ${model.providerBadgeColor}30`,
              padding: '0.2rem 0.6rem',
              borderRadius: 'var(--radius-sm)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              textDecoration: 'none',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = `${model.providerBadgeColor}30`)}
            onMouseLeave={(e) => (e.currentTarget.style.background = `${model.providerBadgeColor}15`)}
          >
            {model.providerName}
            <ExternalLink size={10} />
          </a>

          <span className={`free-badge ${getFreeBadgeClass()}`}>
            <Sparkles size={11} />
            {model.freeTierType}
          </span>
        </div>

        {/* Model Title & Category */}
        <div style={{ marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>
            {model.name}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            <span>{model.categoryLabel}</span>
            {model.parameterSize && (
              <>
                <span>•</span>
                <span style={{ color: 'var(--text-secondary)' }}>{model.parameterSize}</span>
              </>
            )}
            {model.openCodeCompatible && (
              <>
                <span>•</span>
                <span style={{ color: 'var(--brand-cyan)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  <Terminal size={11} /> OpenCode Ready
                </span>
              </>
            )}
          </div>
        </div>

        {/* Status Indicator & Sparkline */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 0, 0, 0.3)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '0.5rem 0.75rem',
          marginBottom: '0.85rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className={`status-dot ${model.status} ${model.status === 'down' ? 'pulse-down' : model.status === 'operational' ? 'pulse-operational' : 'pulse-degraded'}`} />
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize', color: model.status === 'down' ? '#f87171' : '#fff' }}>
                {model.status.replace('_', ' ')}
              </div>
              <div style={{ fontSize: '0.675rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span>{model.metrics.latencyMs}ms RTT</span>
                <span>•</span>
                <a
                  href={officialStatusUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ color: '#38bdf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}
                  title="View official live status feed"
                >
                  Status <ExternalLink size={9} />
                </a>
              </div>
            </div>
          </div>

          {/* Real-time Animated Sparkline */}
          <div title="Real-time Live Network Telemetry Sparkline & Signal Beacon">
            <LiveSparkline
              data={model.metrics.sparklineHistory}
              status={model.status}
              width={125}
              height={30}
            />
          </div>
        </div>

        {/* Outage Notice if Down */}
        {model.status === 'down' && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.5rem 0.65rem',
            marginBottom: '0.85rem',
            fontSize: '0.75rem',
            color: '#fca5a5'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: '#f87171', marginBottom: '0.2rem' }}>
              <ShieldAlert size={13} />
              Upstream Outage Detected
            </div>
            <div style={{ color: 'rgba(254, 202, 202, 0.9)', fontSize: '0.7rem' }}>
              {model.statusMessage?.slice(0, 100)}...
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFallbackClick(model.id);
              }}
              style={{
                marginTop: '0.4rem',
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                padding: '0.25rem 0.55rem',
                fontSize: '0.675rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Get Fallback
            </button>
          </div>
        )}

        {/* Model Metrics Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.5rem',
          marginBottom: '0.85rem',
          fontSize: '0.775rem'
        }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.4rem 0.5rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.675rem' }}>Speed / TTFT</div>
            <div style={{ fontWeight: 700, color: '#fff', marginTop: '0.1rem' }}>
              {model.metrics.ttftMs}ms · {model.metrics.tokensPerSec} t/s
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.4rem 0.5rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.675rem' }}>Context</div>
            <div style={{ fontWeight: 700, color: '#fff', marginTop: '0.1rem' }}>
              {(model.contextWindow / 1000).toLocaleString()}k tokens
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.4rem 0.5rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.675rem' }}>Rate Limit</div>
            <div style={{ fontWeight: 700, color: '#34d399', marginTop: '0.1rem' }}>
              {model.rateLimits.rpm ? `${model.rateLimits.rpm} RPM` : 'Unlimited'}
            </div>
          </div>
        </div>

        {/* Probe Test Output Box if triggered */}
        {probeResult && (
          <div style={{
            background: probeResult.status === 'operational' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${probeResult.status === 'operational' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.4)'}`,
            borderRadius: 'var(--radius-sm)',
            padding: '0.45rem 0.6rem',
            fontSize: '0.725rem',
            marginBottom: '0.85rem',
            fontFamily: 'monospace',
            color: probeResult.status === 'operational' ? '#34d399' : '#f87171'
          }}>
            <div>
              HTTP {probeResult.httpCode} · {probeResult.latencyMs}ms ({probeResult.timestamp})
            </div>
            {probeResult.errorMessage && (
              <div style={{ marginTop: '0.2rem', color: '#fca5a5' }}>
                {probeResult.errorMessage.slice(0, 90)}...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card Actions Footer with Direct Official Real Data Link */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '0.75rem',
        borderTop: '1px solid var(--border-subtle)',
        gap: '0.4rem',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={handlePing}
          disabled={isProbing}
          className="btn-secondary"
          style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem', flex: 1, minWidth: '70px', justifyContent: 'center' }}
          title="Run live client network probe"
        >
          <Zap size={12} color="var(--brand-cyan)" />
          {isProbing ? 'Pinging...' : 'Ping'}
        </button>

        <a
          href={officialSourceUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="btn-secondary"
          style={{ 
            padding: '0.35rem 0.55rem', 
            fontSize: '0.75rem', 
            flex: 1, 
            minWidth: '85px',
            justifyContent: 'center', 
            textDecoration: 'none',
            color: '#38bdf8',
            borderColor: 'rgba(56, 189, 248, 0.3)'
          }}
          title={`Open ${model.providerName} official documentation & pricing`}
        >
          <Globe size={12} />
          Official Site <ExternalLink size={10} />
        </a>

        <button
          onClick={handleCopy}
          className="btn-secondary"
          style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem', flex: 1, minWidth: '65px', justifyContent: 'center' }}
          title="Copy drop-in configuration"
        >
          {copied ? <Check size={12} color="#34d399" /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Config'}
        </button>

        <button
          onClick={() => onInspect(model.id)}
          className="btn-primary"
          style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', flex: 1, minWidth: '70px', justifyContent: 'center' }}
        >
          Inspect
          <ArrowUpRight size={12} />
        </button>
      </div>
    </div>
  );
};
