import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink as ExternalLinkIcon, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';
import {
  BEST_TOPICS,
  PROVIDER_PAGES,
  bestPagePath,
  providerPagePath,
  rankBestModels,
  bestTopicLastVerified,
  type BestTopic,
  type ProviderPageData
} from '../data/directoryPages';
import { lifecycleLabel, lifecycleOf } from '../services/modelLifecycle';
import { contextWindowLabel, priceLabel } from '../services/metricSelectors';
import { modelPagePath } from '../services/pageSlugs';
import { APP_PATH } from '../services/siteRoutes';
import { ProviderAlternatives } from './DirectoryContentPages';
import './DirectoryPage.css';

/**
 * The browser half of the provider and best-of pages.
 *
 * The prerender script writes the same facts and the same ordering as static documents. These
 * pages deliberately do not mount the dashboard: a provider profile or a cost shortlist is a
 * page to read, not a live sweep to run. Every call to action goes to `/app`, where the
 * measurement actually happens.
 */

const STATUS_LABEL: Record<string, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  rate_limited: 'Rate limited',
  deprecated: 'Deprecated'
};

function useStaticBootRemoval() {
  useEffect(() => {
    // The dev server serves the app shell for these paths; the generated production documents
    // already have the frame stripped. Remove it once the page has painted.
    document.getElementById('mp-boot-static')?.remove();
  }, []);
}

function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}

