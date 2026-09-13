import React, { useState } from 'react';
import { AlertOctagon, ChevronDown, ChevronUp, ArrowRight, Zap, ExternalLink, Activity } from 'lucide-react';
import type { Incident, AIModel } from '../types/model';
import { PROVIDERS } from '../data/providersData';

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
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const activeIncidents = incidents.filter((inc) => inc.status !== 'resolved');
  if (activeIncidents.length === 0) return null;

  const primaryIncident = activeIncidents[0];
  const affectedModel = models.find((m) => primaryIncident.affectedModelIds?.includes(m.id));
  const incidentProvider = PROVIDERS.find((p) => p.id === primaryIncident.providerId);
  const officialLink = incidentProvider?.statusPageUrl || incidentProvider?.website || incidentProvider?.dashboardUrl || 'https://status.openai.com';

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.14) 0%, rgba(249, 115, 22, 0.1) 100%)',
      border: '1px solid rgba(239, 68, 68, 0.45)',
      borderRadius: 'var(--radius-lg)',
      padding: '1.1rem 1.4rem',
      marginBottom: '1.75rem',
      boxShadow: '0 8px 30px rgba(239, 68, 68, 0.15)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Glow highlight line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: 'linear-gradient(90deg, #ef4444, #f97316, #ef4444)'
      }} />

      {/* Header Row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            background: '#ef4444',
            color: '#fff',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(239, 68, 68, 0.6)'
          }}>
            <AlertOctagon size={18} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{
                background: '#ef4444',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.675rem',
                padding: '0.15rem 0.45rem',
                borderRadius: 'var(--radius-sm)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}>
                ACTIVE PROVIDER INCIDENT
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fecaca' }}>
                {primaryIncident.title}
              </h3>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'rgba(254, 202, 202, 0.85)', marginTop: '0.2rem' }}>
              Started {primaryIncident.startedAt} · Affected: <strong>{affectedModel?.name || incidentProvider?.name || 'Upstream Gateway'}</strong>
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <a
            href={officialLink}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
            style={{
              padding: '0.45rem 0.8rem',
              fontSize: '0.775rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: '#38bdf8',
              textDecoration: 'none'
            }}
          >
            🌐 {incidentProvider?.name || 'Official'} Live Status <ExternalLink size={12} />
          </a>

          {primaryIncident.affectedModelIds && primaryIncident.affectedModelIds.length > 0 && (
            <button
              onClick={() => onSelectFallback(primaryIncident.affectedModelIds[0])}
              className="btn-primary"
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #ef4444 100%)',
                color: '#fff',
                padding: '0.45rem 0.9rem',
                fontSize: '0.8rem',
                boxShadow: '0 0 14px rgba(239, 68, 68, 0.4)'
              }}
            >
              <Zap size={14} />
              1-Click Fallback Router
            </button>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 'var(--radius-md)',
              color: '#fff',
              padding: '0.45rem 0.65rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.8rem'
            }}
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            {isExpanded ? 'Hide Details' : 'View Diagnostic'}
          </button>
        </div>
      </div>

      {/* Expanded Diagnostic Section */}
      {isExpanded && (
        <div style={{
          marginTop: '1.1rem',
          paddingTop: '1rem',
          borderTop: '1px solid rgba(239, 68, 68, 0.25)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem'
        }}>
          {/* Diagnostic Log Box */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fca5a5', textTransform: 'uppercase', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Activity size={13} />
              Live Provider Diagnostic Log
            </div>
            <div style={{
              background: 'rgba(0, 0, 0, 0.65)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem',
              fontFamily: 'monospace',
              fontSize: '0.775rem',
              color: '#f87171',
              lineHeight: 1.45,
              wordBreak: 'break-all'
            }}>
              <div style={{ color: '#60a5fa', marginBottom: '0.2rem' }}>
                [{incidentProvider?.name || 'AI Provider'}] Feed: {primaryIncident.title}
              </div>
              <div>{primaryIncident.errorMessage}</div>
            </div>
            <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              <strong>Root Cause:</strong> {primaryIncident.rootCause}
            </p>
          </div>

          {/* Instant Healthy Drop-in Alternatives */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              Instant Healthy Drop-in Alternatives (100% Free / High SLA)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {primaryIncident.recommendedFallbacks.slice(0, 3).map((fallbackId) => {
                const fbModel = models.find((m) => m.id === fallbackId);
                if (!fbModel) return null;
                return (
                  <div
                    key={fbModel.id}
                    onClick={() => onOpenModelDetail(fbModel.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.5rem 0.75rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--brand-cyan)')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="status-dot operational pulse-operational" />
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                          {fbModel.name}
                        </div>
                        <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                          {fbModel.providerName} · {fbModel.freeTierType} · {fbModel.metrics.latencyMs}ms avg
                        </div>
                      </div>
                    </div>

                    <ArrowRight size={14} color="var(--brand-cyan)" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
