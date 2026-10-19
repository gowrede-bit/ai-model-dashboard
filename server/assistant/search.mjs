/**
 * Web research for the assistant.
 *
 * Two tools: `webSearch` (a query in, normalised results out) and `fetchUrlPage` (a page in,
 * readable text out). Both are how the assistant keeps answers current without pretending to know
 * things it does not — a spec sheet read today beats a training-data guess.
 *
 * ## The provider chain
 *
 * Search degrades in a declared order, most trustworthy first:
 *
 *   1. Tavily    — a search API built for this, when `TAVILY_API_KEY` is set
 *   2. Brave     — an independent index, when `BRAVE_API_KEY` is set
 *   3. Google CSE — a curated engine, when `GOOGLE_CSE_ID` is set and a Google key is available:
 *      the one in `.env`, else the machine vault's. Only for pre-2026 customers: the JSON API is
 *      closed to new ones — measured 2026-10-19 as 403 "This project does not have the access to
 *      Custom Search JSON API" with a working engine and key — and new engines cover up to fifty
 *      chosen domains rather than the web. Kept because for a customer it is a good instrument,
 *      and the empty fall-through in `webSearch` keeps a dead stage costing one request
 *   4. DuckDuckGo HTML — keyless, always available, last resort
 *
 * The chain is reported in `/assistant-api/health` so the UI can say which instrument is live.
 * "We searched with X" is part of an honest answer; a silent downgrade is not.
 *
 * ## SSRF
 *
 * `fetchUrlPage` fetches a URL an LLM chose. That URL came from a search result or from the
 * model's own reasoning, and a malicious page could have planted "fetch http://192.168.1.1/admin"
 * in its text. So every hop is checked: http(s) only, the hostname resolved, and every address it
 * resolves to refused if it is loopback, private, link-local or otherwise not a public host.
 * Redirects are followed by hand, up to three hops, and **each hop is re-checked** — a public URL
 * that 302s into the LAN is the classic bypass.
 */
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

const SEARCH_TIMEOUT_MS = 12_000;
const FETCH_TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 3;
const MAX_PAGE_CHARS = 6000;

/** Result shape both tools and the LLM see. */
function result(title, url, snippet) {
  return { title: String(title ?? '').slice(0, 200), url: String(url ?? ''), snippet: String(snippet ?? '').slice(0, 400) };
}

function decodeHtml(value) {
  return String(value ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Is this hostname something on the public internet?
 *
 * Refuses literals and resolutions in the reserved ranges: loopback, RFC1918, link-local
 * (including the cloud metadata address 169.254.169.254), CGNAT, and the IPv6 equivalents. The
 * check runs against every resolved address, not just the first — a name can point at both.
 */
export function addressIsPublic(address) {
  if (isIP(address) === 4) {
    const parts = address.split('.').map(Number);
    if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return false;
    if (parts[0] === 169 && parts[1] === 254) return false;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return false;
    if (parts[0] === 192 && parts[1] === 168) return false;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return false;
    if (parts[0] === 192 && parts[1] === 0 && parts[2] === 2) return false;
    if (parts[0] >= 224) return false; // multicast and above, incl. 255.255.255.255
    return true;
  }

  if (isIP(address) === 6) {
    const lower = address.toLowerCase().replace(/^\[|\]$/g, '');
    if (lower === '::1' || lower === '::') return false;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return false; // unique local
    if (lower.startsWith('fe80')) return false; // link-local
    if (lower.startsWith('::ffff:')) {
      // IPv4-mapped: recurse into the dotted tail.
      return addressIsPublic(lower.slice(7));
    }
    return true;
  }

  return false; // Not an IP at all — the caller resolves the hostname first.
}

/** Resolve a hostname and require every answer to be a public address. */
export async function hostIsPublic(hostname) {
  const bare = hostname.replace(/^\[|\]$/g, '');

  if (isIP(bare)) return addressIsPublic(bare);

  let addresses;
  try {
    addresses = await lookup(bare, { all: true });
  } catch {
    return false; // Does not resolve — nothing to fetch.
  }

  return addresses.length > 0 && addresses.every((entry) => addressIsPublic(entry.address));
}

/* ── Search providers ─────────────────────────────────────────────────────────── */

async function searchTavily(query, apiKey) {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ query, max_results: 8, search_depth: 'basic' }),
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`Tavily answered HTTP ${response.status}`);
  const json = await response.json();
  return (json.results ?? []).map((entry) => result(entry.title, entry.url, entry.content));
}

