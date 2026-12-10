import { Fragment, useEffect } from 'react';
import { ArrowRight, ExternalLink as ExternalLinkIcon, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { APP_PATH } from '../services/siteRoutes';
import { modelPagePath } from '../services/pageSlugs';
import { providerPagePath } from '../data/directoryPages';
import { MODELS_DATA } from '../data/modelsData';
import {
  deprecationRadar,
  freeTierIndex,
  providerAlternatives,
  subscriptionIndex,
  rateLimitIndex
} from '../data/directoryContent';
import { catalogueFreshness, freshnessSummary } from '../services/catalogueFreshness';
import {
  API_AUTH,
  API_ENDPOINTS,
  API_KEY_NOTE,
  API_LIMITS,
  API_NOT_PLANNED,
  apiPlanReviewSentence
} from '../data/apiPlan';
import { AUDIT_REPORT } from '../data/auditReport';
import { PRICE_INDEX_DATA } from '../data/priceIndexData';
import { CATALOGUE_NAME, catalogueProviderName } from '../services/catalogueOnly';
import { lifecycleOf } from '../services/modelLifecycle';
import { contextWindowLabel, priceLabel, rateLimitLabel } from '../services/metricSelectors';
import { LedgerDepthBlock } from './PriceHistoryPanel';
import './DirectoryPage.css';

/**
 * The deprecation radar and the free-tier index.
 *
 * These two pages exist because the catalogue grew a lifecycle dimension that the provider and
 * best-list pages could not carry. A reader whose model disappeared needs two facts — when it
 * goes, and what to use instead — and a reader looking for something free needs the terms in
 * the provider's own words, not a badge that says "free tier" and leaves out the credit card.
 *
 * The prerender script writes the same rows in the same order as static documents, so a
 * crawler and a browser see the same table. See `src/data/directoryContent.ts` for the
 * derivation and the rules the rows obey.
 */

function useStaticBootRemoval() {
  useEffect(() => {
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

function PageHeader() {
  return (
    <header className="mp-legal__bar">
      <a href="/" className="mp-legal__brand" aria-label="AI Model Pulse home">
        <BrandMark size={24} className="mp-legal__brand-mark" />
        <span className="mp-legal__brand-name">
          <strong>AI Model Pulse</strong>
        </span>
      </a>
      <a href={APP_PATH} className="mp-btn mp-btn--sm">
        Back to the dashboard
      </a>
    </header>
  );
}

/** The date a row's event happens, in the words that fit a table cell. */
function eventDateLabel(date: string | null, upcoming: boolean | null): string {
  if (date === null) return 'No date published';
  if (upcoming === null) return date;
  return upcoming ? `${date} — still callable until then` : `${date} — already gone`;
}

/**
 * The deprecation radar.
 *
 * The table is ordered by the date the change happens, so the rows a reader has to act on are
 * at the top. A row the publisher announced without a schedule sorts last, because there is no
 * date to act on — and it is shown, not dropped, because "deprecated, no date" is itself
 * something a reader needs to know.
 */
export function DeprecationRadarPage() {
  useStaticBootRemoval();
  useDocumentTitle('AI model deprecation radar — what is retiring and when | AI Model Pulse');

  const entries = deprecationRadar(MODELS_DATA);
  const neverOffered = entries.filter((entry) => entry.neverOffered);
  const announced = entries.filter((entry) => !entry.neverOffered);
  const upcoming = announced.filter((entry) => entry.upcoming === true);
  const past = announced.filter((entry) => entry.upcoming === false);
  const undated = announced.filter((entry) => entry.upcoming === null);
  const freshness = catalogueFreshness(MODELS_DATA);

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Deprecation radar</p>
          <h1 className="mp-legal__title">What is retiring, when, and what replaces it.</h1>
          <p className="mp-legal__lead">
            Every deprecated and retired row in the catalogue, with the date the change happens
            and the model the publisher names in its place. Each date comes from the provider’s
            own deprecation notice — this is a record of what publishers have announced, not a
            prediction.
          </p>
          <p className="mp-legal__updated">
            {upcoming.length} still callable · {past.length} already removed · {undated.length}{' '}
            announced without a date · {neverOffered.length} never offered by the publisher ·{' '}
            {freshnessSummary(freshness)}
          </p>

          <div className="mp-directory__actions">
            <a href={APP_PATH} className="mp-btn mp-btn--primary mp-btn--sm">
              Open the live dashboard
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href="/free-tiers" className="mp-btn mp-btn--sm">
              Free-tier index
            </a>
            <a href="/known-models" className="mp-btn mp-btn--sm">
              Known but not callable
            </a>
          </div>

          {upcoming.length > 0 && (
            <section className="mp-legal__section">
              <h2>Still callable — and dated</h2>
              <p className="mp-directory__section-note">
                These models still answer requests. The date is the one the publisher has
                announced, so the work is a migration plan rather than an outage.
              </p>
              <DeprecationTable entries={upcoming} />
            </section>
          )}

          {past.length > 0 && (
            <section className="mp-legal__section">
              <h2>Already removed</h2>
              <p className="mp-directory__section-note">
                The publisher stopped serving these. They stay in the catalogue so an old
                integration can find out what happened to the model it was using.
              </p>
              <DeprecationTable entries={past} />
            </section>
          )}

          {undated.length > 0 && (
            <section className="mp-legal__section">
              <h2>Announced without a date</h2>
              <p className="mp-directory__section-note">
                The publisher has said these are going but has published no removal date. A
                missing date is shown as missing — it is not estimated, and it is not the same
                as “no schedule”.
              </p>
              <DeprecationTable entries={undated} />
            </section>
          )}

          {neverOffered.length > 0 && (
            <section className="mp-legal__section">
              <h2>Never offered by the publisher</h2>
              <p className="mp-directory__section-note">
                These are not deprecations. The publisher never served these ids, so there is
                no announcement, no removal date and no migration — the catalogue row was wrong
                about what the provider offers, and it is kept visible so an old integration
                can find out why the endpoint never existed.
              </p>
              <DeprecationTable entries={neverOffered} />
            </section>
          )}

          <section className="mp-legal__section">
            <h2>What this radar does not claim</h2>
            <p>
              It does not predict. A row appears here because a publisher published a
              deprecation notice, and the wording in the last column is that publisher’s own.
              Nothing on this page is a quality ranking, and the successor is the model the
              publisher names — not a judgement about which model is better.
            </p>
            <p className="mp-directory__note">
              <ShieldCheck size={13} aria-hidden="true" /> Measured or explicitly unknown —
              never estimated.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}

function DeprecationTable({
  entries
}: {
  entries: ReturnType<typeof deprecationRadar>;
}) {
  return (
    <div className="mp-directory__table-wrap">
      <table className="mp-directory__table">
        <thead>
          <tr>
            <th scope="col">Model</th>
            <th scope="col">Provider</th>
            <th scope="col">State</th>
            <th scope="col">Date</th>
            <th scope="col">Migrate to</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.model.id}>
              <td>
                <a href={modelPagePath(entry.model.id)} className="mp-directory__model">
                  {entry.model.shortName}
                </a>
                <span className="mp-directory__sub">{entry.model.categoryLabel}</span>
              </td>
              <td>
                <a href={providerPagePath(entry.model.providerId)}>{entry.model.providerName}</a>
              </td>
              <td>
                <span
                  className={`mp-directory__lifecycle mp-directory__lifecycle--${entry.state}`}
                >
                  {entry.neverOffered
                    ? 'Never offered'
                    : entry.state === 'deprecated'
                      ? 'Deprecated'
                      : 'Retired'}
                </span>
              </td>
              <td>
                {entry.neverOffered
                  ? 'No date — the publisher never served it'
                  : eventDateLabel(entry.date, entry.upcoming)}
                {entry.note ? (
                  <span className="mp-directory__sub">{entry.note}</span>
                ) : null}
              </td>
              <td>
                {entry.successor ? (
                  <a href={modelPagePath(entry.successor.id)}>{entry.successor.shortName}</a>
                ) : entry.successorLabel ? (
                  entry.successorLabel
                ) : (
                  <span className="mp-directory__absent">Not published</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The free-tier index.
 *
 * Every provider appears, including the ones with no free tier, because a reader scanning for
 * free access needs to see the negative answer too. The terms are the provider's own sentence,
 * rewritten on 2026-10-21 against each provider's own pages — which is why the card column
 * says "Not recorded" rather than "No" when no provider states it.
 */
export function FreeTierIndexPage() {
  useStaticBootRemoval();
  useDocumentTitle('AI API free tier index — real terms, published by each provider | AI Model Pulse');

  const entries = freeTierIndex(MODELS_DATA);
  const withFreeTier = entries.filter((entry) => entry.hasFreeTier);
  const withoutFreeTier = entries.filter((entry) => entry.status === 'none');
  const unknown = entries.filter((entry) => entry.status === 'unknown');

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Free-tier index</p>
          <h1 className="mp-legal__title">What is actually free, in each provider’s own words.</h1>
          <p className="mp-legal__lead">
            Every provider’s published free-tier terms, checked against its own documentation
            on 2026-10-21. “Free” is several different things — a daily quota, a one-time
            credit, a permanently free model — and the card requirement is often the part that
            decides whether it is useful to you.
          </p>
          <p className="mp-legal__updated">
            {withFreeTier.length} of {entries.length} providers publish a free tier ·{' '}
            {withoutFreeTier.length} publish none · {unknown.length} not yet checked · terms
            read from each provider’s own pages
          </p>

          <div className="mp-directory__actions">
            <a href={APP_PATH} className="mp-btn mp-btn--primary mp-btn--sm">
              Open the live dashboard
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href="/deprecations" className="mp-btn mp-btn--sm">
              Deprecation radar
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>Providers with a published free tier</h2>
            <p className="mp-directory__section-note">
              The terms below are quoted from the provider. Where it publishes no figure, the
              summary says so rather than implying a limit nobody published.
            </p>
            <FreeTierTable entries={withFreeTier} />
          </section>

          <section className="mp-legal__section">
            <h2>Providers with no published free tier</h2>
            <p className="mp-directory__section-note">
              Listed so the answer to “is this one free?” is on the page. A provider here
              charges for API access; some publish a trial or a subscription that includes
              credits.
            </p>
            <FreeTierTable entries={withoutFreeTier} />
          </section>

          {unknown.length > 0 && (
            <section className="mp-legal__section">
              <h2>Not checked yet</h2>
              <p className="mp-directory__section-note">
                Nobody has read a free-tier page for these providers, so this site does not know
                either way. That is different from the section above, where the provider
                publishes that there is no free access — and it is why they are not counted in
                the “publishes none” figure.
              </p>
              {/* A list, not a table. Every row here would say the same thing, so the
                  table's columns carry no information — and thirty-one identical rows push
                  the sections that do carry information below the fold. */}
              <ul className="mp-directory__chips">
                {unknown.map((entry) => (
                  <li key={entry.provider.id}>
                    <ProviderName entry={entry} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mp-legal__section">
            <h2>What this index does not claim</h2>
            <p>
              It does not rank providers, and it does not guess a limit that was not published.
              A free trial is not a free tier, and a credit that expires is not the same thing
              as a model you can call at $0 — the type column says which is which. The live
              dashboard is where you can measure what a provider actually does with your key.
            </p>
            <p className="mp-directory__note">
              <ShieldCheck size={13} aria-hidden="true" /> Measured or explicitly unknown —
              never estimated.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}

/**
 * The rate-limit index.
 *
 * The question after price is "how many requests do I actually get". It decides whether
 * a model is usable for an agent at all, and the answer lives on 49 different
 * documentation sites — the ones that publish it. This page puts them side by side and
 * says "Not published" where the provider says nothing, which is a different answer from
 * "nobody looked".
 */
export function RateLimitsPage() {
  useStaticBootRemoval();
  useDocumentTitle(
    'AI API rate limits — RPM, RPD and TPM as each provider publishes them | AI Model Pulse'
  );

  const entries = rateLimitIndex(MODELS_DATA);
  const publishing = entries.filter((entry) => entry.published.length > 0);
  const silent = entries.filter((entry) => entry.published.length === 0);
  const modelCount = publishing.reduce((n, e) => n + e.published.length, 0);

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Rate-limit index</p>
          <h1 className="mp-legal__title">
            What each provider actually allows, per minute and per day.
          </h1>
          <p className="mp-legal__lead">
            Price tells you what a model costs; the rate limit tells you whether you can
            use it. Every figure below was read from the provider’s own documentation,
            and where a provider publishes none the row says so — which is not the same
            as this site not having looked.
          </p>
          <p className="mp-legal__updated">
            {modelCount} models across {publishing.length} providers publish at least one
            limit · {silent.length} providers publish none this site can cite · read from
            each provider’s own rate-limit page
          </p>

          <div className="mp-directory__actions">
            <a href={APP_PATH} className="mp-btn mp-btn--primary mp-btn--sm">
              Open the live dashboard
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href="/price-index" className="mp-btn mp-btn--sm">
              Price index
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>Published limits</h2>
            <p className="mp-directory__section-note">
              RPM is requests per minute, RPD requests per day, TPM tokens per minute. A
              provider often publishes one and not the others, and several publish the
              figure only for a paid tier — the note under each row says which tier it
              belongs to.
            </p>
            <div className="mp-directory__table-wrap">
              <table className="mp-directory__table">
                <thead>
                  <tr>
                    <th scope="col">Provider</th>
                    <th scope="col">Model</th>
                    <th scope="col">Published limits</th>
                    <th scope="col">Tier / note</th>
                  </tr>
                </thead>
                <tbody>
                  {publishing.flatMap((entry) =>
                    entry.published.map((model) => (
                      <tr key={model.id}>
                        <td>
                          <ProviderName entry={entry} className="mp-directory__model" />
                        </td>
                        <td>
                          <a href={modelPagePath(model.id)}>{model.name}</a>
                        </td>
                        <td>{rateLimitLabel(model)}</td>
                        <td>
                          {model.rateLimits?.notes ? (
                            <span className="mp-directory__sub">
                              {model.rateLimits.notes.slice(0, 160)}
                            </span>
                          ) : (
                            <span className="mp-directory__sub">Not stated</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {silent.length > 0 && (
            <section className="mp-legal__section">
              <h2>Providers that publish no limit this site can cite</h2>
              <p className="mp-directory__section-note">
                Either the figure sits behind a console after sign-in, or the provider
                states that limits vary by account. Both are answers, and neither is a
                number this site is willing to invent.
              </p>
              <ul className="mp-directory__chips">
                {silent.map((entry) => (
                  <li key={entry.provider.id}>
                    <ProviderName entry={entry} />
                    {entry.docUrl ? (
                      <a
                        className="mp-directory__sub"
                        href={entry.docUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        their page
                        <ExternalLinkIcon
                          size={10}
                          aria-hidden="true"
                          className="mp-directory__external"
                        />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mp-legal__section">
            <h2>What this index does not claim</h2>
            <p>
              It does not predict throughput. A published limit is a ceiling, not a
              promise — providers throttle below it under load, and several state that
              explicitly. It also does not compare tiers across providers: the same
              number means different things depending on what counts against it.
            </p>
            <p className="mp-directory__note">
              <ShieldCheck size={13} aria-hidden="true" /> Measured or explicitly unknown —
              never estimated.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}

/**
 * The consumer-subscription index.
 *
 * The site could answer "what does a token cost" and had nothing for the question a
 * reader actually arrives with: "I already pay for one of these — is there a plan, and
 * where is it stated?" The gap was named in community feedback ("analytics sites only
 * show API pricing, not subscription value").
 *
 * It answers with what each provider publishes, not with a computed "value". A value
 * figure would have to assume a model tier, a token mix and a monthly volume, none of
 * which the provider states — and it would be wrong for every reader in a different
 * region, because these pages localise their prices. Two pages read on 2026-11-05
 * returned PEN for one and EUR for the other, for the same nominal plan.
 */
export function SubscriptionPricingPage() {
  useStaticBootRemoval();
  useDocumentTitle(
    'Consumer AI subscriptions — what each provider publishes | AI Model Pulse'
  );

  const entries = subscriptionIndex();
  const published = entries.filter((entry) => entry.status === 'published');
  const unknown = entries.filter((entry) => entry.status === 'unknown');
  const none = entries.filter((entry) => entry.status === 'none');
  const stale = published.filter((entry) => entry.stale);

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Subscription index</p>
          <h1 className="mp-legal__title">
            Which AI providers sell a consumer plan, and where they say so.
          </h1>
          <p className="mp-legal__lead">
            API price tables answer a question most readers are not asking. This page records
            what each provider publishes about its consumer plans — the tier names, the page
            that states them, and the date that page was read. It does not compute a “value”
            per dollar, because that number would be an assumption wearing a measurement’s
            clothes.
          </p>
          <p className="mp-legal__updated">
            {published.length} of {entries.length} providers publish a consumer plan ·{' '}
            {none.length} publish none · {unknown.length} not yet checked
            {stale.length > 0 ? ` · ${stale.length} due a re-check` : ''} · tiers read from
            each provider’s own plan page
          </p>

          <div className="mp-directory__actions">
            <a href={APP_PATH} className="mp-btn mp-btn--primary mp-btn--sm">
              Open the live dashboard
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href="/free-tiers" className="mp-btn mp-btn--sm">
              Free-tier index
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>Providers that publish a consumer plan</h2>
            <p className="mp-directory__section-note">
              The tiers are described in the provider’s own terms. No price is reproduced
              here: these pages localise by the reader’s region, so a figure recorded on one
              machine would be wrong on another and nothing could detect it.
            </p>
            <SubscriptionTable entries={published} />
          </section>

          {unknown.length > 0 && (
            <section className="mp-legal__section">
              <h2>Not checked yet</h2>
              <p className="mp-directory__section-note">
                Nobody has read a consumer plan page for these providers, so this site does not
                know either way. That is different from “publishes no plan” — and it is why
                they are not counted in that figure.
              </p>
              <ul className="mp-directory__chips">
                {unknown.map((entry) => (
                  <li key={entry.provider.id}>
                    <ProviderName entry={entry} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mp-legal__section">
            <h2>What this index does not claim</h2>
            <p>
              It does not say a plan is worth its price, and it does not convert a monthly fee
              into tokens. Both would need assumptions the provider never states, and the first
              one would be advice rather than a fact. If a provider later publishes
              machine-readable plan prices, those can be shown as observed figures with their
              source; until then the link and the date are the whole claim.
            </p>
            <p className="mp-directory__note">
              <ShieldCheck size={13} aria-hidden="true" /> Measured or explicitly unknown —
              never estimated.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}

function SubscriptionTable({ entries }: { entries: ReturnType<typeof subscriptionIndex> }) {
  return (
    <div className="mp-directory__table-wrap">
      <table className="mp-directory__table">
        <thead>
          <tr>
            <th scope="col">Provider</th>
            <th scope="col">Published tiers</th>
            <th scope="col">Read from</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.provider.id}>
              <td>
                <ProviderName entry={entry} className="mp-directory__model" />
              </td>
              <td>{entry.summary}</td>
              <td>
                {entry.stale ? (
                  <span className="mp-directory__sub mp-directory__stale">
                    re-check due — read {entry.ageDays} days ago
                  </span>
                ) : null}
                {entry.url ? (
                  <a
                    className="mp-directory__sub"
                    href={entry.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    plan page
                    <ExternalLinkIcon
                      size={10}
                      aria-hidden="true"
                      className="mp-directory__external"
                    />
                  </a>
                ) : null}
                {entry.sourcesReadAt ? (
                  <span className="mp-directory__sub">read {entry.sourcesReadAt}</span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A provider's name, linked only when a profile page exists for it.
 *
 * A provider page is built for providers with at least one catalogue row — 17 of the 49. The
 * free-tier index covers all 49, so linking every one of them sent a reader to a 404 on 32
 * rows. Where there is no page the name is rendered as plain text: the fact is still on the
 * page, the dead link is not.
 */
function ProviderName({
  entry,
  className
}: {
  // Only the two fields it actually reads. It used to take a free-tier row, which made
  // every other index that wanted to render a provider name carry fields it did not
  // have — the subscription index hit exactly that.
  entry: { provider: { id: string; name: string }; hasProviderPage: boolean };
  className?: string;
}) {
  if (!entry.hasProviderPage) {
    return <span className={className}>{entry.provider.name}</span>;
  }
  return (
    <a href={providerPagePath(entry.provider.id)} className={className}>
      {entry.provider.name}
    </a>
  );
}

function FreeTierTable({ entries }: { entries: ReturnType<typeof freeTierIndex> }) {
  return (
    <div className="mp-directory__table-wrap">
      <table className="mp-directory__table">
        <thead>
          <tr>
            <th scope="col">Provider</th>
            <th scope="col">Published terms</th>
            <th scope="col">Card</th>
            <th scope="col">Live models</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.provider.id}>
              <td>
                <ProviderName entry={entry} className="mp-directory__model" />
                {entry.provider.officialPricingUrl ? (
                  <a
                    className="mp-directory__sub"
                    href={entry.provider.officialPricingUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    official pricing
                    <ExternalLinkIcon size={10} aria-hidden="true" className="mp-directory__external" />
                  </a>
                ) : null}
              </td>
              <td>
                {entry.summary}
                {entry.sourcesReadAt ? (
                  <span className="mp-directory__sub">read {entry.sourcesReadAt}</span>
                ) : null}
              </td>
              <td>
                {entry.creditCardRequired === true
                  ? 'Required'
                  : entry.creditCardRequired === false
                    ? 'Not required'
                    : 'Not recorded'}
              </td>
              <td>
                {entry.currentCount > 0 ? (
                  <>
                    {entry.currentCount}
                    <span className="mp-directory__sub">
                      {entry.models
                        .filter((model) => {
                          const state = lifecycleOf(model);
                          return state === 'active' || state === 'preview';
                        })
                        .slice(0, 3)
                        .map((model) => model.shortName)
                        .join(' · ')}
                    </span>
                  </>
                ) : (
                  <span className="mp-directory__absent">None tracked</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The alternatives block for a provider page.
 *
 * A provider profile that only says what that provider sells leaves the reader's actual
 * question unanswered: "what else could I use?" The alternatives are other providers serving
 * the same category, and the reason is always a **published** dimension — a price, a context
 * window, a free tier, or the same weights on a different gateway. Never a quality claim,
 * because the catalogue holds no benchmark that would support one.
 */
export function ProviderAlternatives({ providerId }: { providerId: string }) {
  const alternatives = providerAlternatives(providerId, MODELS_DATA);
  if (alternatives.length === 0) return null;

  return (
    <section className="mp-legal__section">
      <h2>Alternatives</h2>
      <p className="mp-directory__section-note">
        Other providers serving the same work. The reason names a published figure — a price, a
        context window, a free tier, or the same model on a different gateway. This is not a
        quality ranking: the catalogue records no benchmark that would justify one.
      </p>
      <ul className="mp-directory__alternatives">
        {alternatives.map((alternative) => (
          <li key={alternative.provider.id}>
            <a href={providerPagePath(alternative.provider.id)}>{alternative.provider.name}</a>
            <span className="mp-directory__sub">{alternative.reason}</span>
            <span className="mp-directory__sub">
              {alternative.models
                .slice(0, 3)
                .map((model) => `${model.shortName} · ${priceLabel(model)} · ${contextWindowLabel(model, 'exact')}`)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The data API.
 *
 * A reader who wants to build something against this catalogue needs three things: the
 * endpoint list, the limits, and an honest statement of how deep the data goes. All three are
 * here, and the page says plainly that it replaced a plan which said the API did not exist.
 */
export function ApiPlanPage() {
  useStaticBootRemoval();
  useDocumentTitle('Public data API — endpoints, limits, what it returns | AI Model Pulse');

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Public data API</p>
          <h1 className="mp-legal__title">The data API is live. This is exactly what it returns.</h1>
          <p className="mp-legal__lead">
            Three endpoints serve the same dated data the pages show: the price index and its
            movements, the per-provider status history, and CSV or JSON exports of the
            catalogue. They are part of the Pro plan, they are authenticated with a key this
            site issues, and every response says which day it covers.
          </p>

          <div className="mp-directory__actions">
            <a className="pr-cta" href="/billing">
              Pricing and access
            </a>
            <a className="pr-cta" href="/methodology">
              How a measurement is taken
            </a>
            <a className="pr-cta" href="/data-sources">
              Data sources
            </a>
            <a className="pr-cta" href="/llms.txt">
              llms.txt
            </a>
          </div>

          <h2 className="mp-legal__h2">Endpoints</h2>
          <ul className="mp-legal__list">
            {API_ENDPOINTS.map((endpoint) => (
              <li key={endpoint.signature}>
                <strong>
                  <code>{endpoint.signature}</code>
                </strong>
                <p>{endpoint.params}</p>
                <p>{endpoint.returns}</p>
                {endpoint.caveat ? <p className="pr-note">{endpoint.caveat}</p> : null}
              </li>
            ))}
          </ul>

          <h2 className="mp-legal__h2">Authentication and limits</h2>
          <p>{API_AUTH}</p>
          <ul className="mp-legal__list">
            {API_LIMITS.map((limit) => (
              <li key={limit.thing}>
                <strong>{limit.thing}</strong>
                <p>{limit.value}</p>
              </li>
            ))}
          </ul>

          <h2 className="mp-legal__h2">What this page used to say</h2>
          <p>{API_KEY_NOTE}</p>

          <h2 className="mp-legal__h2">What will not be built, and why</h2>
          <ul className="mp-legal__list">
            {API_NOT_PLANNED.map((item) => (
              <li key={item.what}>
                <strong>{item.what}</strong>
                <p>{item.why}</p>
              </li>
            ))}
          </ul>

          <p className="mp-legal__updated">{apiPlanReviewSentence()}</p>
        </article>
      </main>
    </div>
  );
}

/**
 * A price, written so the figure in the "now" column is the figure the registry published.
 *
 * Two decimals would turn $0.0348 into $0.03 — a 15% error on a page whose entire subject is
 * the size of a change. So a value keeps up to four decimals, trailing zeros are trimmed, and
 * a whole number still reads as money ($2.00, not $2). A free model is $0, not $0.0000.
 */
function usd(value: number | null): string {
  if (value === null) return '—';
  if (value === 0) return '$0';
  const trimmed = value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  const decimals = (trimmed.split('.')[1] ?? '').length;
  return `$${decimals < 2 ? value.toFixed(2) : trimmed}`;
}

/** A percentage, with the sign that makes a fall readable. */
function pct(value: number | null): string {
  if (value === null) return 'was free';
  const rounded = Math.round(value);
  return `${rounded > 0 ? '+' : ''}${rounded.toLocaleString('en-US')}%`;
}

/**
 * The October 2026 audit.
 *
 * The page exists to make a claim checkable rather than to apologise. Every finding says what
 * the site said, what the publisher says, and how the wrong value got there — and the third
 * part is the one that stops the same mistake being made again.
 */
export function AuditReportPage() {
  useStaticBootRemoval();
  useDocumentTitle('The October 2026 publisher audit — 20 of 50 AI model rows changed | AI Model Pulse');

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Publisher audit · {AUDIT_REPORT.date}</p>
          <h1 className="mp-legal__title">
            We read all {AUDIT_REPORT.rows} rows against the publishers’ own pages.{' '}
            {AUDIT_REPORT.corrected} of them changed.
          </h1>
          <p className="mp-legal__lead">
            This is the pass that produced it: what the site said, what the publisher says,
            and how the wrong value got into a catalogue that was trying to be careful. It is
            published because the site’s claim is not that its data is correct — it is that
            every figure is dated and linked, so a reader can check it. A page like this is
            the proof of that claim, not a hole in it.
          </p>

          <div className="mp-audit__stats">
            <div className="mp-audit__stat">
              <strong>{AUDIT_REPORT.corrected}</strong>
              <span>of {AUDIT_REPORT.rows} model rows changed</span>
            </div>
            <div className="mp-audit__stat">
              <strong>{AUDIT_REPORT.added}</strong>
              <span>rows added — each a publisher’s named replacement</span>
            </div>
            <div className="mp-audit__stat">
              <strong>{AUDIT_REPORT.freeTierSummaries}</strong>
              <span>provider free-tier summaries rewritten</span>
            </div>
            <div className="mp-audit__stat">
              <strong>0</strong>
              <span>figures left undated</span>
            </div>
          </div>

          <div className="mp-directory__actions">
            <a href="/deprecations" className="mp-btn mp-btn--primary mp-btn--sm">
              See the current deprecation radar
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a href="/data-sources" className="mp-btn mp-btn--sm">
              Where the data comes from
            </a>
          </div>

          <section className="mp-legal__section">
            <h2>What changed, and why</h2>
            <p className="mp-directory__section-note">
              Each finding names the rows it affects. A row that is not linked is a provider
              summary rather than a model.
            </p>

            {AUDIT_REPORT.findings.map((finding) => (
              <div key={finding.id} className="mp-audit__finding" id={finding.id}>
                <h3 className="mp-audit__finding-title">{finding.heading}</h3>
                <dl className="mp-audit__pairs">
                  <div className="mp-audit__pair">
                    <dt>Before</dt>
                    <dd>{finding.before}</dd>
                  </div>
                  <div className="mp-audit__pair mp-audit__pair--after">
                    <dt>Now</dt>
                    <dd>{finding.after}</dd>
                  </div>
                  <div className="mp-audit__pair">
                    <dt>Why it happened</dt>
                    <dd>{finding.why}</dd>
                  </div>
                </dl>
                {finding.models.length > 0 && (
                  <p className="mp-audit__models">
                    <span>Rows:</span>{' '}
                    {finding.models.map((modelId, index) => (
                      <Fragment key={modelId}>
                        {index > 0 && ', '}
                        <a href={modelPagePath(modelId)}>{modelId}</a>
                      </Fragment>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </section>

          <section className="mp-legal__section">
            <h2>The rows that were added</h2>
            <p className="mp-directory__section-note">
              Each one is the replacement a publisher names on its own deprecation table. Without
              them, every deprecation notice on the site would have pointed at a model the reader
              could not look up.
            </p>
            <div className="mp-directory__table-wrap">
              <table className="mp-directory__table mp-directory__table--tight">
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Price per 1M</th>
                    <th scope="col">Why it is in the catalogue</th>
                  </tr>
                </thead>
                <tbody>
                  {AUDIT_REPORT.additions.map((addition) => (
                    <tr key={addition.id}>
                      <th scope="row">
                        <a href={modelPagePath(addition.id)}>{addition.name}</a>
                      </th>
                      <td className="mp-directory__date">{addition.price}</td>
                      <td>{addition.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mp-legal__section">
            <h2>What this does not claim</h2>
            <ul className="mp-legal__list">
              <li>
                It does not claim the catalogue is now correct. It claims these{' '}
                {AUDIT_REPORT.corrected} rows were read against the publisher’s own page on{' '}
                {AUDIT_REPORT.date}, and that a reader can repeat the reading.
              </li>
              <li>
                It does not claim the publishers were wrong. It claims what their pages said on
                that date — a different statement, and the one the links support.
              </li>
              <li>
                It does not claim any figure is permanent. Prices, context windows and free
                tiers move, which is why every figure on this site carries the date it was read.
              </li>
            </ul>
          </section>

          <section className="mp-legal__section">
            <h2>What this pass did not do</h2>
            <ul className="mp-legal__list">
              {AUDIT_REPORT.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
            <p className="mp-legal__updated">
              Read {AUDIT_REPORT.date} against each publisher’s own documentation. The next
              pass will be dated the same way.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}

/**
 * The price index.
 *
 * A level and a set of recorded movements — not a line drawn through history. The absence of
 * the line is deliberate and explained on the page: the snapshot records changes, not full
 * daily copies, so a historical median would be a reconstruction with an unknowable basket.
 */
export function PriceIndexPage() {
  useStaticBootRemoval();
  useDocumentTitle('AI token price index — what moved, by how much | AI Model Pulse');

  const index = PRICE_INDEX_DATA;
  const peak = Math.max(1, ...index.days.map((day) => Math.max(day.up, day.down)));

  return (
    <div className="mp-legal mp-directory">
      <PageHeader />
      <main className="mp-legal__inner mp-directory__inner">
        <article className="mp-legal__paper">
          <p className="mp-legal__eyebrow">Price index · recorded weekly</p>
          <h1 className="mp-legal__title">
            {index.modelsChanged} models changed their input price in {index.spanDays} days. The
            typical listing costs {usd(index.medianInput)}.
          </h1>
          <p className="mp-legal__lead">
            Between the first reading on {index.firstRunAt.slice(0, 10)} and the last on{' '}
            {index.generatedAt.slice(0, 10)}, the registry recorded {index.changes} input-price
            changes across {index.modelsChanged} of the {index.priced} models that carry a
            positive price — {index.up} rises and {index.down} falls. At the last reading the
            median listing was {usd(index.medianInput)} per million tokens. The movements were
            at the edges: the largest was{' '}
            {pct(index.largestPercentRise?.percent ?? null)}.
          </p>

          <div className="mp-audit__stats">
            <div className="mp-audit__stat">
              <strong>{usd(index.medianInput)}</strong>
              <span>median input price at the last reading</span>
            </div>
            <div className="mp-audit__stat">
              <strong>{index.changes}</strong>
              <span>input-price changes over {index.spanDays} days</span>
            </div>
            <div className="mp-audit__stat">
              <strong>
                {index.up}↑ {index.down}↓
              </strong>
              <span>rises and falls</span>
            </div>
            <div className="mp-audit__stat">
              <strong>{index.priced}</strong>
              <span>models with a positive price, of {index.tracked} listed</span>
            </div>
          </div>

          {/* How far back the history goes. The registry snapshot this page is built from is
              18 days deep by construction — it records today and then only what moved. The
              ledger holds the rest, so a reader comparing the two can see which is which
              rather than assuming the site has no history. */}
          <LedgerDepthBlock />

          <section className="mp-legal__section">
            <h2>Days on which a price moved</h2>
            <p className="mp-directory__section-note">
              Every bar is a recorded change, not an estimate. Red is a rise and green is a
              fall — from the buyer’s side, which is the side this page is on. Only the{' '}
              {index.days.length} days that saw a change are shown; a day with no column either
              moved nothing or was not read, and the snapshot does not record which.
            </p>

            <div
              className="mp-price__chart"
              role="img"
              aria-label={`Input-price changes per reading: ${index.days
                .map((day) => `${day.day}, ${day.up} rises and ${day.down} falls`)
                .join('; ')}`}
            >
              {index.days.map((day) => (
                <div key={day.day} className="mp-price__col">
                  <div className="mp-price__above">
                    <div
                      className="mp-price__bar mp-price__bar--up"
                      style={{ height: `${Math.round((day.up / peak) * 54)}px` }}
                    />
                  </div>
                  <div className="mp-price__axis" />
                  <div className="mp-price__below">
                    <div
                      className="mp-price__bar mp-price__bar--down"
                      style={{ height: `${Math.round((day.down / peak) * 54)}px` }}
                    />
                  </div>
                  <div className="mp-price__label">
                    <strong>{day.day.slice(5)}</strong>
                    <span>
                      {day.up}↑ {day.down}↓
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mp-legal__section">
            <h2>The largest rises</h2>
            <div className="mp-directory__table-wrap">
              <table className="mp-directory__table mp-directory__table--moves">
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Was</th>
                    <th scope="col">Now</th>
                    <th scope="col">Change</th>
                    <th scope="col">Read</th>
                  </tr>
                </thead>
                <tbody>
                  {index.rises.map((move) => (
                    <tr key={`${move.id}-${move.day}-up`}>
                      <th scope="row">{move.name}</th>
                      <td className="mp-directory__date">{usd(move.from)}</td>
                      <td className="mp-directory__date">{usd(move.to)}</td>
                      <td className="mp-directory__date">{pct(move.percent)}</td>
                      <td className="mp-directory__date">{move.day}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mp-legal__section">
            <h2>The largest falls</h2>
            <div className="mp-directory__table-wrap">
              <table className="mp-directory__table mp-directory__table--moves">
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Was</th>
                    <th scope="col">Now</th>
                    <th scope="col">Change</th>
                    <th scope="col">Read</th>
                  </tr>
                </thead>
                <tbody>
                  {index.falls.map((move) => (
                    <tr key={`${move.id}-${move.day}-down`}>
                      <th scope="row">{move.name}</th>
                      <td className="mp-directory__date">{usd(move.from)}</td>
                      <td className="mp-directory__date">{usd(move.to)}</td>
                      <td className="mp-directory__date">{pct(move.percent)}</td>
                      <td className="mp-directory__date">{move.day}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* The ledger behind the model pages. A different measurement from the registry
              figures above — five years of four public catalogues' own history, rather than
              a few weeks of this site's readings — so it is a separate, labelled block and
              never folded into the numbers above it. */}
          {index.ledger && (
            <section className="mp-legal__section">
              <h2>The ledger behind the model pages</h2>
              <p className="mp-directory__section-note">
                The figures above are this site’s own readings — {index.spanDays} days of them.
                The price ledger behind the model pages is older: it holds{' '}
                <strong>{index.ledger.readings.toLocaleString('en-US')}</strong> dated readings
                across {index.ledger.identities.toLocaleString('en-US')} model identities and{' '}
                {index.ledger.providers.toLocaleString('en-US')} providers, from{' '}
                {index.ledger.firstDay} to {index.ledger.asOf}. It recorded{' '}
                {index.ledger.moves.toLocaleString('en-US')} input and output price changes, the
                earliest in {index.ledger.years[0]?.year ?? '—'} —{' '}
                {index.ledger.up.toLocaleString('en-US')} rises and{' '}
                {index.ledger.down.toLocaleString('en-US')} falls across{' '}
                {index.ledger.modelsMoved.toLocaleString('en-US')} models. Every row names the
                catalogue that recorded it, so a reader can check it against the source.
              </p>

              <div className="mp-audit__stats">
                <div className="mp-audit__stat">
                  <strong>{index.ledger.readings.toLocaleString('en-US')}</strong>
                  <span>dated readings in the ledger</span>
                </div>
                <div className="mp-audit__stat">
                  <strong>{index.ledger.moves.toLocaleString('en-US')}</strong>
                  <span>recorded input and output changes</span>
                </div>
                <div className="mp-audit__stat">
                  <strong>
                    {index.ledger.up.toLocaleString('en-US')}↑{' '}
                    {index.ledger.down.toLocaleString('en-US')}↓
                  </strong>
                  <span>rises and falls across the whole ledger</span>
                </div>
                <div className="mp-audit__stat">
                  <strong>{index.ledger.modelsMoved.toLocaleString('en-US')}</strong>
                  <span>models whose price moved</span>
                </div>
              </div>

              <h3>Recorded moves by year</h3>
              <p className="mp-directory__section-note">
                Counted from the change ledger, not reconstructed. A model whose price was never
                observed twice cannot contribute a move, and a year with a small count is a year
                with few catalogued models — not a year when nothing happened.
              </p>
              <ul className="mp-legal__list">
                {index.ledger.years.map((row) => (
                  <li key={row.year}>
                    {row.year} — {row.moves.toLocaleString('en-US')} moves
                  </li>
                ))}
              </ul>

              <h3>The largest rises in the ledger</h3>
              <div className="mp-directory__table-wrap">
                <table className="mp-directory__table mp-directory__table--moves">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Was</th>
                      <th scope="col">Now</th>
                      <th scope="col">Change</th>
                      <th scope="col">Source</th>
                      <th scope="col">Read</th>
                    </tr>
                  </thead>
                  <tbody>
                    {index.ledger.largestRises.map((move) => (
                      <tr key={`ledger-${move.id}-${move.day}-up-${move.kind}`}>
                        <th scope="row">
                          {move.id} ({move.kind})
                        </th>
                        <td className="mp-directory__date">{usd(move.from)}</td>
                        <td className="mp-directory__date">{usd(move.to)}</td>
                        <td className="mp-directory__date">{pct(move.percent)}</td>
                        <td className="mp-directory__date">{move.source}</td>
                        <td className="mp-directory__date">{move.day}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3>The largest falls in the ledger</h3>
              <div className="mp-directory__table-wrap">
                <table className="mp-directory__table mp-directory__table--moves">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Was</th>
                      <th scope="col">Now</th>
                      <th scope="col">Change</th>
                      <th scope="col">Source</th>
                      <th scope="col">Read</th>
                    </tr>
                  </thead>
                  <tbody>
                    {index.ledger.largestFalls.map((move) => (
                      <tr key={`ledger-${move.id}-${move.day}-down-${move.kind}`}>
                        <th scope="row">
                          {move.id} ({move.kind})
                        </th>
                        <td className="mp-directory__date">{usd(move.from)}</td>
                        <td className="mp-directory__date">{usd(move.to)}</td>
                        <td className="mp-directory__date">{pct(move.percent)}</td>
                        <td className="mp-directory__date">{move.source}</td>
                        <td className="mp-directory__date">{move.day}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mp-directory__section-note">
                Ranked by percent change, among moves that have one. A model that started charging
                has no percentage — there is no earlier price to divide by — so it counts in the
                totals above and is never printed as a 0% rise.
              </p>
            </section>
          )}

          <section className="mp-legal__section">
            <h2>Why there is no line on this page</h2>
            <p>
              A price index usually draws a line through history. This one cannot, honestly. The
              registry snapshot stores one reading per model and then records only the values that
              moved — it never keeps a full copy of the catalogue per day. A historical median
              would have to be reconstructed backwards from today’s prices, and the reconstruction
              cannot know which models were listed on the earlier day: a model added last week
              would appear in the first reading’s basket at its price today.
            </p>
            <p>
              That is an inference dressed as a measurement, so it is not here. What is here is
              what the file actually contains: a level with the count it was taken over, and{' '}
              {index.changes} dated movements. Each one says the script read this price on this
              day and that price on that day. None of them is derived.
            </p>
            <p>
              The deeper ledger does hold a dated reading for each model on each day a catalogue
              published one, and the model pages plot those as steps that break at every gap — a
              gap is never bridged, because bridging it would assert a price for a day nobody
              read. It still does not draw a market index. A level is one day’s observation and a
              trend is a claim about direction; the two are kept apart here as everywhere else.
            </p>
          </section>

          <section className="mp-legal__section">
            <h2>What this does not claim</h2>
            <ul className="mp-legal__list">
              <li>
                It does not claim this is the market price of AI tokens. It is one gateway’s
                listing price, for the models that gateway lists.
              </li>
              <li>
                It does not claim the direction prices are moving. The snapshot records
                individual movements, not a market index; a median at one reading is a level,
                not a trend, and this page does not draw one from the other.
              </li>
              <li>
                It does not claim a price is a cost. What a model costs depends on how much you
                send, how much it returns and how often you cache — none of which this page
                knows about your workload.
              </li>
            </ul>
          </section>

          {index.unlisted && index.unlisted.length > 0 && (
            <section className="mp-legal__section">
              <h2>Priced, but not listed by a provider</h2>
              <p>
                These {index.unlisted.length} models carry a price in a third-party catalogue —
                LiteLLM’s or models.dev’s — but no provider’s own endpoint hands us the model.
                They are deliberately <strong>not</strong> cards in the catalogue, and this page
                does not claim they are being served. A catalogue row means someone wrote the
                model down; a card on this site means the provider published it. Those are
                different claims, so they are kept apart.
              </p>
              <p>
                They are here because the coverage is real and worth seeing. For most of these
                providers this site reads the provider’s own model list, so a model that appears
                there gets a card with this price already attached. For a few — Cohere, Moonshot
                and MiniMax — no model-list endpoint is wired up here, so their rows are coverage
                only: the price is recorded and no card can appear until that changes.
              </p>
              <div className="mp-directory__table-wrap">
                <table className="mp-directory__table">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Provider</th>
                      <th scope="col">Input</th>
                      <th scope="col">Output</th>
                      <th scope="col">Listed by</th>
                    </tr>
                  </thead>
                  <tbody>
                    {index.unlisted.map(([providerId, modelId, input, output, source]) => (
                      <tr key={`${providerId}:${modelId}`}>
                        <th scope="row">{modelId}</th>
                        <td className="mp-directory__date">{catalogueProviderName(providerId)}</td>
                        <td className="mp-directory__date">{input === null ? '—' : usd(input)}</td>
                        <td className="mp-directory__date">{output === null ? '—' : usd(output)}</td>
                        <td className="mp-directory__date">{CATALOGUE_NAME[source] ?? source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="mp-legal__section">
            <h2>What the numbers mean</h2>
            <ul className="mp-legal__list">
              <li>
                The source is OpenRouter’s public model listing, read by a maintainer script. Every
                price here is <strong>the gateway’s listed price</strong>, not the publisher’s own
                rate for the same weights. The two differ for any model the gateway re-hosts.
              </li>
              <li>
                The median is taken over {index.priced} models with a positive input price.{' '}
                {index.free} are listed at exactly zero and are counted separately: a $0 listing is
                a different offer, not a cheap price, and folding it in would drag the median
                toward zero without any model becoming cheaper.
              </li>
              <li>
                The median is used instead of an average because one model moving from $0.002 to
                $0.09 is a four-figure percentage change and almost nothing in dollars. An average
                would answer “what happened to the expensive models” and call it the market.
              </li>
              <li>
                History begins at the first reading on {index.firstRunAt.slice(0, 10)} and cannot
                be backfilled. Nothing before that date was recorded, so nothing before it is
                shown.
              </li>
              <li>
                A model that leaves the listing leaves the count. The basket is whatever the
                registry lists at the last reading, and the page says so rather than implying a
                fixed basket.
              </li>
            </ul>
            <p className="mp-legal__updated">
              Last reading {index.generatedAt.slice(0, 10)} · {index.tracked} models listed ·{' '}
              {index.medianOutput === null ? '' : `median output ${usd(index.medianOutput)} · `}
              source and licence on the <a href="/data-sources">data-sources page</a>
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
