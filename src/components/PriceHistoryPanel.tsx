import { useEffect, useMemo, useState } from 'react';

import { useLedgerCoverage } from '../hooks/useLedgerCoverage';
import '../styles/ledgerPrice.css';
import {
  HISTORY_URL,
  currentLevel,
  depthSentence,
  moveLabel,
  stepPath,
  type LedgerHistory,
} from '../services/ledgerPrice';

/**
 * Price history for one model, from the ledger.
 *
 * The panel is honest by construction rather than by caption:
 *
 *  - It says **how many days in the span have no reading**. A chart over a gap is a lie
 *    about the gap, so the gap count is printed next to the chart rather than smoothed
 *    over.
 *  - A price the source published once, without saying which side of the call it
 *    belongs to, is shown as that one figure — never split into an input and an output
 *    to fill the row.
 *  - Every point names the catalogue it was read from, and the panel opens by saying
 *    these are third-party transcriptions, not the publishers' own rates.
 *  - A model the ledger does not know reads "no history" and explains why, because an
 *    empty chart reads as a broken one.
 */

interface Props {
  /** The catalogue id the site uses; the ledger resolves it to its own identity. */
  modelId: string;
  days?: number;
}

type State =
  | { kind: 'idle' }
  | { kind: 'ready'; history: LedgerHistory }
  | { kind: 'absent'; reason: string; howToFix?: string }
  | { kind: 'error'; message: string };

