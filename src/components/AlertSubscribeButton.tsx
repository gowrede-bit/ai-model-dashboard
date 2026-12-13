import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import {
  fetchAlertSubscriptions,
  subscribeAlert,
  unsubscribeAlert
} from '../services/authClient';
import { track } from '../services/analytics';

interface AlertSubscribeButtonProps {
  modelId: string;
}

export const AlertSubscribeButton: React.FC<AlertSubscribeButtonProps> = ({ modelId }) => {
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAlertSubscriptions()
      .then((subs) => {
        if (cancelled) return;
        const isSubbed = subs.some((s) => s.modelId === modelId || s.modelId === null);
        setSubscribed(isSubbed);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [modelId]);

  const toggle = async () => {
    setLoading(true);
    setError(null);
    try {
      if (subscribed) {
        await unsubscribeAlert(modelId);
        setSubscribed(false);
      } else {
        await subscribeAlert(modelId);
        setSubscribed(true);
        track('alert_subscribed', { model: modelId });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <span className="mp-alert-sub" title={error ?? undefined}>
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className={`mp-btn mp-btn--ghost mp-btn--icon ${subscribed ? 'mp-alert-sub--on' : ''}`}
        aria-label={subscribed ? 'Unsubscribe from alerts' : 'Subscribe to alerts'}
      >
        {loading ? <Loader2 size={14} className="mp-spin" /> : subscribed ? <Bell size={14} /> : <BellOff size={14} />}
      </button>
      <span className="mp-alert-sub__label">{subscribed ? 'Alerts on' : 'Alerts off'}</span>
    </span>
  );
};
