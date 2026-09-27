import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelDetailModal } from './ModelDetailModal';
import { makeModel, makeRegistryModel } from '../test/makeModel';
import { API_KEYS_STORAGE_KEY } from '../services/apiProber';
import type { AIModel } from '../types/model';

/**
 * Which key a measurement needs, and whether the card says so.
 *
 * The badge on a card names the model's **publisher**. The key a measurement needs belongs to
 * whoever **serves** it. For the hand-curated catalogue those are the same provider; for anything
 * from OpenRouter's registry they are not, and the difference is not guessable from the badge —
 * a card reading "OpenAI" that needs an OpenRouter key is exactly the case that used to fail
 * silently, sending the OpenAI key to openrouter.ai.
 *
 * These tests pin the disclosure. If it stops rendering, that failure goes quiet again.
 */

const noop = () => {};

/** React splits adjacent text nodes with `<!-- -->`; strip them before asserting on a sentence. */
const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

function render(model: AIModel): string {
  return visibleText(
    renderToString(
      <ModelDetailModal
        model={model}
        models={[model]}
        onClose={noop}
        onSelectFallback={noop}
        onProbeResult={noop}
        onMeasureModel={async () => ({ kind: 'no-key', reason: 'not used' })}
        isMeasuring={false}
        localServiceAvailable={false}
      />
    )
  );
}

/** Pretend a key is saved for exactly one provider. */
function withKey(providerId: string): void {
  vi.stubGlobal('localStorage', {
    getItem: (name: string) =>
      name === API_KEYS_STORAGE_KEY ? JSON.stringify({ [providerId]: 'test-key' }) : null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {}
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ModelDetailModal — which key a measurement needs', () => {
  beforeEach(() => withKey('openrouter'));

  it('says which gateway serves a listing whose badge names a different publisher', () => {
    const html = render(makeRegistryModel());

    expect(html).toContain('Served by');
    expect(html).toContain('OpenRouter');
    // The point of the sentence: the badge is not who gets called.
    expect(html).toContain('not OpenAI');
    expect(html).toContain('OpenRouter key');
  });

  it('stays quiet when the badge already names the provider that serves the model', () => {
    // A hand-curated entry has one provider for both questions, so there is nothing to explain.
    const html = render(makeModel({ providerId: 'groq', providerName: 'Groq' }));

    expect(html).not.toContain('Served by');
  });

  it('warns when the key it needs is not configured, even though another key is', () => {
    // An OpenRouter key is present, so "you have no keys" would be wrong — and so would silence.
    withKey('openai');
    const html = render(makeRegistryModel());

    expect(html).toContain('Served by');
    expect(html).toContain('none is configured yet');
  });
});
