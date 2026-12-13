/**
 * The stack panel: save the models you ship on, see their risk, and share the page.
 *
 * ## Why a saved stack is the unit
 *
 * A watchlist follows models. A stack is the set that *depends on each other* — the one where a
 * retirement means a migration, not a notification. The report is built by the same shared core as
 * the CLI and the public page, so the panel cannot show a different answer than the link.
 *
 * ## What the panel refuses to do
 *
 * It does not show a monthly cost until someone declares token volumes, and it does not turn a
 * missing price into zero. The report engine already refuses both; this panel inherits that by
 * rendering its output rather than recalculating.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Check, Copy, ExternalLink, Plus, Search, Trash2, X } from 'lucide-react';

import { MODELS_DATA } from '../data/modelsData';
import { buildStackReport, moneyLabel, reportHeadline, renderStackReportMarkdown } from '../../shared/stack.mjs';
import { createCatalogueIndex, priceLabel } from '../../shared/stack.mjs';
import type { StackReport } from '../../shared/stack.mjs';
import {
  deleteRun,
  fetchRuns,
  publishRun,
  publicRunUrl,
  type SavedRun
} from '../services/runClient';
import {
  createChannel,
  createStack,
  deleteChannel,
  deleteStack,
  fetchChannels,
  fetchStacks,
  publishStack,
  publicStackUrl,
  startTrial,
  testChannel,
  updateStack,
  type AlertChannel,
  type ChannelKind,
  type SavedStack,
  type StackEntitlements,
  type StackLimits,
  type StackModel
} from '../services/stackClient';
import { track } from '../services/analytics';
import './StackPanel.css';

export interface StackPanelProps {
  signedIn: boolean;
  onSignIn: () => void;
}

const INDEX = createCatalogueIndex(MODELS_DATA);
const EMPTY_LIMITS: StackLimits = { stacks: 1, models: 5 };

function formatDate(value: string | null): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? '—'
    : parsed.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

function usageLabel(model: StackModel): string {
  const parts = [];
  if (model.inputTokens > 0) parts.push(`${model.inputTokens.toLocaleString('en-US')} in`);
  if (model.outputTokens > 0) parts.push(`${model.outputTokens.toLocaleString('en-US')} out`);
  return parts.length > 0 ? `${parts.join(' · ')} tokens/month` : 'No token volume declared';
}

export function StackPanel({ signedIn, onSignIn }: StackPanelProps) {
  const [stacks, setStacks] = useState<SavedStack[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('My stack');
  const [models, setModels] = useState<StackModel[]>([]);
  const [limits, setLimits] = useState<StackLimits>(EMPTY_LIMITS);
  const [plan, setPlan] = useState<StackEntitlements | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [channels, setChannels] = useState<AlertChannel[]>([]);
  const [channelKind, setChannelKind] = useState<ChannelKind>('slack');
  const [channelLabel, setChannelLabel] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [runs, setRuns] = useState<SavedRun[]>([]);
  const [runBusy, setRunBusy] = useState<string | null>(null);
  const [reportCopied, setReportCopied] = useState(false);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const applyStack = useCallback((stack: SavedStack | null) => {
    setSelectedId(stack?.id ?? null);
    setName(stack?.name ?? 'My stack');
    setModels(stack?.models ?? []);
  }, []);

  const load = useCallback(async () => {
    if (!signedIn) return;
    setStatus('loading');
    setProblem(null);
    try {
      const result = await fetchStacks();
      setStacks(result.stacks);
      setLimits(result.limits);
      setPlan(result.plan);
      const first = result.stacks[0] ?? null;
      applyStack(first);
      setStatus('ready');
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not read your stacks.');
      setStatus('error');
    }
  }, [signedIn, applyStack]);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch('/data/status.json?days=1');
        if (!response.ok) return;
        const payload = await response.json();
        if (cancelled) return;
        const next: Record<string, string> = {};
        for (const provider of payload.providers ?? []) {
          if (provider?.id && provider?.current?.status) next[provider.id] = provider.current.status;
        }
        setStatuses(next);
      } catch {
        // The panel still works without live status: every model is reported as unknown, which
        // is the honest state, and the report says why.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  const loadRuns = useCallback(async () => {
    if (!signedIn) return;
    try {
      setRuns(await fetchRuns());
    } catch {
      // Saved runs are optional; the panel still works without the account service.
    }
  }, [signedIn]);

  const loadChannels = useCallback(async () => {
    if (!signedIn) return;
    try {
      const result = await fetchChannels();
      setChannels(result.channels);
    } catch {
      // Channels are optional; a failure here is shown when the reader adds one.
    }
  }, [signedIn]);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void loadChannels();
  }, [loadChannels]);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void loadRuns();
  }, [loadRuns]);

  const report: StackReport = useMemo(
    () =>
      buildStackReport({
        stack: {
          id: selectedId,
          name,
          models,
          isPublic: stacks.find((stack) => stack.id === selectedId)?.isPublic ?? false
        },
        catalogue: MODELS_DATA,
        statusByProvider: statuses
      }),
    [selectedId, name, models, statuses, stacks]
  );

  const results = useMemo(
    () => (query.trim() === '' ? [] : INDEX.search(query, { limit: 6, includeRetired: true })),
    [query]
  );

  const addModel = (id: string) => {
    if (!id || models.some((model) => model.id === id)) return;
    if (models.length >= limits.models) {
      setProblem(`This plan allows ${limits.models} models per stack. Remove one, or upgrade.`);
      return;
    }
    setModels((current) => [...current, { id, inputTokens: 0, outputTokens: 0 }]);
    setQuery('');
    track('stack_updated', { action: 'add_model' });
  };

  const updateModel = (id: string, patch: Partial<StackModel>) => {
    setModels((current) => current.map((model) => (model.id === id ? { ...model, ...patch } : model)));
  };

  const removeModel = (id: string) => {
    setModels((current) => current.filter((model) => model.id !== id));
  };

  const save = async () => {
    setProblem(null);
    setNotice(null);
    if (name.trim() === '') {
      setProblem('Give the stack a name first.');
      return;
    }
    setBusy('save');
    try {
      if (selectedId) {
        const updated = await updateStack(selectedId, { name: name.trim(), models });
        setStacks((current) => current.map((stack) => (stack.id === updated.id ? updated : stack)));
        setNotice('Stack saved.');
        track('stack_updated', { action: 'save' });
      } else {
        const created = await createStack({ name: name.trim(), models });
        setStacks((current) => [created.stack, ...current]);
        setSelectedId(created.stack.id);
        setNotice('Stack created.');
        track('stack_created', { models: models.length });
      }
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not save that stack.');
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!selectedId) return;
    if (!window.confirm(`Delete “${name}”? The public page will stop working.`)) return;
    setBusy('delete');
    try {
      await deleteStack(selectedId);
      const remaining = stacks.filter((stack) => stack.id !== selectedId);
      setStacks(remaining);
      applyStack(remaining[0] ?? null);
      setNotice('Stack deleted.');
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not delete that stack.');
    } finally {
      setBusy(null);
    }
  };

  const togglePublic = async () => {
    if (!selectedId) {
      setProblem('Save the stack before sharing it.');
      return;
    }
    const current = stacks.find((stack) => stack.id === selectedId);
    const next = !(current?.isPublic ?? false);
    setBusy('publish');
    try {
      const updated = await publishStack(selectedId, next);
      setStacks((list) => list.map((stack) => (stack.id === updated.id ? updated : stack)));
      setNotice(next ? 'Stack published. The link is live.' : 'Stack is private again.');
      track('stack_published', { public: next });
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not change sharing.');
    } finally {
      setBusy(null);
    }
  };

  const selectedStack = stacks.find((stack) => stack.id === selectedId) ?? null;
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const publicUrl = selectedStack && origin !== '' ? publicStackUrl(selectedStack, origin) : null;

  const copyLink = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 1600);
    } catch {
      setProblem('Could not copy the link. Select it from the box instead.');
    }
  };

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(renderStackReportMarkdown(report));
      setReportCopied(true);
      setTimeout(() => setReportCopied(false), 1600);
      track('stack_exported', { format: 'markdown' });
    } catch {
      setProblem('Could not copy the report. Use Download report instead.');
    }
  };

  const download = () => {
    const blob = new Blob([JSON.stringify({ report, generatedBy: 'ModelPulse AI' }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'stack'}-modelpulse.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    track('stack_exported', { format: 'json' });
  };

  const beginTrial = async () => {
    setBusy('trial');
    setProblem(null);
    try {
      const result = await startTrial();
      setNotice(
        result.alreadyStarted
          ? 'Your trial is already running.'
          : `Pro trial started — active until ${formatDate(result.trial.endsAt)}.`
      );
      await load();
      track('trial_started', {});
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not start the trial.');
    } finally {
      setBusy(null);
    }
  };

  const addChannel = async () => {
    setBusy('channel');
    setProblem(null);
    setNotice(null);
    try {
      const created = await createChannel({ kind: channelKind, label: channelLabel, url: channelUrl });
      setChannels((current) => [...current, created]);
      setChannelUrl('');
      setChannelLabel('');
      setNotice('Channel added. Send a test to confirm it works.');
      track('alert_channel_added', { kind: channelKind });
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not add that channel.');
    } finally {
      setBusy(null);
    }
  };

  const testOne = async (id: string) => {
    setBusy(id);
    setProblem(null);
    try {
      const result = await testChannel(id);
      if (!result.ok) {
        setProblem(result.error ?? 'The channel refused the test message.');
      } else {
        setNotice('Test message delivered.');
        track('alert_channel_tested', { ok: true });
      }
      await loadChannels();
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not test that channel.');
    } finally {
      setBusy(null);
    }
  };

  const removeChannel = async (id: string) => {
    setBusy(id);
    try {
      await deleteChannel(id);
      setChannels((current) => current.filter((channel) => channel.id !== id));
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not remove that channel.');
    } finally {
      setBusy(null);
    }
  };

  if (!signedIn) {
    return (
      <section className="mp-stack mp-stack--empty">
        <p className="mp-stack__eyebrow">Your stack</p>
        <h2>Know which models you depend on — before the next retirement.</h2>
        <p>
          A saved stack tracks the models you actually ship on: lifecycle, published price, and
          the provider state from the last recorded probe. It is the same report the CLI prints and
          the public page shows.
        </p>
        <div className="mp-stack__actions">
          <button type="button" className="mp-btn mp-btn--primary" onClick={onSignIn}>
            Sign in to save a stack
          </button>
          <a className="mp-btn mp-btn--ghost" href="/app?tab=fallbacks">
            Try the fallback router
          </a>
        </div>
        <p className="mp-stack__fineprint">Free accounts keep one stack of five models.</p>
      </section>
    );
  }

  return (
    <section className="mp-stack" aria-labelledby="stack-title">
      <header className="mp-stack__head">
        <div>
          <p className="mp-stack__eyebrow">Your stack</p>
          <h2 id="stack-title">{reportHeadline(report)}</h2>
          <p className="mp-stack__lede">
            {models.length === 0
              ? 'Add the models you ship on. The report updates as you type.'
              : `${models.length} model${models.length === 1 ? '' : 's'} tracked · ${
                  report.summary.atRisk
                } needing attention · ${
                  report.summary.monthlyCost === null ? 'cost not declared' : `${moneyLabel(report.summary.monthlyCost)}/month`
                }`}
          </p>
        </div>
        <div className="mp-stack__plan">
          <span className={`mp-stack__plan-pill${plan?.pro ? ' is-pro' : ''}`}>
            {plan?.pro ? (plan.trial?.active ? 'Pro trial' : 'Pro') : 'Free'}
          </span>
          {plan && !plan.pro && (
            <button type="button" className="mp-btn mp-btn--sm" onClick={() => void beginTrial()} disabled={busy === 'trial'}>
              Try Pro for 14 days
            </button>
          )}
        </div>
      </header>

      {plan?.trial?.active && (
        <p className="mp-stack__note">
          Trial active until <strong>{formatDate(plan.trial.endsAt)}</strong>. Five stacks, 50 models
          each, Slack and webhook alerts.
        </p>
      )}
      {problem && (
        <p className="mp-stack__error" role="alert">
          {problem}
        </p>
      )}
      {notice && (
        <p className="mp-stack__notice" role="status">
          {notice}
        </p>
      )}

      <div className="mp-stack__layout">
        <aside className="mp-stack__side" aria-label="Saved stacks">
          <div className="mp-stack__side-head">
            <h3>Saved stacks</h3>
            <span>
              {stacks.length}/{limits.stacks}
            </span>
          </div>
          <ul className="mp-stack__list">
            {stacks.map((stack) => (
              <li key={stack.id}>
                <button
                  type="button"
                  className={`mp-stack__list-item${stack.id === selectedId ? ' is-active' : ''}`}
                  onClick={() => applyStack(stack)}
                >
                  <span>{stack.name}</span>
                  <small>
                    {stack.models.length} model{stack.models.length === 1 ? '' : 's'}
                    {stack.isPublic ? ' · public' : ''}
                  </small>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="mp-stack__new"
            onClick={() => applyStack(null)}
            disabled={stacks.length >= limits.stacks && Boolean(selectedId)}
            title={stacks.length >= limits.stacks ? `This plan allows ${limits.stacks} saved stack${limits.stacks === 1 ? '' : 's'}.` : undefined}
          >
            <Plus size={13} /> New stack
          </button>
          {status === 'loading' && <p className="mp-stack__muted">Reading stacks…</p>}
          {status === 'error' && <p className="mp-stack__muted">Could not read stacks.</p>}
        </aside>

        <div className="mp-stack__main">
          <div className="mp-stack__editor">
            <label className="mp-stack__field">
              <span>Stack name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} />
            </label>

            <div className="mp-stack__search">
              <label className="mp-stack__field">
                <span>Add a model</span>
                <span className="mp-stack__search-box">
                  <Search size={14} aria-hidden="true" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="claude-sonnet-4-5, gpt-4o, llama…"
                    autoComplete="off"
                  />
                </span>
              </label>
              {results.length > 0 && (
                <ul className="mp-stack__results">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <button type="button" onClick={() => addModel(entry.id)}>
                        <span>{entry.name}</span>
                        <small>
                          {entry.provider} · {entry.lifecycle}
                        </small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {models.length > 0 && (
              <div className="mp-stack__models">
                <div className="mp-stack__models-head">
                  <span>Models</span>
                  <span>Monthly tokens</span>
                  <span />
                </div>
                {models.map((model) => {
                  const entry = INDEX.get(model.id);
                  return (
                    <div className="mp-stack__model" key={model.id}>
                      <div>
                        <strong>{entry?.name ?? model.id}</strong>
                        <small>
                          {entry?.provider ?? 'Unknown provider'} · {priceLabel(entry)} / 1M ·{' '}
                          {usageLabel(model)}
                        </small>
                      </div>
                      <div className="mp-stack__tokens">
                        <input
                          type="number"
                          min={0}
                          step={100000}
                          placeholder="input"
                          value={model.inputTokens || ''}
                          onChange={(event) =>
                            updateModel(model.id, { inputTokens: Math.max(0, Number(event.target.value) || 0) })
                          }
                          aria-label={`Monthly input tokens for ${entry?.name ?? model.id}`}
                        />
                        <input
                          type="number"
                          min={0}
                          step={100000}
                          placeholder="output"
                          value={model.outputTokens || ''}
                          onChange={(event) =>
                            updateModel(model.id, { outputTokens: Math.max(0, Number(event.target.value) || 0) })
                          }
                          aria-label={`Monthly output tokens for ${entry?.name ?? model.id}`}
                        />
                      </div>
                      <button
                        type="button"
                        className="mp-stack__icon"
                        onClick={() => removeModel(model.id)}
                        aria-label={`Remove ${entry?.name ?? model.id}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mp-stack__actions">
              <button type="button" className="mp-btn mp-btn--primary" onClick={() => void save()} disabled={busy === 'save'}>
                {busy === 'save' ? 'Saving…' : selectedId ? 'Save changes' : 'Create stack'}
              </button>
              <button type="button" className="mp-btn mp-btn--ghost" onClick={() => void copyReport()} disabled={models.length === 0}>
                {reportCopied ? <Check size={13} /> : <Copy size={13} />}
                {reportCopied ? 'Copied' : 'Copy report'}
              </button>
              <button type="button" className="mp-btn mp-btn--ghost" onClick={download} disabled={models.length === 0}>
                Download report
              </button>
              {selectedId && (
                <button type="button" className="mp-btn mp-btn--ghost" onClick={() => void remove()} disabled={busy === 'delete'}>
                  <Trash2 size={13} /> Delete
                </button>
              )}
              {selectedId && (
                <button type="button" className="mp-btn mp-btn--outline" onClick={() => void togglePublic()} disabled={busy === 'publish'}>
                  <ExternalLink size={13} /> {selectedStack?.isPublic ? 'Make private' : 'Publish page'}
                </button>
              )}
            </div>

            {publicUrl && (
              <div className="mp-stack__share">
                <span className="mp-stack__share-label">Public page</span>
                <code>{publicUrl}</code>
                <button type="button" className="mp-btn mp-btn--sm mp-btn--ghost" onClick={() => void copyLink()}>
                  {copyState === 'copied' ? <Check size={13} /> : <Copy size={13} />}
                  {copyState === 'copied' ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          <div className="mp-stack__report" ref={reportRef} aria-live="polite">
            {report.warnings.length > 0 && (
              <ul className="mp-stack__warnings">
                {report.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}
            {report.orderedModels.length === 0 ? (
              <p className="mp-stack__muted">Nothing to report yet. Add a model above.</p>
            ) : (
              <div className="mp-stack__table-wrap">
                <table className="mp-stack__table">
                  <thead>
                    <tr>
                      <th scope="col">Model</th>
                      <th scope="col">Risk</th>
                      <th scope="col">Price / 1M</th>
                      <th scope="col">Monthly</th>
                      <th scope="col">Next step</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.orderedModels.map((model) => (
                      <tr key={model.id} className={`is-${model.risk}`}>
                        <th scope="row">
                          <strong>{model.name}</strong>
                          <small>{model.provider}</small>
                        </th>
                        <td>
                          <span className={`mp-stack__risk is-${model.risk}`}>{model.riskLabel}</span>
                        </td>
                        <td>{priceLabel(model)}</td>
                        <td>{moneyLabel(model.monthlyCost)}</td>
                        <td>
                          {model.alternatives[0] ? (
                            <span className="mp-stack__alt">
                              → {model.alternatives[0].name}
                              <small>{model.alternatives[0].reason}</small>
                            </span>
                          ) : (
                            <span className="mp-stack__muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <section className="mp-stack__channels" aria-labelledby="runs-title">
            <div className="mp-stack__channels-head">
              <h3 id="runs-title">Saved playground runs</h3>
              <span>{runs.length}</span>
            </div>
            {runs.length === 0 ? (
              <p className="mp-stack__muted">
                No saved runs yet. Run a prompt in the playground and press Save run to keep the
                measurements.
              </p>
            ) : (
              <ul className="mp-stack__channel-list">
                {runs.map((run) => {
                  const link = publicRunUrl(run, origin);
                  return (
                    <li key={run.id}>
                      <div>
                        <strong>{run.title}</strong>
                        <small>
                          {run.models.length} model{run.models.length === 1 ? '' : 's'} ·{' '}
                          {formatDate(run.createdAt)} · {run.isPublic ? 'public' : 'private'}
                        </small>
                      </div>
                      <div className="mp-stack__channel-actions">
                        {link && (
                          <a className="mp-btn mp-btn--sm mp-btn--ghost" href={link} target="_blank" rel="noreferrer">
                            Open
                          </a>
                        )}
                        <button
                          type="button"
                          className="mp-btn mp-btn--sm mp-btn--ghost"
                          disabled={runBusy === run.id}
                          onClick={async () => {
                            setRunBusy(run.id);
                            try {
                              const updated = await publishRun(run.id, !run.isPublic);
                              setRuns((current) => current.map((item) => (item.id === updated.id ? updated : item)));
                            } finally {
                              setRunBusy(null);
                            }
                          }}
                        >
                          {run.isPublic ? 'Make private' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          className="mp-stack__icon"
                          aria-label={`Delete ${run.title}`}
                          disabled={runBusy === run.id}
                          onClick={async () => {
                            setRunBusy(run.id);
                            try {
                              await deleteRun(run.id);
                              setRuns((current) => current.filter((item) => item.id !== run.id));
                            } finally {
                              setRunBusy(null);
                            }
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="mp-stack__channels" aria-labelledby="channels-title">
            <div className="mp-stack__channels-head">
              <h3 id="channels-title">
                <Bell size={15} aria-hidden="true" /> Alert channels
              </h3>
              <span>{plan?.pro ? 'Pro' : 'Pro feature'}</span>
            </div>
            <p className="mp-stack__muted">
              Post to Slack, Discord or any HTTPS webhook when a model in a saved stack is retired,
              deprecated, degraded or down. The first alert is never held back.
            </p>
            {channels.length > 0 && (
              <ul className="mp-stack__channel-list">
                {channels.map((channel) => (
                  <li key={channel.id}>
                    <div>
                      <strong>{channel.label}</strong>
                      <small>
                        {channel.kind} · {channel.hint}
                        {channel.lastError ? ` · last error: ${channel.lastError}` : ''}
                      </small>
                    </div>
                    <div className="mp-stack__channel-actions">
                      <button type="button" className="mp-btn mp-btn--sm mp-btn--ghost" onClick={() => void testOne(channel.id)} disabled={busy === channel.id}>
                        Send test
                      </button>
                      <button type="button" className="mp-stack__icon" onClick={() => void removeChannel(channel.id)} aria-label={`Remove ${channel.label}`}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mp-stack__channel-form">
              <select value={channelKind} onChange={(event) => setChannelKind(event.target.value as ChannelKind)} aria-label="Channel type">
                <option value="slack">Slack</option>
                <option value="discord">Discord</option>
                <option value="webhook">Webhook</option>
              </select>
              <input
                value={channelLabel}
                onChange={(event) => setChannelLabel(event.target.value)}
                placeholder="Label (optional)"
                aria-label="Channel label"
              />
              <input
                value={channelUrl}
                onChange={(event) => setChannelUrl(event.target.value)}
                placeholder="https://hooks.slack.com/services/…"
                aria-label="Webhook URL"
                type="url"
              />
              <button
                type="button"
                className="mp-btn mp-btn--primary"
                onClick={() => void addChannel()}
                disabled={busy === 'channel' || channelUrl.trim() === '' || !plan?.pro}
                title={plan?.pro ? undefined : 'Slack and webhook alerts are part of Pro.'}
              >
                Add
              </button>
            </div>
            {!plan?.pro && (
              <p className="mp-stack__fineprint">
                Start the 14-day Pro trial to connect a channel. No card.
              </p>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}