async function searchBrave(query, apiKey) {
  const url = new URL('https://api.search.brave.com/res/v1/web/search');
  url.searchParams.set('q', query);
  url.searchParams.set('count', '8');
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'X-Subscription-Token': apiKey },
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`Brave answered HTTP ${response.status}`);
  const json = await response.json();
  const web = json.web?.results ?? [];
  return web.map((entry) => result(entry.title, entry.url, entry.description));
}

async function searchGoogleCse(query, apiKey, cx) {
  const url = new URL('https://www.googleapis.com/customsearch/v1');
  url.searchParams.set('q', query);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('cx', cx);
  url.searchParams.set('num', '8');
  const response = await fetch(url, { signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Google CSE answered HTTP ${response.status}`);
  const json = await response.json();
  return (json.items ?? []).map((entry) => result(entry.title, entry.link, entry.snippet));
}

/**
 * Keyless DuckDuckGo, the last resort.
 *
 * Scraped from the HTML endpoint rather than the JSON one: the JSON endpoint is unreachable from
 * Node without a VQD token dance, and the HTML one is plain POST. Parsed with the two result
 * markers the page emits; a page with no `result__a` at all is treated as zero results rather
 * than an error, because an empty page is what DuckDuckGo returns for a nonsense query.
 */
export async function searchDuckDuckGo(query) {
  const response = await fetch('https://html.duckduckgo.com/html/', {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    },
    body: new URLSearchParams({ q: query }),
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS)
  });

  if (!response.ok) throw new Error(`DuckDuckGo answered HTTP ${response.status}`);
  const html = await response.text();

  const links = [...html.matchAll(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  const snippets = [...html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g)];

  return links.slice(0, 8).map((match, index) => {
    const uddg = /uddg=([^&]+)/.exec(match[1]);
    const url = uddg ? decodeURIComponent(uddg[1]) : match[1];
    return result(decodeHtml(match[2]), url, index < snippets.length ? decodeHtml(snippets[index][1]) : '');
  });
}

/* ── Which sources to prefer ────────────────────────────────────────────────────

   Search engines rank by relevance to words, not by who is worth reading. For this assistant the
   question is usually "what does this model cost, how big is its context, how fast is it" — and
   the honest sources for that are a short list: the provider's own docs for prices and limits,
   and a handful of independent trackers for comparisons.

   So results are *re-ranked*, not filtered. Nothing is dropped — an engine that found the one
   blog post with a leaked price is still telling the truth — but the curated sources come first
   and carry their publisher's name, so the model can prefer them and cite who measured what.
   A model quoting a benchmark must be able to say who ran it, which is the whole difference
   between "measured" and "on the internet". */

/** Curated sources, in the order they win ties. Hostname is matched exactly or as a parent domain. */
export const TRUSTED_SOURCES = [
  { host: 'artificialanalysis.ai', label: 'Artificial Analysis' },
  { host: 'llm-stats.com', label: 'llm-stats' },
  { host: 'lmarena.ai', label: 'LMArena' },
  { host: 'huggingface.co', label: 'Hugging Face' },
  { host: 'openrouter.ai', label: 'OpenRouter' },
  { host: 'platform.claude.com', label: 'Claude platform docs' },
  { host: 'docs.anthropic.com', label: 'Anthropic docs' },
  { host: 'platform.openai.com', label: 'OpenAI platform docs' },
  { host: 'openai.com', label: 'OpenAI' },
  { host: 'ai.google.dev', label: 'Google AI docs' },
  { host: 'cloud.google.com', label: 'Google Cloud docs' },
  { host: 'docs.mistral.ai', label: 'Mistral docs' },
  { host: 'console.groq.com', label: 'Groq docs' },
  { host: 'docs.together.ai', label: 'Together docs' },
  { host: 'api-docs.deepseek.com', label: 'DeepSeek docs' },
  { host: 'docs.x.ai', label: 'xAI docs' },
  { host: 'arxiv.org', label: 'arXiv' },
  { host: 'github.com', label: 'GitHub' }
];

/** The curated entry a URL belongs to, or null. `docs.example.com` matches `example.com`. */
export function sourceFor(rawUrl) {
  let hostname;
  try {
    hostname = new URL(String(rawUrl)).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }

  return (
    TRUSTED_SOURCES.find(
      (entry) => hostname === entry.host || hostname.endsWith(`.${entry.host}`)
    ) ?? null
  );
}

/**
 * Curated sources first, engine order kept everywhere else.
 *
 * A stable two-key sort: curated rank (curated beat uncurated), then the position the engine gave
 * it. `source` is added rather than replacing anything, so the model can cite the publisher.
 */
export function rankResults(results) {
  return results
    .map((entry, index) => {
      const source = sourceFor(entry.url);
      return {
        entry,
        index,
        source,
        rank: source ? TRUSTED_SOURCES.indexOf(source) : TRUSTED_SOURCES.length
      };
    })
    .sort((a, b) => (a.rank === b.rank ? a.index - b.index : a.rank - b.rank))
    .map(({ entry, source }) => (source ? { ...entry, source: source.label } : entry));
}

/**
 * Run a web search through the first configured provider that answers *with something*.
 *
 * A provider that fails is skipped, not fatal: the chain exists precisely so a dead key degrades
 * instead of breaking. An empty answer falls through the same way — Google's engine is curated to
 * chosen domains and DuckDuckGo is the whole-web catch-all below it, so a page of zero results
 * means "this instrument has nothing", not "there is nothing". Total failure (no key and DDG
 * down) is an honest "could not search".
 */
export async function webSearch(query, { env = process.env, log = console.log } = {}) {
  const chain = [];
  if (env.TAVILY_API_KEY) chain.push({ name: 'tavily', run: () => searchTavily(query, env.TAVILY_API_KEY) });
  if (env.BRAVE_API_KEY) chain.push({ name: 'brave', run: () => searchBrave(query, env.BRAVE_API_KEY) });
  if (env.GOOGLE_API_KEY && env.GOOGLE_CSE_ID) {
    chain.push({ name: 'google_cse', run: () => searchGoogleCse(query, env.GOOGLE_API_KEY, env.GOOGLE_CSE_ID) });
  }
  chain.push({ name: 'duckduckgo', run: () => searchDuckDuckGo(query) });

  const failures = [];
  for (const provider of chain) {
    try {
      const results = await provider.run();
      if (results.length > 0) {
        return { provider: provider.name, results: rankResults(results) };
      }
      failures.push(`${provider.name}: no results`);
    } catch (err) {
      failures.push(`${provider.name}: ${err?.message ?? err}`);
    }
  }

  log(`[assistant] web search failed (${failures.join('; ')})`);
  return { provider: null, results: [], failures };
}


/* ── Page fetching ────────────────────────────────────────────────────────────── */

/** Strip scripts, styles and tags; collapse whitespace; clip. */
export function htmlToText(html) {
  const text = String(html ?? '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<(br|p|div|li|h[1-6]|tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();

  return text.length > MAX_PAGE_CHARS ? `${text.slice(0, MAX_PAGE_CHARS)}\n[page clipped]` : text;
}

/**
 * Fetch one page as readable text, refusing to touch a private network.
 *
 * `manual: 'follow'` is off on purpose — Node would follow redirects itself and never re-check
 * them. This walks them by hand so every hop passes `hostIsPublic`.
 */
export async function fetchUrlPage(rawUrl) {
  let current;
  try {
    current = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'That is not a valid URL.' };
  }

  if (current.protocol !== 'http:' && current.protocol !== 'https:') {
    return { ok: false, reason: 'Only http and https URLs can be fetched.' };
  }

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!(await hostIsPublic(current.hostname))) {
      return {
        ok: false,
        reason: 'That address is not on the public internet, so it was not fetched.'
      };
    }

    let response;
    try {
      response = await fetch(current, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; ModelPulseAssistant/1.0)' },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        redirect: 'manual'
      });
    } catch (err) {
      return { ok: false, reason: `Fetch failed: ${err?.message ?? err}` };
    }

    if (response.status >= 300 && response.status < 400 && response.headers.get('location')) {
      try {
        current = new URL(response.headers.get('location'), current);
      } catch {
        return { ok: false, reason: 'The page redirected to an invalid URL.' };
      }
      continue;
    }

    if (!response.ok) {
      return { ok: false, reason: `The page answered HTTP ${response.status}.` };
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const json = await response.text();
      return { ok: true, url: current.toString(), text: json.slice(0, MAX_PAGE_CHARS) };
    }

    const html = await response.text();
    return { ok: true, url: current.toString(), text: htmlToText(html) };
  }

  return { ok: false, reason: 'Too many redirects.' };
}
