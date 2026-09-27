import { describe, it, expect } from 'vitest';
import { getFallbackChain, generateDropinConfig } from './fallbackRouter';
import type { ConfigFormat } from './fallbackRouter';
import { makeModel, makeRegistryModel } from '../test/makeModel';

describe('getFallbackChain', () => {
  it('returns null for an unknown model id', () => {
    expect(getFallbackChain('does-not-exist', [makeModel()])).toBeNull();
  });

  it('reads the models it is given rather than the static seed file', () => {
    // Regression guard: the router previously imported MODELS_DATA directly, so live status
    // updates never reached it and it recommended fallbacks based on frozen seed health.
    const target = makeModel({ id: 'custom-target' });
    const candidates = [
      makeModel({ id: 'custom-a' }),
      makeModel({ id: 'custom-b' }),
      makeModel({ id: 'custom-c' })
    ];

    const chain = getFallbackChain('custom-target', [target, ...candidates]);

    expect(chain?.originalModel.id).toBe('custom-target');
    expect(chain?.primaryFallback.id).toBe('custom-a');
    // These ids exist nowhere in the seed data, so resolving them proves the argument is used.
    expect(getFallbackChain('custom-target')).toBeNull();
  });

  it('excludes models that are not operational', () => {
    const target = makeModel({ id: 'target' });
    const down = makeModel({ id: 'down-model', status: 'down' });
    const degraded = makeModel({ id: 'degraded-model', status: 'degraded' });
    const healthy = [
      makeModel({ id: 'healthy-a' }),
      makeModel({ id: 'healthy-b' }),
      makeModel({ id: 'healthy-c' })
    ];

    const chain = getFallbackChain('target', [target, down, degraded, ...healthy]);
    const chosen = [
      chain?.primaryFallback.id,
      chain?.secondaryFallback.id,
      chain?.tertiaryFallback.id
    ];

    expect(chosen).not.toContain('down-model');
    expect(chosen).not.toContain('degraded-model');
    expect(chosen.every((id) => id?.startsWith('healthy-'))).toBe(true);
  });

  it('returns null when there are not enough healthy alternatives', () => {
    // Callers render an explicit "no healthy fallback" state rather than crashing on
    // undefined, so a partial chain must not be returned as if it were complete.
    const target = makeModel({ id: 'target' });
    const onlyOne = makeModel({ id: 'lonely' });

    expect(getFallbackChain('target', [target, onlyOne])).toBeNull();
    expect(getFallbackChain('target', [target])).toBeNull();
  });

  it('explains its reasoning without claiming an uptime measurement', () => {
    const target = makeModel({ id: 'target', status: 'degraded' });
    const healthy = [
      makeModel({ id: 'healthy-a' }),
      makeModel({ id: 'healthy-b' }),
      makeModel({ id: 'healthy-c' })
    ];

    const reason = getFallbackChain('target', [target, ...healthy])?.reason ?? '';

    expect(reason).toContain('degraded');
    // Nothing here measures uptime, so the rationale must not imply that it does.
    expect(reason).not.toMatch(/SLA|uptime/i);
    // Unprobed candidates must be described as unprobed, not credited with a latency figure.
    expect(reason).toContain('Not yet probed');
  });

  it('quotes the measured RTT only once a candidate has actually been probed', () => {
    const target = makeModel({ id: 'target', status: 'degraded' });
    const probed = makeModel(
      { id: 'probed-a' },
      { latencyMs: 210, probed: true, rttHistory: [210] }
    );
    const healthy = [
      probed,
      makeModel({ id: 'healthy-b' }),
      makeModel({ id: 'healthy-c' })
    ];

    const reason = getFallbackChain('target', [target, ...healthy])?.reason ?? '';

    expect(reason).toContain('210ms');
    expect(reason).toContain('Measured client RTT from this browser');
  });
});

describe('generateDropinConfig', () => {
  const formats: ConfigFormat[] = ['openai', 'cursor', 'continue', 'cline', 'python', 'curl'];

  it.each(formats)('embeds the model id in the %s output', (format) => {
    const model = makeModel({ id: 'groq-llama-3.3-70b' });
    expect(generateDropinConfig(model, format)).toContain('groq-llama-3.3-70b');
  });

  it('strips the completions path to produce a base URL', () => {
    const model = makeModel({ id: 'm', endpointUrl: 'https://api.groq.com/openai/v1/chat/completions' });
    const config = generateDropinConfig(model, 'openai');
    expect(config).toContain('https://api.groq.com/openai/v1');
    expect(config).not.toContain('https://api.groq.com/openai/v1/chat/completions');
  });

  it('never emits a real-looking key', () => {
    const model = makeModel({ id: 'm' });
    expect(generateDropinConfig(model, 'openai')).toContain('YOUR_GROQ_API_KEY');
  });

  it('names the serving gateway, not the publisher, in every key placeholder', () => {
    // A registry listing badged OpenAI is served by OpenRouter, so the generated snippet pairs
    // OpenRouter's base URL with an OpenRouter key. Emitting YOUR_OPENAI_API_KEY next to that
    // base URL would hand the user a config that cannot work.
    for (const format of formats) {
      const config = generateDropinConfig(makeRegistryModel(), format);
      expect(config, format).toContain('YOUR_OPENROUTER_API_KEY');
      expect(config, format).not.toContain('YOUR_OPENAI_API_KEY');
    }
  });
});
