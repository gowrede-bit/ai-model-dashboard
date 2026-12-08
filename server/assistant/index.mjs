/**
 * Boot the assistant: one catalogue projection, one search instrument, one request handler.
 *
 * Created by `server/cloud/index.mjs` with the accounts' own database connection, because the
 * assistant logs its questions into the same SQLite file the accounts live in — one file to
 * back up, one place to look. It never touches the auth tables.
 *
 * ## Which model answers
 *
 * The assistant runs on the keys the machine already has, in a declared order: OpenRouter first
 * (one key, many models), then OpenAI, then Anthropic. `ASSISTANT_PROVIDER` forces one and
 * `ASSISTANT_MODEL` names the model; without either, the first provider with a key wins and its
 * default model is used. No key means no assistant — `/assistant-api/health` says so and the chat
 * endpoint answers 503 with that explanation rather than failing confusingly.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { findCatalogueEntry, loadCatalogueDigest, searchCatalogue } from './catalog.mjs';
import { createAssistantRoutes } from './routes.mjs';
import { fetchUrlPage, webSearch } from './search.mjs';
import { queryHistory } from '../ledgerPrice.mjs';
import { resolveKey } from '../providerKeys.mjs';

/** Default model per provider: small, fast, tool-capable, cheap. */
const DEFAULT_MODELS = {
  groq: 'qwen/qwen3.8-27b',
  openai: 'gpt-5.4-mini',
  anthropic: 'claude-haiku-5-5',
  openrouter: 'anthropic/claude-haiku-5.5'
};

/**
 * How much room one request may take, in tokens, per provider.
 *
 * The Groq number is the one that matters, because Groq is the only rail on this machine that can
 * actually pay. Measured 2026-10-19 against `qwen/qwen3.8-27b`: 8,000 tokens per minute across all
 * requests, *and* a hard 7,000 input tokens for any single request — a larger body answers HTTP
 * 413 "Request too large ... please reduce your message size" and stays rejected however long the
 * reader waits.
 *
 * The per-minute figure is the stricter one in practice, because a single turn is up to three
 * requests and every one re-sends the prompt plus the tool declarations. Measured live at the
 * current prompt size — nine tool schemas, the site context, and the visitors' pulse — a turn with
 * no history cost 2,973 input tokens, so the fixed overhead is ~3,000 on its own. At 4,000 a
 * two-round turn asks for roughly 3,300 + 4,000 and fits the minute; a third round is what the 429
 * path in `providers.mjs` is for, and it waits rather than failing. An earlier 2,800 was derived
 * when the prompt was ~1,624 tokens; at today's size it is *below* the fixed overhead, which made
 * `fitMessagesToBudget` clip every tool result to 250 characters to compensate — worse answers for
 * no rate-limit benefit at all.
 *
 * The cost of the freed room is history: there is space for about one recent exchange. The oldest
 * turns are dropped first to find it, and `fitMessagesToBudget` never drops the question itself.
 *
 * The other three meter far higher (and cannot currently pay), so their budgets exist only to stop
 * a runaway history being sent to someone else's endpoint. `ASSISTANT_INPUT_BUDGET` overrides.
 */
const INPUT_BUDGET_TOKENS = {
  groq: 4000,
  openai: 60000,
  anthropic: 60000,
  openrouter: 60000
};
const DEFAULT_INPUT_BUDGET_TOKENS = 60000;

/**
 * Preference order when nothing is forced by `ASSISTANT_PROVIDER`.
 *
 * Ordered by what was *measured* on this machine on 2026-10-18, not by reputation:
 *
 *   groq       — the only vault key that can actually complete a call (200 on a real completion)
 *   openai     — key valid, but the account has no credits (HTTP 429 on a real completion)
 *   anthropic  — key valid for the model list, but no credit balance (HTTP 400 on a real call)
 *   openrouter — valid, but the key carries a $0.00 spending limit (HTTP 403)
 *
 * A key that can list models is not a key that can spend, and the assistant only finds out when
 * a call fails — so the order reflects the one working rail first. Forcing one with
 * `ASSISTANT_PROVIDER` overrides this entirely, and a topped-up balance moves any of them back
 * to the front.
 *
 * The Groq default is `qwen/qwen3.8-27b`, and the choice is a measured compromise (2026-10-18):
 * asked about the previewed model it once invented a measurement history, which the hardened
 * prompt now names explicitly as forbidden; the larger `openai/gpt-oss-120b` refuses to fabricate
 * but ignores its own tool results entirely, recommending models the catalogue never returned.
 * qwen grounds its catalogue answers correctly and is faster. Neither Groq model is fully
 * trustworthy on the provenance rules — a stronger provider (OpenRouter/OpenAI/Anthropic with
 * credit) is the real fix, and the ordering above puts those first the moment they can pay.
 */
