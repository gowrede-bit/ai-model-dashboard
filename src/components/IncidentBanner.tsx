import React, { useState } from 'react';
import { AlertOctagon, ChevronDown, ChevronUp, ArrowRight, Zap, ExternalLink, Activity } from 'lucide-react';
import type { Incident, AIModel } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { MetricValue } from './MetricValue';
import { latencyOf } from '../services/metricSelectors';
import { getFallbackChain } from '../services/fallbackRouter';

interface IncidentBannerProps {
  incidents: Incident[];
  models: AIModel[];
  onSelectFallback: (targetModelId: string) => void;
  onOpenModelDetail: (modelId: string) => void;
}

export const IncidentBanner: React.FC<IncidentBannerProps> = ({
  incidents,
  models,
  onSelectFallback,
  onOpenModelDetail
}) => {
  /**
   * Collapsed by default.
   *
   * Expanded, this banner is 344px tall and renders above the grid on every tab, which made it
   * the first thing on screen for anyone arriving during an incident — a red alert before the
   * product has said what it is. One line is enough to say an outage is live and where the
   * official feed is; the diagnostic and the drop-in alternatives are one click away, and the
   * reader who wants them is already looking for them.
   */
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const activeIncidents = incidents.filter((inc) => inc.status !== 'resolved');
  if (activeIncidents.length === 0) return null;

  const primaryIncident = activeIncidents[0];
  const incidentProvider = PROVIDERS.find((p) => p.id === primaryIncident.providerId);
  const officialLink = incidentProvider?.statusPageUrl || incidentProvider?.website || incidentProvider?.dashboardUrl || 'https://status.openai.com';

  const affectedModel =
    models.find((m) => primaryIncident.affectedModelIds?.includes(m.id)) ??
    models.find((m) => m.providerId === primaryIncident.providerId) ??
    null;

  const fallbackChain = affectedModel ? getFallbackChain(affectedModel.id, models) : null;
  const alternatives = fallbackChain
    ? [fallbackChain.primaryFallback, fallbackChain.secondaryFallback, fallbackChain.tertiaryFallback]
    : [];

  return (
    <div className="mp-banner" role="alert">
      <div className="mp-state__icon" style={{ background: 'var(--status-down-bg)', color: 'var(--status-down)' }}>
        <AlertOctagon size={20} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <span
            className={`mp-pill ${primaryIncident.source === 'live' ? 'mp-pill--down' : ''}`}
            style={primaryIncident.source === 'live' ? {} : { background: 'var(--bg-surface-2)' }}
          >
            {primaryIncident.source === 'live'
              ? 'ACTIVE PROVIDER INCIDENT'
              : 'EXAMPLE INCIDENT — NOT LIVE'}
          </span>
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, color: 'var(--text-primary)' }}>
            {primaryIncident.title}
          </h3>
        </div>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
          Started {primaryIncident.startedAt} · Affected:{' '}
          <strong>{affectedModel?.name || incidentProvider?.name || 'Upstream Gateway'}</strong>
        </p>

        {/* Action row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-3)' }}>
          <a
            href={officialLink}
            target="_blank"
            rel="noreferrer"
            className="mp-btn mp-btn--sm"
          >
            <Activity size={12} /> {incidentProvider?.name || 'Official'} Live Status <ExternalLink size={10} />
          </a>

          {affectedModel && (
            <button
              type="button"
              onClick={() => onSelectFallback(affectedModel.id)}
              className="mp-btn mp-btn--primary mp-btn--sm"
              style={{ background: 'var(--status-degraded)', borderColor: 'var(--status-degraded)' }}
            >
              <Zap size={12} /> 1-Click Fallback Router
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mp-btn mp-btn--ghost mp-btn--sm"
            style={{ marginLeft: 'auto' }}
            aria-expanded={isExpanded}
          >
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {isExpanded ? 'Hide details' : 'View diagnostic'}
          </button>
        </div>

        {/* Expanded diagnostic */}
        {isExpanded && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {/* Diagnostic log */}
            <div>
              <div className="mp-section__heading" style={{ marginBottom: 'var(--space-2)' }}>
                <Activity size={12} />
                {primaryIncident.source === 'live' ? 'Live provider diagnostic' : 'Example incident detail'}
              </div>
              <div className="mp-code">
                <div className="mp-code__pre" style={{ fontSize: 'var(--fs-xs)', color: 'var(--status-down)' }}>
                  <div style={{ color: 'var(--accent-blue)', marginBottom: 'var(--space-1)' }}>
                    [{incidentProvider?.name || 'AI Provider'}]{' '}
                    {primaryIncident.source === 'live' ? 'Feed' : 'Catalogue example'}: {primaryIncident.title}
                  </div>
                  <div>{primaryIncident.errorMessage}</div>
                </div>
              </div>
              <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginTop: 'var(--space-2)' }}>
                <strong>Root cause:</strong> {primaryIncident.rootCause}
              </p>
            </div>

            {/* Drop-in alternatives */}
            <div>
              <div className="mp-section__heading" style={{ marginBottom: 'var(--space-2)' }}>
                Drop-in alternatives
              </div>
              {alternatives.length === 0 ? (
                <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                  No healthy alternative is currently available to route to.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {alternatives.map((fbModel) => (
                    <button
                      key={fbModel.id}
                      type="button"
                      role="button"
                      aria-label={`View details for fallback ${fbModel.name}`}
                      onClick={() => onOpenModelDetail(fbModel.id)}
                      className="mp-card mp-card--hover"
                      style={{
                        padding: 'var(--space-3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        width: '100%',
                        textAlign: 'left',
                        font: 'inherit',
                        color: 'inherit'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span className="mp-status-dot mp-status-dot--live" aria-hidden="true" />
                        <div>
                          <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {fbModel.name}
                          </div>
                          <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                            {fbModel.providerName} · {fbModel.freeTierType} ·{' '}
                            <MetricValue metric={latencyOf(fbModel)} unit="ms" />
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={14} color="var(--accent-blue)" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};