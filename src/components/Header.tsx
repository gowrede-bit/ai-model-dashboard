import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, Search, Key, Gauge, Sparkles, X } from 'lucide-react';
import type { AIModel, ProviderId } from '../types/model';
import { BrandMark } from './BrandMark';
import { TabGlyph } from './TabGlyph';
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
  /** Opens the assistant dock. */
  onOpenAssistant: () => void;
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
  /** Whether registry discovery has settled, so the gateway total is final. */
  catalogueReady: boolean;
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
  onOpenAssistant,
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
  catalogueReady,
  account
}) => {
  const [timeUtc, setTimeUtc] = useState<string>('');

  /**
   * Whether the phone's search field is open.
   *
   * On a phone the header is one row — brand, live chip, tools — and a full-width search
   * field cannot live in it without squeezing everything else, so search is a button in the
   * tools cluster that expands the field in place and hides the rest of the row. Desktop
   * ignores this entirely: the field is always visible there and the button is not rendered
   * by rule, so the state cannot desynchronise a layout that does not use it.
   */
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchQuery('');
    setSearchOpen(false);
  };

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

  // Every provider gateway is swept, one at a time. "Answered" means this sweep has a completed
  // round trip for that gateway — not merely that the catalogue lists it, and not "operational",
  // which is a separate claim the status feed owns.
  const gatewayCount = new Set(models.map(servingProviderId)).size;
  const answeredGatewayCount = new Set(
    models
      .filter((model) => model.metrics.probed && model.metrics.latencyMs !== null)
      .map(servingProviderId)
  ).size;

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
    { key: 'catalog',    label: 'Catalog',    full: 'Model Catalog',           icon: <TabGlyph name="catalog" size={14} /> },
    { key: 'fallbacks',  label: 'Fallbacks',  full: 'Fallback Router',         icon: <TabGlyph name="fallbacks" size={14} />, badge: downModels },
    { key: 'playground', label: 'Playground', full: 'Multi-Model Playground',  icon: <TabGlyph name="playground" size={14} /> },
    { key: 'quota',      label: 'Quota',      full: 'Free Quota calculator',   icon: <TabGlyph name="quota" size={14} /> },
    { key: 'compare',    label: 'Compare',    full: 'Side-by-side model comparison', icon: <TabGlyph name="compare" size={14} /> },
    { key: 'watchlist',  label: 'Watchlist',  full: 'Models you are following',      icon: <TabGlyph name="watchlist" size={14} /> },
    { key: 'stack',      label: 'Stack',      full: 'Your saved AI stack',           icon: <TabGlyph name="stack" size={14} /> },
    { key: 'fastest',    label: 'Fastest',    full: 'Fastest models, ranked by measured output speed', icon: <TabGlyph name="fastest" size={14} /> },
    { key: 'changelog',  label: 'Changelog',  full: 'Catalogue changelog',     icon: <TabGlyph name="changelog" size={14} /> }
  ];

  return (
    <header className={`mp-header${searchOpen ? ' mp-header--searching' : ''}`}>
      {/* Brand mark */}
      <a href="/" className="mp-header__brand" aria-label="ModelPulse AI home">
        {/* The class is load-bearing beyond styling: the boot screen measures this element to fly
            the splash's mark into it. See BootScreen. */}
        <BrandMark size={30} className="mp-header__brand-mark" />
        <span className="mp-header__brand-name">
          <strong>ModelPulse</strong><span>·ai</span>
        </span>
      </a>

      <div className="mp-header__divider" aria-hidden="true" />

      {/* Segment control (tabs) */}
      <nav
        className="mp-segments"
        aria-label="Sections"
        style={
          {
            '--tab-index': Math.max(0, tabs.findIndex((t) => t.key === activeTab)),
            // The bar's layout divides by this. Published from here so the phone bar and its
            // travelling pill cannot silently drift from the number of tabs again — a tab added
            // to `tabs` above is reachable by URL the moment it compiles, and the bar must
            // divide by the real count, not by the five it was drawn for.
            '--tab-count': tabs.length
          } as React.CSSProperties
        }
      >
        {/* The selection pill. It is one element that slides between tabs rather than a
            background on each tab, because a background cannot travel — Apple's bar moves the
            highlight, it does not swap it. Hidden on the desktop segments, which stay flat. */}
        <span className="mp-segments__indicator" aria-hidden="true" />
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

      {/* Search. On a phone this field is hidden until the tools' search button opens it —
          see `.mp-header--searching`. On desktop it is simply always here.
          The input and its two icon buttons live in `.mp-search__field`, which is the
          positioning context: with Cancel as a sibling, an absolutely positioned clear
          button anchored to the outer box landed on top of Cancel. */}
      <div className="mp-search">
        <div className="mp-search__field">
          <Search size={14} className="mp-search__icon" aria-hidden="true" />
          {/* Short enough to survive the field's 120px floor without ellipsising —
              "Search models, providers…" clipped to "Search models, prov…" at every
              desktop width the bar gives it. */}
          <input
            ref={searchInputRef}
            type="search"
            className="mp-search__input"
            placeholder="Search models…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') closeSearch();
            }}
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
        {/* The way out of search mode. Only rendered while it is open, and hidden on
            desktop by rule — there is no mode to leave there. */}
        {searchOpen && (
          <button type="button" className="mp-search__cancel" onClick={closeSearch}>
            Cancel
          </button>
        )}
      </div>

      {/* Live probing toggle.
          Outside `.mp-actions` on purpose: on a phone that cluster becomes one capsule of
          icon buttons, and the live state is a status chip, not a tool — inside the capsule
          it would read as a green segment of the toolbar, and on a 280px screen its width
          would push the capsule onto a second row. */}
      <button
        type="button"
        className={`mp-live${isStreaming ? '' : ' mp-live--paused'}`}
        onClick={onToggleStreaming}
        title={
          !catalogueReady
            ? 'Loading the live catalogue before probing provider gateways'
            : isStreaming
              ? `${answeredGatewayCount} of ${gatewayCount} provider gateways have answered this sweep. All are probed one at a time${
                  sweepCadenceLabel ? `, about every ${sweepCadenceLabel}` : ''
                }`
              : 'Live probing is paused'
        }
        aria-pressed={isStreaming}
        aria-label={
          !catalogueReady
            ? 'Catalogue syncing'
            : isStreaming
              ? `${answeredGatewayCount} of ${gatewayCount} gateways answered — live probing is on, click to pause`
              : 'Live probing is paused — click to resume'
        }
      >
        <span
          className={`mp-status-dot mp-status-dot--pulse ${
            catalogueReady && isStreaming ? 'mp-status-dot--live' : 'mp-status-dot--unknown'
          }`}
          aria-hidden="true"
        />
        <span className="mp-live__label">
          {!catalogueReady ? (
            <>
              <span className="mp-live__full">Syncing catalogue</span>
              <span className="mp-live__short">SYNC</span>
            </>
          ) : isStreaming ? (
            <>
              <span className="mp-live__full">
                {answeredGatewayCount}/{gatewayCount}
              </span>
              <span className="mp-live__short">LIVE</span>
            </>
          ) : (
            'PAUSED'
          )}
        </span>
      </button>
      {/* Right-side actions */}
      <div className="mp-actions">
        {/* Phone-only: opens the search field in place of this row. Hidden on desktop by
            rule, where the field is always visible and this button would be a second way to
            do what is already on screen. */}
        <button
          type="button"
          className="mp-btn mp-btn--sm mp-actions__search"
          onClick={() => setSearchOpen(true)}
          aria-label="Search models and providers"
          aria-expanded={searchOpen}
        >
          <Search size={13} />
          <span>Search</span>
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

        {/* The assistant — first in the tools cluster, because asking a question is what this
            bar is for. It shares the button styling of its neighbours deliberately: a toolbar
            where one control is styled differently reads as an accident, not an invitation. */}
        <button
          type="button"
          className="mp-btn mp-btn--sm mp-btn--ask"
          onClick={onOpenAssistant}
          aria-label="Ask the catalogue"
          title="Ask the catalogue — it can see what you're viewing, search the web, and open the model it recommends"
        >
          <Sparkles size={13} />
          <span>Ask AI</span>
        </button>

        {/* API keys manager */}
        <button
          type="button"
          className="mp-btn mp-btn--sm"
          onClick={onOpenApiKeys}
          aria-label="API keys and configuration"
        >
          <Key size={13} />
          <span>API Vault</span>
        </button>

        {/* Account — last, because it is the least frequent action in the bar and the only one
            that is about the reader rather than the data. */}
        <AccountMenu {...account} />
      </div>
    </header>
  );
};