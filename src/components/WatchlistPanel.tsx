import { useCallback, useEffect, useMemo, useState } from 'react';
import { BellOff, Eye, Star } from 'lucide-react';

import { fetchAlertSubscriptions, unsubscribeAlert, type AlertSubscription } from '../services/authClient';
import { MODELS_DATA } from '../data/modelsData';
import { modelPagePath } from '../services/pageSlugs';
import { lifecycleOf } from '../services/modelLifecycle';
import { priceLabel } from '../services/metricSelectors';
import { APP_PATH } from '../services/siteRoutes';
import './DirectoryPage.css';

/**
 * The watchlist.
 *
 * ## What it is
 *
 * The models this account follows. Following a model is the same thing as the "tell me about
 * changes" button on a model's drawer — the site has always had that, and the subscription
 * has always been stored per model — but there was nowhere to *see* what you had followed.
 * This is that place: a list, with the current price and lifecycle state of each, and a way
 * to stop following one.
 *
 * ## Why it is a list and not a badge
 *
 * A badge on a card would say "you follow this" and nothing else. The question a reader
 * actually has is "what am I following, and what has it cost me" — and the second half is
 * only answerable by putting the price and the lifecycle state next to the name. A model
 * that was cheap when you followed it and is expensive now is exactly the thing you want to
 * notice, and a badge would hide it.
 *
 * ## What it does not do
 *
 * It does not measure anything. The prices here are the catalogue's published figures, dated
 * and sourced like every other price on the site — not a live reading, and not a forecast.
 */
export interface WatchlistPanelProps {
  /** Whether somebody is signed in. The list is account-bound, so it is empty without one. */
  signedIn: boolean;
  /** Opens the sign-in dialog. */
  onSignIn: () => void;
}

export function WatchlistPanel({ signedIn, onSignIn }: WatchlistPanelProps) {
  const [subscriptions, setSubscriptions] = useState<AlertSubscription[]>([]);
  /**
   * Whether the list has been read yet.
   *
   * A status rather than a `loading` flag, so the initial state is simply "not read yet"
   * and the effect does not have to set it before it can be read.
   */
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const loading = status === 'loading';

  const load = useCallback(async () => {
    // Signed out there is nothing to read. The list is derived from the subscriptions
    // rather than cleared here, so that signing out does not need a second render to
    // empty a table that is not on screen anyway.
    if (!signedIn) return;
    try {
      const read = await fetchAlertSubscriptions();
      setSubscriptions(read);
      setStatus('ready');
    } catch {
      setProblem('Could not read your watchlist. Is the account server running?');
      setStatus('error');
    }
  }, [signedIn]);

  useEffect(() => {
    // The read is asynchronous, and the state it sets is set after the await rather than
    // before it, so the effect does not cause a second render on the way in.
    let cancelled = false;
    if (signedIn) {
      void (async () => {
        try {
          const read = await fetchAlertSubscriptions();
          if (cancelled) return;
          setSubscriptions(read);
          setStatus('ready');
        } catch {
          if (cancelled) return;
          setProblem('Could not read your watchlist. Is the account server running?');
          setStatus('error');
        }
      })();
    }
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  /**
   * The models this account follows, in the order they were followed.
   *
   * A subscription with no model is the "tell me about everything" one, which is a
   * different thing from a watchlist entry and is shown separately.
   */
  const followed = useMemo(() => {
    if (!signedIn) return [];
    const byId = new Map(MODELS_DATA.map((model) => [model.id, model]));
    return subscriptions
      .filter((subscription) => subscription.modelId !== null)
      .map((subscription) => {
        const model = byId.get(subscription.modelId as string);
        return { subscription, model: model ?? null };
      })
      .sort((a, b) => a.subscription.createdAt.localeCompare(b.subscription.createdAt));
  }, [subscriptions, signedIn]);

  const globalSubscription = signedIn
    ? (subscriptions.find((s) => s.modelId === null) ?? null)
    : null;

  async function stopFollowing(modelId: string) {
    setBusy(modelId);
    setProblem(null);
    try {
      await unsubscribeAlert(modelId);
      await load();
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not stop following that model.');
    } finally {
      setBusy(null);
    }
  }

  if (!signedIn) {
    return (
      <div className="mp-watchlist">
        <div className="mp-watchlist__empty">
          <Star size={22} aria-hidden="true" />
          <h3>A watchlist needs an account</h3>
          <p>
            Following a model is stored against your account, so that the site can tell you
            when its price or its lifecycle changes. It is optional — the site works entirely
            without one, and nothing leaves your browser unless you sign in.
          </p>
          <button type="button" className="mp-btn mp-btn--primary" onClick={onSignIn}>
            Sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mp-watchlist">
      <header className="mp-watchlist__head">
        <div>
          <h2 className="mp-watchlist__title">Your watchlist</h2>
          <p className="mp-watchlist__lede">
            {followed.length === 0
              ? 'Nothing followed yet.'
              : `${followed.length} model${followed.length === 1 ? '' : 's'} followed.`}
            {' '}The site emails you when something you follow changes price or lifecycle.
          </p>
        </div>
      </header>

      {problem && (
        <p className="mp-watchlist__error" role="alert">
          {problem}
        </p>
      )}

      {globalSubscription && (
        <p className="mp-watchlist__note">
          You are also subscribed to <strong>every change to every model</strong>. That is
          separate from this list, and it is why the digests can be long.
        </p>
      )}

      {loading && <p className="mp-watchlist__empty">Reading your watchlist…</p>}

      {!loading && followed.length === 0 && (
        <div className="mp-watchlist__empty">
          <Eye size={22} aria-hidden="true" />
          <h3>You are not following anything yet</h3>
          <p>
            Open a model and press <strong>Tell me about changes</strong> on it. The model
            appears here, and you get an email when its price or its lifecycle moves.
          </p>
          <a className="mp-btn mp-btn--primary" href={APP_PATH}>
            Browse the catalogue
          </a>
        </div>
      )}

      {followed.length > 0 && (
        <table className="mp-watchlist__table">
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Provider</th>
              <th scope="col">Price</th>
              <th scope="col">Lifecycle</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {followed.map(({ subscription, model }) => (
              <tr key={subscription.modelId as string}>
                <th scope="row">
                  {model ? (
                    <a href={modelPagePath(model.id)}>{model.name}</a>
                  ) : (
                    <span className="mp-watchlist__muted">
                      {subscription.modelId}
                      <span className="mp-watchlist__muted-note">
                        {' '}
                        — not in the catalogue any more
                      </span>
                    </span>
                  )}
                </th>
                <td>{model ? model.providerName ?? '—' : '—'}</td>
                <td>{model ? priceLabel(model) : '—'}</td>
                <td>{model ? lifecycleOf(model) : '—'}</td>
                <td>
                  <button
                    type="button"
                    className="mp-btn mp-btn--sm mp-btn--ghost"
                    onClick={() => void stopFollowing(subscription.modelId as string)}
                    disabled={busy === subscription.modelId}
                    title={`Stop following ${model?.name ?? subscription.modelId}`}
                  >
                    <BellOff size={12} aria-hidden="true" />
                    {busy === subscription.modelId ? 'Stopping…' : 'Stop'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
