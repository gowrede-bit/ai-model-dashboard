import React, { useState, useEffect } from 'react';
import {
  Layers,
  Flame,
  Radio,
  Calculator,
  History,
  RefreshCw,
  Search,
  Key,
  Gauge,
  X
} from 'lucide-react';
import type { AIModel, ProviderId } from '../types/model';
import { BrandMark } from './BrandMark';
import { AccountMenu } from './AccountMenu';
import type { AccountMenuProps } from './AccountMenu';
import { servingProviderId } from '../services/apiProber';
import type { UserApiKeys } from '../services/apiProber';
import { isMeasurableFormat, measurableTargets } from '../services/inferenceProbe';
import type { LocalServiceInfo } from '../services/localMeasureService';
// Imported rather than re-declared. This file used to define its own `TabKey` union, which is a
// silent trap: a tab added to `TAB_KEYS` in deepLink (and therefore reachable by URL) would not
// appear here, and a tab added here would not survive a round-trip through `?tab=`.
import type { TabKey } from '../services/deepLink';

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
  /**
   * The configured keys, owned by `App`.
   *
   * Passed in rather than read from storage here, because the machine vault can change while this
   * page is open — another browser saving a key, or another tab. A `getUserApiKeys()` call during
   * render would be correct only if something happened to re-render, and nothing would.
   */
  keys: UserApiKeys;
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
  /**
   * The account control's whole state, passed as one object.
   *
   * Seven related booleans flattened into this component would read as seven unrelated toolbar
   * flags; they are one thing — who is signed in and what the sync is doing.
   */
  account: AccountMenuProps;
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
  keys: configuredKeys,
  localService,
  sweepCadenceMs,
  account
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

  // How many **free** models could be measured right now: a published price of exactly zero, a
  // format we can speak, a key from any store, and a reachable endpoint. A provider that
  // refuses browser calls is measurable through the local service, so the blocked-provider
  // exclusion only applies when there is no service.
  //
  // All three key stores count, not just this browser's. The service spends a key from the machine
  // vault or `.env` just as happily as one from `localStorage`, so ignoring them would under-report
  // what is measurable — most visibly in "Session only" mode, where this browser holds nothing.
  //
  // Free-only because this action runs one real call per model. Including paid models would spend
  // money without the user choosing which — the per-model button in the drawer is where a
  // deliberate paid measurement belongs.
  const serviceKeyProviders = [...localService.vaultKeyProviders, ...localService.envKeyProviders];
  const hasKeyFor = (providerId: ProviderId) =>
    (configuredKeys[providerId] ?? '').trim() !== '' || serviceKeyProviders.includes(providerId);

  const keyedProviders = new Set<ProviderId>([
    ...(Object.keys(configuredKeys) as ProviderId[]).filter(
      (id) => (configuredKeys[id] ?? '').trim() !== ''
    ),
    ...serviceKeyProviders
  ]);

  // The same predicate the batch action uses, so the count on the button and the set the run
  // actually measures cannot disagree.
  const measurableCount = measurableTargets(models, {
    keyedProviders,
    serviceAvailable: localService.available,
    freeOnly: true
  }).length;

  /** Cap the provider list so a long catalogue cannot produce an unreadable tooltip. */
  const listProviders = (ids: ProviderId[], max = 6) =>
    ids.length <= max ? ids.join(', ') : `${ids.slice(0, max).join(', ')} and ${ids.length - max} more`;

  const missingKey = models.filter((m) => isMeasurableFormat(m) && !hasKeyFor(servingProviderId(m)));
  const missingKeyProviders = Array.from(new Set(missingKey.map((m) => servingProviderId(m)))).sort();

  const measureActionHint =
    measurableCount > 0
      ? `Run a real inference call against ${measurableCount} free model${measurableCount === 1 ? '' : 's'}, using your own API keys. Free means a published price of exactly zero, so this batch cannot bill you.`
      : keyedProviders.size === 0
        ? 'No API key is configured yet, so there is nothing honest to measure. Add one under "API Keys & Config" — it is saved on this machine, so every browser here gets it — or put it in a .env file.'
        : `A key is configured for ${listProviders(Array.from(keyedProviders).sort())}, but no free model it can measure is in the catalogue.` +
          (missingKey.length > 0
            ? ` ${missingKey.length} model${missingKey.length === 1 ? '' : 's'} need a key for ${listProviders(missingKeyProviders)}.`
            : '');

  /**
   * Tabs as a segment control (drives main stage + side rail).
   *
   * `label` is the short form shown in the bar and `full` is what the tooltip spells out. The
   * bar used to carry "Multi-Model Playground" and "Fallback Router" — 50 characters of chrome
   * for five tabs, which is why the segment control measured 707px and pushed the document 95px
   * past a 1280px viewport. A tab bar is a row of nouns, not a row of descriptions.
   */
  const tabs: Array<{ key: TabKey; label: string; full: string; icon: React.ReactNode; badge?: number }> = [
    { key: 'catalog',    label: 'Catalog',    full: 'Model Catalog',           icon: <Layers size={14} /> },
    { key: 'fallbacks',  label: 'Fallbacks',  full: 'Fallback Router',         icon: <Flame size={14} />, badge: downModels },
    { key: 'playground', label: 'Playground', full: 'Multi-Model Playground',  icon: <Radio size={14} /> },
    { key: 'quota',      label: 'Quota',      full: 'Free Quota calculator',   icon: <Calculator size={14} /> },
    { key: 'changelog',  label: 'Changelog',  full: 'Catalogue changelog',     icon: <History size={14} /> }
  ];

  return (
    <header className="mp-header">
      {/* Brand mark */}
      <a href="#main-content" className="mp-header__brand" aria-label="ModelPulse AI home">
        {/* The class is load-bearing beyond styling: the boot screen measures this element to fly
            the splash's mark into it. See BootScreen. */}
        <BrandMark size={30} className="mp-header__brand-mark" />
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
            title={tab.full}
          >
            {tab.icon}
            <span className="mp-segments__label">{tab.label}</span>
            {tab.badge && tab.badge > 0 ? (
              // Spelled out rather than "N active". The badge counts models that are down and so
              // need a fallback, and it sits inside the tab button — so whatever it says becomes
              // part of the tab's accessible name, which otherwise reads "Fallback Router 167
              // active" and describes neither the number nor the thing being counted.
              <span
                className="mp-segments__count"
                aria-label={`${tab.badge} models currently down`}
              >
                {tab.badge}
              </span>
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

        {/* UTC clock (compact, mono). Hidden under 1500px — see .mp-header__clock. */}
        <span
          className="mp-text-mono mp-header__clock"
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
          aria-label={isMeasuringAll ? 'Measuring free models' : 'Measure free models with your API keys'}
        >
          <Gauge size={13} />
          <span>
            {isMeasuringAll
              ? 'Measuring…'
              : measurableCount > 0
                ? `Measure ${measurableCount} free`
                : 'Measure 0 free'}
          </span>
        </button>

        {/* Probe-refresh action.
            Was `mp-btn--ghost`, which left the middle button of three borderless beside two
            bordered ones. Whatever that was meant to signal, it read as an accident — and it
            became obvious only once the bar's controls were all the same height. Three adjacent
            peers in a toolbar are drawn alike; emphasis is a fill colour, not a missing border. */}
        <button
          type="button"
          className="mp-btn mp-btn--sm"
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

        {/* Account — last, because it is the least frequent action in the bar and the only one
            that is about the reader rather than the data. */}
        <AccountMenu {...account} />
      </div>
    </header>
  );
};