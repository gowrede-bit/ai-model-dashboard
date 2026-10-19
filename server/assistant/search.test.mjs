import { afterEach, describe, expect, it, vi } from 'vitest';
import { addressIsPublic, fetchUrlPage, hostIsPublic, htmlToText, rankResults, sourceFor, webSearch } from './search.mjs';

/**
 * The research tools are the one part of the assistant that talks to the open internet, so the
 * tests pin the two behaviours that matter: results parse out of a real-shaped page, and nothing
 * private is ever fetched. The SSRF cases use IP *literals* on purpose — they are decided before
 * any DNS lookup, so they test the guard itself rather than a resolver.
 */

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

/** A DuckDuckGo HTML page in the shape the parser expects. */
const DDG_FIXTURE = `
<html><body>
  <div class="result">
    <a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fplatform.claude.com%2Fdocs%2Fpricing&amp;rut=abc">Pricing - Claude Platform Docs</a>
    <a class="result__snippet" href="//duckduckgo.com/l/?uddg=x">Claude API pricing per million tokens.</a>
  </div>
  <div class="result">
    <a class="result__a" href="https://example.com/second">Second result</a>
    <a class="result__snippet" href="y">A plain href with no uddg parameter.</a>
  </div>
</body></html>`;

describe('addressIsPublic', () => {
  it('accepts public addresses', () => {
    expect(addressIsPublic('8.8.8.8')).toBe(true);
    expect(addressIsPublic('1.1.1.1')).toBe(true);
    expect(addressIsPublic('2606:4700:4700::1111')).toBe(true);
  });

  it('refuses loopback and private space', () => {
    expect(addressIsPublic('127.0.0.1')).toBe(false);
    expect(addressIsPublic('10.1.2.3')).toBe(false);
    expect(addressIsPublic('192.168.1.1')).toBe(false);
    expect(addressIsPublic('172.16.0.5')).toBe(false);
    expect(addressIsPublic('169.254.169.254')).toBe(false); // cloud metadata
    expect(addressIsPublic('100.64.0.1')).toBe(false); // CGNAT
    expect(addressIsPublic('::1')).toBe(false);
    expect(addressIsPublic('fd00::1')).toBe(false);
    expect(addressIsPublic('fe80::1')).toBe(false);
    expect(addressIsPublic('::ffff:127.0.0.1')).toBe(false); // IPv4-mapped loopback
  });

  it('refuses anything that is not an IP at all', () => {
    expect(addressIsPublic('example.com')).toBe(false);
  });
});

describe('hostIsPublic', () => {
  it('accepts a public literal without a DNS round trip', async () => {
    expect(await hostIsPublic('8.8.8.8')).toBe(true);
  });

  it('refuses a private literal', async () => {
    expect(await hostIsPublic('127.0.0.1')).toBe(false);
  });

  it('refuses a hostname that does not resolve', async () => {
    expect(await hostIsPublic('no-such-host.modelpulse.invalid')).toBe(false);
  });
});

describe('webSearch (keyless DuckDuckGo path)', () => {
  it('parses titles, decoded redirect URLs and snippets out of the page', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => DDG_FIXTURE
    }));

    const outcome = await webSearch('claude pricing', { env: {} });
    expect(outcome.provider).toBe('duckduckgo');
    expect(outcome.results).toHaveLength(2);
    expect(outcome.results[0]).toEqual({
      title: 'Pricing - Claude Platform Docs',
      url: 'https://platform.claude.com/docs/pricing',
      snippet: 'Claude API pricing per million tokens.',
      source: 'Claude platform docs'
    });
    expect(outcome.results[1].url).toBe('https://example.com/second');
  });

  it('degrades through the chain and gives up honestly when every provider fails', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('network down');
    });

    const outcome = await webSearch('anything', { env: {} });
    expect(outcome.provider).toBeNull();
    expect(outcome.results).toEqual([]);
    expect(outcome.failures.length).toBeGreaterThan(0);
  });
});

