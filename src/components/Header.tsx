import React, { useState, useEffect } from 'react';
import {
  Layers,
  Flame,
  Radio,
  Calculator,
  RefreshCw,
  Search,
  Key,
  Gauge,
  X
} from 'lucide-react';
import type { AIModel, ProviderId } from '../types/model';
import { getUserApiKeys, servingProviderId } from '../services/apiProber';
import { isMeasurableFormat, isBrowserCallable } from '../services/inferenceProbe';
import type { LocalServiceInfo } from '../services/localMeasureService';

type TabKey = 'catalog' | 'fallbacks' | 'playground' | 'quota';

interface HeaderProps {
  models: AIModel[];
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenApiKeys: () => void;
  onRefreshTelemetry: () => void;
  isRefreshing: boolean;
  isStreaming: boolean;
  onToggleStreaming: () => void;
  /** Runs a real inference call against every model that has a key configured. */
  onMeasureAll: () => void;
  isMeasuringAll: boolean;
  /** Real measurements currently held, including any restored from a previous session. */
  measurementCount: number;
  /** Whether the local measurement service is running, and which providers it holds keys for. */
  localService: LocalServiceInfo;
  /**
   * Measured wall-clock time between the start of one sweep and the start of the next, or `null`
   * before the first sweep has finished.
   *
   * Deliberately measured rather than configured: the sweep is network-bound, so the cadence is
   * `sweepDuration + idle` and no constant can state it honestly. The header used to print a fixed
   * "every 20s" that the app was not actually achieving.
   */
  sweepCadenceMs: number | null;
}

