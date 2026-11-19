#!/usr/bin/env node
/**
 * Catalogue intake research — read vendor pages, verify exact quotes, enrich the intake.
 *
 * Run:  node scripts/research-catalogue-intake.mjs [--max=6] [--pages=3]
 *                                                 [--budget-ms=300000] [--refresh-days=30]
 *                                                 [--models=id,id] [--dry-run] [--json]
 *                                                 [--quiet] [--offline]
 *
 * WHAT IT DOES
 * For each new intake row, tries the vendor's own model page, its published rate-limit and
 * pricing pages, and a publisher Hugging Face card. The fetched text is sent to an extractor
 * with one instruction that matters: every fact must come with a verbatim quote. Each quote is
 * then checked as a contiguous substring of the page, and each value is checked against that
 * quote. Only facts that pass every check are written to `src/data/catalogueIntakeResearch.ts`
 * and applied to `src/data/catalogueIntake.ts`.
 *
 * WHAT IT WILL NOT DO
 * It never applies a vendor-direct rate limit or price to a gateway row. Those figures are the
 * vendor's own API, not OpenRouter's listing, and they stay in the dossier under a label that
 * says so. It never overwrites a value the registry published, never uses a secondary source to
 * assert a fact, and never turns an extractor failure into a guess: the record says which fields
 * remain gaps.
 *
 * NO KEY, NO NETWORK
 * Without `GEMINI_API_KEY` (or with `--offline`) it reads nothing. It still re-applies the
 * research already on disk to the current intake rows, so a row rebuilt by
 * `draft-catalogue-intake.mjs` does not lose the citations it had.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  DEFAULT_GAP_RETRY_DAYS,
  DEFAULT_MODEL_BUDGET,
  DEFAULT_PAGE_LIMIT,
  DEFAULT_REFRESH_DAYS,
  LIMIT_FIELDS,
  MAX_QUOTE_CHARS,
  MAX_VENDOR_ENTRIES,
  alignLimitColumns,
  alignPriceColumns,
  applyResearchToRows,
  cacheDirection,
  conditionInQuote,
  dedupeVendorPrices,
  discountVendorPricing,
  familyAllowedFor,
  labelOccurrences,
  mergeLimitColumns,
  mentionsCacheCondition,
  filterSearchResults,
  findQuote,
  huggingFaceFact,
  isTransientFailure,
  mergeResearchRecords,
  modelFamilyToken,
  normalisePageText,
  numberSupportedByQuote,
  officialDocFact,
  officialDocRank,
  pageHash,
  pageHasKind,
  planSourceRequests,
  profileFor,
  quoteNamesModel,
  quoteHeading,
  registryPublished,
  researchCandidates,
  researchGaps,
  renderResearchModule,
  sharedFamilyTokens,
  sourceAuthorityForUrl,
  sourceKindForUrl,
  squash,
  tableQuoteFromPage,
  tableRowHasUnexplainedFigures,
  tableRowIsTruncated,
  stableResearchPart,
  stripVariantSuffix,
  transposedVendorPricing,
  verifyCandidates
} from './lib/catalogueResearch.mjs';
import { normaliseKey, stablePart } from './lib/catalogueIntake.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const INTAKE = join(ROOT, 'src', 'data', 'catalogueIntake.ts');
const RESEARCH = join(ROOT, 'src', 'data', 'catalogueIntakeResearch.ts');
const INTAKE_MARKER = 'export const CATALOGUE_INTAKE: CatalogueIntake = ';
const RESEARCH_MARKER = 'export const CATALOGUE_INTAKE_RESEARCH: CatalogueIntakeResearch = ';

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
  + '(KHTML, like Gecko) Chrome/120.0 Safari/537.36';

/** Models tried for extraction, in order. Both are cheap and have independent quotas. */
const EXTRACTION_MODELS = ['gemini-2.5-flash-lite', 'gemini-3.1-flash-lite-preview'];

/** Read one generated module by its export marker. */
async function readModule(path, marker) {
  try {
    const text = await readFile(path, 'utf8');
    const start = text.indexOf(marker);
    if (start === -1) return null;
    return JSON.parse(text.slice(start + marker.length).trim().replace(/;\s*$/, ''));
  } catch {
    return null;
  }
}

function flag(name, fallback) {
  const hit = process.argv.find((arg) => arg.startsWith(`--${name}=`));
  if (!hit) return fallback;
  const value = Number(hit.slice(name.length + 3));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** The short model name used to check that a generic table row is about this model. */
function modelNameOf(row) {
  return stripVariantSuffix(squash(row?.model?.shortName ?? row?.model?.name ?? ''));
}

function decodeEntities(value) {
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    mdash: '—',
    ndash: '–',
    rsquo: '’',
    lsquo: '‘',
    ldquo: '“',
    rdquo: '”',
    hellip: '…',
    middot: '·',
    times: '×'
  };
  return String(value ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name) => named[name.toLowerCase()] ?? match);
}

/** HTML to readable text, keeping table rows and headings on their own lines. */
function htmlToText(html) {
  let source = String(html ?? '');
  source = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');
  source = source.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  // `<noscript>` is deliberately KEPT. Google's documentation pages put the whole page inside a
  // `<noscript><pre>` block precisely so that readers without JavaScript — crawlers, and this
  // script — still get the real text. Stripping it removed the very facts being researched.
  source = source.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ');
  source = source.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ');
  // Documentation sites put the article in <main> or <article>; preferring it removes navigation
  // chrome and, more importantly, keeps unrelated model tables out of a model page's text.
  const main = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(source)
    ?? /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(source);
  if (main) source = main[1];
  source = source.replace(/<(br|hr)\s*\/?>/gi, '\n');
  source = source.replace(/<\/(p|div|li|tr|h[1-6]|section|article|table|thead|tbody|footer|header|blockquote|pre)>/gi, '\n');
  source = source.replace(/<td\b[^>]*>|<th\b[^>]*>/gi, ' | ');
  source = source.replace(/<[^>]+>/g, ' ');
  let text = decodeEntities(source);
  // Google's crawler-friendly pages are markdown in a `<pre>`, so every line carries a markdown
  // blockquote marker. Leaving them in would make every quote start with "> " and stop a quote
  // copied from the rendered page from matching.
  text = text.replace(/^[ \t]*>[ \t]?/gm, '');
  // The same pages are markdown, so emphasis and code markers survive into the text. A reader
  // sees "Context window" and not "**Context window**"; the stored text has to match what the
  // reader sees or no quote will ever match.
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\*/g, '');
  return text;
}

function extractTitle(html) {
  const match = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(String(html ?? ''));
  if (match) return decodeEntities(match[1]).replace(/\s+/g, ' ').trim();
  const heading = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(String(html ?? ''));
  return heading ? decodeEntities(heading[1]).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
}

/**
 * Wait a moment before trying again.
 *
 * The wait is short and the caller keeps the deadline in hand, so a retry never eats the run's
 * budget: a publisher that is busy gets one more chance, and a publisher that is gone does not
 * get the pass held up.
 */
function sleep(ms) {
  return new Promise((resolve) => { setTimeout(resolve, ms); });
}

/**
 * Fetch a page, retrying a busy or broken server.
 *
 * The retry is not politeness: a transient 5xx was the reason a whole model stayed an
 * `extraction-failed` gap on a day the publisher's page was perfectly readable. The attempt is
 * recorded either way, and a page that keeps failing is still a recorded failure — a gap, never
 * a guess.
 */
async function fetchPage(url, timeoutMs) {
  const attempts = 3;
  let lastError = null;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetchPageOnce(url, timeoutMs);
    } catch (error) {
      lastError = error;
      if (attempt === attempts || !isTransientFailure(error)) break;
      await sleep(Math.min(4_000, 800 * attempt));
    }
  }
  throw lastError ?? new Error(`could not read ${url}`);
}

