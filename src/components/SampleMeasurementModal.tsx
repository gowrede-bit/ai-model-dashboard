import React, { useEffect, useMemo } from 'react';
import { ArrowRight, Key, X } from 'lucide-react';
import type { AIModel } from '../types/model';
import { getFallbackChain } from '../services/fallbackRouter';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface SampleMeasurementModalProps {
  isOpen: boolean;
  models: AIModel[];
  onClose: () => void;
  onOpenApiKeys: () => void;
}

/**
 * One illustrative call, shown only when the reader asks for it.
 *
 * The app's central claim is that a number is either observed or explicitly unknown. A demo mode
 * that silently copied invented values into the live catalogue would break that claim in the one
 * place it is easiest to check. This preview is therefore a sealed surface: the numbers below are
 * constants, never written to `models`, history or storage, and every screen that shows them says
 * SAMPLE.
 */
const SAMPLE = {
  promptTokens: 184,
  outputTokens: 192,
  ttftMs: 380,
  totalMs: 2660,
  gatewayRttMs: 145
} as const;

const SAMPLE_MODEL_ID = 'claude-sonnet-5-5';

function usd(value: number | null): string {
  if (value === null) return 'not published';
  if (value === 0) return '$0.00';
  return `$${value.toFixed(value < 0.01 ? 4 : 2)}`;
}

/**
 * The sample uses a real catalogue entry for the model name, provider and published price, so
 * those facts cannot drift from the catalogue. Only the call measurements are illustrative.
 */
export const SampleMeasurementModal: React.FC<SampleMeasurementModalProps> = ({
  isOpen,
  models,
  onClose,
  onOpenApiKeys
}) => {
  const dialogRef = useFocusTrap<HTMLDivElement>(isOpen);

  const model = useMemo(
    () =>
      models.find((candidate) => candidate.id === SAMPLE_MODEL_ID) ??
      models.find((candidate) => candidate.providerId === 'anthropic') ??
      null,
    [models]
  );

  const fallbackChain = useMemo(
    () => (model ? getFallbackChain(model.id, models) : null),
    [model, models]
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Keep the catalogue behind the preview from scrolling under the fixed backdrop.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const inputPrice = model?.pricing.inputPerMillion ?? null;
  const outputPrice = model?.pricing.outputPerMillion ?? null;
  const inputCost =
    inputPrice === null ? null : inputPrice * (SAMPLE.promptTokens / 1_000_000);
  const outputCost =
    outputPrice === null ? null : outputPrice * (SAMPLE.outputTokens / 1_000_000);
  const totalCost =
    inputCost === null || outputCost === null ? null : inputCost + outputCost;
  const decodeSeconds = (SAMPLE.totalMs - SAMPLE.ttftMs) / 1000;
  const tokensPerSecond = SAMPLE.outputTokens / decodeSeconds;

  const fallbackNames = fallbackChain
    ? [
        fallbackChain.primaryFallback.shortName,
        fallbackChain.secondaryFallback.shortName,
        fallbackChain.tertiaryFallback.shortName
      ]
    : ['Claude Haiku 5.5', 'Gemini 2.5 Flash', 'GPT-5.6'];

  return (
    <div className="mp-modal-backdrop" onClick={onClose}>
      <div
        className="mp-modal mp-sample"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sample-measurement-title"
        aria-describedby="sample-measurement-intro"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mp-modal__header">
          <div className="mp-sample__title-wrap">
            <span className="mp-pill mp-pill--sample">Sample · not live</span>
            <h2 id="sample-measurement-title" className="mp-modal__title">
              What one measured call looks like
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mp-btn mp-btn--ghost mp-btn--icon"
            aria-label="Close sample measurement"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mp-modal__body mp-sample__body">
          <p id="sample-measurement-intro" className="mp-sample__intro">
            The normal dashboard combines keyless gateway probes with inference calls made using
            your own key. This preview is illustrative: it never enters your history, your saved
            measurements, or the live catalogue.
          </p>

          <div className="mp-sample__model">
            <div>
              <span className="mp-sample__model-name">
                {model?.shortName ?? 'Claude Sonnet 5.5'}
              </span>
              <span className="mp-sample__provider">
                {model?.providerName ?? 'Anthropic'}
                {model ? ` · published at ${usd(inputPrice)} / ${usd(outputPrice)} per 1M` : ''}
              </span>
            </div>
            <span className="mp-pill mp-pill--sample">Sample data</span>
          </div>

          <dl className="mp-sample__grid">
            <div className="mp-sample__metric">
              <dt>TTFT</dt>
              <dd>{SAMPLE.ttftMs} ms</dd>
            </div>
            <div className="mp-sample__metric">
              <dt>Decode</dt>
              <dd>{tokensPerSecond.toFixed(0)} t/s</dd>
            </div>
            <div className="mp-sample__metric">
              <dt>Total</dt>
              <dd>{(SAMPLE.totalMs / 1000).toFixed(2)} s</dd>
            </div>
            <div className="mp-sample__metric">
              <dt>Output tokens</dt>
              <dd>{SAMPLE.outputTokens}</dd>
            </div>
            <div className="mp-sample__metric">
              <dt>Estimated cost</dt>
              <dd>{usd(totalCost)}</dd>
            </div>
            <div className="mp-sample__metric">
              <dt>Gateway RTT</dt>
              <dd>{SAMPLE.gatewayRttMs} ms</dd>
            </div>
          </dl>

          <div className="mp-sample__split">
            <section className="mp-sample__block" aria-labelledby="sample-fallback-title">
              <h3 id="sample-fallback-title" className="mp-sample__block-title">
                Fallback chain
              </h3>
              <ol className="mp-sample__chain">
                {fallbackNames.map((name, index) => (
                  <li key={`${name}-${index}`}>
                    <span className="mp-sample__chain-rank">{index + 1}</span>
                    <span>{name}</span>
                  </li>
                ))}
              </ol>
              <p className="mp-sample__block-note">
                Illustrative order. A real chain is ranked by current health and measured latency.
              </p>
            </section>

            <section className="mp-sample__block" aria-labelledby="sample-record-title">
              <h3 id="sample-record-title" className="mp-sample__block-title">
                Call record
              </h3>
              <p className="mp-sample__record">
                {SAMPLE.promptTokens} input tokens · {SAMPLE.outputTokens} output tokens
                <br />
                Cost derived from the catalogue&rsquo;s published input and output prices.
              </p>
              <p className="mp-sample__block-note">
                A real measurement is saved only after your own API call completes.
              </p>
            </section>
          </div>

          <p className="mp-sample__fine">
            Every figure in this dialog is sample data. The dashboard never writes these values
            into the live catalogue or your measurement history.
          </p>
        </div>

        <div className="mp-modal__footer mp-sample__footer">
          <button type="button" className="mp-btn mp-btn--ghost" onClick={onClose}>
            Close preview
          </button>
          <button type="button" className="mp-btn mp-btn--primary" onClick={onOpenApiKeys}>
            <Key size={13} />
            Add a key to measure your own
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
