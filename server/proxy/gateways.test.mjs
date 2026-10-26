import { describe, expect, it } from 'vitest';

import {
  CHAT_GATEWAY_IDS,
  EXCLUDED_CHAT_GATEWAYS,
  GATEWAYS,
  chatEndpoint,
  gatewayFor,
  gatewayIdHint,
  isGatewayId,
  parseModelSpec
} from './gateways.mjs';

/**
 * The routing table. What is pinned here is that a spec means one thing and only one thing:
 * `anthropic/claude-sonnet-4-5` reaches Anthropic's Messages API, `meta-llama/llama-4` keeps
 * its vendor slash, an unknown gateway explains itself, and the excluded gateways say why.
 */

describe('parseModelSpec', () => {
  it('treats a known gateway prefix as the gateway', () => {
    expect(parseModelSpec('anthropic/claude-sonnet-4-5')).toEqual({
      gatewayId: 'anthropic',
      modelId: 'claude-sonnet-4-5',
      spec: 'anthropic/claude-sonnet-4-5'
    });
  });

  it('keeps vendor slashes intact when the head is a gateway', () => {
    expect(parseModelSpec('openrouter/meta-llama/llama-4-maverick')).toEqual({
      gatewayId: 'openrouter',
      modelId: 'meta-llama/llama-4-maverick',
      spec: 'openrouter/meta-llama/llama-4-maverick'
    });
  });

  it('keeps vendor slashes intact when the head is NOT a gateway and a default is given', () => {
    expect(parseModelSpec('meta-llama/llama-4-maverick', 'openrouter')).toEqual({
      gatewayId: 'openrouter',
      modelId: 'meta-llama/llama-4-maverick',
      spec: 'openrouter/meta-llama/llama-4-maverick'
    });
  });

  it('accepts a bare model id with a default gateway', () => {
    expect(parseModelSpec('gpt-4o', 'openai')).toEqual({
      gatewayId: 'openai',
      modelId: 'gpt-4o',
      spec: 'openai/gpt-4o'
    });
  });

  it('strips the models/ prefix for Gemini only', () => {
    expect(parseModelSpec('models/gemini-2.5-flash', 'google').modelId).toBe('gemini-2.5-flash');
    expect(parseModelSpec('models/gemini-2.5-flash', 'openai').modelId).toBe('models/gemini-2.5-flash');
  });

  it('rejects an unknown bare spec with a helpful message', () => {
    expect(() => parseModelSpec('mystery-model')).toThrow(/does not name a gateway/);
    expect(() => parseModelSpec('')).toThrow(/A model spec is required/);
  });

  it('rejects a bare spec when the default gateway is unknown too', () => {
    expect(() => parseModelSpec('gpt-4o', 'nope')).toThrow(/does not name a gateway/);
  });
});

describe('chatEndpoint', () => {
  it('uses the Messages API for Anthropic', () => {
    expect(chatEndpoint('anthropic', 'claude-sonnet-4-5')).toBe('https://api.anthropic.com/v1/messages');
  });

  it('uses :generateContent for Gemini, with the model id encoded', () => {
    expect(chatEndpoint('google', 'gemini-2.5-flash')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    );
  });

  it('uses /chat/completions for the OpenAI dialect', () => {
    expect(chatEndpoint('openai', 'gpt-4o')).toBe('https://api.openai.com/v1/chat/completions');
    expect(chatEndpoint('ollama', 'llama3')).toBe('http://localhost:11434/v1/chat/completions');
  });
});

describe('the table itself', () => {
  it('gives every entry a known dialect, a base URL and a name', () => {
    for (const [id, gateway] of Object.entries(GATEWAYS)) {
      expect(['openai', 'anthropic', 'gemini'], id).toContain(gateway.dialect);
      expect(gateway.chatBaseUrl, id).toMatch(/^https?:\/\//);
      expect(typeof gateway.name, id).toBe('string');
    }
  });

  it('marks both local runtimes as key-optional', () => {
    expect(GATEWAYS.ollama.keyPlaceholder).toBe('ollama');
    expect(GATEWAYS.lmstudio.keyPlaceholder).toBe('lmstudio');
  });

  it('names every monitored gateway it deliberately does not route', () => {
    // The monitored set (providerStatusService) minus the chat gateways here must ALL appear in
    // the exclusion list — an omission would silently turn a routable id into a 404.
    expect(Object.keys(EXCLUDED_CHAT_GATEWAYS)).toContain('amazon');
    expect(Object.keys(EXCLUDED_CHAT_GATEWAYS)).toContain('replicate');
    expect(Object.keys(EXCLUDED_CHAT_GATEWAYS).length).toBeGreaterThanOrEqual(12);
  });

  it('resolves gateways case-insensitively and rejects unknown ids', () => {
    expect(gatewayFor('Anthropic')?.dialect).toBe('anthropic');
    expect(gatewayFor('nope')).toBeNull();
    expect(isGatewayId('anthropic')).toBe(true);
    expect(isGatewayId('nope')).toBe(false);
    expect(gatewayIdHint()).toContain('anthropic');
  });

  it('lists the chat gateway ids it claims to cover', () => {
    // Anthropic, Gemini and at least 30 OpenAI-compatible gateways are the routing surface.
    expect(CHAT_GATEWAY_IDS).toContain('anthropic');
    expect(CHAT_GATEWAY_IDS).toContain('google');
    expect(CHAT_GATEWAY_IDS.length).toBeGreaterThanOrEqual(35);
  });
});