function useNoindex() {
  useEffect(() => {
    // A static host that falls back to index.html for an unknown path would otherwise leave the
    // landing's canonical on the 404. The generated 404 document has neither; this keeps the
    // client-rendered fallback honest too.
    const canonical = document.querySelector('link[rel="canonical"]');
    canonical?.remove();
    const existing = document.querySelector('meta[name="robots"]');
    if (existing) return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex,follow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <ExternalLinkIcon size={11} aria-hidden="true" className="mp-directory__external" />
    </a>
  );
}

function DirectoryHeader() {
  return (
    <header className="mp-legal__bar">
      <a href="/" className="mp-legal__brand" aria-label="ModelPulse AI home">
        <BrandMark size={24} className="mp-legal__brand-mark" />
        <span className="mp-legal__brand-name">
          <strong>ModelPulse</strong>
          <span>·ai</span>
        </span>
      </a>
      <a href={APP_PATH} className="mp-btn mp-btn--sm">
        <ArrowLeft size={13} aria-hidden="true" />
        <span>Back to the dashboard</span>
      </a>
    </header>
  );
}

function BestNav({ currentSlug }: { currentSlug?: string }) {
  const topics = BEST_TOPICS.filter((topic) => topic.slug !== currentSlug);
  return (
    <nav className="mp-directory__nav" aria-label="Best model lists">
      <span>More best lists</span>
      <div>
        {topics.map((topic) => (
          <a key={topic.slug} href={bestPagePath(topic.slug)}>
            {topic.navLabel}
          </a>
        ))}
      </div>
    </nav>
  );
}

function LifecycleBadge({ model }: { model: ProviderPageData['models'][number] }) {
  const lifecycle = lifecycleOf(model);
  return (
    <span className={`mp-directory__lifecycle mp-directory__lifecycle--${lifecycle}`}>
      {lifecycleLabel(lifecycle)}
    </span>
  );
}

function ModelTable({ models }: { models: ProviderPageData['models'] }) {
  if (models.length === 0) {
    return <p className="mp-directory__empty">No model is recorded for this provider.</p>;
  }

  return (
    <div className="mp-directory__table-wrap">
      <table className="mp-directory__table">
        <thead>
          <tr>
            <th scope="col">Model</th>
            <th scope="col">Lifecycle</th>
            <th scope="col">Published price</th>
            <th scope="col">Context</th>
            <th scope="col">Free tier</th>
          </tr>
        </thead>
        <tbody>
          {models.map((model) => (
            <tr key={model.id}>
              <td>
                <a href={modelPagePath(model.id)} className="mp-directory__model">
                  {model.shortName}
                </a>
                <span className="mp-directory__sub">{model.categoryLabel}</span>
              </td>
              <td>
                <LifecycleBadge model={model} />
              </td>
              <td>{priceLabel(model)}</td>
              <td>{contextWindowLabel(model, 'exact')}</td>
              <td>{model.freeTierType}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FactRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mp-directory__fact">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function LinkOrAbsent({ href, label }: { href?: string; label: string }) {
  if (!href) return <span className="mp-directory__absent">Not recorded</span>;
  return <ExternalLink href={href}>{label}</ExternalLink>;
}

export function ProviderPage({ page }: { page: ProviderPageData }) {
  const { provider } = page;
  useStaticBootRemoval();
  useDocumentTitle(`${provider.name} — models, pricing and free tier | ModelPulse AI`);

  return (
    <div className="mp-legal mp-directory">
      <DirectoryHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Provider profile</p>
          <h1 className="mp-legal__title">{provider.name}</h1>
          <p className="mp-legal__lead">{provider.description}</p>
          <p className="mp-legal__updated">
            {page.currentModels.length} current {page.currentModels.length === 1 ? 'model' : 'models'}
            {page.historicalModels.length > 0
              ? ` · ${page.historicalModels.length} historical`
              : ''}
            {page.lastVerified ? (
              <> · newest catalogue check <span className="mp-directory__date">{page.lastVerified}</span></>
            ) : (
              ' · check date not recorded'
            )}
          </p>
          <div className="mp-directory__actions">
            <a href={APP_PATH} className="mp-btn mp-btn--primary mp-btn--sm">
              Open the live dashboard
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href={provider.website} className="mp-btn mp-btn--sm" target="_blank" rel="noreferrer">
              Provider website
              <ExternalLinkIcon size={12} aria-hidden="true" />
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>Provider facts</h2>
            <dl className="mp-directory__facts">
              <FactRow label="Free tier">{provider.freeTierSummary}</FactRow>
              <FactRow label="Credit card">
                {provider.creditCardRequired === true
                  ? 'Required'
                  : provider.creditCardRequired === false
                    ? 'Not required'
                    : 'Not recorded'}
              </FactRow>
              <FactRow label="Catalogue status">
                {STATUS_LABEL[provider.overallStatus] ?? provider.overallStatus}
                <span className="mp-directory__note">
                  A catalogue value, not a live probe. The dashboard measures gateway
                  reachability from your browser.
                </span>
              </FactRow>
              <FactRow label="Developer console">
                <LinkOrAbsent href={provider.dashboardUrl} label="Open console" />
              </FactRow>
              <FactRow label="API keys">
                <LinkOrAbsent href={provider.apiKeyHelpUrl} label="Get a key" />
              </FactRow>
              <FactRow label="Status page">
                <LinkOrAbsent href={provider.statusPageUrl} label="Open status page" />
              </FactRow>
              <FactRow label="Pricing">
                <LinkOrAbsent href={provider.officialPricingUrl} label="Official pricing" />
              </FactRow>
              <FactRow label="Rate limits">
                <LinkOrAbsent href={provider.rateLimitsUrl} label="Rate-limit documentation" />
              </FactRow>
              <FactRow label="Sources read">
                {provider.sourcesReadAt ?? 'Not dated'}
              </FactRow>
            </dl>
          </section>

          <section className="mp-legal__section">
            <h2>Current models</h2>
            <p className="mp-directory__section-note">
              Active and preview rows from this provider in the curated catalogue. Retired and
              unverified rows are listed separately below.
            </p>
            <ModelTable models={page.currentModels} />
          </section>

          {page.historicalModels.length > 0 && (
            <section className="mp-legal__section">
              <h2>Historical entries</h2>
              <p className="mp-directory__section-note">
                Deprecated, retired or unverified catalogue rows. They stay visible so an old
                integration can find out what happened to the model it was using.
              </p>
              <ModelTable models={page.historicalModels} />
            </section>
          )}

          <ProviderAlternatives providerId={provider.id} />

          <section className="mp-legal__section">
            <h2>What this page does not claim</h2>
            <p>
              The figures here come from the hand-curated catalogue and the sources linked above.
              They are not a live quote, an uptime measurement or a ranking of model quality. The
              dashboard is where gateway latency, inference speed and fallback choices are
              measured with your own keys.
            </p>
            <p className="mp-directory__note">
              <ShieldCheck size={13} aria-hidden="true" /> Measured or explicitly unknown — never
              estimated.
            </p>
          </section>
        </article>

        <BestNav />
      </main>
    </div>
  );
}

export function BestPage({ topic }: { topic: BestTopic }) {
  const models = rankBestModels(topic);
  const lastVerified = bestTopicLastVerified(topic);
  useStaticBootRemoval();
  useDocumentTitle(`${topic.title} | ModelPulse AI`);

  return (
    <div className="mp-legal mp-directory">
      <DirectoryHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Best models</p>
          <h1 className="mp-legal__title">{topic.title}</h1>
          <p className="mp-legal__lead">{topic.lede}</p>
          <p className="mp-legal__updated">
            Ranked from the curated catalogue
            {lastVerified ? (
              <> · newest row check <span className="mp-directory__date">{lastVerified}</span></>
            ) : (
              ' · check dates not recorded'
            )}
          </p>

          <section className="mp-directory__method">
            <h2>How this list is ranked</h2>
            <p>{topic.formula}</p>
            <p className="mp-directory__note">{topic.caveat}</p>
          </section>

          {models.length > 0 ? (
            <div className="mp-directory__table-wrap">
              <table className="mp-directory__table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Model</th>
                    <th scope="col">Provider</th>
                    <th scope="col">Published price</th>
                    <th scope="col">Context</th>
                    <th scope="col">Free tier</th>
                  </tr>
                </thead>
                <tbody>
                  {models.map((model, index) => (
                    <tr key={model.id}>
                      <td className="mp-directory__rank">{index + 1}</td>
                      <td>
                        <a href={modelPagePath(model.id)} className="mp-directory__model">
                          {model.shortName}
                        </a>
                        <span className="mp-directory__sub">{model.categoryLabel}</span>
                      </td>
                      <td>
                        <a href={providerPagePath(model.providerId)}>{model.providerName}</a>
                      </td>
                      <td>{priceLabel(model)}</td>
                      <td>{contextWindowLabel(model, 'exact')}</td>
                      <td>{model.freeTierType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mp-directory__empty">
              No active model currently meets this list’s filter. The dashboard still carries the
              full catalogue and any model you can measure with a key.
            </p>
          )}

          <div className="mp-directory__actions">
            <a href={`${APP_PATH}?tab=playground`} className="mp-btn mp-btn--primary mp-btn--sm">
              Measure a model
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href={APP_PATH} className="mp-btn mp-btn--sm">
              Explore the catalogue
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>What this list is not</h2>
            <p>
              It is not a quality ranking. The catalogue does not yet record a complete,
              comparable benchmark set for every model, so this page orders only the dimension it
              names — price, context window or free-tier type. A missing figure is excluded rather
              than filled with an estimate.
            </p>
          </section>
        </article>

        <BestNav currentSlug={topic.slug} />
      </main>
    </div>
  );
}

export function NotFoundPage({ pathname }: { pathname?: string }) {
  useStaticBootRemoval();
  useDocumentTitle('Page not found — ModelPulse AI');
  useNoindex();
  const requested =
    pathname ?? (typeof window === 'undefined' ? '' : window.location.pathname);

  return (
    <div className="mp-legal mp-directory">
      <DirectoryHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">404 — not found</p>
          <h1 className="mp-legal__title">That page is not here.</h1>
          <p className="mp-legal__lead">
            <code className="mp-directory__code">{requested || '/'}</code> does not match a model,
            provider, comparison, best list or trust page on this site.
          </p>
          <p className="mp-legal__updated">
            Nothing was measured or changed. The address may be stale, mistyped or from an older
            version of the catalogue.
          </p>
          <div className="mp-directory__actions">
            <a href={APP_PATH} className="mp-btn mp-btn--primary mp-btn--sm">
              Open the dashboard
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href="/" className="mp-btn mp-btn--sm">
              Back to the landing page
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>Try a starting point</h2>
            <ul className="mp-directory__links">
              <li>
                <a href="/deprecations">Deprecation radar — what is retiring, and what replaces it</a>
              </li>
              <li>
                <a href="/free-tiers">Free-tier index — every provider’s published terms</a>
              </li>
              {BEST_TOPICS.slice(0, 3).map((topic) => (
                <li key={topic.slug}>
                  <a href={bestPagePath(topic.slug)}>{topic.title}</a>
                </li>
              ))}
              {PROVIDER_PAGES.slice(0, 3).map((page) => (
                <li key={page.slug}>
                  <a href={page.path}>{page.provider.name} provider profile</a>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
    </div>
  );
}