/**
 * One attempt at reading a page.
 *
 * PDFs and binaries are rejected rather than half-read: a quote check against an empty text is
 * worse than a recorded "not found", because it looks like the page was read.
 */
async function fetchPageOnce(url, timeoutMs) {
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(Math.max(5_000, timeoutMs)),
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const type = String(response.headers.get('content-type') ?? '').toLowerCase();
  if (/pdf|octet-stream|image\/|audio\/|video\//.test(type)) {
    throw new Error(`unsupported content type ${type || 'unknown'}`);
  }
  const raw = await response.text();
  const title = extractTitle(raw);
  // The title is part of the page a reader sees, and it is often the only place the page names
  // its own model. It is kept in the text so a quote from it can be verified like any other.
  const text = normalisePageText(`${title || url}\n${htmlToText(raw)}`);
  if (text.length < 200) throw new Error(`only ${text.length} characters of text`);
  return {
    url: response.url || url,
    title: title || url,
    text,
    pageHash: pageHash(text),
    pageChars: text.length
  };
}

/**
 * The part of a page that is about this model.
 *
 * A vendor's rate-limit or pricing page is a table of dozens of models, and the model this run
 * cares about may be far down it. Reading a page the way a human would means scrolling to the
 * model's own section, so the extractor is shown the windows around this model's name rather than
 * the first few kilobytes of a table it may not appear in.
 */
function focusWindows(source, needle) {
  const haystack = source.toLowerCase();
  const windows = [];
  let index = haystack.indexOf(needle);
  while (index !== -1 && windows.length < 4) {
    windows.push(source.slice(Math.max(0, index - 2_000), Math.min(source.length, index + 4_000)));
    index = haystack.indexOf(needle, index + needle.length);
  }
  return windows;
}

function focusText(text, modelName, limit = 18_000) {
  const source = String(text ?? '');
  const needle = String(modelName ?? '').toLowerCase();
  if (!needle) return source.slice(0, limit);
  let windows = focusWindows(source, needle);
  if (windows.length === 0) {
    // A publisher may write only the family's name ("Ling 2.0 is ..."). The window around the
    // family mention is the closest a reader would get to the model's own section, so it is
    // shown instead of the first kilobytes of a page the model never appears in. Whether the
    // family name may stand in for the model is decided later, by the verifier.
    const family = modelFamilyToken(modelName);
    if (family.length >= 3) windows = focusWindows(source, family);
  }
  if (windows.length === 0) return source.slice(0, limit);
  return windows.join('\n\n[...]\n\n').slice(0, limit);
}

/** One DuckDuckGo HTML query. Returns [] when the endpoint rate-limits or returns no results. */
async function searchDuckDuckGo(query, timeoutMs) {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(Math.max(5_000, timeoutMs)),
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' }
  });
  if (!response.ok) return [];
  const body = await response.text();
  if (!body.includes('result__a')) return [];
  const results = [];
  const pattern = /<a\b[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of body.matchAll(pattern)) {
    let href = decodeEntities(match[1]);
    if (href.startsWith('//')) href = `https:${href}`;
    try {
      const parsed = new URL(href);
      if (parsed.hostname.endsWith('duckduckgo.com') && parsed.searchParams.get('uddg')) {
        href = parsed.searchParams.get('uddg');
      }
    } catch {
      continue;
    }
    const title = decodeEntities(match[2].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
    results.push({ url: href, title });
  }
  return results;
}

const EXTRACTION_SYSTEM = `You extract model facts from vendor web pages. Return STRICT JSON only.

Rules:
- Use ONLY the page text supplied by the user. Never use outside knowledge.
- Every fact MUST include a "quote" copied verbatim from the page: one contiguous passage, 20-500 characters, exactly as it appears (whitespace may be collapsed).
- A quote must be one uninterrupted run of the supplied text. Do not add "|", newlines, ellipses or words the page does not print, and do not join a table heading to a cell from a later row when other rows come between them.
- When the same fact appears in both a prose sentence and a summary table, prefer the prose sentence: it is the easier passage to quote exactly.
- The quote MUST contain the stated value AND the page's own label for it (for example "Context window", "Maximum output tokens", "Knowledge cutoff", "Released"). A number without its heading is not a fact.
- The page may be written in a language other than English. Use the page's own words for the label,
  the condition and the quote, exactly as printed — for example "컨텍스트 길이" (context length),
  "출시일" (release date), "입력 단가 /1M" (input price per 1M), "캐시 읽기/1M" (cache read).
  Do not translate a label into English and do not translate a condition.
- The quote MUST contain the stated value. Do not put the value in the quote if the page does not say it there.
- If the page does not state a field, omit it. Do not infer, round, or fill from another model.
- Never take a value from a table row that names a different model.
- Fields and formats:
  contextWindow: integer token count with digits only ("1M" -> 1048576, "128K" -> 131072)
  maxOutputTokens: integer token count with digits only
  modality: lowercase inputs and outputs joined by "->", e.g. "text+image+audio+video+file->text"
  parameterSize: exactly as stated, e.g. "120B total (12B active)"
  knowledgeCutoff: YYYY-MM or YYYY-MM-DD, only if a training-data cutoff is stated
  releaseDate: YYYY-MM-DD, only if an exact date is stated
  huggingFaceId: owner/name, only if the page states the repository id
- vendorRateLimits: ONLY when the page is a rate-limit page. Return an ARRAY with one entry per
  published tier (for example Start, Build, Scale). Each entry may include rpm, rpd, tpm, inputTpm,
  outputTpm, concurrent, monthlyQuota, tier, notes, quote, source. When the page publishes more
  than one tier, every entry MUST set "tier" to the page's own tier name and the quote MUST include
  that name alongside the row — quote the tier heading and the row together. An unlabelled figure
  among several tiers is omitted. Quote from the row for THIS model, and include the model name in
  the quote when the page is a multi-model table.
- vendorPricing: ONLY when the page is a pricing page. Return an ARRAY with one entry per
  published price group. The "condition" MUST be the page's own heading for that group — for
  example "Base tokens", "Batch processing", "Prompt caching", "Long context", or the column
  label under a group (for example "5m writes", "1h writes", "Hits and refreshes"). Do not use a
  generic word like "Standard" unless the page itself prints it beside this model. The condition
  label MUST appear in the quote. When a cell prints more than one price (for example a discounted
  price and the list price beside it), quote the whole row so both figures and the discount stay
  visible, and keep the condition the page's own column label.
  Quote one contiguous passage from the page: the table's header row(s) through this model's
  row, copied without adding or dropping cells. Do not join a header to a cell from a later row
  when other rows come between them, and do not insert separators the page does not print. If
  the heading is too far from the row to fit in one 500-character passage, omit the entry rather
  than guess. A page that prints exactly one price for the model and no heading may omit
  "condition".
  If one row holds several price groups, return one entry per group, each reusing the same
  contiguous quote and carrying only that group's rates:
    header:  | Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes
    row:     | Claude Example 5.2 | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok
  entries: "Base tokens" input 8 output 40; "5m writes" cacheWrite 10; "1h writes" cacheWrite 16;
           "Hits and refreshes" cacheRead 0.20. Every quote includes the header and the row.
  The same holds when the table has one price COLUMN per rate. A table headed
    "입력단가/1M | 출력단가/1M | 캐시 읽기/1M | 캐시 쓰기/1M" has FOUR entries - "입력단가/1M"
    input, "출력단가/1M" output, "캐시 읽기/1M" cacheRead, "캐시 쓰기/1M" cacheWrite - and each
    entry carries ONLY its own column's rate, with the column's own label as the condition.
    Never put two different columns' rates in one entry, and never put a cache rate under a
    condition that does not name a cache column.
  Fields are inputPerMillion, outputPerMillion, cacheReadPerMillion, cacheWritePerMillion,
  currency, condition, quote, source. A cache hit or cache write is NOT an input or output
  price: put it in cacheReadPerMillion / cacheWritePerMillion and leave input/output absent.
  Never merge groups into a single price.
- "source" is the supplied label, e.g. "S1".
- Every numeric value MUST appear in its quote, exactly or as a K/M/B conversion.
- A tier or condition label is a claim too: it must appear in the same quote as the row it labels.
  Do not infer a tier from position alone. If the heading is too far away to fit in one 500-char
  passage with its row, omit that entry rather than storing an unlabelled number.

Example of a well-formed rate-limit entry (the quote runs from the tier heading through the row):
{"tier":"Start tier","rpm":4000,"inputTpm":500000,"outputTpm":100000,
 "quote":"Start tier | Model | Maximum requests per minute (RPM) | Maximum input tokens per minute (ITPM) | Maximum output tokens per minute (OTPM) | Claude Fable 5.2 | 4,000 | 500,000 | 100,000",
 "source":"S2"}

Example of a well-formed price entry (the quote runs from the pricing-table heading through the row):
{"condition":"Base tokens","inputPerMillion":8,"outputPerMillion":40,"currency":"USD",
 "quote":"Base tokens | Input | Output | Claude Fable 5.2 | $8 / MTok | $40 / MTok",
 "source":"S3"}

Return:
{"facts":[{"field":"...","value":"...","quote":"...","source":"S1"}],
 "vendorRateLimits":[],
 "vendorPricing":[]}`;

