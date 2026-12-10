import { useEffect, useState } from 'react';
import { ExternalLink as ExternalLinkIcon, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { APP_PATH } from '../services/siteRoutes';
import {
  fetchKnownModels,
  type KnownRailSection,
  type KnownModelsPayload
} from '../services/knownModelsJson';
import {
  KNOWN_INDEX_SCOPE_NOTE,
  KNOWN_MODELS_DESCRIPTION,
  KNOWN_MODELS_TITLE
} from '../data/knownModels';
import './DirectoryPage.css';

/**
 * The known-models index.
 *
 * ## What this page is
 *
 * The models the price catalogues publish for hosts this site cannot call. They are real, they
 * are priced, and they are **not** catalogue rows — a row this site cannot call cannot be
 * measured, copied into a drop-in configuration or fallback-routed to, which are the three
 * things the site exists to do.
 *
 * So they get their own page: named rails, each with the reason it is not callable, a count,
 * and a sample of the rows with the price and the day it was read.
 *
 * ## What it refuses to do
 *
 * It does not rank them, call any of them healthy, or suggest one over another. It does not
 * publish the upstream catalogues wholesale — the page is an index that cites its source, and
 * the full table belongs to the catalogues that publish it. And it does not touch the
 * catalogue: none of these rows can be reached from the filter rail, and no number here changes
 * a number there.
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
    // The title is a constant for this page; the effect runs once on mount, which is when the
    // document's own title should be replaced.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** A price in the words a table cell can hold. Null is "the catalogue published none". */
function usd(value: number | null): string {
  if (value === null) return 'Not published';
  if (value === 0) return '$0.00';
  return `$${value < 0.01 ? value.toFixed(4) : value.toFixed(2)}`;
}

/** What a row on this rail is called, which depends on the rail's kind. */
function countLabel(rail: KnownRailSection): string {
  if (rail.kind === 'deployment') return `${rail.count} deployment${rail.count === 1 ? '' : 's'}`;
  if (rail.kind === 'versions') return `${rail.count} listing${rail.count === 1 ? '' : 's'}`;
  return `${rail.count} model${rail.count === 1 ? '' : 's'}`;
}

/**
 * The line under the count.
 *
 * For a region-qualified rail, the id count and the model count differ, and the difference is
 * the point: one model, published once per region. Saying so is better than showing two
 * numbers and leaving the reader to work out which is which.
 */
function countNote(rail: KnownRailSection): string {
  if (rail.kind === 'region-qualified') {
    return `${rail.listings} region-qualified id${rail.listings === 1 ? '' : 's'}`;
  }
  if (rail.kind === 'deployment') {
    return 'the ids are deployment names, so each row is somebody’s deployment';
  }
  if (rail.kind === 'versions') {
    return 'the catalogue publishes model versions here, not models';
  }
  return `${rail.priced} of ${rail.listings} listing${rail.listings === 1 ? '' : 's'} carry a price`;
}

export function KnownModelsPage() {
  useStaticBootRemoval();
  useDocumentTitle(KNOWN_MODELS_TITLE);

  const [rails, setRails] = useState<KnownRailSection[]>([]);
  const [payload, setPayload] = useState<KnownModelsPayload | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchKnownModels().then((result) => {
      if (cancelled) return;
      setRails(result.rails);
      setPayload(result.payload);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalModels = rails.reduce((sum, rail) => sum + rail.count, 0);
  const sources = payload?.sources ?? {};

  return (
    <div className="mp-directory">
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

      <main className="mp-directory__main" id="main-content">
        <article className="mp-legal__article">
          <h1 className="mp-legal__title">Known, but not callable from here</h1>
          <p className="mp-legal__lead">{KNOWN_MODELS_DESCRIPTION}</p>

          <section className="mp-legal__section">
            <h2>Why these are not in the catalogue</h2>
            <p>
              A model on a rail this site can call is measured, priced with the provider’s own
              figure, copied into a drop-in configuration and fallback-routed to when its provider
              fails. A model on a rail this site <em>cannot</em> call can be none of those things.
              Listing it beside the others would turn the catalogue into a price directory — a
              different product, and one whose rows could never answer the question the site is
              for.
            </p>
            <p>
              So the catalogue keeps the {totalModels > 0 ? 'models this site can call' : 'callable models'} and
              this page names the rest. Nothing here is a catalogue row, nothing here can be
              measured from this site, and no number on this page changes a number in the
              catalogue’s filter rail.
            </p>
          </section>

          {loaded && rails.length === 0 && (
            <section className="mp-legal__section">
              <h2>The index is not available</h2>
              <p>
                The file this page reads did not answer, so there is nothing to show. That is a
                missing index, not an absence of models: the rails themselves are listed in the
                README, with the same reasons.
              </p>
            </section>
          )}

          {rails.map((rail) => (
            <section className="mp-legal__section" key={rail.id}>
              <h2>{rail.label}</h2>
              <p className="mp-directory__section-note">
                {countLabel(rail)} — {countNote(rail)}. {rail.why}
              </p>
              <div className="mp-directory__table-wrap">
                <table className="mp-directory__table">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Input / 1M</th>
                      <th scope="col">Output / 1M</th>
                      <th scope="col">Context</th>
                      <th scope="col">Read</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rail.rows.map((row) => (
                      <tr key={`${rail.id}:${row.modelKey}`}>
                        <td>
                          <span className="mp-directory__model">{row.modelId}</span>
                          <span className="mp-directory__sub">
                            {row.source === 'litellm' ? 'litellm listing' : 'models.dev listing'}
                          </span>
                        </td>
                        <td>{usd(row.input)}</td>
                        <td>{usd(row.output)}</td>
                        <td>
                          {row.contextWindow === null
                            ? 'Not published'
                            : `${row.contextWindow.toLocaleString('en-US')} tokens`}
                        </td>
                        <td>{row.observedOn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mp-directory__note">
                {rail.complete
                  ? `Every listing the catalogue publishes for this rail is shown (${rail.rows.length}).`
                  : `Showing ${rail.rows.length} of ${rail.listings} listings the catalogue publishes for this rail — ${
                      rail.sampleRule ?? 'the rows with a published price'
                    }. The full table belongs to the catalogue, which is cited below.`}
              </p>
            </section>
          ))}

          {rails.length > 0 && (
            <section className="mp-legal__section">
              <h2>What this index does not claim</h2>
              <p>
                A row here is a price a catalogue published, on a day the catalogue was read. It
                is not a measurement, not a status, and not a recommendation: this site has never
                called any of these models, so it knows nothing about their latency, their
                throughput or whether they are working today.
              </p>
              <p>{KNOWN_INDEX_SCOPE_NOTE}</p>
              <p className="mp-directory__note">
                <ShieldCheck size={13} aria-hidden="true" /> Measured or explicitly unknown —
                never estimated.
              </p>
            </section>
          )}

          {Object.keys(sources).length > 0 && (
            <section className="mp-legal__section">
              <h2>Where the prices come from</h2>
              <ul className="mp-directory__link-list">
                {Object.entries(sources).map(([id, source]) => (
                  <li key={id}>
                    <a href={source.sourceUrl} target="_blank" rel="noreferrer">
                      {id === 'litellm' ? 'LiteLLM’s model price catalogue' : 'models.dev'}
                      <ExternalLinkIcon size={11} aria-hidden="true" className="mp-directory__external" />
                    </a>
                    <span className="mp-directory__sub">read {source.sourceDay}</span>
                  </li>
                ))}
              </ul>
              <p className="mp-directory__note">
                These are third-party transcriptions of vendor-published prices, not the vendors’
                own endpoints. Every row on this page carries the catalogue it came from and the
                day it was read.
              </p>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}