describe('webSearch (an empty answer is not an answer)', () => {
  const googleEnv = { GOOGLE_API_KEY: 'test-key', GOOGLE_CSE_ID: 'test-engine' };

  it('falls through to the next instrument when one answers with nothing', async () => {
    // Google's engine is curated to chosen domains and answers 200 with no items outside them;
    // DuckDuckGo below it is the whole-web catch-all, so the empty page must not end the search.
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('customsearch')) {
        return { ok: true, status: 200, json: async () => ({ items: [] }) };
      }
      return { ok: true, status: 200, text: async () => DDG_FIXTURE };
    });

    const outcome = await webSearch('who won the match last night', { env: googleEnv });
    expect(outcome.provider).toBe('duckduckgo');
    expect(outcome.results).toHaveLength(2);
  });

  it('reports every instrument as empty when none of them find anything', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ items: [] }),
      text: async () => '<html><body><p>nothing here</p></body></html>'
    }));

    const outcome = await webSearch('qzxv-no-such-thing', { env: googleEnv, log: () => {} });
    expect(outcome.provider).toBeNull();
    expect(outcome.results).toEqual([]);
    expect(outcome.failures.join('; ')).toContain('google_cse: no results');
    expect(outcome.failures.join('; ')).toContain('duckduckgo: no results');
  });
});

describe('fetchUrlPage', () => {
  it('refuses a URL on private space before any request is made', async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy;

    const outcome = await fetchUrlPage('http://169.254.169.254/latest/meta-data/');
    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toMatch(/not on the public internet/);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('refuses a non-http scheme', async () => {
    const outcome = await fetchUrlPage('file:///etc/passwd');
    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toMatch(/http and https/);
  });

  it('reads a public page as text, and reports the final URL', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: async () => '<html><body><h1>Pricing</h1><p>$5 per million</p><script>evil()</script></body></html>'
    }));

    const outcome = await fetchUrlPage('https://example.com/pricing');
    expect(outcome.ok).toBe(true);
    expect(outcome.text).toContain('Pricing');
    expect(outcome.text).toContain('$5 per million');
    expect(outcome.text).not.toContain('evil()');
  });

  it('follows a redirect and re-checks the new host', async () => {
    const fetches = [];
    globalThis.fetch = vi.fn(async (url) => {
      fetches.push(String(url));
      if (fetches.length === 1) {
        return { ok: false, status: 302, headers: { get: (name) => (name === 'location' ? 'https://example.com/final' : null) } };
      }
      return { ok: true, status: 200, headers: { get: () => null }, text: async () => '<p>final</p>' };
    });

    const outcome = await fetchUrlPage('https://example.com/start');
    expect(outcome.ok).toBe(true);
    expect(outcome.url).toBe('https://example.com/final');
    expect(fetches).toHaveLength(2);
  });

  it('refuses a redirect that lands on a private host', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      status: 302,
      headers: { get: (name) => (name === 'location' ? 'http://127.0.0.1:8080/admin' : null) }
    }));

    const outcome = await fetchUrlPage('https://example.com/start');
    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toMatch(/not on the public internet/);
  });
});

describe('rankResults', () => {
  const result = (url) => ({ title: url, url, snippet: '' });

  it('moves a curated source above engine order, and keeps engine order inside each group', () => {
    const ranked = rankResults([
      result('https://random-blog.example/qwen-price'),
      result('https://artificialanalysis.ai/models/qwen'),
      result('https://another-blog.example/notes'),
      result('https://llm-stats.com/models/qwen')
    ]);

    expect(ranked.map((entry) => entry.url)).toEqual([
      'https://artificialanalysis.ai/models/qwen',
      'https://llm-stats.com/models/qwen',
      'https://random-blog.example/qwen-price',
      'https://another-blog.example/notes'
    ]);
  });

  it('drops nothing — an uncurated result may still be the only honest source', () => {
    const input = [result('https://blog.example/a'), result('https://blog.example/b')];
    expect(rankResults(input)).toHaveLength(2);
  });

  it('labels a curated result with its publisher, and leaves the rest without a source', () => {
    const ranked = rankResults([result('https://blog.example/a'), result('https://arxiv.org/abs/1234')]);
    expect(ranked[0]).toMatchObject({ url: 'https://arxiv.org/abs/1234', source: 'arXiv' });
    expect(ranked[1].source).toBeUndefined();
  });

  it('matches subdomains and www, and refuses a lookalike domain', () => {
    expect(sourceFor('https://docs.together.ai/docs/pricing')?.label).toBe('Together docs');
    expect(sourceFor('https://www.llm-stats.com/models')).toMatchObject({ label: 'llm-stats' });
    // The classic: a curated name as a subdomain of somebody else's domain.
    expect(sourceFor('https://lmarena.ai.evil.example/leaderboard')).toBeNull();
    expect(sourceFor('not a url')).toBeNull();
  });
});

describe('htmlToText', () => {
  it('drops scripts and styles, and keeps readable structure', () => {
    const text = htmlToText('<style>a{}</style><p>One</p><script>x()</script><p>Two</p>');
    expect(text).not.toContain('a{}');
    expect(text).not.toContain('x()');
    expect(text).toContain('One');
    expect(text).toContain('Two');
  });
});