function extractionPrompt(modelName, vendorName, pages) {
  const blocks = pages.map((page, index) => {
    const label = `S${index + 1}`;
    return `[${label}] ${page.url}\nTITLE: ${page.title}\nTEXT:\n${focusText(page.text, modelName)}`;
  });
  return `MODEL: ${modelName}\nVENDOR: ${vendorName || 'the publisher'}\n\n${blocks.join('\n\n')}`;
}

/**
 * Which fetched page a candidate came from.
 *
 * The extractor is told to answer with the label ("S2"), but it sometimes answers with the URL
 * it was given, or with the page's original URL before a redirect. All three are resolved here,
 * because a fact whose source cannot be named is a fact that cannot be checked.
 */
function resolveSource(candidate, pages) {
  const raw = String(candidate?.source ?? '').trim();
  if (!raw) return '';
  const label = /^s?(\d+)$/i.exec(raw);
  if (label) return pages[Number(label[1]) - 1]?.url ?? '';
  const wanted = raw.replace(/\/+$/, '');
  const aliases = (page) => [page.url, page.requestedUrl].filter(Boolean).map((url) => url.replace(/\/+$/, ''));

  const exact = pages.find((page) => aliases(page).includes(wanted));
  if (exact) return exact.url;

  let wantedPath = '';
  try {
    wantedPath = new URL(wanted).pathname.replace(/\/+$/, '');
  } catch {
    wantedPath = '';
  }
  if (wantedPath) {
    const samePath = pages.find((page) => aliases(page).some((url) => {
      try {
        return new URL(url).pathname.replace(/\/+$/, '') === wantedPath;
      } catch {
        return false;
      }
    }));
    if (samePath) return samePath.url;
    // A redirect can change the host or add a path prefix ("/docs/en/api/rate-limits" from
    // "/en/api/rate-limits"), so the last path segments are compared too.
    const sameTail = pages.find((page) => aliases(page).some((url) => {
      try {
        const path = new URL(url).pathname.replace(/\/+$/, '');
        return path.endsWith(wantedPath) || wantedPath.endsWith(path);
      } catch {
        return false;
      }
    }));
    if (sameTail) return sameTail.url;
  }

  const loose = pages.find((page) => aliases(page).some((url) => url.includes(wanted) || wanted.includes(url)));
  return loose?.url ?? '';
}

function parseExtractorJson(text) {
  const raw = String(text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('no JSON object in extractor output');
  return JSON.parse(raw.slice(start, end + 1));
}

/**
 * Ask the extractor for facts, trying each configured model.
 *
 * A 429 on one model is not a research failure: the models have independent quotas. A 503 is the
 * same kind of news for the same reason — the service was busy for a moment — and Motif's model
 * card stayed an `extraction-failed` gap on a day the card itself was readable. A busy service is
 * therefore tried again before the next model is blamed. If every model fails, the caller records
 * `extraction-failed` rather than inventing a result.
 */
async function extract({ modelName, vendorName, pages, apiKey, deadline }) {
  const key = String(apiKey ?? '');
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const models = [process.env.CATALOGUE_RESEARCH_MODEL, ...EXTRACTION_MODELS].filter(Boolean);
  const body = {
    systemInstruction: { parts: [{ text: EXTRACTION_SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: extractionPrompt(modelName, vendorName, pages) }] }],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  };
  let lastError = null;
  for (const model of [...new Set(models)]) {
    const attempts = 3;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      if (Date.now() >= deadline) throw new Error('research budget exhausted before extraction');
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(Math.max(10_000, deadline - Date.now()))
        });
        if (!response.ok) throw new Error(`${model}: HTTP ${response.status}`);
        const payload = await response.json();
        const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
        return { model, json: parseExtractorJson(text) };
      } catch (error) {
        lastError = error;
        if (attempt === attempts || !isTransientFailure(error)) break;
        await sleep(Math.min(4_000, 800 * attempt));
      }
    }
  }
  throw lastError ?? new Error('no extraction model was available');
}

/**
 * The entries in an extractor answer, whether it returned one object or an array of them.
 */
function vendorEntries(candidate) {
  const entries = Array.isArray(candidate) ? candidate : [candidate];
  return entries.filter((entry) => entry && typeof entry === 'object').slice(0, MAX_VENDOR_ENTRIES);
}

/**
 * The numbers one extractor entry states.
 *
 * They are what identifies the row on a page that prints the same model in several tables.
 */
function numericValuesOf(entry) {
  const fields = [
    'inputPerMillion', 'outputPerMillion', 'cacheReadPerMillion', 'cacheWritePerMillion',
    ...LIMIT_FIELDS
  ];
  const values = [];
  for (const field of fields) {
    const value = Number(entry?.[field]);
    if (Number.isFinite(value) && value >= 0) values.push(value);
  }
  return values;
}

/**
 * The fetched page a vendor-direct entry was read from, and the exact sentence it was read from.
 *
 * This is the separation rule made executable: an entry may only be read from a page whose kind
 * matches (rate-limits or pricing) and whose authority is the vendor, its quote must be a real
 * substring of that page, and it must name this model unless the page is the model's own page.
 * Failing any check returns null and records why — nothing is guessed.
 *
 * The page's own row wins over the extractor's arrangement of it. An extractor often cuts a table
 * row short, or quotes the row without the heading that names the price group; the page still
 * has the whole row, and the row is read again from the page's own lines when the passage in
 * hand cannot stand on its own.
 */
