import React, { useState, useMemo } from 'react';
import { 
  LayoutGrid, 
  Table as TableIcon, 
  CheckCircle, 
  AlertTriangle, 
  ArrowUpDown, 
  SlidersHorizontal,
  X,
  ExternalLink,
  Globe
} from 'lucide-react';
import type { AIModel } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { ModelCard } from './ModelCard';

interface ModelCatalogProps {
  models: AIModel[];
  searchQuery: string;
  onInspectModel: (modelId: string) => void;
  onCopyConfig: (model: AIModel) => void;
  onFallbackClick: (modelId: string) => void;
}

export const ModelCatalog: React.FC<ModelCatalogProps> = ({
  models,
  searchQuery,
  onInspectModel,
  onCopyConfig,
  onFallbackClick
}) => {
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [selectedFreeTier, setSelectedFreeTier] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'speed' | 'context' | 'uptime' | 'latency'>('recommended');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Filtered & Sorted Models
  const filteredModels = useMemo(() => {
    return models
      .filter((model) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = model.name.toLowerCase().includes(q) || model.shortName.toLowerCase().includes(q);
          const matchesProvider = model.providerName.toLowerCase().includes(q);
          const matchesTags = model.tags.some((t) => t.toLowerCase().includes(q));
          const matchesDesc = model.description.toLowerCase().includes(q);
          if (!matchesName && !matchesProvider && !matchesTags && !matchesDesc) {
            return false;
          }
        }

        // Provider filter
        if (selectedProvider !== 'all' && model.providerId !== selectedProvider) {
          return false;
        }

        // Free tier filter
        if (selectedFreeTier !== 'all') {
          if (selectedFreeTier === '100% Free' && model.freeTierType !== '100% Free') return false;
          if (selectedFreeTier === 'Free Daily Quota' && model.freeTierType !== 'Free Daily Quota') return false;
          if (selectedFreeTier === 'Free Trial Credits' && model.freeTierType !== 'Free Trial Credits') return false;
          if (selectedFreeTier === 'all_free' && model.freeTierType === 'Freemium / Paid') return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && model.category !== selectedCategory) {
          return false;
        }

        // Status filter
        if (selectedStatus === 'operational' && model.status !== 'operational') return false;
        if (selectedStatus === 'issues' && model.status === 'operational') return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'speed') return b.metrics.tokensPerSec - a.metrics.tokensPerSec;
        if (sortBy === 'latency') return a.metrics.ttftMs - b.metrics.ttftMs;
        if (sortBy === 'context') return b.contextWindow - a.contextWindow;
        if (sortBy === 'uptime') return b.metrics.uptime24h - a.metrics.uptime24h;
        // Default recommended: Down models shown with warning, then high speed free tiers
        if (a.status === 'down' && b.status !== 'down') return -1;
        if (b.status === 'down' && a.status !== 'down') return 1;
        return b.metrics.uptime24h - a.metrics.uptime24h;
      });
  }, [models, searchQuery, selectedProvider, selectedFreeTier, selectedCategory, selectedStatus, sortBy]);

  const hasActiveFilters =
    selectedProvider !== 'all' ||
    selectedFreeTier !== 'all' ||
    selectedCategory !== 'all' ||
    selectedStatus !== 'all' ||
    searchQuery.trim() !== '';

  const clearAllFilters = () => {
    setSelectedProvider('all');
    setSelectedFreeTier('all');
    setSelectedCategory('all');
    setSelectedStatus('all');
  };

  return (
    <section>
      {/* Filter Toolbar Container */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          {/* Section Heading */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <SlidersHorizontal size={18} color="var(--brand-cyan)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
              Model Discovery &amp; Live Availability Filter
            </h2>
            <span style={{
              background: 'rgba(255, 255, 255, 0.08)',
              padding: '0.15rem 0.5rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-secondary)'
            }}>
              Showing {filteredModels.length} of {models.length}
            </span>
          </div>

          {/* View Toggle and Sorter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <ArrowUpDown size={14} />
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  padding: '0.3rem 0.6rem',
                  fontSize: '0.8rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="recommended">Recommended &amp; Health</option>
                <option value="speed">Generation Speed (tokens/s)</option>
                <option value="latency">Lowest Latency (TTFT ms)</option>
                <option value="context">Largest Context Window</option>
                <option value="uptime">24h Uptime %</option>
              </select>
            </div>

            {/* View Grid vs Table */}
            <div style={{
              display: 'flex',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px'
            }}>
              <button
                onClick={() => setViewMode('grid')}
                title="Grid View"
                style={{
                  background: viewMode === 'grid' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--brand-cyan)' : 'var(--text-muted)',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.3rem 0.5rem',
                  cursor: 'pointer'
                }}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode('table')}
                title="Table View"
                style={{
                  background: viewMode === 'table' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                  color: viewMode === 'table' ? 'var(--brand-cyan)' : 'var(--text-muted)',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.3rem 0.5rem',
                  cursor: 'pointer'
                }}
              >
                <TableIcon size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Chip Groups */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Free Tier Filter Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', minWidth: '85px', textTransform: 'uppercase' }}>
              Free Status:
            </span>
            <button
              onClick={() => setSelectedFreeTier('all')}
              className={`nav-tab-item ${selectedFreeTier === 'all' ? 'active' : ''}`}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.775rem' }}
            >
              All Tiers ({models.length})
            </button>
            <button
              onClick={() => setSelectedFreeTier('100% Free')}
              className={`nav-tab-item ${selectedFreeTier === '100% Free' ? 'active' : ''}`}
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.775rem',
                color: selectedFreeTier === '100% Free' ? '#34d399' : 'var(--text-secondary)',
                border: selectedFreeTier === '100% Free' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid transparent'
              }}
            >
              🟢 100% Free Forever ({models.filter((m) => m.freeTierType === '100% Free').length})
            </button>
            <button
              onClick={() => setSelectedFreeTier('Free Daily Quota')}
              className={`nav-tab-item ${selectedFreeTier === 'Free Daily Quota' ? 'active' : ''}`}
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.775rem',
                color: selectedFreeTier === 'Free Daily Quota' ? '#60a5fa' : 'var(--text-secondary)',
                border: selectedFreeTier === 'Free Daily Quota' ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent'
              }}
            >
              🔵 Free Daily Quotas / RPM ({models.filter((m) => m.freeTierType === 'Free Daily Quota').length})
            </button>
            <button
              onClick={() => setSelectedFreeTier('Free Trial Credits')}
              className={`nav-tab-item ${selectedFreeTier === 'Free Trial Credits' ? 'active' : ''}`}
              style={{
                padding: '0.25rem 0.65rem',
                fontSize: '0.775rem',
                color: selectedFreeTier === 'Free Trial Credits' ? '#c084fc' : 'var(--text-secondary)',
                border: selectedFreeTier === 'Free Trial Credits' ? '1px solid rgba(168, 85, 247, 0.4)' : '1px solid transparent'
              }}
            >
              🟣 Free Trial Credits ({models.filter((m) => m.freeTierType === 'Free Trial Credits').length})
            </button>
          </div>

          {/* Provider Filter Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', minWidth: '85px', textTransform: 'uppercase' }}>
              Provider:
            </span>
            <button
              onClick={() => setSelectedProvider('all')}
              className={`nav-tab-item ${selectedProvider === 'all' ? 'active' : ''}`}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.775rem' }}
            >
              All Providers
            </button>
            {PROVIDERS.map((p) => {
              const count = models.filter((m) => m.providerId === p.id).length;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedProvider(p.id)}
                  className={`nav-tab-item ${selectedProvider === p.id ? 'active' : ''}`}
                  style={{
                    padding: '0.25rem 0.65rem',
                    fontSize: '0.775rem',
                    color: selectedProvider === p.id ? p.color : 'var(--text-secondary)',
                    border: selectedProvider === p.id ? `1px solid ${p.color}50` : '1px solid transparent',
                    background: selectedProvider === p.id ? `${p.color}15` : 'transparent'
                  }}
                >
                  <span>{p.logo}</span>
                  {p.name} ({count})
                </button>
              );
            })}
          </div>

          {/* Category & Status Filter Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', minWidth: '85px', textTransform: 'uppercase' }}>
                Capability:
              </span>
              <button
                onClick={() => setSelectedCategory('all')}
                className={`nav-tab-item ${selectedCategory === 'all' ? 'active' : ''}`}
                style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem' }}
              >
                All
              </button>
              <button
                onClick={() => setSelectedCategory('coding')}
                className={`nav-tab-item ${selectedCategory === 'coding' ? 'active' : ''}`}
                style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem' }}
              >
                💻 Coding &amp; AST
              </button>
              <button
                onClick={() => setSelectedCategory('reasoning')}
                className={`nav-tab-item ${selectedCategory === 'reasoning' ? 'active' : ''}`}
                style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem' }}
              >
                🧠 Deep Reasoning (R1 / Nemotron)
              </button>
              <button
                onClick={() => setSelectedCategory('chat')}
                className={`nav-tab-item ${selectedCategory === 'chat' ? 'active' : ''}`}
                style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem' }}
              >
                ⚡ Fast Chat &amp; Autocomplete
              </button>
            </div>

            {/* Health status filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={() => setSelectedStatus(selectedStatus === 'operational' ? 'all' : 'operational')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: selectedStatus === 'operational' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  color: selectedStatus === 'operational' ? '#34d399' : 'var(--text-secondary)',
                  border: selectedStatus === 'operational' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-subtle)'
                }}
              >
                <CheckCircle size={13} color="#10b981" />
                Only Operational
              </button>

              <button
                onClick={() => setSelectedStatus(selectedStatus === 'issues' ? 'all' : 'issues')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: selectedStatus === 'issues' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  color: selectedStatus === 'issues' ? '#f87171' : 'var(--text-secondary)',
                  border: selectedStatus === 'issues' ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid var(--border-subtle)'
                }}
              >
                <AlertTriangle size={13} color="#ef4444" />
                Show Outages / Degraded
              </button>

              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.2rem 0.55rem',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  <X size={12} /> Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Provider Official Hub & Verified Data Portal Banner */}
      {selectedProvider !== 'all' && (() => {
        const activeProvider = PROVIDERS.find((p) => p.id === selectedProvider);
        if (!activeProvider) return null;
        return (
          <div className="glass-panel" style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '1.5rem',
            borderLeft: `4px solid ${activeProvider.color}`,
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(0, 0, 0, 0.4) 100%)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.75rem' }}>{activeProvider.logo}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
                      {activeProvider.name} Official Verified Hub
                    </h3>
                    <span className={`status-pill ${activeProvider.overallStatus}`}>
                      <span className={`status-dot ${activeProvider.overallStatus}`} />
                      {activeProvider.overallStatus}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {activeProvider.description}
                  </p>
                </div>
              </div>

              {/* Action Buttons to open real official pages */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                {activeProvider.statusPageUrl && (
                  <a
                    href={activeProvider.statusPageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)', textDecoration: 'none' }}
                  >
                    <Globe size={13} />
                    Official Live Status <ExternalLink size={11} />
                  </a>
                )}
                {activeProvider.officialPricingUrl && (
                  <a
                    href={activeProvider.officialPricingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.4)', textDecoration: 'none' }}
                  >
                    💰 Pricing & Quotas <ExternalLink size={11} />
                  </a>
                )}
                <a
                  href={activeProvider.dashboardUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', textDecoration: 'none' }}
                >
                  ⚡ Developer Console <ExternalLink size={11} />
                </a>
                <a
                  href={activeProvider.apiKeyHelpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', textDecoration: 'none' }}
                >
                  🔑 Get API Key <ExternalLink size={11} />
                </a>
              </div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.5rem 0.85rem',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              <div>
                <strong>Free Tier &amp; Grant Policy:</strong> {activeProvider.freeTierSummary}
              </div>
              <div style={{ color: activeProvider.creditCardRequired ? '#f87171' : '#34d399', fontWeight: 600 }}>
                {activeProvider.creditCardRequired ? '💳 Credit card required' : '✨ Zero credit card needed'}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Grid or Table Layout */}
      {filteredModels.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <AlertTriangle size={36} color="var(--brand-cyan)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
            No matching models found
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            Try clearing search keywords or selecting "All Tiers".
          </p>
          <button onClick={clearAllFilters} className="btn-primary">
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '1.25rem'
        }}>
          {filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              onInspect={onInspectModel}
              onCopyConfig={onCopyConfig}
              onFallbackClick={onFallbackClick}
            />
          ))}
        </div>
      ) : (
        /* Sleek Table View */
        <div className="glass-panel" style={{ overflowX: 'auto', padding: '0.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-medium)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Model / Provider</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status &amp; Uptime</th>
                <th style={{ padding: '0.85rem 1rem' }}>Free Tier Details</th>
                <th style={{ padding: '0.85rem 1rem' }}>Latency (TTFT)</th>
                <th style={{ padding: '0.85rem 1rem' }}>Speed (t/s)</th>
                <th style={{ padding: '0.85rem 1rem' }}>Context</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredModels.map((model) => {
                const prov = PROVIDERS.find((p) => p.id === model.providerId);
                const provUrl = prov?.officialPricingUrl || prov?.website || prov?.dashboardUrl || 'https://openrouter.ai';
                return (
                  <tr
                    key={model.id}
                    onClick={() => onInspectModel(model.id)}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 700, color: '#fff' }}>{model.name}</div>
                      <div style={{ fontSize: '0.75rem', color: model.providerBadgeColor }}>
                        {model.providerName}
                      </div>
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span className={`status-dot ${model.status} ${model.status === 'down' ? 'pulse-down' : model.status === 'operational' ? 'pulse-operational' : ''}`} />
                        <span style={{ fontWeight: 600, textTransform: 'capitalize', color: model.status === 'down' ? '#f87171' : '#fff' }}>
                          {model.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                        {model.metrics.uptime24h}% (24h)
                      </div>
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span className="free-badge free-100" style={{ fontSize: '0.725rem' }}>
                        {model.freeTierType}
                      </span>
                      <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {model.rateLimits.rpm ? `${model.rateLimits.rpm} RPM` : 'Unlimited'}
                      </div>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', color: '#fff', fontWeight: 600 }}>
                      {model.metrics.ttftMs}ms
                    </td>

                    <td style={{ padding: '0.85rem 1rem', color: '#34d399', fontWeight: 700 }}>
                      {model.metrics.tokensPerSec} t/s
                    </td>

                    <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                      {(model.contextWindow / 1000).toLocaleString()}k
                    </td>

                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <a
                          href={provUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="btn-secondary"
                          style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem', textDecoration: 'none', color: '#38bdf8' }}
                          title="Open official site"
                        >
                          <ExternalLink size={11} /> Official
                        </a>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectModel(model.id);
                          }}
                          className="btn-primary"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