export function PriceHistoryPanel({ modelId, days = 365 }: Props) {
  // Not 'loading': the loading state is derived, so switching models does not need a
  // synchronous setState inside the effect.
  const [state, setState] = useState<State>({ kind: 'idle' });

  useEffect(() => {
    let live = true;
    fetch(HISTORY_URL(modelId, days))
      .then(async (r) => {
        const body = await r.json().catch(() => null);
        if (!live) return;
        if (!r.ok || !body?.ok) {
          setState({
            kind: 'absent',
            reason: body?.reason ?? `http_${r.status}`,
            howToFix: body?.howToFix
          });
          return;
        }
        setState({ kind: 'ready', history: body as LedgerHistory });
      })
      .catch(() => {
        if (live) setState({ kind: 'error', message: 'the price ledger could not be read' });
      });
    return () => { live = false; };
  }, [modelId, days]);

  const inputPath = useMemo(
    () => (state.kind === 'ready' ? stepPath(state.history.series, (p) => p.input) : ''),
    [state]
  );
  const outputPath = useMemo(
    () => (state.kind === 'ready' ? stepPath(state.history.series, (p) => p.output) : ''),
    [state]
  );

  if (state.kind === 'idle' || (state.kind === 'ready' && state.history.id !== modelId)) {
    return (
      <section className="mp-ledger">
        <h3 className="mp-ledger__title">Price history</h3>
        <p className="mp-ledger__muted">Reading the ledger…</p>
      </section>
    );
  }

  if (state.kind === 'error' || state.kind === 'absent') {
    const detail = state.kind === 'error' ? state.message : state.reason;
    return (
      <section className="mp-ledger">
        <h3 className="mp-ledger__title">Price history</h3>
        <p className="mp-ledger__muted">
          {state.kind === 'absent' && state.reason === 'no_ledger_identity'
            ? 'The price ledger holds no history for this model. That is not the same as "no change" — it means no catalogue published a dated price for it.'
            : 'Price history is unavailable.'}
        </p>
        <p className="mp-ledger__why">{detail}</p>
      </section>
    );
  }

  const h = state.history;
  if (h.days === 0) {
    return (
      <section className="mp-ledger">
        <h3 className="mp-ledger__title">Price history</h3>
        <p className="mp-ledger__muted">No readings in the ledger for the requested window.</p>
      </section>
    );
  }

  const moves = h.moves.slice(-5).reverse();

  return (
    <section className="mp-ledger">
      <h3 className="mp-ledger__title">Price history</h3>
      <p className="mp-ledger__why">
        Dated readings from third-party catalogues — LiteLLM, models.dev, OpenRouter and the
        Internet Archive. These are transcriptions of a published price, not the
        publisher&rsquo;s own rate.
      </p>

      <div className="mp-ledger__stats">
        <div className="mp-audit__stat">
          <strong>{currentLevel(h)}</strong>
          <span>at the last reading, {h.current?.day}</span>
        </div>
        <div className="mp-audit__stat">
          <strong>{h.days}</strong>
          <span>dated readings in {days} days</span>
        </div>
        <div className="mp-audit__stat">
          <strong>{h.gaps.length}</strong>
          <span>
            days in that span with <em>no</em> reading
          </span>
        </div>
        <div className="mp-audit__stat">
          <strong>
            {h.lowest == null ? '—' : `$${h.lowest}`}–{h.highest == null ? '—' : `$${h.highest}`}
          </strong>
          <span>range over the readings held</span>
        </div>
      </div>

      {inputPath || outputPath ? (
        <figure className="mp-ledger__chart">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" role="img"
               aria-label={`Observed price readings between ${h.firstDay} and ${h.lastDay}`}>
            {inputPath && <path className="mp-ledger__line mp-ledger__line--input" d={inputPath} />}
            {outputPath && <path className="mp-ledger__line mp-ledger__line--output" d={outputPath} />}
          </svg>
          <figcaption>
            {depthSentence(h)}. Steps, not a curve: a line holds the last observed level and
            does not bridge a day with no reading.
            {h.usageOnlyDays > 0 && (
              <> {h.usageOnlyDays} reading(s) published one price without saying which side of
                the call it belongs to, so they are held separately.</>
            )}
          </figcaption>
        </figure>
      ) : (
        <p className="mp-ledger__muted">
          This model&rsquo;s readings publish no input or output price per token.
        </p>
      )}

      {moves.length > 0 && (
        <table className="mp-ledger__moves">
          <caption>Recorded movements, newest first</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Field</th>
              <th scope="col" className="mp-ledger__num">From</th>
              <th scope="col" className="mp-ledger__num">To</th>
            </tr>
          </thead>
          <tbody>
            {moves.map((m, i) => (
              <tr key={`${m.day}-${m.kind}-${i}`}>
                <td>{m.day}</td>
                <td>{moveLabel(m.kind)}</td>
                <td className="mp-ledger__num">{m.from == null ? '—' : `$${m.from}`}</td>
                <td className="mp-ledger__num">{m.to == null ? '—' : `$${m.to}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/**
 * The block on the price-index page that says how far back the history actually goes.
 *
 * It exists so the two depths are not confused: the movements above come from the
 * registry snapshot, which records today and then only what moved; the counts here come
 * from the ledger, which holds a dated reading per day. A reader deserves to know which
 * one answers "what did this cost in March".
 */
export function LedgerDepthBlock() {
  const cov = useLedgerCoverage();
  if (!cov) return null;

  return (
    <section className="mp-legal__section">
      <h2>How far back the history goes</h2>
      <p className="mp-directory__section-note">
        The movements above are recorded by the registry snapshot, which is{' '}
        <strong>18 days</strong> deep by construction: it reads today&rsquo;s listing and then
        records only the values that moved. The price ledger behind the model pages holds a
        dated reading per day from four public catalogues, and its counts are read live:
      </p>
      <div className="mp-audit__stats">
        <div className="mp-audit__stat">
          <strong>{cov.matched}</strong>
          <span>catalogue models with history in the ledger, of {cov.catalogueIds}</span>
        </div>
        <div className="mp-audit__stat">
          <strong>{cov.year}</strong>
          <span>of those can show a full year of readings</span>
        </div>
        <div className="mp-audit__stat">
          <strong>{cov.quarter}</strong>
          <span>can show at least 90 days</span>
        </div>
        <div className="mp-audit__stat">
          <strong>{cov.month}</strong>
          <span>can show at least 30 days</span>
        </div>
      </div>
      <p className="mp-directory__section-note">
        Open any model&rsquo;s detail view for its own readings, or call{' '}
        <code>GET /api/price-history/&lt;model-id&gt;</code>. Every figure is a third-party
        catalogue&rsquo;s transcription, never the publisher&rsquo;s own rate, and a day with
        no reading is counted rather than bridged.
      </p>
    </section>
  );
}