/**
 * Top control bar.
 *
 * Thin and flat — brand on the left, segment control in the centre, search and
 * account/keys on the right. Telemetry indicators sit at the right edge so the
 * main bar stays quiet.
 */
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
  onToggleStreaming,
  onMeasureAll,
  isMeasuringAll,
  measurementCount,
  localService,
  sweepCadenceMs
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

  // Outage count — surfaces in the Fallbacks segment as a badge.
  const downModels = models.filter((m) => m.status === 'down' || m.status === 'degraded').length;

  // Every provider gateway is swept, one at a time, so report the real count rather than a
  // hard-coded number that drifts away from the data.
  const probedProviderCount = new Set(models.map((m) => m.providerId)).size;

  // The cadence actually achieved, once a sweep has completed. Shown to one decimal because the
  // whole reason to measure it is that it is not a round number — the sweep is the sum of ~18
  // real round trips.
  const sweepCadenceLabel =
    sweepCadenceMs === null ? null : `${(sweepCadenceMs / 1000).toFixed(1)}s`;

  // How many models could be measured right now: a format we can speak, a key from either store,
  // and a reachable endpoint. A provider that refuses browser calls is measurable through the
  // local service, so the blocked-provider exclusion only applies when there is no service.
  const configuredKeys = getUserApiKeys();
  const hasKeyFor = (providerId: ProviderId) =>
    (configuredKeys[providerId] ?? '').trim() !== '' || localService.envKeyProviders.includes(providerId);

  const measurableCount = models.filter(
    (m) => isMeasurableFormat(m) && hasKeyFor(servingProviderId(m)) && (localService.available || isBrowserCallable(m))
  ).length;

  const keyedProviders = new Set<ProviderId>([
    ...(Object.keys(configuredKeys) as ProviderId[]).filter(
      (id) => (configuredKeys[id] ?? '').trim() !== ''
    ),
    ...localService.envKeyProviders
  ]);

  /** Cap the provider list so a long catalogue cannot produce an unreadable tooltip. */
  const listProviders = (ids: ProviderId[], max = 6) =>
    ids.length <= max ? ids.join(', ') : `${ids.slice(0, max).join(', ')} and ${ids.length - max} more`;

  const missingKey = models.filter((m) => isMeasurableFormat(m) && !hasKeyFor(servingProviderId(m)));
  const missingKeyProviders = Array.from(new Set(missingKey.map((m) => servingProviderId(m)))).sort();

  const measureActionHint =
    measurableCount > 0
      ? `Run a real inference call against ${measurableCount} model${measurableCount === 1 ? '' : 's'}, using your own API keys.`
      : keyedProviders.size === 0
        ? 'No API key is configured yet, so there is nothing honest to measure. Add one under "API Keys & Config", or put it in a .env file.'
        : `A key is configured for ${listProviders(Array.from(keyedProviders).sort())}, but no model it can measure is in the catalogue.` +
          (missingKey.length > 0
            ? ` ${missingKey.length} model${missingKey.length === 1 ? '' : 's'} need a key for ${listProviders(missingKeyProviders)}.`
            : '');

  // Tabs as a segment control (drives main stage + side rail)
  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode; badge?: number }> = [
    { key: 'catalog',    label: 'Model Catalog',           icon: <Layers size={14} /> },
    { key: 'fallbacks',  label: 'Fallback Router',         icon: <Flame size={14} />, badge: downModels },
    { key: 'playground', label: 'Multi-Model Playground',  icon: <Radio size={14} /> },
    { key: 'quota',      label: 'Free Quota',              icon: <Calculator size={14} /> }
  ];

  return (
    <header className="mp-header">
      {/* Brand mark */}
      <a href="#main-content" className="mp-header__brand" aria-label="ModelPulse AI home">
        <span className="mp-header__brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Stylised waveform — "model pulse" */}
            <path d="M2 12h3l2-6 4 12 3-9 2 3h6" />
          </svg>
        </span>
        <span className="mp-header__brand-name">
          <strong>ModelPulse</strong><span>·ai</span>
        </span>
      </a>

      <div className="mp-header__divider" aria-hidden="true" />

      {/* Segment control (tabs) */}
      <nav className="mp-segments" aria-label="Sections">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className="mp-segments__item"
            aria-current={activeTab === tab.key ? 'page' : undefined}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && tab.badge > 0 ? (
              <span className="mp-segments__count" aria-label={`${tab.badge} active`}>{tab.badge}</span>
            ) : null}
          </button>
        ))}
      </nav>

      {/* Search */}
      <div className="mp-search">
        <Search size={14} className="mp-search__icon" aria-hidden="true" />
        <input
          type="search"
          className="mp-search__input"
          placeholder="Search models, providers…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search models"
        />
        {searchQuery && (
          <button
            type="button"
            className="mp-search__clear"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Right-side actions */}
      <div className="mp-actions">
        {/* Live probing toggle */}
        <button
          type="button"
          className={`mp-live${isStreaming ? '' : ' mp-live--paused'}`}
          onClick={onToggleStreaming}
          title={
            isStreaming
              ? `All ${probedProviderCount} provider gateways are probed one at a time${
                  sweepCadenceLabel ? `, about every ${sweepCadenceLabel}` : ''
                }`
              : 'Live probing is paused'
          }
          aria-pressed={isStreaming}
          aria-label={isStreaming ? 'Live probing is on — click to pause' : 'Live probing is paused — click to resume'}
        >
          <span
            className={`mp-status-dot mp-status-dot--pulse ${isStreaming ? 'mp-status-dot--live' : 'mp-status-dot--unknown'}`}
            aria-hidden="true"
          />
          {isStreaming ? 'LIVE' : 'PAUSED'}
        </button>

        {/* UTC clock (compact, mono) */}
        <span
          className="mp-text-mono"
          style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)' }}
          title="UTC time"
        >
          {timeUtc}
        </span>

        <div className="mp-header__divider" aria-hidden="true" />

        {/* Real measurements badge */}
        {measurementCount > 0 && (
          <span
            className="mp-pill"
            title="Real measurements held in this browser. They survive a reload."
          >
            {measurementCount} reading{measurementCount === 1 ? '' : 's'}
          </span>
        )}

        {/* Measure-all action.
            The label lives in a `<span>` so the narrow-viewport rule that collapses action
            buttons to icons can actually match it — a bare text node is invisible to that
            selector, which is what pushed the header 78px past the viewport on a phone.
            `aria-label` carries the name once the text is hidden. */}
        <button
          type="button"
          className="mp-btn mp-btn--sm"
          onClick={onMeasureAll}
          disabled={isMeasuringAll}
          title={measureActionHint}
          aria-label={isMeasuringAll ? 'Measuring models' : 'Measure models with your API keys'}
        >
          <Gauge size={13} />
          <span>
            {isMeasuringAll
              ? 'Measuring…'
              : measurableCount > 0
                ? `Measure ${measurableCount}`
                : 'Measure 0'}
          </span>
        </button>

        {/* Probe-refresh action */}
        <button
          type="button"
          className="mp-btn mp-btn--ghost mp-btn--sm"
          onClick={onRefreshTelemetry}
          disabled={isRefreshing}
          title="Probe every gateway now"
          aria-label="Probe every gateway now"
        >
          <RefreshCw
            size={13}
            style={{
              animation: isRefreshing ? 'radar-sweep 1s linear infinite' : 'none'
            }}
          />
          <span>{isRefreshing ? 'Pinging' : 'Probe'}</span>
        </button>

        {/* API keys manager */}
        <button
          type="button"
          className="mp-btn mp-btn--sm"
          onClick={onOpenApiKeys}
          aria-label="API keys and configuration"
        >
          <Key size={13} />
          <span>API Keys</span>
        </button>
      </div>
    </header>
  );
};