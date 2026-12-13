import React, { useEffect, useMemo, useState } from 'react';
import { 
  Play, 
  RotateCcw, 
  Cpu, 
  Zap, 
  AlertOctagon, 
  Trash2,
  Terminal,
  Key,
  Save,
  Copy,
  Check
} from 'lucide-react';
import type { AIModel, PlaygroundExecution } from '../types/model';
import { PLAYGROUND_DEFAULT_MODEL_IDS } from '../data/uiDefaults';
import { runPlaygroundExecution, servingProviderId } from '../services/apiProber';
import type { UserApiKeys } from '../services/apiProber';
import { MetricValue } from './MetricValue';
import { throughputOf, ttftOf } from '../services/metricSelectors';
import { track } from '../services/analytics';
import { readToken } from '../services/authClient';
import { saveRun, type SavedRunResult } from '../services/runClient';
import {
  communityOptIn,
  fetchCommunityAggregate,
  setCommunityOptIn,
  submitCommunitySample,
  type CommunityAggregate
} from '../services/communityClient';

interface LivePlaygroundProps {
  models: AIModel[];
  /**
   * The key set the rest of the app is rendering from.
   *
   * Deliberately a prop rather than another `getUserApiKeys()` read. The machine vault is adopted
   * into App's state before the first render that shows a key, and a second browser can change it
   * while this panel is open; a direct storage read here can disagree with the header and with the
   * keys the run path is about to use. One key set, passed down, is what makes "the header says a
   * key is configured" and "the tile can run" the same statement.
   */
  userKeys: UserApiKeys;
  onOpenModelDetail: (modelId: string) => void;
  onOpenApiKeys: () => void;
}

const PRESET_PROMPTS = [
  {
    title: '💻 TypeScript QuickSort',
    text: 'Write a high performance QuickSort algorithm in TypeScript with 3-way partitioning and explain its time complexity.'
  },
  {
    title: '🧠 Mathematical Induction',
    text: 'Formally prove by mathematical induction that the sum of the first n odd integers equals n^2.'
  },
  {
    title: '⚡ Fast Async Health Check',
    text: 'Write a zero-dependency async HTTP endpoint health probe that detects 503 Bad Gateway errors and fallback latency.'
  }
];