function vendorQuoteFor({ entry, pages, kind, field, modelName, allowFamily = false, rejected }) {
  const sourceUrl = resolveSource(entry, pages).replace(/\/+$/, '');
  const page = (pages ?? []).find((candidate) => candidate.url.replace(/\/+$/, '') === sourceUrl);
  if (!page) {
    rejected.push({ field, sourceUrl, reason: `${kind} source was not fetched` });
    return null;
  }
  if (page.authority !== 'vendor' || !pageHasKind(page, kind)) {
    rejected.push({
      field,
      sourceUrl,
      reason: `${kind} source is ${page.authority}/${page.kind}, not a vendor ${kind} page`
    });
    return null;
  }
  const found = findQuote(entry?.quote, page.text, { expand: true, modelName });
  if (!found) {
    rejected.push({
      field,
      quote: entry?.quote,
      sourceUrl,
      reason: `${kind} quote is not a contiguous substring of the page`
    });
    return null;
  }
  let quote = found.quote;
  const label = entry?.condition ?? entry?.tier ?? '';
  const rebuilt = tableQuoteFromPage(page.text, modelName, {
    condition: label,
    values: numericValuesOf(entry),
    quote,
    allowFamily
  });
  let heading = '';
  if (rebuilt && rebuilt.quote.length <= MAX_QUOTE_CHARS) {
    const truncated = tableRowIsTruncated(quote, modelName, { allowFamily });
    const headingMissing = Boolean(label) && !conditionInQuote(label, quote);
    const numbersMissing = numericValuesOf(entry)
      .some((value) => !numberSupportedByQuote(value, quote));
    // The page's own table is the better evidence whenever it can be read as a grid: it carries
    // the header, the row and the price group's heading, so the columns can be paired and the
    // group can be named. Otherwise the extractor's passage stands unless it is cut short, loses
    // the heading it names, or states numbers the page does not.
    const readable = alignPriceColumns(rebuilt.quote, modelName, { allowFamily }).length > 0;
    if (truncated || headingMissing || numbersMissing || readable) {
      quote = rebuilt.quote;
      heading = rebuilt.heading ?? '';
    }
  }
  if (!page.modelSpecific && !quoteNamesModel(quote, modelName, { allowFamily })) {
    rejected.push({
      field,
      quote,
      sourceUrl,
      reason: `${kind} quote does not name this model`
    });
    return null;
  }
  return { page, sourceUrl, quote, heading };
}

/** Verify one vendor-direct rate-limit tier. */
function verifyVendorRateLimitEntry({ entry, pages, modelName, allowFamily = false }) {
  const rejected = [];
  const found = vendorQuoteFor({ entry, pages, kind: 'rate-limits', field: 'rateLimits', modelName, allowFamily, rejected });
  if (!found) return { value: null, rejected };

  const value = { sourceUrl: found.sourceUrl, quote: found.quote };
  let count = 0;
  for (const field of LIMIT_FIELDS) {
    if (entry?.[field] === undefined || entry?.[field] === null) continue;
    const number = Number(entry[field]);
    if (!Number.isFinite(number) || number <= 0) continue;
    if (!numberSupportedByQuote(number, found.quote)) {
      rejected.push({
        field: `rateLimits.${field}`,
        value: String(number),
        quote: found.quote,
        sourceUrl: found.sourceUrl,
        reason: 'rate-limit quote does not state this number'
      });
      continue;
    }
    value[field] = number;
    count += 1;
  }

  // The page's own columns can be read from the quoted passage. A rate-limit table's columns
  // are dimensions of the SAME tier — requests per minute, input tokens per minute, output
  // tokens per minute — so a column the extractor skipped is added to this tier, and a rate
  // filed under the wrong column is corrected, because the label and the number both come
  // from the page.
  const aligned = alignLimitColumns(found.quote, modelName, { allowFamily });
  const merged = mergeLimitColumns(value, aligned);
  for (const correction of merged.corrections) {
    rejected.push({
      field: correction.field,
      value: String(correction.from),
      quote: found.quote,
      sourceUrl: found.sourceUrl,
      reason: correction.reason
    });
  }
  Object.assign(value, merged.value);
  count = Object.keys(value).filter((field) => LIMIT_FIELDS.includes(field)).length;

  if (count === 0) {
    rejected.push({
      field: 'rateLimits',
      quote: found.quote,
      sourceUrl: found.sourceUrl,
      reason: 'rate-limit quote states no numeric limit'
    });
    return { value: null, rejected };
  }
  // A tier or note is a claim like any other; it is kept only when the quoted row names it.
  const quoted = squash(found.quote).toLowerCase();
  if (entry?.monthlyQuota !== undefined && entry.monthlyQuota !== null && entry.monthlyQuota !== ''
      && quoted.includes(squash(entry.monthlyQuota).toLowerCase())) {
    value.monthlyQuota = String(entry.monthlyQuota);
  }
  if (entry?.tier && quoted.includes(squash(entry.tier).toLowerCase())) {
    value.tier = String(entry.tier);
  }
  if (entry?.notes && quoted.includes(squash(entry.notes).toLowerCase())) {
    value.notes = String(entry.notes);
  }
  return { value, rejected };
}

/**
 * Drop entries that share a page but do not say which tier/condition they belong to.
 *
 * A rate-limit page may publish Start/Build/Scale in three near-identical rows. The numbers are
 * quoted correctly, but without the tier label a reader cannot tell which offer they describe —
 * so an unlabelled entry is only kept when it is the page's only one.
 */
function dropAmbiguousVendorEntries({ values, label, field, rejected }) {
  const bySource = new Map();
  for (const value of values) {
    const siblings = bySource.get(value.sourceUrl) ?? [];
    siblings.push(value);
    bySource.set(value.sourceUrl, siblings);
  }
  return values.filter((value) => {
    const siblings = bySource.get(value.sourceUrl);
    if (siblings.length > 1 && !value[label]) {
      rejected.push({
        field,
        quote: value.quote,
        sourceUrl: value.sourceUrl,
        reason: `${siblings.length} entries share this page but this one has no ${label}`
      });
      return false;
    }
    return true;
  });
}

/**
 * Verify a vendor-direct rate-limit answer, one entry per published tier.
 *
 * The entries are stored on the record for display and are never applied to the row.
 */
function verifyVendorRateLimits({ candidate, pages, modelName, allowFamily = false }) {
  const rejected = [];
  const values = [];
  const entries = Array.isArray(candidate) ? candidate : [candidate];
  if (entries.length > MAX_VENDOR_ENTRIES) {
    rejected.push({
      field: 'rateLimits',
      reason: `${entries.length} tiers offered; only the first ${MAX_VENDOR_ENTRIES} were kept`
    });
  }
  for (const entry of vendorEntries(candidate)) {
    const verified = verifyVendorRateLimitEntry({ entry, pages, modelName, allowFamily });
    rejected.push(...verified.rejected);
    if (verified.value) values.push(verified.value);
  }
  const labelled = dropAmbiguousVendorEntries({ values, label: 'tier', field: 'rateLimits', rejected });
  return { value: labelled.length > 0 ? labelled : null, rejected };
}

/** The price fields one entry may state. */
const PRICE_FIELDS = ['inputPerMillion', 'outputPerMillion', 'cacheReadPerMillion', 'cacheWritePerMillion'];

/**
 * The column of a price table that states one rate.
 *
 * A field may have more than one column — a page may print a 5-minute and a 1-hour cache write,
 * and both are cache writes. The rate itself says which one it is when only one of them states
 * it; when two state the same rate, the condition has to name the column, and when neither does,
 * the rate is ambiguous and is dropped rather than guessed.
 */
function columnForRate(group, number, conditionKey) {
  if (group.length === 0) return null;
  if (group.length === 1) return group[0];
  const matches = group.filter((column) => column.value === number);
  if (matches.length === 1) return matches[0];
  return group.find((column) => squash(column.label ?? '').toLowerCase() === conditionKey) ?? null;
}

/**
 * The label a rate is filed under when the page's column names it.
 *
 * A label the page prints once stands alone. A label it prints under several price groups
 * ("Cached input" under Standard, Batch, Fast and Ultrafast) does not say on its own which
 * group a number belongs to, so the group's heading travels with it — and both words are the
 * page's own, so a reader can check the label in the quote.
 */
