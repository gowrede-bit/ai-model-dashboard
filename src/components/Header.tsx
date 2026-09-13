import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  Key, 
  Search,
  Layers, 
  Radio, 
  Cpu, 
  Calculator,
  RefreshCw,
  Flame
} from 'lucide-react';
import type { AIModel } from '../types/model';

interface HeaderProps {
  models: AIModel[];
  activeTab: 'catalog' | 'fallbacks' | 'playground' | 'quota';
  setActiveTab: (tab: 'catalog' | 'fallbacks' | 'playground' | 'quota') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenApiKeys: () => void;
  onRefreshTelemetry: () => void;
  isRefreshing: boolean;
  isStreaming: boolean;
  onToggleStreaming: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  models,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onOpenApiKeys,
  onRefreshTelemetry,
  isRefreshing,
  isStreaming,
  onToggleStreaming
}) => {
  const [timeUtc, setTimeUtc] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeUtc(now.toUTCString().slice(17, 25) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalModels = models.length;
  const freeModels = models.filter((m) => m.freeTierType === '100% Free' || m.freeTierType === 'Free Daily Quota' || m.freeTierType === 'Free Trial Credits').length;
  const operationalModels = models.filter((m) => m.status === 'operational').length;
  const healthPercent = Math.round((operationalModels / totalModels) * 100);
  const downModels = models.filter((m) => m.status === 'down' || m.status === 'degraded').length;

  return (
    <header style={{ marginBottom: '2rem' }}>
      {/* Top Meta Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.5rem 0',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '1.25rem',
        fontSize: '0.8rem',
        color: 'var(--text-muted)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={onToggleStreaming}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: isStreaming ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)',
              border: isStreaming ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-full)',
              color: isStreaming ? '#34d399' : 'var(--text-muted)',
              padding: '0.2rem 0.65rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: isStreaming ? '0 0 12px rgba(16, 185, 129, 0.25)' : 'none'
            }}
          >
            <span className={`status-dot ${isStreaming ? 'operational pulse-operational' : 'degraded'}`} />
            {isStreaming ? 'LIVE TELEMETRY: 60 FPS' : 'PAUSED (Click to Resume)'}
          </button>

          <span style={{ color: 'var(--border-medium)' }}>|</span>
          <span>NOC Clock: <strong style={{ color: 'var(--text-secondary)' }}>{timeUtc}</strong></span>
          <span style={{ color: 'var(--border-medium)' }}>|</span>
          <span style={{ color: 'var(--brand-cyan)' }}>⚡ Auto-probing 45 nodes</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button 
            onClick={onRefreshTelemetry}
            disabled={isRefreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.8rem'
            }}
          >
            <RefreshCw size={13} style={{ animation: isRefreshing ? 'radar-sweep 1s linear infinite' : 'none' }} />
            {isRefreshing ? 'Pinging Nodes...' : 'Probe All Endpoints'}
          </button>

          <button
            onClick={onOpenApiKeys}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              padding: '0.2rem 0.6rem',
              fontSize: '0.775rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Key size={13} color="var(--brand-cyan)" />
            API Keys &amp; Config
          </button>
        </div>
      </div>

      {/* Main Brand & Hero Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.2) 0%, rgba(118, 185, 0, 0.25) 100%)',
            border: '1px solid rgba(0, 242, 254, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 24px rgba(0, 242, 254, 0.25)'
          }}>
            <Activity size={32} color="var(--brand-cyan)" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h1 style={{ 
                fontSize: '1.85rem', 
                fontWeight: 800, 
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #ffffff 30%, #00f2fe 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                ModelPulse AI
              </h1>
              <span style={{
                background: 'rgba(0, 242, 254, 0.15)',
                color: 'var(--brand-cyan)',
                border: '1px solid rgba(0, 242, 254, 0.3)',
                padding: '0.15rem 0.5rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.7rem',
                fontWeight: 700
              }}>
                v2.4 LIVE
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', marginTop: '0.2rem' }}>
              Real-time multi-provider model tracker, free tier validator &amp; smart fallback router for <strong>Google AI Studio</strong>, <strong>OpenAI</strong>, <strong>Anthropic</strong>, <strong>Groq</strong>, <strong>DeepSeek</strong> &amp; <strong>OpenRouter</strong>.
            </p>
          </div>
        </div>

        {/* Global Key Metrics Pills */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Cpu size={20} color="var(--brand-cyan)" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Monitored</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>{totalModels} Models</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Sparkles size={20} color="#34d399" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Free / Quota Tiers</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#34d399' }}>{freeModels} Available</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShieldCheck size={20} color={healthPercent > 90 ? '#10b981' : '#f59e0b'} />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Uptime Health</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: healthPercent > 90 ? '#10b981' : '#f59e0b' }}>{healthPercent}%</div>
            </div>
          </div>

          {downModels > 0 && (
            <div 
              className="glass-panel" 
              onClick={() => setActiveTab('fallbacks')}
              style={{ 
                padding: '0.6rem 1rem', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem', 
                borderColor: 'rgba(239, 68, 68, 0.4)',
                cursor: 'pointer',
                background: 'rgba(239, 68, 68, 0.1)'
              }}
            >
              <AlertTriangle size={20} color="#ef4444" className="pulse-down" />
              <div>
                <div style={{ fontSize: '0.7rem', color: '#fca5a5', textTransform: 'uppercase', fontWeight: 700 }}>Outages / Degraded</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ef4444' }}>{downModels} Active</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs and Global Search */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {/* Navigation Tabs */}
        <nav className="nav-tab-bar">
          <button
            className={`nav-tab-item ${activeTab === 'catalog' ? 'active cyan' : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            <Layers size={16} />
            Model Catalog &amp; Health Matrix
          </button>

          <button
            className={`nav-tab-item ${activeTab === 'fallbacks' ? 'active' : ''}`}
            onClick={() => setActiveTab('fallbacks')}
            style={activeTab === 'fallbacks' ? { background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', borderColor: 'rgba(239, 68, 68, 0.4)' } : {}}
          >
            <Flame size={16} color={activeTab === 'fallbacks' ? '#ef4444' : 'currentColor'} />
            Outage &amp; Fallback Router
            {downModels > 0 && (
              <span style={{
                background: '#ef4444',
                color: '#fff',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                fontSize: '0.675rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800
              }}>
                {downModels}
              </span>
            )}
          </button>

          <button
            className={`nav-tab-item ${activeTab === 'playground' ? 'active' : ''}`}
            onClick={() => setActiveTab('playground')}
          >
            <Radio size={16} />
            Multi-Model Playground &amp; Speed Test
          </button>

          <button
            className={`nav-tab-item ${activeTab === 'quota' ? 'active' : ''}`}
            onClick={() => setActiveTab('quota')}
          >
            <Calculator size={16} />
            Free Quota &amp; Savings Calculator
          </button>
        </nav>

        {/* Instant Search Bar */}
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search models, NIM, Ox Alpha, MiniMax..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 2.2rem 0.65rem 2.2rem',
              background: 'rgba(16, 22, 34, 0.85)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
              outline: 'none',
              transition: 'border-color var(--transition-fast)'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '0.8rem'
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
