import { describe, it, expect } from 'vitest';
import { getFallbackChain, generateDropinConfig, CONFIG_ATTRIBUTION } from './fallbackRouter';
import type { ConfigFormat } from './fallbackRouter';
import { makeModel, makeRegistryModel, makeRttSamples } from '../test/makeModel';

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
      { latencyMs: 210, probed: true, rttHistory: makeRttSamples([210]) }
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

/**
 * The litellm format is different in kind from the other six: it is a *proxy* config, not a
 * single-endpoint snippet. That is what makes it the answer to "copy a JSON blob at 2am and
 * redeploy" — the proxy fails over on its own, so the app never sees the outage. These tests pin
 * the parts that make it work rather than just that it renders.
 */
describe('generateDropinConfig — litellm proxy', () => {
  it('emits a litellm model id of the form provider/upstream-id, not our internal id', () => {
    const config = generateDropinConfig(makeModel({ id: 'groq-llama-3.3-70b' }), 'litellm');
    // Our namespaced id (`groq-llama-3.3-70b`) is not a litellm id; the upstream one is.
    expect(config).toContain('model: groq/llama-3.3-70b');
    expect(config).not.toContain('groq-groq-llama-3.3-70b');
  });

  it('reads keys from the environment instead of embedding a placeholder', () => {
    const config = generateDropinConfig(makeModel(), 'litellm');
    expect(config).toContain('api_key: os.environ/GROQ_API_KEY');
    expect(config).not.toContain('YOUR_GROQ_API_KEY');
  });

  it('names the serving gateway for a registry listing', () => {
    const config = generateDropinConfig(makeRegistryModel(), 'litellm');
    expect(config).toContain('model: openrouter/openai/gpt-4o-mini');
    expect(config).toContain('os.environ/OPENROUTER_API_KEY');
    expect(config).not.toContain('OPENAI_API_KEY');
  });

  it('lists the alternates as an automatic failover chain', () => {
    const primary = makeModel({ id: 'groq-llama-3.3-70b' });
    const altA = makeModel({ id: 'gemini-2.0-flash-free', providerId: 'google', providerName: 'Google' });
    const altB = makeModel({ id: 'nim-llama-3.3', providerId: 'nvidia_nim', providerName: 'NVIDIA NIM' });

    const config = generateDropinConfig(primary, 'litellm', [altA, altB]);

    expect(config).toContain('model_name: primary');
    expect(config).toContain('model_name: fallback-1');
    expect(config).toContain('model_name: fallback-2');
    expect(config).toContain('fallbacks: [{ "primary": ["fallback-1", "fallback-2"] }]');
  });

  it('omits the failover list when no alternate was healthy', () => {
    const config = generateDropinConfig(makeModel(), 'litellm');
    expect(config).not.toContain('fallbacks: [{');
    expect(config).toContain('num_retries: 2');
  });
});

/**
 * Attribution, and the one way it could do harm.
 *
 * A credit line is harmless in a snippet that still parses and dangerous in one that does not —
 * three of these formats emit pure JSON, where `//` is a syntax error rather than a comment. So
 * the assertions below are mostly about the output remaining *valid*, not about the credit being
 * present.
 */
describe('generateDropinConfig — attribution', () => {
  const ALL_FORMATS: ConfigFormat[] = [
    'openai',
    'cursor',
    'continue',
    'cline',
    'python',
    'curl',
    'litellm'
  ];

  /** Formats whose output is a JSON document and must therefore stay parseable. */
  const JSON_FORMATS: ConfigFormat[] = ['openai', 'continue', 'cline'];

  it('credits AI Model Pulse in every format', () => {
    for (const format of ALL_FORMATS) {
      expect(generateDropinConfig(makeModel(), format), format).toContain(CONFIG_ATTRIBUTION);
    }
  });

  it('keeps every JSON format parseable', () => {
    // The regression this guards: prefixing a JSON snippet with `//` produces something that
    // looks credited and cannot be pasted anywhere.
    for (const format of JSON_FORMATS) {
      const config = generateDropinConfig(makeModel(), format);
      expect(() => JSON.parse(config), `${format} should be valid JSON`).not.toThrow();
    }
  });

  it('does not put a line comment into a JSON document', () => {
    for (const format of JSON_FORMATS) {
      const config = generateDropinConfig(makeModel(), format);
      const firstLine = config.split('\n')[0];
      expect(firstLine.startsWith('//'), `${format} first line`).toBe(false);
      expect(firstLine.startsWith('#'), `${format} first line`).toBe(false);
    }
  });

  it('uses a real comment line for formats that have one', () => {
    expect(generateDropinConfig(makeModel(), 'python').split('\n')[0]).toBe(`# ${CONFIG_ATTRIBUTION}`);
    expect(generateDropinConfig(makeModel(), 'curl').split('\n')[0]).toBe(`# ${CONFIG_ATTRIBUTION}`);
    expect(generateDropinConfig(makeModel(), 'litellm').split('\n')[0]).toBe(`# ${CONFIG_ATTRIBUTION}`);
    expect(generateDropinConfig(makeModel(), 'cursor').split('\n')[0]).toBe(`// ${CONFIG_ATTRIBUTION}`);
  });

  it('carries the credit as a comment key in JSON, not as a comment', () => {
    const parsed = JSON.parse(generateDropinConfig(makeModel(), 'cline'));
    expect(parsed['//']).toBe(CONFIG_ATTRIBUTION);
    // The real settings must be untouched by the addition.
    expect(parsed.apiProvider).toBe('openai-compatible');
  });
});

/**
 * The `openai` snippet used to carry a hard-coded failover list naming `groq-llama-3.3-70b` and
 * `gemini-2.0-flash-free` — two models their providers have since shut down. Handing a reader two
 * dead model ids is the same class of error as a fabricated measurement: it looks like advice and
 * it does not work.
 */
describe('generateDropinConfig — openai failover list', () => {
  it('uses the alternates it was given', () => {
    const primary = makeModel({ id: 'primary-model' });
    const alt = makeModel({ id: 'alt-model', providerId: 'google', providerName: 'Google' });

    const parsed = JSON.parse(generateDropinConfig(primary, 'openai', [alt]));

    expect(parsed.fallbacks).toEqual(['alt-model']);
  });

  it('omits the key entirely when there is no healthy alternate', () => {
    const parsed = JSON.parse(generateDropinConfig(makeModel(), 'openai'));
    expect(parsed).not.toHaveProperty('fallbacks');
  });

  it('no longer names models that have been retired', () => {
    const config = generateDropinConfig(makeModel(), 'openai');
    expect(config).not.toContain('gemini-2.0-flash-free');
  });
});