const PROVIDER_ORDER = ['groq', 'openai', 'anthropic', 'openrouter'];

/** Base URLs for the OpenAI-compatible providers; Anthropic's is fixed in `providers.mjs`. */
const BASE_URLS = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  openrouter: 'https://openrouter.ai/api/v1'
};

/** Which search instrument a query would use, in the same order `search.mjs` degrades through. */
function describeSearch(env) {
  if (env.TAVILY_API_KEY) return { provider: 'tavily', keyless: false };
  if (env.BRAVE_API_KEY) return { provider: 'brave', keyless: false };
  if (env.GOOGLE_API_KEY && env.GOOGLE_CSE_ID) return { provider: 'google_cse', keyless: false };
  return { provider: 'duckduckgo', keyless: true };
}

/**
 * One page-catalogue row as an evidence-graph entry.
 *
 * `public/catalogue.json` is the provider-catalogue projection the page renders. Its rows are
 * per serving gateway and already carry the exact ids and the pricing citation, which is all the
 * graph needs to resolve a subject and name its price. Search does not index these rows — the
 * digest is deliberately narrower — but a question can name the model the reader is looking at,
 * so the graph reads them.
 */
function pageCatalogueEntry(row) {
  const pricing = row?.pricing && typeof row.pricing === 'object' ? row.pricing : null;
  const source = pricing?.source && typeof pricing.source === 'object' ? pricing.source : null;
  return {
    id: row?.id,
    name: row?.name ?? row?.id,
    shortName: row?.shortName ?? null,
    provider: row?.providerName ?? null,
    providerId: row?.providerId ?? null,
    servingProvider: null,
    gatewayId: row?.gatewayId ?? null,
    upstreamModelId: row?.upstreamModelId ?? null,
    endpointUrl: row?.endpointUrl ?? null,
    category: row?.category ?? null,
    categoryLabel: row?.categoryLabel ?? null,
    lifecycle: row?.lifecycle ?? null,
    contextWindow: row?.contextWindow ?? null,
    inputPerMillion: pricing?.inputPerMillion ?? null,
    outputPerMillion: pricing?.outputPerMillion ?? null,
    cacheReadPerMillion: pricing?.cacheReadPerMillion ?? null,
    priceSource: pricing?.priceSource ?? null,
    lastVerified: source?.readAt ?? null,
    officialDocUrl: row?.officialDocUrl ?? null,
    source,
    origin: 'catalogue'
  };
}

/** The page's full catalogue, read once. A missing or unreadable file is an honest empty list. */
async function loadPageCatalogue(rootDir) {
  try {
    const document = JSON.parse(await readFile(join(rootDir, 'public', 'catalogue.json'), 'utf8'));
    const rows = Array.isArray(document?.rows) ? document.rows : [];
    return rows
      .map(pageCatalogueEntry)
      .filter((entry) => typeof entry.id === 'string' && entry.id !== '');
  } catch {
    return [];
  }
}

/**
 * @param {{
 *   db: import('node:sqlite').DatabaseSync,
 *   env?: Record<string, string|undefined>,
 *   pepper: string,
 *   rootDir: string,
 *   resolveSession?: ((token: string) => { id?: string, email?: string } | null) | null,
 *   history?: {
 *     readRttHistory?: (options: { sinceMs?: number, limit?: number }) => object,
 *     readStatusHistory?: (options: { days?: number }) => Map<string, object[]>,
 *     readInferenceHistory?: (options: { sinceMs?: number, limit?: number }) => object
 *   } | null,
 *   log?: (...args: any[]) => void
 * }} options
 */
