import { useEffect, useMemo, useState } from 'react';
import { Check, MessageSquareText, Send } from 'lucide-react';
import {
  fetchCommunityDecision,
  submitCommunityVote,
  type CommunityDecision
} from '../services/communityDecisionClient';
import './CommunityDecisionWidget.css';

/**
 * The persistent public decision widget.
 *
 * It can choose an editorial topic, a format or a low-risk product priority.
 * It cannot validate a fact, price, security property, legal statement or
 * safety claim. Public totals are shown, but no voter identity is returned.
 */
export function CommunityDecisionWidget() {
  const [decision, setDecision] = useState<CommunityDecision | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchCommunityDecision(controller.signal)
      .then((state) => {
        setDecision(state.decision);
        setHasVoted(state.hasVoted);
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') {
          setMessage(error?.message ?? 'The decision service is unavailable.');
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const resultByOption = useMemo(
    () => new Map((decision?.results ?? []).map((result) => [result.optionId, result.votes])),
    [decision]
  );

  async function vote() {
    if (!decision || !selected || hasVoted || submitting) return;
    setSubmitting(true);
    setMessage('');
    const result = await submitCommunityVote(selected);
    setSubmitting(false);
    if (!result.ok) {
      setMessage(result.error ?? 'The vote could not be recorded.');
      return;
    }
    setDecision(result.decision);
    setHasVoted(result.hasVoted);
    setMessage('Your vote was recorded. The results are public.');
  }

  return (
    <section className="mp-decision" aria-labelledby="community-decision-title">
      <div className="mp-decision__heading">
        <span className="mp-decision__icon" aria-hidden="true">
          <MessageSquareText size={18} />
        </span>
        <div>
          <p className="mp-decision__eyebrow">Help AI Model Pulse choose what to publish next</p>
          <h2 id="community-decision-title">Community decision</h2>
        </div>
      </div>

      {loading ? (
        <p className="mp-decision__state" aria-live="polite">Loading the current question…</p>
      ) : decision ? (
        <>
          <p className="mp-decision__question">{decision.question}</p>
          <div className="mp-decision__options" role="radiogroup" aria-label={decision.question}>
            {decision.options.map((option) => {
              const votes = resultByOption.get(option.id) ?? 0;
              const share = decision.totalVotes > 0 ? (votes / decision.totalVotes) * 100 : 0;
              return (
                <label
                  className={`mp-decision__option${selected === option.id ? ' is-selected' : ''}`}
                  key={option.id}
                >
                  <input
                    type="radio"
                    name="modelpulse-community-decision"
                    value={option.id}
                    checked={selected === option.id}
                    onChange={(event) => setSelected(event.target.value)}
                    disabled={hasVoted || submitting}
                  />
                  <span className="mp-decision__option-main">
                    <span>{option.label}</span>
                    <small>{votes} vote{votes === 1 ? '' : 's'}</small>
                  </span>
                  <span className="mp-decision__bar" aria-hidden="true">
                    <span style={{ width: `${share}%` }} />
                  </span>
                </label>
              );
            })}
          </div>
          <div className="mp-decision__actions">
            <button
              type="button"
              className="mp-btn mp-btn--primary"
              onClick={vote}
              disabled={!selected || hasVoted || submitting}
            >
              {hasVoted ? <Check size={14} aria-hidden="true" /> : <Send size={14} aria-hidden="true" />}
              {hasVoted ? 'Vote recorded' : submitting ? 'Recording…' : 'Cast my vote'}
            </button>
            <span className="mp-decision__count">{decision.totalVotes} public vote{decision.totalVotes === 1 ? '' : 's'}</span>
          </div>
        </>
      ) : (
        <p className="mp-decision__state">
          No question is open right now. The next low-risk topic will appear here.
        </p>
      )}

      <p className="mp-decision__note">
        This vote chooses a topic or format only. It never proves a fact, price, security property,
        legal statement or safety claim.
      </p>
      {message ? <p className="mp-decision__message" aria-live="polite">{message}</p> : null}
    </section>
  );
}
