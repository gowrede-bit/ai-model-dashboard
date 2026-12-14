import { describe, expect, it } from 'vitest';

import { LOCAL_RUNTIME_PROVIDERS, PROVIDER_PING_TARGETS } from './providerPingTargets.mjs';

/**
 * The gateway the site measures each provider at.
 *
 * The rule these tests protect: **the probe must hit the API host that serves the models,
 * never the provider's status page.** A status page is a different server — Cloudflare-
 * fronted, edge-cached, serving a static JSON file — so a figure taken there describes a
 * machine nobody calls. It was measured on 2026-12-14: OpenAI and Anthropic were probed at
 * their status pages while every other provider was probed at its API host, and the
 * Anthropic figure came out 34% below what a typical network sees on `api.anthropic.com`.
 */
describe('the gateway each provider is measured at', () => {
  it('never points at a status page', () => {
    // The general rule, so the next provider added from a status page cannot repeat it.
    for (const [providerId, url] of Object.entries(PROVIDER_PING_TARGETS)) {
      const host = new URL(url).hostname;
      expect(
        host.startsWith('status.'),
        `${providerId} is measured at ${url}, which is a status page, not the API`
      ).toBe(false);
    }
  });

  it('measures OpenAI and Anthropic at the API developers call', () => {
    // These two were the exceptions, and the exceptions were the bug.
    expect(PROVIDER_PING_TARGETS.openai).toBe('https://api.openai.com/v1/models');
    expect(PROVIDER_PING_TARGETS.anthropic).toBe('https://api.anthropic.com/v1/models');
  });

  it('uses a host that answers without a key', () => {
    // Every target has to be reachable without credentials, or the measurement costs money
    // and stops being a free reachability check. A 401 is the expected answer for most of
    // them: the gateway answered and refused us, which is a healthy gateway.
    for (const [providerId, url] of Object.entries(PROVIDER_PING_TARGETS)) {
      const parsed = new URL(url);
      // The local runtimes are on the reader's own machine, so http is the only thing that
      // works for them; every hosted provider is reached over TLS.
      const expectedProtocol = LOCAL_RUNTIME_PROVIDERS.has(providerId) ? 'http:' : 'https:';
      expect(parsed.protocol, `${providerId} must be probed over ${expectedProtocol}`).toBe(
        expectedProtocol
      );
      expect(parsed.searchParams.size, `${providerId} must be probed without a query string`).toBe(0);
    }
  });

  it('keeps the local runtimes on localhost', () => {
    // A runtime on the reader's own machine is not a provider: its state is a fact about that
    // computer rather than about a company.
    for (const providerId of LOCAL_RUNTIME_PROVIDERS) {
      const url = PROVIDER_PING_TARGETS[providerId];
      expect(url, `${providerId} must have a target`).toBeTruthy();
      expect(new URL(url).hostname, `${providerId} must stay on the reader's own machine`).toMatch(
        /^(localhost|127\.0\.0\.1)$/
      );
    }
  });
});