function columnCondition(label, pageText, heading) {
  const name = squash(label ?? '');
  if (!name) return '';
  if (labelOccurrences(pageText, name) <= 1 || !heading) return name;
  return `${squash(heading)} · ${name}`;
}

/** Verify one vendor-direct price condition. */
function verifyVendorPriceEntry({ entry, pages, modelName, allowFamily = false }) {
  const rejected = [];
  const found = vendorQuoteFor({ entry, pages, kind: 'pricing', field: 'pricing', modelName, allowFamily, rejected });
  if (!found) return { value: null, rejected };
  const quote = found.quote;
  if (process.env.CATALOGUE_RESEARCH_DEBUG) {
    console.log(`  [debug] price "${squash(entry?.condition ?? '')}" quote=${JSON.stringify(quote.slice(0, 260))}`);
  }

  // A quote that stops in the middle of the table row holds the row's FIRST numbers but the
  // LAST headings. No column can be trusted, so the extractor's pairing — however plausible —
  // is a guess and the entry is refused.
  if (tableRowIsTruncated(quote, modelName, { allowFamily })) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: 'quote stops in the middle of the table row; its columns cannot be paired'
    });
    return { value: null, rejected };
  }
  // A column that prints several figures ("¥2.00 ¥0.50") leaves the choice between them to the
  // reader. Unless the row explains the pair (a discount column does), the entry is a guess.
  if (tableRowHasUnexplainedFigures(quote, modelName, { allowFamily })) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: 'the table row prints several figures for one column and does not say which applies'
    });
    return { value: null, rejected };
  }

  const condition = squash(entry?.condition ?? '');
  const conditionKey = condition.toLowerCase();
  // "Input (uncached)" is the model's ordinary input price: the word "uncached" contains
  // "cache", and a price under that heading is not a cache rate. The Korean wording is read
  // the same way ("캐시 미사용" is the ordinary input price).
  const mentionsCache = mentionsCacheCondition(condition);
  const direction = cacheDirection(condition);
  // The page's own columns, read from the row this quote carries.
  const columns = alignPriceColumns(quote, modelName, { allowFamily });

  // The numbers the entry states, and whether the quote states them.
  const stated = [];
  for (const field of PRICE_FIELDS) {
    const raw = entry?.[field];
    if (raw === undefined || raw === null) continue;
    const number = Number(raw);
    if (!Number.isFinite(number) || number < 0) continue;
    if (!numberSupportedByQuote(number, quote)) {
      rejected.push({
        field: `pricing.${field}`,
        value: String(number),
        quote,
        sourceUrl: found.sourceUrl,
        reason: 'pricing quote does not state this number'
      });
      continue;
    }
    stated.push({ field, number });
  }

  const shared = {
    quote,
    sourceUrl: found.sourceUrl,
    page: found.page,
    currency: entry?.currency,
    columns
  };

  if (columns.length > 0) {
    // THE PAGE'S COLUMNS HAVE THE LAST WORD. The row is a grid, and the grid says which number
    // sits under which heading. The extractor's numbers are cross-checks: a number the quote does
    // not state is a misreading, and a number the column contradicts is the column's number.
    const columnsByField = new Map();
    for (const column of columns) {
      const list = columnsByField.get(column.field) ?? [];
      list.push(column);
      columnsByField.set(column.field, list);
    }
    for (const item of stated) {
      const group = columnsByField.get(item.field) ?? [];
      const column = columnForRate(group, item.number, conditionKey);
      if (!column) {
        rejected.push({
          field: `pricing.${item.field}`,
          value: String(item.number),
          quote,
          sourceUrl: found.sourceUrl,
          reason: group.length > 1
            ? `the page prints ${group.length} "${item.field}" columns (${group.map((candidate) => candidate.label).join(', ')}) and the entry does not say which one it means`
            : `the page's columns do not state ${item.field}=${item.number} for this row`
        });
        continue;
      }
      if (column.value !== item.number) {
        rejected.push({
          field: `pricing.${item.field}`,
          value: String(item.number),
          quote,
          sourceUrl: found.sourceUrl,
          reason: `the page's "${column.label}" column states ${column.value}, not ${item.number}`
        });
      }
    }
    // The price group's heading: the page's own line above the table's header, which the quote
    // carries. It travels with a column label that the page prints under more than one group,
    // so a reader can tell which group's number they are looking at.
    const heading = found.heading && conditionInQuote(found.heading, quote)
      ? found.heading
      : quoteHeading(quote);
    return { value: null, rejected, heading, ...shared };
  }

  // The row cannot be read as a grid, so the extractor's own pairing stands — with the cache
  // rules applied to it.
  const hasInputOutput = entry?.inputPerMillion !== undefined || entry?.outputPerMillion !== undefined;
  const hasCacheRate = entry?.cacheReadPerMillion !== undefined || entry?.cacheWritePerMillion !== undefined;
  // A cache write or cache hit is a rate for a cache operation, not the model's input/output
  // price. Cross-wiring the two would publish "$10 per input token" for a model whose input is
  // $8 and whose 5-minute cache write is $10.
  if (mentionsCache && hasInputOutput) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: 'cache condition must use cacheReadPerMillion or cacheWritePerMillion, not input/output'
    });
    return { value: null, rejected };
  }
  if (!mentionsCache && hasCacheRate) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: 'a cache rate needs a cache condition; input/output pricing cannot carry it'
    });
    return { value: null, rejected };
  }
  const value = { sourceUrl: found.sourceUrl, quote };
  // A condition that names a kind of cache rate must use that kind. The page's own words say
  // which: "Cached input" is a read, "5m writes" is a write. When the extractor filed the
  // number under the wrong one, the condition — not the extractor's field name — is what the
  // page supports, so the rate is moved to the kind the page names.
  if (direction === 'read' && entry?.cacheWritePerMillion !== undefined) {
    value.cacheReadPerMillion = Number(entry.cacheWritePerMillion);
    rejected.push({
      field: 'pricing.cacheWritePerMillion',
      value: String(entry.cacheWritePerMillion),
      quote,
      sourceUrl: found.sourceUrl,
      reason: `"${entry.condition}" is a cache read rate; stored as cacheReadPerMillion`
    });
  }
  if (direction === 'write' && entry?.cacheReadPerMillion !== undefined) {
    value.cacheWritePerMillion = Number(entry.cacheReadPerMillion);
    rejected.push({
      field: 'pricing.cacheReadPerMillion',
      value: String(entry.cacheReadPerMillion),
      quote,
      sourceUrl: found.sourceUrl,
      reason: `"${entry.condition}" is a cache write rate; stored as cacheWritePerMillion`
    });
  }
  if (mentionsCache && direction === null && hasCacheRate) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: `"${entry.condition}" does not say whether it is a cache read or a cache write`
    });
    return { value: null, rejected };
  }
  // A condition is a claim too: every label it names must be in the quote that carries it.
  if (condition && !conditionInQuote(condition, quote)) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: 'condition label is not in the quote'
    });
    return { value: null, rejected };
  }
  for (const item of stated) {
    if (item.field === 'cacheReadPerMillion' && direction === 'write') continue;
    if (item.field === 'cacheWritePerMillion' && direction === 'read') continue;
    value[item.field] = item.number;
  }
  let count = 0;
  for (const field of PRICE_FIELDS) {
    if (value[field] === undefined) continue;
    count += 1;
  }
  if (count === 0) {
    rejected.push({
      field: 'pricing',
      quote,
      sourceUrl: found.sourceUrl,
      reason: 'pricing quote states no numeric price'
    });
    return { value: null, rejected };
  }
  if (condition) value.condition = String(entry.condition);
  const quotedForLabels = squash(quote).toLowerCase();
  if (entry?.currency && quotedForLabels.includes(squash(entry.currency).toLowerCase())) {
    value.currency = String(entry.currency);
  }
  return { value, rejected, heading: '', ...shared };
}