export function createAssistantServices({
  db,
  env = process.env,
  pepper,
  rootDir,
  resolveSession = null,
  history = null,
  log = console.log
}) {
  const requested = String(env.ASSISTANT_PROVIDER ?? '')
    .trim()
    .toLowerCase();
  const order = PROVIDER_ORDER.includes(requested)
    ? [requested, ...PROVIDER_ORDER.filter((provider) => provider !== requested)]
    : PROVIDER_ORDER;

  let config = { provider: null, model: null, apiKey: null, baseUrl: null, configured: false };
  for (const provider of order) {
    const { key } = resolveKey(provider, null);
    if (key) {
      const model = String(env.ASSISTANT_MODEL ?? '').trim() || DEFAULT_MODELS[provider];
      config = {
        provider,
        model,
        apiKey: key,
        baseUrl: BASE_URLS[provider] ?? null,
        configured: true,
        inputBudgetTokens:
          Number(env.ASSISTANT_INPUT_BUDGET) ||
          INPUT_BUDGET_TOKENS[provider] ||
          DEFAULT_INPUT_BUDGET_TOKENS
      };
      break;
    }
  }

  const digestCache = new Map();

  const catalog = {
    digest: null,
    /** Re-read the digest when its file changed. Called at the top of every chat turn. */
    async refresh() {
      this.digest = await loadCatalogueDigest(rootDir, digestCache);
      return this.digest;
    },
    search(digest, options) {
      return searchCatalogue(digest, options);
    },
    find(digest, id) {
      return findCatalogueEntry(digest, id);
    },
    describe() {
      if (!this.digest) {
        return {
          entries: 0,
          generatedAt: null,
          note: 'The catalogue digest is not built. Run: node scripts/build-assistant-index.mjs'
        };
      }
      return {
        entries: this.digest.counts?.total ?? 0,
        generatedAt: this.digest.generatedAt ?? null
      };
    }
  };

  /**
   * The key the web search may reach Google with.
   *
   * Precedence: a key made for search, then an explicitly configured Google key, then the machine
   * vault's (where the app itself writes what the user typed). The dedicated `GOOGLE_CSE_KEY` exists
   * because Google will not put Custom Search API on the same key's restriction list as the Gemini
   * API — the console answers "Cannot be combined with the currently selected API restrictions" —
   * so the search key is a second credential, restricted to search alone, and must not be the one
   * the measurement service reaches for.
   *
   * Search read the environment directly until now, which also meant a key kept in the vault never
   * reached it: this repo's `.env` is a template of empty placeholders. `resolveKey` rounds out the
   * list with the rule the chat providers already follow. A Google key the console still has
   * restricted behaves as any other would: the search fails over to the next instrument, and the
   * log says which one failed and why.
   */
  const searchKey =
    String(env.GOOGLE_CSE_KEY ?? '').trim() ||
    String(env.GOOGLE_API_KEY ?? '').trim() ||
    resolveKey('google', null).key ||
    '';
  const searchEnv = { ...env, GOOGLE_API_KEY: searchKey };

  const web = {
    search: (query) => webSearch(query, { env: searchEnv, log }),
    fetchPage: (url) => fetchUrlPage(url),
    describe: () => describeSearch(searchEnv)
  };

  /**
   * The evidence graph's stores.
   *
   * The graph (`server/evidenceGraph.mjs`) is pure; this is the one place its connections are
   * chosen. Its catalogue is the search digest plus the page's provider-catalogue rows, so an id
   * the reader can see is readable even when search does not index it; the digest wins a
   * duplicate id. The three histories are handed in by `server/cloud/index.mjs` from the database
   * the rest of the machine already writes — the assistant opens no second connection and
   * records nothing.
   *
   * `history` is optional so a test, or a deployment built without the collectors, still gets an
   * assistant: the graph then reports "not recorded" rather than failing the turn.
   */
  let pageEntries = null;
  const stores = {
    catalogue: async () => {
      if (!catalog.digest) await catalog.refresh();
      if (pageEntries === null) pageEntries = await loadPageCatalogue(rootDir);
      const digestEntries = Array.isArray(catalog.digest?.entries) ? catalog.digest.entries : [];
      const seen = new Set(digestEntries.map((entry) => String(entry.id).toLowerCase()));
      return [
        ...digestEntries,
        ...pageEntries.filter((entry) => !seen.has(String(entry.id).toLowerCase()))
      ];
    },
    queryHistory: (catalogueId, options) => queryHistory(catalogueId, options),
    rttHistory: (options) =>
      history?.readRttHistory?.(options) ?? {
        gateways: {},
        sampleCount: 0,
        oldestAt: null,
        newestAt: null
      },
    statusHistory: (options) => history?.readStatusHistory?.(options) ?? new Map(),
    inferenceHistory: (options) => history?.readInferenceHistory?.(options) ?? { samples: {} }
  };

  const handleAssistantRequest = createAssistantRoutes({
    db,
    env,
    pepper,
    config,
    catalog,
    web,
    stores,
    resolveSession,
    log
  });

  return { config, catalog, web, stores, handleAssistantRequest };
}
