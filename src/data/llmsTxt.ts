import { BEST_TOPICS, PROVIDER_PAGES, bestPagePath, providerPagePath } from './directoryPages';
import { LEGAL_PAGE_SLUGS, legalPagePath } from './legalPages';

/**
 * The `llms.txt` file.
 *
 * ## What it is for
 *
 * `llms.txt` is to AI agents what `robots.txt` is to search engines: a small file at the
 * site root that says what this site is and where the useful parts are. The convention was
 * proposed by Jeremy Howard in September 2024 and is at version 2 as of August 2026.
 *
 * It is not a replacement for the sitemap. The sitemap lists every indexable page and is
 * far too large to fit in a context window; `llms.txt` is a **curated** handful of links,
 * each with a sentence saying what it is for, so an agent can pick one and fetch only that.
 *
 * ## Why it is generated and not written by hand
 *
 * Every link in it comes from the same tables the rest of the site is built from, so a
 * provider page that stops existing stops being linked, and a new one is linked without
 * anyone remembering. A hand-written file would be wrong within a week.
 *
 * ## Why it points at the pages it does
 *
 * The order is the order of questions a reader arrives with: what does this site measure,
 * how do I trust a number, what is changing, what is free, is anything broken, and which
 * provider should I look at. The legal and policy pages go last, in `## Optional`, because
 * an agent that only needs a latency figure does not need them.
 */
export function renderLlmsTxt(origin: string): string {
  const base = origin.replace(/\/+$/, '');

  const lines: string[] = [];

  lines.push('# AI Model Pulse');
  lines.push('');
  lines.push(
    '> AI Model Pulse measures real latency, throughput and cost for AI model providers, using the reader\'s own API keys and the reader\'s own machine. Every figure on the site is either a measurement taken at a stated time or a dated citation to a publisher\'s own documentation — never an estimate and never a quality score.'
  );
  lines.push('');
  lines.push(
    'A useful thing to know before reading anything here: the site separates three things that are often conflated. A **measurement** is a number this site took (latency, tokens per second, an HTTP status) and it is always labelled with when and from where. A **citation** is a figure copied from a publisher or a leaderboard, labelled with the date it was read. And a **judgement** — which model is "best" for a task — is not published, because the catalogue holds no benchmark that would justify one.'
  );
  lines.push('');
  lines.push(
    'The pages below are HTML. They are the readable form; there is no separate markdown edition of them.'
  );
  lines.push('');

  lines.push('## How to read a number here');
  lines.push('');
  lines.push(
    `- [Methodology](${base}${legalPagePath('methodology')}): How a measurement is taken — what is probed, from where, how many times, and what each state means. Read this first; it is the difference between a number you can use and one you cannot.`
  );
  lines.push(
    `- [Data sources and attribution](${base}${legalPagePath('data-sources')}): Which half of the catalogue was checked by hand and which was fetched, who owns what, and the licence each source is used under.`
  );
  lines.push(
    `- [Privacy](${base}${legalPagePath('privacy')}): What stays in the reader's browser, what an account holds, and what leaves the machine — if anything.`
  );
  lines.push('');

  lines.push('## Data this site produces');
  lines.push('');
  lines.push(
    `- [AI token price index](${base}/price-index): The median listed input price at the last reading, and every recorded change in the catalogue — dated, with the price before and after. It is a level and a movement ledger, not a line drawn through history, and the page says why.`
  );
  lines.push(
    `- [The October 2026 publisher audit](${base}/audit): Fifty catalogue rows read against the publishers’ own documentation. Twenty changed. Each finding states what the site said, what the publisher says, and how the wrong value got there.`
  );
  lines.push('');

  lines.push('## What is changing');
  lines.push('');
  lines.push(
    `- [Deprecation radar](${base}/deprecations): Every model a publisher has announced it is retiring, with the announced removal date and the replacement the publisher names. Rows a publisher never served are kept in a separate section, because "never offered" is not a deprecation.`
  );
  lines.push(
    `- [Free-tier index](${base}/free-tiers): Each provider's published free-tier terms, the credit-card requirement, and the date the page was read. "Not checked yet" is kept distinct from "publishes none".`
  );
  lines.push(
    `- [Provider status](${base}/status): What each provider's API host was doing, measured from this site's own server every six hours, one host at a time. A day with no bar was not measured, which is different from a day the provider was down.`
  );
  lines.push(
    `- [Known but not callable](${base}/known-models): The models the price catalogues publish for hosts this site cannot call — Bedrock, Azure, Vertex, Replicate and the hosts with no adapter here. Each rail's count and reason, a sample of its rows with the published price and the day it was read, and a statement that none of them can be measured, copied into a configuration or routed to from here.`
  );
  lines.push('');

  lines.push('## Machine-readable');
  lines.push('');
  lines.push(
    `- [Data API](${base}/api): The price index, the provider status history and catalogue exports as JSON or CSV, for Pro accounts using a key this site issues. The page lists the exact paths, the 60/min read and 10/min export limits, and the error codes — and it states that the price index covers the days it has observed, not every day since launch.`
  );
  lines.push(
    `- [Sitemap](${base}/sitemap.xml): Every URL on the site, with the date each one was last changed.`
  );
  lines.push(
    `- [Catalogue changelog feed](${base}/rss/changelog.xml): Every change to the catalogue, as it happened.`
  );
  lines.push(
    `- [Provider status feed](${base}/status/rss.xml): An item when a provider's measured state changes — not one per reading, and not one per day.`
  );
  lines.push('');

  lines.push('## Ranked lists');
  lines.push('');
  lines.push(
    'Each list states the exact filter and the exact order it used. None of them is a quality ranking, and none of them is a score.'
  );
  lines.push('');
  for (const topic of BEST_TOPICS) {
    lines.push(`- [${topic.title}](${base}${bestPagePath(topic.slug)}): ${topic.navLabel}.`);
  }
  lines.push('');

  lines.push('## Providers');
  lines.push('');
  lines.push(
    'One page per provider: the models it serves, the published price, the free tier, the alternatives, and the sources for each figure.'
  );
  lines.push('');
  for (const page of PROVIDER_PAGES) {
    lines.push(
      `- [${page.provider.name}](${base}${providerPagePath(page.provider.id)}): Models, pricing, free tier and alternatives for ${page.provider.name}.`
    );
  }
  lines.push('');

  lines.push('## Optional');
  lines.push('');
  lines.push(
    '- Policy and legal pages, for an agent that needs the terms rather than the numbers.'
  );
  for (const slug of LEGAL_PAGE_SLUGS) {
    if (slug === 'methodology' || slug === 'privacy' || slug === 'data-sources') continue;
    const label = slug.charAt(0).toUpperCase() + slug.slice(1);
    lines.push(`- [${label}](${base}${legalPagePath(slug)})`);
  }
  lines.push('');

  return `${lines.join('\n')}\n`;
}