/**
 * Verify a vendor-direct price answer, one entry per published condition.
 *
 * The page's own columns have the last word. A rate the extractor skipped becomes its own entry
 * with the column's label as the condition; a rate the extractor filed under a price group that
 * does not say which kind of cache rate it is is filed under the column that does.
 */
function verifyVendorPricing({ candidate, pages, modelName, allowFamily = false }) {
  const rejected = [];
  const values = [];
  const entries = Array.isArray(candidate) ? candidate : [candidate];
  if (entries.length > MAX_VENDOR_ENTRIES) {
    rejected.push({
      field: 'pricing',
      reason: `${entries.length} conditions offered; only the first ${MAX_VENDOR_ENTRIES} were kept`
    });
  }

  // The entries are grouped by the passage they were read from: a table is one passage, and its
  // columns belong to it.
  const groups = new Map();
  for (const entry of vendorEntries(candidate)) {
    const result = verifyVendorPriceEntry({ entry, pages, modelName, allowFamily });
    rejected.push(...result.rejected);
    if (!result.quote) continue;
    const key = `${result.sourceUrl}|${result.quote}`;
    const group = groups.get(key) ?? {
      sourceUrl: result.sourceUrl,
      quote: result.quote,
      page: result.page,
      heading: '',
      currency: '',
      entries: []
    };
    if (!group.heading && result.heading) group.heading = result.heading;
    if (!group.currency && result.currency) group.currency = result.currency;
    if (result.value) group.entries.push(result.value);
    groups.set(key, group);
  }

  for (const group of groups.values()) {
    const columns = group.columns?.length ? group.columns : alignPriceColumns(group.quote, modelName, { allowFamily });
    if (columns.length === 0) {
      // The passage is not a grid, so the extractor's own reading stands.
      values.push(...group.entries);
      continue;
    }    const pageText = group.page?.text ?? '';
    const quoted = squash(group.quote).toLowerCase();
    const currency = group.currency && quoted.includes(squash(group.currency).toLowerCase())
      ? group.currency
      : '';
    // The price group's own entry: the input and output columns belong to the group, and the
    // cache columns are rates of their own — each under the column's own label.
    const groupEntry = { sourceUrl: group.sourceUrl, quote: group.quote };
    if (group.heading) groupEntry.condition = group.heading;
    if (currency) groupEntry.currency = currency;
    let groupFields = 0;
    for (const column of columns) {
      if (group.heading && (column.field === 'inputPerMillion' || column.field === 'outputPerMillion')) {
        groupEntry[column.field] = column.value;
        groupFields += 1;
        continue;
      }
      values.push({
        sourceUrl: group.sourceUrl,
        quote: group.quote,
        condition: columnCondition(column.label, pageText, group.heading),
        ...(currency ? { currency } : {}),
        [column.field]: column.value
      });
    }
    if (groupFields > 0) values.push(groupEntry);
  }

  // THE PAGE'S OWN TABLES, READ DIRECTLY. Two shapes cannot be handed over by the extractor
  // because they are not a list of prices: a table that prints the MODELS as columns (DeepSeek
  // prices every model side by side) and a cell that prints the list price beside the price on
  // sale (Ling). Both are read from the page's own lines here, with the page's own quote.
  for (const page of pages ?? []) {
    if (page.authority !== 'vendor' || !pageHasKind(page, 'pricing')) continue;
    const sourceUrl = String(page.url ?? '').replace(/\/+$/, '');
    if (!sourceUrl) continue;
    const direct = [
      ...transposedVendorPricing(page.text, modelName, { allowFamily }),
      ...discountVendorPricing(page.text, modelName, { allowFamily })
    ];
    for (const entry of direct) values.push({ ...entry, sourceUrl });
  }

  // Two entries that share a label and state different rates leave the reader no way to tell
  // them apart, so neither is published.
  const byLabel = new Map();
  for (const value of values) {
    const key = `${value.sourceUrl}|${squash(value.condition ?? '').toLowerCase()}`;
    byLabel.set(key, [...(byLabel.get(key) ?? []), value]);
  }
  const ambiguous = new Set();
  for (const group of byLabel.values()) {
    if (group.length < 2) continue;
    const rates = new Set(group.map((value) => pricePairs(value).join('|')));
    if (rates.size < 2) continue;
    for (const value of group) ambiguous.add(value);
    rejected.push({
      field: 'pricing',
      quote: group[0].quote,
      sourceUrl: group[0].sourceUrl,
      reason: `${group.length} entries share the label "${group[0].condition ?? ''}" and state different rates; the page does not say which is which`
    });
  }
  const kept = values.filter((value) => !ambiguous.has(value));

  const labelled = dropAmbiguousVendorEntries({
    values: dedupeVendorPrices(kept),
    label: 'condition',
    field: 'pricing',
    rejected
  });
  if (labelled.length > MAX_VENDOR_ENTRIES) {
    rejected.push({
      field: 'pricing',
      reason: `${labelled.length} price conditions verified; only the first ${MAX_VENDOR_ENTRIES} were kept`
    });
  }
  const capped = labelled.slice(0, MAX_VENDOR_ENTRIES);
  return { value: capped.length > 0 ? capped : null, rejected };
}

/** Provider pages from the app's own table, used for the vendor's rate-limit and pricing URLs. */
async function providerPagesFor(providerId) {
  if (!providerId) return {};
  const { PROVIDERS } = await import(
    pathToFileURL(join(ROOT, 'src', 'data', 'providersData.ts')).href
  );
  const provider = PROVIDERS.find((entry) => entry.id === providerId);
  return {
    providerId,
    rateLimitsUrl: provider?.rateLimitsUrl,
    officialPricingUrl: provider?.officialPricingUrl
  };
}

/**
 * The family names more than one catalogue model carries.
 *
 * Both the drafted intake rows and the hand-checked catalogue count: a quote that says only
 * "Claude" is about one of many Claude models, and a quote that says only "Beam" is about the
 * one Beam there is. The rule is computed from the whole catalogue, so both the writer and the
 * offline validator reach the same answer.
 */
export async function sharedFamiliesFor(intakeRows = []) {
  const names = intakeRows.map((row) => row?.model?.shortName ?? row?.model?.name ?? '');
  try {
    const { MODELS_DATA } = await import(
      pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href
    );
    for (const model of MODELS_DATA ?? []) names.push(model?.shortName ?? model?.name ?? '');
  } catch {
    // Without the curated list the intake names alone are used, which can only make the rule
    // more permissive — so a failure here is reported by the validator, not hidden.
  }
  return sharedFamilyTokens(names);
}

/** The public shape stored in the generated module. */
function sourceRecord(page, readAt) {
  return {
    url: page.url,
    authority: page.authority,
    title: page.title,
    readAt,
    kind: page.kind,
    ...(Array.isArray(page.kinds) && page.kinds.length > 1 ? { kinds: [...page.kinds] } : {}),
    pageHash: page.pageHash,
    pageChars: page.pageChars
  };
}

