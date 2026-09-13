import React, { useState } from 'react';
import { 
  Play, 
  RotateCcw, 
  Cpu, 
  Zap, 
  AlertOctagon, 
  Trash2,
  Terminal
} from 'lucide-react';
import type { AIModel, PlaygroundExecution } from '../types/model';
import { runPlaygroundExecution } from '../services/apiProber';

interface LivePlaygroundProps {
  models: AIModel[];
  onOpenModelDetail: (modelId: string) => void;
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
  onOpenModelDetail
}) => {
  // Default selected models: Ox Alpha (failing), NVIDIA NIM Llama 3.3, Groq DeepSeek-R1, Gemini 2.0 Flash
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([
    'ox-alpha-free',
    'llama-3.3-70b-nim',
    'groq-deepseek-r1-70b',
    'gemini-2.0-flash-free'
  ]);

  const [prompt, setPrompt] = useState<string>(PRESET_PROMPTS[0].text);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executions, setExecutions] = useState<Record<string, PlaygroundExecution>>({});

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

    // Initialize state for each model
    const initialExecs: Record<string, PlaygroundExecution> = {};
    selectedModelIds.forEach((id) => {
      initialExecs[id] = {
        modelId: id,
        status: 'running',
        response: '',
        ttftMs: 0,
        totalTimeMs: 0,
        tokensPerSec: 0,
        tokenCount: 0,
        cost: 0
      };
    });
    setExecutions(initialExecs);

    // Run parallel execution
    const promises = selectedModelIds.map(async (id) => {
      const model = models.find((m) => m.id === id);
      if (!model) return;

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
        }
      );

      setExecutions((prev) => ({
        ...prev,
        [id]: result
      }));
    });

    await Promise.all(promises);
    setIsRunning(false);
  };

  const handleReset = () => {
    setExecutions({});
  };

  return (
    <section>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Cpu size={22} color="var(--brand-cyan)" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>
              Multi-Model Playground &amp; Latency Benchmark
            </h2>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {PRESET_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setPrompt(p.text)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  padding: '0.35rem 0.65rem',
                  fontSize: '0.775rem',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Execute benchmark prompts side-by-side across NVIDIA NIM, Groq, Google AI Studio, and DeepSeek to compare real-time Time-To-First-Token (TTFT), token streaming speed, uptime, and free cost.
        </p>

        {/* Prompt Input Box */}
        <div style={{ marginBottom: '1rem' }}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="Type a benchmark coding or reasoning prompt..."
            style={{
              width: '100%',
              padding: '0.85rem 1rem',
              background: 'rgba(0, 0, 0, 0.45)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              fontFamily: 'inherit',
              outline: 'none',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Action Controls & Model Adders */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={handleRunAll}
              disabled={isRunning || !prompt.trim()}
              className="btn-primary"
              style={{ padding: '0.65rem 1.4rem' }}
            >
              <Play size={16} fill="#000" />
              {isRunning ? 'Benchmarking Models...' : 'Run Benchmark All'}
            </button>

            <button
              onClick={handleReset}
              disabled={isRunning || Object.keys(executions).length === 0}
              className="btn-secondary"
            >
              <RotateCcw size={15} />
              Reset Outputs
            </button>
          </div>

          {/* Model picker dropdown to add up to 4 models */}
          {selectedModelIds.length < 4 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Add model to compare:</span>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddModel(e.target.value);
                    e.target.value = '';
                  }
                }}
                style={{
                  background: '#162035',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  padding: '0.35rem 0.65rem',
                  fontSize: '0.8rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="">+ Choose Model...</option>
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

      {/* Side-by-Side Model Comparison Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${selectedModelIds.length}, minmax(280px, 1fr))`,
        gap: '1.25rem',
        overflowX: 'auto',
        paddingBottom: '1rem'
      }}>
        {selectedModelIds.map((modelId) => {
          const model = models.find((m) => m.id === modelId);
          if (!model) return null;

          const exec = executions[modelId];

          return (
            <div
              key={modelId}
              className="glass-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '580px',
                borderTop: `4px solid ${model.status === 'down' ? '#ef4444' : model.providerBadgeColor}`,
                overflow: 'hidden'
              }}
            >
              {/* Card Header */}
              <div style={{
                padding: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
                background: 'rgba(0, 0, 0, 0.25)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '0.725rem', fontWeight: 700, color: model.providerBadgeColor }}>
                    {model.providerName}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span className="free-badge free-100" style={{ fontSize: '0.675rem' }}>
                      {model.freeTierType}
                    </span>
                    {selectedModelIds.length > 1 && (
                      <button
                        onClick={() => handleRemoveModel(modelId)}
                        title="Remove model from benchmark"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '2px'
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <h4 style={{ fontSize: '0.975rem', fontWeight: 700, color: '#fff' }}>
                  {model.shortName}
                </h4>

                {/* Status indicator row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.35rem', fontSize: '0.725rem' }}>
                  <span className={`status-dot ${model.status} ${model.status === 'down' ? 'pulse-down' : 'pulse-operational'}`} />
                  <span style={{ color: model.status === 'down' ? '#f87171' : 'var(--text-secondary)', textTransform: 'capitalize' }}>
                    {model.status.replace('_', ' ')}
                  </span>
                  <span>•</span>
                  <span style={{ color: 'var(--text-muted)' }}>{model.rateLimits.rpm ? `${model.rateLimits.rpm} RPM` : 'Free Tier'}</span>
                </div>
              </div>

              {/* Real-time Telemetry Bar */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.25rem',
                padding: '0.5rem 0.75rem',
                background: 'rgba(0, 0, 0, 0.4)',
                borderBottom: '1px solid var(--border-subtle)',
                fontSize: '0.725rem',
                textAlign: 'center'
              }}>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>TTFT Latency</div>
                  <div style={{ fontWeight: 700, color: '#fff' }}>
                    {exec?.ttftMs ? `${exec.ttftMs}ms` : model.metrics.ttftMs + 'ms'}
                  </div>
                </div>

                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Speed</div>
                  <div style={{ fontWeight: 700, color: '#34d399' }}>
                    {exec?.tokensPerSec ? `${exec.tokensPerSec} t/s` : `${model.metrics.tokensPerSec} t/s`}
                  </div>
                </div>

                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Cost</div>
                  <div style={{ fontWeight: 700, color: '#60a5fa' }}>
                    $0.00 (Free)
                  </div>
                </div>
              </div>

              {/* Streaming Output / Response Area */}
              <div style={{
                flex: 1,
                padding: '1rem',
                overflowY: 'auto',
                fontSize: '0.85rem',
                lineHeight: 1.55,
                background: '#090d16'
              }}>
                {exec?.status === 'running' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--brand-cyan)', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
                    <Zap size={14} className="pulse-operational" />
                    <span>Streaming response tokens ({exec.tokensPerSec || model.metrics.tokensPerSec} t/s)...</span>
                  </div>
                )}

                {exec?.status === 'failed' && (
                  <div style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.75rem',
                    color: '#f87171',
                    fontSize: '0.8rem',
                    fontFamily: 'monospace'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                      <AlertOctagon size={14} />
                      HTTP {exec.httpStatus || 503} Upstream Error
                    </div>
                    {exec.errorMessage}
                  </div>
                )}

                {exec?.response && (
                  <pre style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.8rem',
                    whiteSpace: 'pre-wrap',
                    color: '#e2e8f0'
                  }}>
                    {exec.response}
                  </pre>
                )}

                {!exec && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    fontSize: '0.825rem'
                  }}>
                    <Terminal size={24} style={{ marginBottom: '0.5rem', opacity: 0.4 }} />
                    Ready for prompt execution. Click "Run Benchmark All" to stream tokens.
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div style={{
                padding: '0.6rem 1rem',
                borderTop: '1px solid var(--border-subtle)',
                background: 'rgba(0, 0, 0, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.75rem'
              }}>
                <span style={{ color: 'var(--text-muted)' }}>
                  {exec?.tokenCount ? `${exec.tokenCount} tokens generated` : 'Standby'}
                </span>
                <button
                  onClick={() => onOpenModelDetail(model.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--brand-cyan)',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Model Specs →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