export const LivePlayground: React.FC<LivePlaygroundProps> = ({
  models,
  userKeys,
  onOpenModelDetail,
  onOpenApiKeys
}) => {
  // Defaults must be callable today. The list is shared with the seed validator so a future UI
  // edit cannot quietly reintroduce a retired model.
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([
    ...PLAYGROUND_DEFAULT_MODEL_IDS
  ]);

  const [prompt, setPrompt] = useState<string>(PRESET_PROMPTS[0].text);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executions, setExecutions] = useState<Record<string, PlaygroundExecution>>({});
  const [shareMeasurements, setShareMeasurements] = useState<boolean>(() => communityOptIn());
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [savedLink, setSavedLink] = useState<string | null>(null);
  const [savePublic, setSavePublic] = useState<boolean>(true);
  const [network, setNetwork] = useState<Record<string, CommunityAggregate | null>>({});

  /**
   * Providers with a non-blank key in the set App handed down.
   *
   * A `Set` rather than repeated `trim()` calls because it is also the effect dependency below:
   * adding a key has to retire the tiles that said there was none.
   */
  const keyedProviders = useMemo(
    () =>
      new Set(
        Object.entries(userKeys)
          .filter(([, value]) => typeof value === 'string' && value.trim() !== '')
          .map(([providerId]) => providerId)
      ),
    [userKeys]
  );

  /**
   * A blocked tile is a statement about the key set at the moment Run was clicked.
   *
   * Once the key it named arrives, that statement is stale — the tile would keep telling the
   * reader to add a key they just added, and only another Run would clear it. Drop exactly those
   * blocks; completed and failed executions are real observations and stay put.
   */
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- the key set is external state; a key arriving must retire a block recorded against the old set.
    setExecutions((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const [modelId, execution] of Object.entries(prev)) {
        if (execution.status !== 'blocked') continue;
        const model = models.find((m) => m.id === modelId);
        if (!model) continue;
        if (keyedProviders.has(servingProviderId(model))) {
          delete next[modelId];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [keyedProviders, models]);

  // The network baseline, when there are enough samples to publish one. Below the threshold the
  // tile says so rather than drawing a p95 over three readings.
  useEffect(() => {
    // Only a reader who opted in sees the network baseline. That keeps a non-consenting visit
    // from making the request at all, and it keeps the panel's default state one load lighter.
    if (!shareMeasurements || !communityOptIn()) {
      // oxlint-disable-next-line react/set-state-in-effect
      setNetwork({});
      return;
    }
    let cancelled = false;
    void (async () => {
      const entries = await Promise.all(
        selectedModelIds.map(async (id) => [id, await fetchCommunityAggregate(id)] as const)
      );
      if (cancelled) return;
      setNetwork(Object.fromEntries(entries));
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedModelIds, shareMeasurements]);

  const handleAddModel = (modelId: string) => {
    if (selectedModelIds.length >= 4 || selectedModelIds.includes(modelId)) return;
    setSelectedModelIds([...selectedModelIds, modelId]);
  };

  const handleRemoveModel = (modelId: string) => {
    if (selectedModelIds.length <= 1) return;
    setSelectedModelIds(selectedModelIds.filter((id) => id !== modelId));
  };

  const handleRunAll = async () => {
    setIsRunning(true);

    // Decide up front which tiles can actually run. A provider with no key is marked `blocked`
    // here rather than flashing "running" and then resolving to nothing — and
    // `runPlaygroundExecution` receives the same key set, so the two cannot disagree.
    const initialExecs: Record<string, PlaygroundExecution> = {};
    selectedModelIds.forEach((id) => {
      const model = models.find((m) => m.id === id);
      const hasKey = !!model && keyedProviders.has(servingProviderId(model));
      initialExecs[id] = {
        modelId: id,
        status: hasKey ? 'running' : 'blocked',
        response: '',
        ttftMs: 0,
        totalTimeMs: 0,
        tokensPerSec: 0,
        tokenCount: 0,
        cost: 0,
        errorMessage: hasKey
          ? undefined
          : `No API key configured for ${model?.providerName ?? 'this provider'}. Add one under API Keys to execute live inference.`
      };
    });
    setExecutions(initialExecs);

    // Run parallel execution, collecting the outcomes so the opt-in community submission can
    // use the same result objects the tiles render.
    const outcomes: Array<{ id: string; result: PlaygroundExecution }> = [];
    const promises = selectedModelIds.map(async (id) => {
      const model = models.find((m) => m.id === id);
      if (!model) return;
      // Nothing to call; the tile already explains why.
      if (initialExecs[id]?.status === 'blocked') return;

      const result = await runPlaygroundExecution(
        model,
        prompt,
        (chunk, stats) => {
          setExecutions((prev) => ({
            ...prev,
            [id]: {
              ...(prev[id] || {}),
              ...stats,
              response: chunk
            } as PlaygroundExecution
          }));
        },
        userKeys
      );

      setExecutions((prev) => ({
        ...prev,
        [id]: result
      }));
      outcomes.push({ id, result });

      // The activation event: a real call completed, not a page was opened. Only `completed`
      // counts — a blocked tile never left the browser and a failed one is not a measurement.
      if (result.status === 'completed') {
        track('model_measure', { model: id, provider: servingProviderId(model) });
      }
    });

    await Promise.all(promises);
    setIsRunning(false);

    // Opt-in community samples: only completed measurements, only after the switch is on, and
    // never a prompt. The submission is fire-and-forget; a failure must not disturb the run.
    if (shareMeasurements || communityOptIn()) {
      for (const { id, result } of outcomes) {
        if (result.status !== 'completed') continue;
        const measuredModel = models.find((candidate) => candidate.id === id);
        if (!measuredModel) continue;
        void submitCommunitySample({
          modelId: id,
          providerId: servingProviderId(measuredModel),
          ttftMs: result.ttftMs ?? null,
          tokensPerSec: result.tokensPerSec ?? null,
          latencyMs: result.totalTimeMs ?? null
        });
      }
    }
  };

  const handleReset = () => {
    setExecutions({});
    setSaveState('idle');
    setSavedLink(null);
  };

  const completedOutcomes = Object.values(executions).filter(
    (execution) => execution.status === 'completed' || execution.status === 'failed'
  );

  const handleSaveRun = async () => {
    if (completedOutcomes.length === 0) return;
    if (!readToken()) {
      setSaveState('error');
      setSavedLink(null);
      return;
    }
    setSaveState('saving');
    setSavedLink(null);
    const results: SavedRunResult[] = Object.entries(executions)
      .filter(([, execution]) => execution.status === 'completed' || execution.status === 'failed')
      .map(([id, execution]) => ({
        id,
        status: execution.status as 'completed' | 'failed',
        ttftMs: execution.ttftMs ?? null,
        latencyMs: null,
        totalTimeMs: execution.totalTimeMs ?? null,
        tokensPerSec: execution.tokensPerSec ?? null,
        tokenCount: execution.tokenCount ?? null,
        cost: execution.cost ?? null,
        errorMessage: execution.errorMessage ?? null
      }));
    try {
      const title = `${selectedModelIds
        .map((id) => models.find((model) => model.id === id)?.shortName ?? id)
        .join(' vs ')} — ${new Date().toLocaleDateString('en-US')}`;
      const run = await saveRun({ title, prompt, models: selectedModelIds, results, isPublic: savePublic });
      setSaveState('saved');
      setSavedLink(
        run.isPublic && run.publicSlug && typeof window !== 'undefined'
          ? `${window.location.origin}/r/${run.publicSlug}`
          : null
      );
      track('run_saved', { models: selectedModelIds.length, public: run.isPublic });
    } catch {
      setSaveState('error');
    }
  };

  return (
    <div>
      {/* Page header */}
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Cpu size={18} color="var(--accent-blue)" />
            Multi-Model Playground &amp; Latency Benchmark
          </h2>
        </div>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--space-4)' }}>
        Run the same prompt side-by-side to compare measured time-to-first-token, streaming throughput and cost.
        Every tile is a real call to the provider and needs an API key for that provider — add them under{' '}
        <em>API Keys</em>. Without a key the tile reports the block; the playground never fabricates a response.
      </p>

      {/* Prompt + actions */}
      <div className="mp-card" style={{ marginBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Presets
          </span>
          {PRESET_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrompt(p.text)}
              className="mp-pill mp-pill--sm"
              style={{ cursor: 'pointer', background: 'var(--bg-surface-2)' }}
            >
              {p.title}
            </button>
          ))}
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          placeholder="Type a benchmark coding or reasoning prompt…"
          className="mp-textarea"
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-2)', fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
            <input
              type="checkbox"
              checked={shareMeasurements}
              onChange={(event) => {
                setShareMeasurements(event.target.checked);
                setCommunityOptIn(event.target.checked);
              }}
            />
            Share anonymous measurements
          </label>
          <span>
            Model, provider, TTFT and throughput only — no prompt, no key, no account, no IP. Shown
            only after 20 samples.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <button
              type="button"
              onClick={handleRunAll}
              disabled={isRunning || !prompt.trim()}
              className="mp-btn mp-btn--primary"
            >
              <Play size={14} />
              {isRunning ? 'Running…' : 'Run All Models'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={isRunning || Object.keys(executions).length === 0}
              className="mp-btn"
            >
              <RotateCcw size={14} />
              Reset Outputs
            </button>

            <button
              type="button"
              onClick={() => void handleSaveRun()}
              disabled={isRunning || completedOutcomes.length === 0 || saveState === 'saving'}
              className="mp-btn"
              title={readToken() ? 'Save these measurements to your account' : 'Sign in to save a run'}
            >
              <Save size={14} />
              {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : 'Save run'}
            </button>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-1)',
                fontSize: 'var(--fs-xs)',
                color: 'var(--text-tertiary)'
              }}
            >
              <input
                type="checkbox"
                checked={savePublic}
                onChange={(event) => setSavePublic(event.target.checked)}
              />
              public link (prompt withheld)
            </label>
          </div>

          {saveState === 'error' && (
            <p style={{ margin: 0, color: 'var(--status-down)', fontSize: 'var(--fs-xs)' }}>
              {readToken()
                ? 'Could not save the run. Is the account server running?'
                : 'Sign in to save a run. The measurements stay on this machine either way.'}
            </p>
          )}
          {savedLink && (
            <p style={{ margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
              Saved ·{' '}
              <button
                type="button"
                className="mp-btn mp-btn--sm mp-btn--ghost"
                onClick={() => void navigator.clipboard.writeText(savedLink)}
              >
                {saveState === 'saved' ? <Check size={12} /> : <Copy size={12} />}
                copy public link
              </button>
            </p>
          )}

          {selectedModelIds.length < 4 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>Add model:</span>
              <select
                className="mp-rail-select mp-rail-select--auto"
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddModel(e.target.value);
                    e.target.value = '';
                  }
                }}
                aria-label="Add model to benchmark"
              >
                <option value="">+ Choose model…</option>
                {models
                  .filter((m) => !selectedModelIds.includes(m.id))
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.providerName})
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Side-by-side comparison grid.
          Scrolls horizontally rather than squashing the tiles: four 260px columns need
          1040px, which a tablet viewport does not have. Squashing would also break the
          row alignment that makes the tiles comparable in the first place. */}
      <div
        className="mp-pg-grid"
        /* `min(260px, 100%)` rather than a bare `260px`: the floor has to be able to
           collapse below 260px, or one comparison tile is wider than a phone viewport and
           the whole grid is. See `.mp-tile-grid` in dashboard.css. */
        style={{ gridTemplateColumns: `repeat(${selectedModelIds.length}, minmax(min(260px, 100%), 1fr))` }}
      >
        {selectedModelIds.map((modelId) => {
          const model = models.find((m) => m.id === modelId);
          if (!model) return null;

          const exec = executions[modelId];

          return (
            <div
              key={modelId}
              className="mp-pg-tile"
              style={{
                borderTop: `3px solid ${model.status === 'down' ? 'var(--status-down)' : model.providerBadgeColor}`
              }}
            >
              {/* Card Header */}
              <div className="mp-pg-tile__head">
                <div className="mp-pg-tile__ident">
                  <div
                    className="mp-pg-tile__provider"
                    style={{ color: model.providerBadgeColor }}
                    title={model.providerName}
                  >
                    {model.providerName}
                  </div>
                  <h4 className="mp-pg-tile__name" title={model.shortName}>
                    {model.shortName}
                  </h4>
                </div>

                <div className="mp-pg-tile__badges">
                  <span className="mp-pill mp-pill--sm mp-pill--free-100">{model.freeTierType}</span>
                  {selectedModelIds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveModel(modelId)}
                      title="Remove model"
                      className="mp-btn mp-btn--ghost mp-btn--icon"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Telemetry bar */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 'var(--space-2)',
                  padding: 'var(--space-2) var(--space-4)',
                  background: 'var(--bg-canvas-alt)',
                  borderBottom: '1px solid var(--border-divider)',
                  fontSize: 'var(--fs-xs)',
                  textAlign: 'center'
                }}
              >
                <div>
                  <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>TTFT</div>
                  <div className="mp-metric__value" style={{ fontSize: 'var(--fs-sm)' }}>
                    {exec
                      ? (exec.status === 'completed' || exec.status === 'running') && exec.ttftMs
                        ? <span>{exec.ttftMs}ms</span>
                        : <span style={{ color: 'var(--text-tertiary)' }}>—</span>
                      : <MetricValue metric={ttftOf(model)} unit="ms" />}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Throughput</div>
                  <div className={exec ? 'mp-metric__value' : 'mp-metric__value mp-metric__value--ok'} style={{ fontSize: 'var(--fs-sm)' }}>
                    {exec
                      ? (exec.status === 'completed' || exec.status === 'running') && exec.tokensPerSec
                        ? <span>{exec.tokensPerSec} t/s</span>
                        : <span style={{ color: 'var(--text-tertiary)' }}>—</span>
                      : <MetricValue metric={throughputOf(model)} unit=" t/s" />}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cost</div>
                  <div className="mp-metric__value" style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-link)' }}>
                    {exec && (exec.status === 'completed' || exec.status === 'running')
                      ? `$${(exec.cost ?? 0).toFixed(4)}`
                      : '—'}
                  </div>
                </div>
                <div title="Aggregate of opt-in community measurements; shown only at 20 or more samples">
                  <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Network p95 TTFT</div>
                  <div className="mp-metric__value" style={{ fontSize: 'var(--fs-sm)' }}>
                    {network[modelId]?.sufficient
                      ? `${network[modelId]?.ttft?.p95 ?? '—'}ms`
                      : network[modelId]
                        ? `${network[modelId]?.sampleCount ?? 0}/20`
                        : '—'}
                  </div>
                </div>
              </div>

              {/* Streaming output */}
              <div className="mp-pg-tile__body" style={{ background: 'var(--bg-canvas)', minHeight: 200 }}>
                {exec?.status === 'running' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--accent-blue)', marginBottom: 'var(--space-3)', fontSize: 'var(--fs-xs)' }}>
                    <Zap size={12} />
                    <span>
                      {exec.tokenCount > 0
                        ? `Streaming response tokens (${exec.tokensPerSec} t/s)…`
                        : 'Waiting for the first token…'}
                    </span>
                  </div>
                )}

                {exec?.status === 'blocked' && (
                  <div className="mp-callout mp-callout--warn" style={{ marginBottom: 'var(--space-3)' }}>
                    <span className="mp-callout__icon"><Key size={14} /></span>
                    <div>
                      <strong>Requires an API key to execute inference.</strong>
                      <div style={{ marginTop: 'var(--space-1)' }}>{exec.errorMessage}</div>
                      <button
                        type="button"
                        onClick={onOpenApiKeys}
                        className="mp-btn mp-btn--sm"
                        style={{ marginTop: 'var(--space-2)' }}
                      >
                        <Key size={12} />
                        Add API key
                      </button>
                    </div>
                  </div>
                )}

                {exec?.status === 'failed' && (
                  <div className="mp-callout mp-callout--err">
                    <span className="mp-callout__icon"><AlertOctagon size={14} /></span>
                    <div>
                      <strong>
                        {exec.httpStatus
                          ? `HTTP ${exec.httpStatus} upstream error`
                          : 'Request failed before a response'}
                      </strong>
                      <div style={{ marginTop: 'var(--space-1)' }}>{exec.errorMessage}</div>
                    </div>
                  </div>
                )}

                {exec?.response && (
                  <pre style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-mono)', color: 'var(--text-primary)' }}>
                    {exec.response}
                  </pre>
                )}

                {!exec && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      minHeight: 160,
                      color: 'var(--text-tertiary)',
                      textAlign: 'center',
                      fontSize: 'var(--fs-xs)',
                      gap: 'var(--space-2)'
                    }}
                  >
                    <Terminal size={20} style={{ opacity: 0.5 }} />
                    <span>Ready for prompt execution.</span>
                    <span>
                      {keyedProviders.has(servingProviderId(model)) ? (
                        'Key configured for this provider. Run All Models to execute.'
                      ) : (
                        <>
                          Live runs need an API key for this provider — add one under{' '}
                          <strong>API Keys</strong>.
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Card footer */}
              <div
                style={{
                  padding: 'var(--space-2) var(--space-4)',
                  borderTop: '1px solid var(--border-divider)',
                  background: 'var(--bg-canvas-alt)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 'var(--fs-xs)'
                }}
              >
                <span style={{ color: 'var(--text-tertiary)' }}>
                  {exec?.status === 'blocked'
                    ? 'Blocked — no key'
                    : exec?.status === 'failed'
                      ? exec.httpStatus
                        ? `Failed — HTTP ${exec.httpStatus}`
                        : 'Failed — no response'
                      : exec?.tokenCount
                        ? `${exec.tokenCount} tokens generated`
                        : 'Standby'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenModelDetail(model.id)}
                  className="mp-btn mp-btn--ghost mp-btn--sm"
                  style={{ color: 'var(--accent-blue)' }}
                >
                  Model specs →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