async function researchRow({ row, pageLimit, deadline, apiKey, sharedFamilies = new Set() }) {
  const registryId = row.registryId;
  const modelName = modelNameOf(row);
  // A publisher may write only the family's name ("Beam is a sparse MoE model") on a page that
  // is about this exact model. That is only safe when no other catalogue model carries the same
  // family name, so the shared families decide it.
  const allowFamily = familyAllowedFor(modelName, sharedFamilies);
  const profile = profileFor(registryId);
  const providerId = profile
    ? profile.vendorProviderId !== undefined ? profile.vendorProviderId : profile.providerId
    : null;
  const providerPages = await providerPagesFor(providerId);
  // The plan may be longer than the page budget: a candidate that cannot be read (a 404, a
  // client-rendered app shell) must not stop the candidates behind it from being tried. The
  // fetch loop below stops at the page budget; the plan does not.
  const requests = planSourceRequests({ registryId, profile, providerPages });
  const pages = [];
  const attempted = [];
  const failedPages = [];
  const readAt = new Date().toISOString().slice(0, 10);

  const tryFetch = async (request) => {
    if (pages.length >= pageLimit || Date.now() >= deadline) return false;
    const url = String(request.url);
    if (attempted.some((entry) => entry.url === url)) return false;
    const remaining = Math.max(5_000, Math.min(25_000, deadline - Date.now()));
    try {
      const page = await fetchPage(url, remaining);
      // A redirect is a new publisher. Authority and kind belong to the page actually read,
      // not to the URL that asked for it: llama.com redirecting to another host must not lend
      // that host the vendor's authority. The checker recomputes this offline, so a writer
      // that trusted the request would disagree with its own validator.
      const finalAuthority = sourceAuthorityForUrl(page.url, profile);
      // The page kind is recomputed for a redirect too — but when nothing redirected, the kind
      // the planner stated is the more precise one: a pricing page whose URL happens not to say
      // "pricing" is still the pricing page the vendor published.
      const sameUrl = page.url.replace(/\/+$/, '') === url.replace(/\/+$/, '');
      // A page may serve more than one role (KT's model page is both docs and pricing), so the
      // planner states every kind it asked for and the page carries them all. After a redirect
      // the page is a different publisher's page, so its kinds are read from its own URL.
      const kinds = sameUrl
        ? (Array.isArray(request.kinds) && request.kinds.length > 0
          ? request.kinds
          : [request.kind])
        : [sourceKindForUrl(page.url, profile)];
      pages.push({
        ...page,
        requestedUrl: url,
        kind: sameUrl ? request.kind : sourceKindForUrl(page.url, profile),
        kinds,
        authority: finalAuthority,
        modelSpecific: modelName
          ? page.title.toLowerCase().includes(modelName.toLowerCase())
          : false
      });
      attempted.push({ url, ok: true });
      return true;
    } catch (error) {
      const reason = String(error?.message ?? error);
      attempted.push({ url, ok: false, error: reason });
      // A page that could not be read is part of the record, not a console line: a reader has to
      // be able to see which of the publisher's pages were ruled out and why, and the next run
      // can tell a 404 from an app shell that will never render without a browser.
      failedPages.push({ url, error: reason });
      return false;
    }
  };

  for (const request of requests) {
    if (pages.length >= pageLimit || Date.now() >= deadline) break;
    await tryFetch(request);
  }

  // Search is the fallback, not the first move: a guessed official URL is stronger evidence than
  // a result that has to be classified. One query per model keeps DuckDuckGo from rate-limiting
  // the daily pass.
  if (profile && pages.length < 2 && Date.now() < deadline) {
    const query = `${profile.vendorName} ${modelName} official documentation`;
    try {
      const results = await searchDuckDuckGo(query, Math.min(20_000, Math.max(5_000, deadline - Date.now())));
      for (const result of filterSearchResults(results, profile, 2)) {
        if (pages.length >= pageLimit || Date.now() >= deadline) break;
        await tryFetch(result);
      }
    } catch {
      // A search outage is a gap, not a failed run.
    }
  }

  let extracted = null;
  let extractionError = null;
  if (pages.length > 0 && Date.now() < deadline) {
    try {
      extracted = await extract({ modelName, vendorName: profile?.vendorName, pages, apiKey, deadline });
      // A debugging aid, off by default: the extractor's raw answer, so a rejected candidate can
      // be traced to the sentence it came from without re-running the whole pass by hand.
      if (process.env.CATALOGUE_RESEARCH_DEBUG) {
        console.log(`  [debug] extractor ${extracted.model}: ${JSON.stringify(extracted.json)}`);
      }
    } catch (error) {
      extractionError = String(error?.message ?? error);
    }
  }

  const rejected = [];
  let facts = [];

  if (extracted?.json) {
    const candidates = (extracted.json.facts ?? [])
      .filter((candidate) => candidate && typeof candidate === 'object')
      .map((candidate) => ({ ...candidate, source: resolveSource(candidate, pages) }));
    const verified = verifyCandidates({ candidates, pages, row, modelName, allowFamily });
    facts = verified.facts;
    rejected.push(...verified.rejected);
  }

  // The page's own words are stronger evidence for its URL than an extractor guess. Add these
  // after the extracted facts so a real page title wins over a duplicate field candidate. The
  // pages are ranked, so the same page is chosen on every run: a page titled with the model's
  // name, then the publisher's own model card, then any page that names the model in its text.
  const officialCandidates = pages
    .map((page) => ({
      fact: officialDocFact(page, modelName, { allowFamily, slug: row?.registryId }),
      rank: officialDocRank(page, modelName, { allowFamily, slug: row?.registryId })
    }))
    .filter((entry) => entry.fact)
    .sort((a, b) => a.rank - b.rank);
  const official = officialCandidates[0]?.fact;
  if (official && !registryPublished(row, 'officialDocUrl')) facts.unshift(official);
  const huggingFace = pages.map((page) => huggingFaceFact(page)).find(Boolean);
  if (huggingFace && !registryPublished(row, 'huggingFaceId')
      && !facts.some((fact) => fact.field === 'huggingFaceId')) {
    facts.push(huggingFace);
  }

  // De-duplicate by field: a model page and a re-print of the same table must not produce two
  // facts for one field, and the first verified quote is the one kept.
  const byField = new Map();
  for (const fact of facts) if (!byField.has(fact.field)) byField.set(fact.field, fact);
  facts = [...byField.values()];

  let vendorRateLimits = null;
  let vendorPricing = null;
  if (extracted?.json?.vendorRateLimits) {
    const verified = verifyVendorRateLimits({
      candidate: extracted.json.vendorRateLimits,
      pages,
      modelName,
      allowFamily
    });
    vendorRateLimits = verified.value;
    rejected.push(...verified.rejected);
  }
  if (extracted?.json?.vendorPricing) {
    const verified = verifyVendorPricing({
      candidate: extracted.json.vendorPricing,
      pages,
      modelName,
      allowFamily
    });
    vendorPricing = verified.value;
    rejected.push(...verified.rejected);
  }

  const vendorFactCount = (vendorRateLimits?.length ?? 0) + (vendorPricing?.length ?? 0);
  const status = facts.length > 0 || vendorFactCount > 0
    ? 'researched'
    : pages.length === 0
      ? 'not-found'
      : extracted
        ? 'partial'
        : 'extraction-failed';

  const recordWithoutGaps = {
    registryId,
    familyKey: normaliseKey(registryId),
    modelId: row.model.id,
    name: row.model.name,
    researchedAt: readAt,
    status,
    sources: pages.map((page) => sourceRecord(page, readAt)),
    facts,
    gaps: [],
    ...(failedPages.length > 0 ? { failedPages } : {}),
    ...(vendorRateLimits ? { vendorRateLimits } : {}),
    ...(vendorPricing ? { vendorPricing } : {}),
    rejected,
    note: [
      pages.length > 0
        ? `Read ${pages.length} page(s): ${pages.map((page) => page.kind).join(', ')}.`
        : 'No fetchable official page was found; nothing is guessed.',
      failedPages.length > 0
        ? `${failedPages.length} page(s) could not be read: ${failedPages.map((page) => page.url).join(', ')}.`
        : '',
      extracted ? `Extractor: ${extracted.model}.` : extractionError ? `Extractor failed: ${extractionError}.` : '',
      `${facts.length} fact(s) verified, ${rejected.length} candidate(s) rejected.`
    ].filter(Boolean).join(' ')
  };
  recordWithoutGaps.gaps = researchGaps(row, recordWithoutGaps);
  return recordWithoutGaps;
}

