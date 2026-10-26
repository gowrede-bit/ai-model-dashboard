/**
 * The catalogue digest: loading and searching.
 *
 * The digest is a projection of the app's own seed data, written by
 * `scripts/build-assistant-index.mjs`. The server keeps no catalogue of its own — this file reads
 * the projection and nothing else, so there is exactly one catalogue in the project and the
 * assistant cannot disagree with the page about what exists.
 *
 * Search is deliberately simple token matching over name, id, provider, category and description.
 * The assistant asks a *question*, not a query language, so the job here is recall: put every
 * plausibly relevant model in front of the model and let it reason. Precision comes from the LLM.
 */
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

/** Words that carry no signal for matching. */
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'for', 'of', 'to', 'in', 'on', 'with', 'and', 'or', 'is', 'are', 'be',
  'me', 'my', 'i', 'we', 'you', 'it', 'this', 'that', 'what', 'which', 'who', 'how', 'best',
  'good', 'any', 'some', 'can', 'could', 'should', 'would', 'do', 'does', 'use', 'using', 'used',
  'model', 'models', 'ai', 'llm', 'api'
]);

/** Lowercase, split on anything that is not a letter or digit, drop stop words and 1-char tokens. */
export function tokenize(text) {
  if (typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/** All searchable text of an entry, concatenated once. */
function haystack(entry) {
  return [
    entry.id,
    entry.name,
    entry.shortName,
    entry.provider,
    entry.category,
    entry.categoryLabel,
    entry.description,
    entry.lifecycle,
    entry.successorLabel,
    (entry.bestFor ?? []).join(' '),
    (entry.tags ?? []).join(' ')
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/**
 * Score one entry against the query tokens.
 *
 * Weighted rather than uniform: a hit on the *name* means something different from a hit buried
 * in a marketing paragraph. `id`/`name` score highest, then provider and category, then the
 * description. A curated entry outranks a registry listing with the same score, because the
 * curated rows are the hand-checked ones with a source ref attached.
 */
function scoreEntry(entry, tokens, hay) {
  if (tokens.length === 0) return 0;

  let score = 0;
  const name = `${entry.name ?? ''} ${entry.shortName ?? ''} ${entry.id ?? ''}`.toLowerCase();
  const meta = `${entry.provider ?? ''} ${entry.category ?? ''} ${entry.categoryLabel ?? ''} ${
    (entry.bestFor ?? []).join(' ')
  }`.toLowerCase();

  for (const token of tokens) {
    if (name.includes(token)) score += 6;
    if (meta.includes(token)) score += 3;
    if (hay.includes(token)) score += 1;
  }

  // The curated bonus breaks ties; it is not a score of its own. Awarding it unconditionally
  // would make every curated entry match every query, which is how "zebra embroidery" once
  // returned a code model.
  if (score > 0 && entry.origin === 'curated') score += 2;
  return score;
}

/**
 * Lifecycle for a digest entry.
 *
 * Older digests predate the field, so `status: 'deprecated'` is the honest fallback. Treating a
 * missing lifecycle as active would resurrect every retired row the moment the digest was stale.
 */
export function entryLifecycle(entry) {
  if (entry?.lifecycle) return entry.lifecycle;
  return entry?.status === 'deprecated' ? 'deprecated' : 'active';
}

/** Whether the assistant should offer this entry as something to use. */
export function isRecommendableEntry(entry) {
  const lifecycle = entryLifecycle(entry);
  return lifecycle === 'active' || lifecycle === 'preview';
}

/** The filters the model can narrow a search with, as declared in the tool schema. */
const FILTER_TESTS = {
  category: (entry, value) => entry.category === value,
  freeOnly: (entry, value) => value === true && entry.freeTier === true,
  provider: (entry, value) =>
    String(entry.provider ?? '').toLowerCase() === String(value).toLowerCase() ||
    String(entry.servingProvider ?? '').toLowerCase() === String(value).toLowerCase(),
  maxInputPerMillion: (entry, value) =>
    typeof entry.inputPerMillion === 'number' && entry.inputPerMillion <= value,
  minContextWindow: (entry, value) =>
    typeof entry.contextWindow === 'number' && entry.contextWindow >= value,
  maxOutputPrice: (entry, value) =>
    typeof entry.outputPerMillion === 'number' && entry.outputPerMillion <= value
};

/**
 * Search the digest.
 *
 * `filters` are applied *before* scoring: a question about "free coding models" must not surface
 * a paid one first and leave the model to talk its way around it. Every filter is ANDed.
 *
 * Returns compact entries. The description is clipped hard — this text goes into the model's
 * context on every round of the tool loop, and a 300-character marketing paragraph costs real
 * tokens (Groq's free tier enforces 7k input tokens a minute, measured 2026-10-18). Fields the
 * model does not need to see are dropped; `origin` stays, because "this is a registry listing"
 * is a provenance fact, not noise.
 *
 * Historical rows are excluded unless the caller asks for them. The assistant's job is to
 * recommend something the reader can call, and a search that returns Claude 3.5 Sonnet first
 * because it is cheap is exactly the failure the catalogue's lifecycle work exists to stop. The
 * tool can still answer "what happened to X" by setting `includeHistorical`.
 */
export function searchCatalogue(
  digest,
  { query = '', filters = {}, limit = 8, includeHistorical = false } = {}
) {
  if (!digest || !Array.isArray(digest.entries)) return [];

  const tokens = tokenize(query);
  const predicate = Object.entries(FILTER_TESTS)
    .filter(([key]) => filters[key] !== undefined && filters[key] !== null && filters[key] !== '')
    .map(([key, test]) => (entry) => test(entry, filters[key]))
    .reduce((acc, test) => (entry) => acc(entry) && test(entry), () => true);

  const scored = [];
  for (const entry of digest.entries) {
    if (!includeHistorical && !isRecommendableEntry(entry)) continue;
    if (!predicate(entry)) continue;
    const score = tokens.length === 0 ? 1 : scoreEntry(entry, tokens, haystack(entry));
    if (score <= 0) continue;
    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, Math.max(1, Math.min(20, limit))).map(({ entry }) => ({
    id: entry.id,
    name: entry.name,
    provider: entry.provider,
    category: entry.categoryLabel ?? entry.category,
    contextWindow: entry.contextWindow,
    freeTier: entry.freeTier,
    freeTierType: entry.freeTierType,
    status: entry.status,
    lifecycle: entryLifecycle(entry),
    // Only useful on a historical row, and worth the tokens there: the reader's next question
    // after "why did my model break" is "what should I use instead".
    successorId: entry.successorId ?? null,
    successorLabel: entry.successorLabel ?? null,
    retiredAt: entry.retiredAt ?? null,
    inputPerMillion: entry.inputPerMillion,
    outputPerMillion: entry.outputPerMillion,
    priceSource: entry.priceSource,
    // 140 characters is enough to recognise a model and not enough to carry marketing copy.
    description:
      typeof entry.description === 'string' && entry.description.length > 140
        ? `${entry.description.slice(0, 139).trimEnd()}…`
        : entry.description ?? null,
    origin: entry.origin
  }));
}

/** One digest entry by id, for `show_model` validation. Family keys are the app's problem. */
export function findCatalogueEntry(digest, id) {
  if (!digest || typeof id !== 'string') return null;
  const wanted = id.trim().toLowerCase();
  return (
    digest.entries.find((entry) => String(entry.id).toLowerCase() === wanted) ??
    digest.entries.find((entry) => String(entry.shortName ?? '').toLowerCase() === wanted) ??
    null
  );
}

/**
 * Load the digest from disk, once per (file, mtime).
 *
 * Cached on mtime so `npm run build:assistant-index` takes effect without a restart — the same
 * trick the app plays with its own data. A missing digest is not an error: the assistant still
 * works for general questions and web research, it just cannot search the catalogue.
 */
export async function loadCatalogueDigest(rootDir, cache = new Map()) {
  const path = join(rootDir, 'server', 'data', 'assistant-catalogue.json');

  let mtimeMs;
  try {
    mtimeMs = (await stat(path)).mtimeMs;
  } catch {
    return null; // No digest built yet — an honest absence, not a default.
  }

  const cached = cache.get(path);
  if (cached && cached.mtimeMs === mtimeMs) return cached.digest;

  try {
    const digest = JSON.parse(await readFile(path, 'utf8'));
    cache.set(path, { mtimeMs, digest });
    return digest;
  } catch (err) {
    // A corrupt digest must not take the assistant down with it.
    console.error(`[assistant] catalogue digest unreadable: ${err?.message ?? err}`);
    return null;
  }
}
