import { describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CRAWLER_USER_AGENTS,
  isCrawlerUserAgent,
  querySelectsAView
} from './crawlerPolicy.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

/**
 * The crawler policy.
 *
 * A crawler that is handed off to the dashboard lands on a `noindex` page and indexes
 * nothing, so the site would look empty to a search engine. The fix is to withhold the
 * redirect for crawlers — and the risk of that fix is a real reader being mistaken for a
 * crawler, which is why the list is narrow and the tests below are about that.
 */
describe('isCrawlerUserAgent', () => {
  it('recognises the search engines that matter', () => {
    for (const agent of [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'DuckDuckBot-Https/1.1',
      'Mozilla/5.0 (compatible; YandexBot/3.0)',
      'facebookexternalhit/1.1',
      'Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)'
    ]) {
      expect(isCrawlerUserAgent(agent), agent).toBe(true);
    }
  });

  it('does not mistake a reader for a crawler', () => {
    for (const agent of [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0'
    ]) {
      expect(isCrawlerUserAgent(agent), agent).toBe(false);
    }
  });

  it('does not mistake a reader whose page mentions bots for a crawler', () => {
    // The failure this guards against: a reader on a page whose URL or title contains
    // "bot" — a support thread about a bot, a robots.txt explainer — losing the dashboard
    // because a keyword scan matched.
    expect(
      isCrawlerUserAgent('Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/142.0.0.0 Safari/537.36')
    ).toBe(false);
  });

  it('treats an absent or empty user agent as a reader', () => {
    // The safe default. A request with no user agent is not a search engine, and handing
    // it the landing costs nothing.
    expect(isCrawlerUserAgent(undefined)).toBe(false);
    expect(isCrawlerUserAgent('')).toBe(false);
  });

  it('matches case-insensitively', () => {
    expect(isCrawlerUserAgent('googlebot')).toBe(true);
    expect(isCrawlerUserAgent('GOOGLEBOT')).toBe(true);
  });
});

describe('querySelectsAView', () => {
  it('treats a view parameter as a different document', () => {
    const params = new URLSearchParams('tab=compare');
    expect(querySelectsAView(params)).toBe(true);
  });

  it('treats the landing\'s control parameters as the same document', () => {
    // `?intro=1` and `?hold=1` adjust the landing rather than selecting a view, so the
    // landing with one of them is still the landing, and it stays indexable.
    expect(querySelectsAView(new URLSearchParams('intro=1'))).toBe(false);
    expect(querySelectsAView(new URLSearchParams('hold=1'))).toBe(false);
    expect(querySelectsAView(new URLSearchParams('intro=1&hold=1'))).toBe(false);
  });

  it('treats a campaign parameter as a different document', () => {
    // `?utm_source=…` does not change what the page is, but it does make a different URL,
    // and the rule for those is to keep them out of the index so the canonical page is the
    // one that ranks.
    expect(querySelectsAView(new URLSearchParams('utm_source=twitter'))).toBe(true);
  });

  it('handles an empty query', () => {
    expect(querySelectsAView(new URLSearchParams(''))).toBe(false);
  });
});

describe('the two copies of the crawler list', () => {
  it('are identical, so the server and the browser cannot disagree', async () => {
    // The list lives twice: in the server module, which sets the response headers, and in
    // the browser module, which decides the timer. A crawler redirected by one and not the
    // other would be indexed in one place and not the other — the kind of bug that only
    // shows up in a search console weeks later.
    const browserSource = await readFile(
      join(ROOT, 'src', 'services', 'landingVisit.ts'),
      'utf8'
    );
    const block = browserSource.match(
      /const CRAWLER_USER_AGENTS = \[([\s\S]*?)\n\];/
    );
    expect(block, 'the browser crawler list was not found').not.toBeNull();

    const browserTokens = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(browserTokens.sort()).toEqual([...CRAWLER_USER_AGENTS].sort());
  });
});