function emptyResearch({ modelBudget, refreshDays, gapRetryDays, considered }) {
  return {
    scope:
      'Vendor pages read for the automatically drafted intake rows. A fact is kept only when its '
      + 'quote is a contiguous substring of a fetched page and the quote states the value. Vendor '
      + 'rate limits and prices are recorded as the vendor-direct API’s, never as the gateway '
      + 'listing’s. A field not present here is UNKNOWN, not zero and not unchanged.',
    generatedAt: new Date().toISOString(),
    modelBudget,
    refreshDays,
    gapRetryDays,
    considered,
    records: []
  };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const quiet = args.has('--quiet');
  const dryRun = args.has('--dry-run');
  const offline = args.has('--offline');
  const modelBudget = flag('max', DEFAULT_MODEL_BUDGET);
  const pageLimit = flag('pages', DEFAULT_PAGE_LIMIT);
  const budgetMs = flag('budget-ms', 300_000);
  const refreshDays = flag('refresh-days', DEFAULT_REFRESH_DAYS);
  const gapRetryDays = flag('gap-retry-days', DEFAULT_GAP_RETRY_DAYS);
  const today = new Date().toISOString().slice(0, 10);
  const explicitIds = (process.argv.find((arg) => arg.startsWith('--models=')) ?? '')
    .slice('--models='.length)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  const intake = await readModule(INTAKE, INTAKE_MARKER);
  if (!intake || !Array.isArray(intake.rows)) {
    console.error('research-catalogue-intake: no intake rows — run draft-catalogue-intake.mjs first');
    process.exitCode = 1;
    return;
  }
  const existing = await readModule(RESEARCH, RESEARCH_MARKER)
    ?? emptyResearch({ modelBudget, refreshDays, gapRetryDays, considered: intake.rows.length });

  const apiKey = process.env.GEMINI_API_KEY ?? '';
  const canUseNetwork = !offline && Boolean(apiKey);
  const deadline = Date.now() + budgetMs;

  // The refusals are stated, not silent. A dossier that looks researched because the run did
  // nothing is the failure mode this whole feature exists to avoid.
  if (!canUseNetwork) {
    if (!quiet) {
      console.log(offline
        ? 'research: offline — re-applying the records already on disk; no pages read'
        : 'research: GEMINI_API_KEY is not set — re-applying the records already on disk; no pages read');
    }
  }

  const candidates = canUseNetwork
    ? researchCandidates({
        rows: intake.rows,
        records: existing.records ?? [],
        today,
        refreshDays,
        gapRetryDays,
        maxModels: modelBudget,
        explicitIds
      })
    : [];

  const sharedFamilies = await sharedFamiliesFor(intake.rows);

  const refreshed = [];
  for (const row of candidates) {
    if (Date.now() >= deadline) {
      if (!quiet) console.log('research: budget exhausted — remaining models are left for the next run');
      break;
    }
    if (!quiet) console.log(`research: ${row.registryId} (${modelNameOf(row)})`);
    let record;
    try {
      record = await researchRow({ row, pageLimit, deadline, apiKey, sharedFamilies });
    } catch (error) {
      record = {
        registryId: row.registryId,
        familyKey: normaliseKey(row.registryId),
        modelId: row.model.id,
        name: row.model.name,
        researchedAt: today,
        status: 'partial',
        sources: [],
        facts: [],
        gaps: researchGaps(row, {}),
        rejected: [],
        note: `Research failed: ${String(error?.message ?? error)}`
      };
    }
    refreshed.push(record);
    if (!quiet) {
      console.log(`  ${record.status}: ${record.facts.length} fact(s), ${record.sources.length} source(s)`
        + `${record.vendorRateLimits ? ', vendor rate limits' : ''}${record.vendorPricing ? ', vendor pricing' : ''}`);
    }
    // Be a good guest on both the vendor and the search endpoint.
    await new Promise((resolveSleep) => setTimeout(resolveSleep, 750));
  }

  const records = mergeResearchRecords({
    existingRecords: existing.records ?? [],
    rows: intake.rows,
    refreshedRecords: refreshed
  });
  const research = {
    ...existing,
    generatedAt: existing.generatedAt ?? new Date().toISOString(),
    modelBudget,
    refreshDays,
    gapRetryDays,
    considered: intake.rows.length,
    records
  };
  if (stableResearchPart(existing) !== stableResearchPart(research)) {
    research.generatedAt = new Date().toISOString();
  }

  const enrichedRows = applyResearchToRows(intake.rows, research);
  const enrichedIntake = { ...intake, rows: enrichedRows };
  if (stablePart(intake) !== stablePart(enrichedIntake)) {
    enrichedIntake.generatedAt = new Date().toISOString();
  }
  const intakeChanged = stablePart(intake) !== stablePart(enrichedIntake);
  const researchChanged = stableResearchPart(existing) !== stableResearchPart(research);

  if (dryRun) {
    if (!quiet) {
      console.log(`research: would ${researchChanged ? 'write' : 'leave'} ${research.records.length} record(s)`
        + `; intake would ${intakeChanged ? 'gain': 'keep'} ${enrichedIntake.rows.length} row(s) with research applied`);
    }
    if (args.has('--json')) console.log(JSON.stringify(research, null, 2));
    return;
  }

  if (researchChanged) await writeFile(RESEARCH, renderResearchModule(research), 'utf8');
  if (intakeChanged) await writeFile(INTAKE, renderIntakeModule(enrichedIntake), 'utf8');

  if (!quiet) {
    console.log(`catalogue research — ${research.records.length} record(s), ${refreshed.length} refreshed`);
    console.log(`  sources:   ${research.records.reduce((sum, record) => sum + record.sources.length, 0)} fetched page(s)`);
    console.log(`  facts:     ${research.records.reduce((sum, record) => sum + record.facts.length, 0)} verified fact(s)`);
    console.log(`  files:     research ${researchChanged ? 'written' : 'unchanged'}; intake ${intakeChanged ? 'written' : 'unchanged'}`);
  }
  if (args.has('--json')) console.log(JSON.stringify(research, null, 2));
}

/**
 * The intake module, rendered with the same shape `draft-catalogue-intake.mjs` writes.
 *
 * Duplicated rather than imported because the renderer there owns the *drafting* file's header;
 * this one must not claim the rows were re-drafted when only their research was applied.
 */
function renderIntakeModule(intake) {
  return [
    '/**',
    ' * Catalogue intake — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/draft-catalogue-intake.mjs',
    ' *              node scripts/research-catalogue-intake.mjs',
    ' *',
    ' * Rows drafted from registry listings the curated catalogue does not cover. Every value cites',
    ' * the registry it was read from; verified vendor research fills only fields the registry left',
    ' * empty, and every fact carries the exact words it was read from in',
    ' * `catalogueIntakeResearch.ts`. This is a reading, not a decision.',
    ' */',
    "import type { CatalogueIntake } from '../types/catalogue';",
    '',
    'export const CATALOGUE_INTAKE: CatalogueIntake = '
      + JSON.stringify(intake, null, 2) + ';',
    ''
  ].join('\n');
}

main().catch((error) => {
  console.error(`research-catalogue-intake FAILED: ${error?.stack ?? error}`);
  process.exitCode = 1;
});
