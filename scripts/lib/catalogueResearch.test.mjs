import { describe, it, expect } from 'vitest';

import {
  DEFAULT_PAGE_LIMIT,
  DEFAULT_PLAN_LIMIT,
  INTRINSIC_FIELDS,
  alignLimitColumns,
  alignPriceColumns,
  applyResearchToRows,
  cacheDirection,
  completeVendorLimitEntry,
  completeVendorPricingEntries,
  conditionInQuote,
  conditionParts,
  dateSupportedByQuote,
  dedupeVendorPrices,
  discountOfferFromPage,
  discountPairAgrees,
  discountVendorPricing,
  expandQuoteSpan,
  familyAllowedFor,
  fieldPresent,
  filterSearchResults,
  findQuote,
  hasVendorEntries,
  hfIdSupportedByQuote,
  huggingFaceFact,
  isPublisherModelCard,
  isTransientFailure,
  labelOccurrences,
  limitFieldForLabel,
  mergeLimitColumns,
  mergePriceColumns,
  mergeResearchRecords,
  mentionsCacheCondition,
  modalitySupportedByQuote,
  modelNameCandidates,
  moneyAmountsInCell,
  normaliseModelName,
  normalisePageText,
  numberSupportedByQuote,
  officialDocFact,
  officialDocRank,
  pageHash,
  pageHasKind,
  parameterSupportedByQuote,
  parseLimitCell,
  parseMoneyCell,
  planSourceRequests,
  priceFieldForLabel,
  profileFor,
  quoteHeading,
  quoteLabelsField,
  quoteNamesModel,
  quoteMoneyValues,
  researchCandidates,
  researchGaps,
  sectionQuoteFor,
  sharedFamilyTokens,
  sourceAuthorityForUrl,
  stripVariantSuffix,
  tableQuoteFromPage,
  tableRowHasUnexplainedFigures,
  tokenCountSupportedByQuote,
  transposedTableFromPage,
  transposedVendorPricing,
  verifyCandidates
} from './catalogueResearch.mjs';
import { buildRow } from './catalogueIntake.mjs';

const TODAY = '2026-11-12';

function reading(overrides = {}) {
  return {
    at: TODAY,
    source: 'openrouter',
    name: 'Google: Gemini 4 Carbon',
    context: 1048576,
    maxOutput: 943718,
    input: 2,
    output: 10,
    cacheRead: null,
    modality: 'text+image+file+audio+video->text',
    knowledgeCutoff: null,
    huggingFaceId: null,
    moderated: false,
    released: '2026-11-10',
    expires: null,
    reasoning: true,
    description: 'A frontier model.',
    ...overrides
  };
}

function row(overrides = {}) {
  return buildRow('google/gemini-4-carbon', reading(overrides), TODAY);
}

const PAGE_TEXT = normalisePageText(`
  Gemini 4 Carbon - Gemini API | Google AI Studio

  Gemini 4 Carbon (gemini-4-carbon) is our most capable reasoning model.
  Supported data types
  Inputs Text, Image, Video, Audio and PDF files
  Outputs Text
  Context window 1,048,576 tokens
  Maximum output 65,536 tokens
  Published 10 November 2026
  Knowledge cutoff June 2026
  Parameters 120B total (12B active)
`);

function page(overrides = {}) {
  return {
    url: 'https://aistudio.google.com/docs/models/gemini-4-carbon',
    title: 'Gemini 4 Carbon - Gemini API | Google AI Studio',
    text: PAGE_TEXT,
    authority: 'vendor',
    kind: 'docs',
    modelSpecific: true,
    ...overrides
  };
}

function fact(overrides = {}) {
  return {
    field: 'parameterSize',
    value: '120B total (12B active)',
    quote: 'Parameters 120B total (12B active)',
    sourceUrl: page().url,
    ...overrides
  };
}

function record(overrides = {}) {
  return {
    registryId: 'google/gemini-4-carbon',
    familyKey: 'gemini4carbon',
    modelId: 'or-google__gemini-4-carbon',
    name: 'Google: Gemini 4 Carbon',
    researchedAt: TODAY,
    status: 'researched',
    sources: [
      {
        url: page().url,
        authority: 'vendor',
        title: page().title,
        readAt: TODAY,
        kind: 'docs',
        pageHash: pageHash(PAGE_TEXT),
        pageChars: PAGE_TEXT.length
      }
    ],
    facts: [fact()],
    gaps: [],
    rejected: [],
    ...overrides
  };
}

describe('page text and quote matching', () => {
  it('normalises whitespace but keeps the words', () => {
    expect(normalisePageText('  a\t\tb\r\n\r\n\r\nc  ')).toBe('a b\n\nc');
  });

  it('accepts a contiguous quote, including across collapsed whitespace', () => {
    const found = findQuote('Inputs Text, Image,   Video, Audio and PDF files', PAGE_TEXT);
    expect(found?.quote).toContain('Inputs Text, Image, Video, Audio and PDF files');
  });

  it('returns the page casing, not the extractor casing', () => {
    const found = findQuote('inputs text, image, video, audio and pdf files', PAGE_TEXT);
    expect(found?.quote.startsWith('Inputs')).toBe(true);
  });

  it('rebuilds an abbreviated table quote from its real opening and closing words', () => {
    const table = normalisePageText(`
      | Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes |
      | Claude Example 5.2 | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok |
    `);
    const abbreviated = 'Model | Base tokens | Claude Example 5.2 | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok';
    expect(findQuote(abbreviated, table)).toBeNull();
    const expanded = findQuote(abbreviated, table, { expand: true, modelName: 'Claude Example 5.2' });
    expect(expanded.quote).toContain('Prompt caching');
    expect(expanded.quote).toContain('$10 / MTok');
    expect(expanded.quote).toContain('$16 / MTok');
    expect(expanded.quote.length).toBeLessThanOrEqual(600);
  });

  it('refuses a paraphrase and a quote that is too short', () => {
    expect(findQuote('Inputs can include images and video', PAGE_TEXT)).toBeNull();
    expect(findQuote('Inputs Text', PAGE_TEXT)).toBeNull();
  });
});

describe('value support is checked against the quote, not the extractor', () => {
  it('accepts exact token counts and the standard K/M conversion', () => {
    expect(tokenCountSupportedByQuote(1048576, 'Context window 1,048,576 tokens')).toBe(true);
    expect(tokenCountSupportedByQuote(1048576, 'a context window of 1M tokens')).toBe(true);
    expect(tokenCountSupportedByQuote(131072, 'a 128K window')).toBe(true);
    expect(tokenCountSupportedByQuote(65536, 'Maximum output 64K')).toBe(true);
  });

  it('refuses a number the quote does not contain', () => {
    expect(tokenCountSupportedByQuote(200000, 'a 128K window')).toBe(false);
    expect(tokenCountSupportedByQuote(1048576, 'a 2M window')).toBe(false);
  });

  it('requires a stated month and year for a cutoff', () => {
    expect(dateSupportedByQuote('2026-06', 'Knowledge cutoff June 2026')).toBe(true);
    expect(dateSupportedByQuote('2026-06', 'Knowledge cutoff Jun 2026')).toBe(true);
    expect(dateSupportedByQuote('2026-11-09', 'Released November 9, 2026')).toBe(true);
    expect(dateSupportedByQuote('2025-06', 'Knowledge cutoff June 2026')).toBe(false);
    expect(dateSupportedByQuote('2026-07', 'Knowledge cutoff June 2026')).toBe(false);
  });

  it('requires every modality to be named', () => {
    const quote = 'Inputs Text, Image, Video, Audio and PDF files. Outputs Text.';
    expect(modalitySupportedByQuote('text+image+video+audio+file->text', quote)).toBe(true);
    expect(modalitySupportedByQuote('text+image+video+audio->text', quote)).toBe(true);
    expect(modalitySupportedByQuote('text+image+video+audio+video->text', quote)).toBe(true);
    expect(modalitySupportedByQuote('text+image->text', quote)).toBe(true);
    expect(modalitySupportedByQuote('text+image+speech->text', quote)).toBe(false);
  });

  it('requires each parameter figure, not just one of them', () => {
    expect(parameterSupportedByQuote('120B total (12B active)', 'Parameters: 120B total (12B active)')).toBe(true);
    expect(parameterSupportedByQuote('120B total (12B active)', 'Parameters: 120B total')).toBe(false);
    expect(parameterSupportedByQuote('7B', 'a 70B model')).toBe(false);
    expect(parameterSupportedByQuote('MoE', 'a mixture of experts')).toBe(false);
  });

  it('requires the Hugging Face repository id itself', () => {
    expect(hfIdSupportedByQuote('meta-llama/Llama-3.3-70B-Instruct', 'Model card: meta-llama/Llama-3.3-70B-Instruct')).toBe(true);
    expect(hfIdSupportedByQuote('meta-llama/Llama-3.3-70B-Instruct', 'meta-llama/Llama-3-70B')).toBe(false);
  });

  it('checks vendor numbers with the same exactness', () => {
    expect(numberSupportedByQuote(4000, '4,000 RPM')).toBe(true);
    expect(numberSupportedByQuote(500000, '500,000 input tokens per minute')).toBe(true);
    expect(numberSupportedByQuote(10000, '4,000 RPM')).toBe(false);
  });
});

describe('a publisher may write the labels in its own language', () => {
  // KT's own model page writes "컨텍스트 길이" (context length), "파라미터" (parameters),
  // "출시일" (release date), "입력" / "출력" (input / output), "캐시 읽기" (cache read) and
  // "캐시 쓰기" (cache write).
  it('reads the context length and the release date', () => {
    expect(quoteLabelsField('contextWindow', '컨텍스트 길이261,795')).toBe(true);
    expect(quoteLabelsField('releaseDate', '출시일2026-10-29')).toBe(true);
    expect(quoteLabelsField('parameterSize', '총 120B(활성 12B) 파라미터의 MoE 추론 모델입니다')).toBe(true);
    expect(quoteLabelsField('modality', '입력: text. 출력: text.')).toBe(true);
    // A field's own label is still required: a number under someone else's heading is refused.
    expect(quoteLabelsField('knowledgeCutoff', '출시일2026-10-29')).toBe(false);
  });

  it('accepts a date the publisher wrote in ISO form', () => {
    expect(dateSupportedByQuote('2026-10-29', '출시일2026-10-29')).toBe(true);
    expect(dateSupportedByQuote('2026-10', '출시일2026-10-29')).toBe(true);
    expect(dateSupportedByQuote('2026-11-09', '출시일2026-10-29')).toBe(false);
    // The month-name rule still holds for an English date.
    expect(dateSupportedByQuote('2026-10', 'Released October 2026')).toBe(true);
  });

  it('tells a cache read from a cache write in Korean', () => {
    expect(cacheDirection('캐시 읽기/1M')).toBe('read');
    expect(cacheDirection('캐시 쓰기/1M')).toBe('write');
    expect(cacheDirection('캐시 미사용')).toBeNull();
    expect(mentionsCacheCondition('캐시 읽기/1M')).toBe(true);
    expect(mentionsCacheCondition('캐시 미사용')).toBe(false);
    expect(mentionsCacheCondition('입력 단가 /1M')).toBe(false);
  });

  it('reads the Korean price columns', () => {
    expect(priceFieldForLabel('입력 단가 /1M')).toBe('inputPerMillion');
    expect(priceFieldForLabel('출력 단가 /1M')).toBe('outputPerMillion');
    expect(priceFieldForLabel('캐시 읽기/1M')).toBe('cacheReadPerMillion');
    expect(priceFieldForLabel('캐시 쓰기/1M')).toBe('cacheWritePerMillion');
    // A column it does not understand is left alone rather than half-read.
    expect(priceFieldForLabel('할인율')).toBeNull();
  });

  it('accepts the parameters and the modalities the page states', () => {
    expect(parameterSupportedByQuote('120B total (12B active)', '총 120B(활성 12B) 파라미터의 MoE 추론 모델입니다')).toBe(true);
    expect(parameterSupportedByQuote('120B total (12B active)', '총 120B(활성 12B) 파라미터')).toBe(true);
    // A figure the quote does not state is refused, whichever language the page is written in.
    expect(parameterSupportedByQuote('120B total (12B active)', '총 120B 파라미터')).toBe(false);
    expect(parameterSupportedByQuote('70B', '총 120B(활성 12B) 파라미터')).toBe(false);
    expect(modalitySupportedByQuote('text->text', 'Modalities입력: text. 출력: text.')).toBe(true);
  });
});

describe('authority and source planning', () => {
  it('treats the vendor domain as vendor and everything else as secondary', () => {
    const google = profileFor('google/gemini-4-carbon');
    expect(sourceAuthorityForUrl('https://aistudio.google.com/docs/models/gemini-4-carbon', google)).toBe('vendor');
    expect(sourceAuthorityForUrl('https://example.com/gemini', google)).toBe('secondary');
    expect(sourceAuthorityForUrl('https://deepmind.google/models/model-cards/gemini-4-carbon/', google)).toBe('vendor');
    // Meta's developer site is the publisher's own; llama.com redirects there for some models.
    const meta = profileFor('meta/muse-ember');
    expect(sourceAuthorityForUrl('https://dev.meta.ai/models/muse-ember', meta)).toBe('vendor');
    expect(sourceAuthorityForUrl('https://muse-ember.example/models/muse-ember', meta)).toBe('secondary');
  });

  it('only trusts a Hugging Face card under the publisher’s own namespace', () => {
    const meta = profileFor('meta-llama/llama-4');
    const mistral = profileFor('mistralai/mistral-large');
    expect(sourceAuthorityForUrl('https://huggingface.co/meta-llama/Llama-4', meta)).toBe('vendor');
    expect(sourceAuthorityForUrl('https://huggingface.co/random/Llama-4', meta)).toBe('secondary');
    expect(sourceAuthorityForUrl('https://huggingface.co/mistralai/Mistral-Large', mistral)).toBe('vendor');
  });

  it('has no guessed domain for a vendor it does not know', () => {
    expect(profileFor('nobody/new-model')).toBeNull();
    expect(planSourceRequests({ registryId: 'nobody/new-model', profile: null })).toEqual([]);
  });

  it('plans every model page before the vendor rate and price pages', () => {
    const anthropic = profileFor('anthropic/claude-fable-5.2');
    const requests = planSourceRequests({
      registryId: 'anthropic/claude-fable-5.2',
      profile: anthropic,
      providerPages: {
        providerId: 'anthropic',
        rateLimitsUrl: 'https://docs.claude.com/en/api/rate-limits',
        officialPricingUrl: 'https://docs.claude.com/en/about-claude/pricing'
      }
    });
    const kindIndex = (kind) => requests.findIndex((request) => request.kind === kind);
    expect(requests[0].url).toContain('platform.claude.com/docs/en/models/fable-5-2/overview');
    expect(kindIndex('docs')).toBe(0);
    expect(kindIndex('rate-limits')).toBeGreaterThan(kindIndex('docs'));
    expect(kindIndex('pricing')).toBeGreaterThan(kindIndex('rate-limits'));
  });

  it('plans past the page budget, so a page that cannot be read hides nothing', () => {
    // The page budget is 3, but the plan is longer: a 404 or a client-rendered app shell must not
    // consume the budget before the pages behind it are even tried.
    const google = profileFor('google/gemini-omni-1.2-flash');
    expect(DEFAULT_PAGE_LIMIT).toBeLessThan(DEFAULT_PLAN_LIMIT);
    const requests = planSourceRequests({
      registryId: 'google/gemini-omni-1.2-flash',
      profile: google,
      providerPages: {
        providerId: 'google',
        rateLimitsUrl: 'https://aistudio.google.com/docs/rate-limits',
        officialPricingUrl: 'https://aistudio.google.com/docs/pricing'
      }
    });
    expect(requests.length).toBeGreaterThan(DEFAULT_PAGE_LIMIT);
    // Both spellings of the DeepMind card are planned: the dotted slug 404s, the dashed one works.
    expect(requests.some((request) => request.url === 'https://deepmind.google/models/model-cards/gemini-omni-1-2-flash')).toBe(true);
  });

  it('puts the vendor’s generic pages last', () => {
    const mistral = profileFor('mistralai/mistral-large-4-0');
    const requests = planSourceRequests({ registryId: 'mistralai/mistral-large-4-0', profile: mistral });
    expect(requests[0].url).toBe('https://docs.mistral.ai/models/mistral-large-4-0');
    const fallback = requests.findIndex((request) => request.url.includes('models_overview'));
    expect(fallback).toBeGreaterThan(0);
    expect(requests[fallback].kind).toBe('docs');
  });

  it('builds the publisher’s own model-page URL from the registry slug', () => {
    const kimi = profileFor('moonshotai/kimi-k3.1-pro');
    expect(planSourceRequests({ registryId: 'moonshotai/kimi-k3.1-pro', profile: kimi })[0].url)
      .toBe('https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart');
    const liquid = profileFor('liquid/lfm-2.5-24b-a2b');
    const liquidPlan = planSourceRequests({ registryId: 'liquid/lfm-2.5-24b-a2b', profile: liquid });
    expect(liquidPlan.slice(0, 2).map((request) => request.url)).toEqual([
      'https://docs.liquid.ai/lfm/models/lfm2.5-24b-a2b',
      'https://docs.liquid.ai/lfm/models/lfm25-24b-a2b'
    ]);
    // The publisher's Hugging Face repository is not always the registry slug.
    expect(liquidPlan.find((request) => request.kind === 'hugging-face').url)
      .toBe('https://huggingface.co/liquidai/LFM2.5-24B-A2B');
  });

  it('never lends a gateway rate page to a publisher', () => {
    const meta = profileFor('meta-llama/llama-4');
    const requests = planSourceRequests({
      registryId: 'meta-llama/llama-4',
      profile: meta,
      providerPages: {
        providerId: 'openrouter',
        rateLimitsUrl: 'https://openrouter.ai/docs/api-reference/limits',
        officialPricingUrl: 'https://openrouter.ai/pricing'
      }
    });
    expect(requests.some((request) => request.url.includes('openrouter.ai'))).toBe(false);
  });

  it('fetches a page that serves two roles once, and records both kinds', () => {
    // KT's own model page publishes the model's parameters AND its prices.
    const kt = profileFor('kt/midm-k-3.0-pro');
    const requests = planSourceRequests({ registryId: 'kt/midm-k-3.0-pro', profile: kt, limit: 5 });
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro');
    expect(requests[0].kind).toBe('docs');
    expect(requests[0].kinds).toEqual(['docs', 'pricing']);
    expect(requests[0].authority).toBe('vendor');
  });

  it('reads a page that carries several kinds', () => {
    const page = { kind: 'docs', kinds: ['docs', 'pricing'] };
    expect(pageHasKind(page, 'docs')).toBe(true);
    expect(pageHasKind(page, 'pricing')).toBe(true);
    expect(pageHasKind(page, 'rate-limits')).toBe(false);
    // A page with one kind behaves exactly as before.
    expect(pageHasKind({ kind: 'pricing' }, 'pricing')).toBe(true);
    expect(pageHasKind({ kind: 'pricing' }, 'docs')).toBe(false);
    expect(pageHasKind(null, 'docs')).toBe(false);
  });

  it('keeps only vendor results, or Hugging Face for a quote-only reading', () => {
    const google = profileFor('google/gemini-4-carbon');
    const kept = filterSearchResults([
      { url: 'https://aistudio.google.com/docs/models/gemini-4-carbon', title: 'Gemini 4 Carbon' },
      { url: 'https://randomblog.example/gemini-4-carbon', title: 'A blog' },
      { url: 'https://huggingface.co/google/gemini-4-carbon', title: 'Gemini 4 Carbon' }
    ], google, 2);
    expect(kept.map((result) => result.url)).toEqual([
      'https://aistudio.google.com/docs/models/gemini-4-carbon',
      'https://huggingface.co/google/gemini-4-carbon'
    ]);
    expect(kept[1].authority).toBe('vendor');
  });
});

describe('verifyCandidates — the extractor does not get the last word', () => {
  it('accepts a candidate whose quote and value are both on the page', () => {
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'maxOutputTokens',
        value: 65536,
        quote: 'Maximum output 65,536 tokens',
        source: page().url
      }],
      pages: [page()],
      row: row({ maxOutput: null }),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toHaveLength(1);
    expect(facts[0].value).toBe(65536);
    expect(facts[0].quote).toBe('Maximum output 65,536 tokens');
    expect(rejected).toEqual([]);
  });

  it('rejects a quote that was paraphrased, even when the value is right', () => {
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'maxOutputTokens',
        value: 65536,
        quote: 'The model can produce up to 65,536 tokens',
        source: page().url
      }],
      pages: [page()],
      row: row({ maxOutput: null }),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].reason).toMatch(/not a contiguous substring/);
  });

  it('rejects a value the quote does not state', () => {
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'maxOutputTokens',
        value: 943718,
        quote: 'Maximum output 65,536 tokens',
        source: page().url
      }],
      pages: [page()],
      row: row({ maxOutput: null }),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].reason).toMatch(/does not state the value/);
  });

  it('refuses to overwrite a registry reading', () => {
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'contextWindow',
        value: 1048576,
        quote: 'Context window 1,048,576 tokens',
        source: page().url
      }],
      pages: [page()],
      row: row(),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].reason).toMatch(/already states/);
  });

  it('refuses a secondary source', () => {
    const secondary = page({ url: 'https://example.com/gemini', authority: 'secondary' });
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'maxOutputTokens',
        value: 65536,
        quote: 'Maximum output 65,536 tokens',
        source: secondary.url
      }],
      pages: [secondary],
      row: row({ maxOutput: null }),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].reason).toMatch(/not the vendor/);
  });

  it('refuses a generic table quote that does not name the model', () => {
    const generic = page({ title: 'Models overview', modelSpecific: false });
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'maxOutputTokens',
        value: 65536,
        quote: 'Maximum output 65,536 tokens',
        source: generic.url
      }],
      pages: [generic],
      row: row({ maxOutput: null }),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].reason).toMatch(/does not name this model/);
  });

  it('never accepts officialDocUrl from the extractor', () => {
    const { facts, rejected } = verifyCandidates({
      candidates: [{
        field: 'officialDocUrl',
        value: 'https://invented.example/model',
        quote: 'Gemini 4 Carbon is our most capable reasoning model.',
        source: page().url
      }],
      pages: [page()],
      row: row(),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].reason).toMatch(/derived from fetched pages/);
  });

  it('gives an unlabelled candidate an auditable rejection label', () => {
    // The extractor sometimes emits a fact it cannot name. It is not a fact, but the rejection
    // still has to say which field it was offered for, or the dossier validator rejects the
    // record as malformed and the daily pass fails over a guess that was already discarded.
    const { facts, rejected } = verifyCandidates({
      candidates: [{ field: '', value: 'something', quote: 'A sentence long enough to be a quote', source: page().url }],
      pages: [page()],
      row: row(),
      modelName: 'Gemini 4 Carbon'
    });
    expect(facts).toEqual([]);
    expect(rejected[0].field).toBe('unknown');
    expect(rejected[0].reason).toMatch(/unknown <-/);
  });
});

describe('official docs and Hugging Face facts come from fetched URLs', () => {
  it('accepts a page title that names the model and rejects a generic one', () => {
    const good = officialDocFact(page(), 'Gemini 4 Carbon');
    expect(good?.value).toBe(page().url);
    expect(good?.quote).toContain('Gemini 4 Carbon');
    // A generic title is refused when the page's own text does not name the model either.
    const generic = page({
      title: 'Gemini API | Google AI Studio',
      text: 'Gemini API | Google AI Studio\n\nA list of models.'
    });
    expect(officialDocFact(generic, 'Gemini 4 Carbon')).toBeNull();
  });

  it('accepts a Hugging Face card under the vendor org and records its id', () => {
    const card = page({
      url: 'https://huggingface.co/google/gemini-4-carbon',
      title: 'google/gemini-4-carbon · Hugging Face',
      text: normalisePageText('google/gemini-4-carbon · Hugging Face — model card. Gemini 4 Carbon weights.'),
      kind: 'hugging-face'
    });
    const fact = huggingFaceFact(card);
    expect(fact?.value).toBe('google/gemini-4-carbon');
    expect(huggingFaceFact(page({ kind: 'docs' }))).toBeNull();
  });
});

describe('applying research to a row', () => {
  it('fills only absent, model-intrinsic fields and cites each fact', () => {
    const intake = row({ maxOutput: null, knowledgeCutoff: null });
    const research = {
      records: [record({
        facts: [
          fact({ field: 'parameterSize', value: '120B', quote: 'Parameters 120B total' }),
          fact({ field: 'knowledgeCutoff', value: '2026-06', quote: 'Knowledge cutoff June 2026' })
        ]
      })]
    };
    const [enriched] = applyResearchToRows([intake], research);
    expect(enriched.model.parameterSize).toBe('120B');
    expect(enriched.model.knowledgeCutoff).toBe('2026-06');
    expect(enriched.missing).not.toContain('parameterSize');
    expect(enriched.missing).not.toContain('knowledgeCutoff');
    // Registry facts stay exactly as read; research does not overwrite them.
    expect(enriched.model.contextWindow).toBe(1048576);
    expect(enriched.model.maxOutputTokens).toBeUndefined();
    expect(enriched.model.provenance?.parameterSize?.authority).toBe('vendor');
    expect(enriched.model.provenance?.parameterSize?.url).toBe(page().url);
    expect(enriched.model.provenance?.knowledgeCutoff?.readAt).toBe(TODAY);
  });

  it('applies officialDocUrl without a circular provenance entry', () => {
    const intake = row();
    const [enriched] = applyResearchToRows([intake], {
      records: [record({
        facts: [
          fact({
            field: 'officialDocUrl',
            value: page().url,
            quote: page().title,
            sourceUrl: page().url
          })
        ]
      })]
    });
    expect(enriched.model.officialDocUrl).toBe(page().url);
    expect(enriched.model.provenance?.officialDocUrl).toBeUndefined();
  });

  it('keeps a research-written fact applicable on the next pass', () => {
    // The rule is "the registry published nothing for this field", not "the row says nothing".
    // Reading the row would make the second pass treat its own earlier work as a registry value
    // and throw away the citation that produced it.
    const intake = row();
    const [enriched] = applyResearchToRows([intake], {
      records: [record({ facts: [fact({ field: 'parameterSize', value: '120B', quote: 'Parameters 120B total' })] })]
    });
    expect(enriched.model.parameterSize).toBe('120B');
    const again = verifyCandidates({
      candidates: [{
        field: 'parameterSize',
        value: '120B',
        quote: 'Parameters 120B total',
        source: page().url
      }],
      pages: [page()],
      row: enriched,
      modelName: 'Gemini 4 Carbon'
    });
    expect(again.facts).toHaveLength(1);
    expect(again.rejected).toEqual([]);
  });

  it('never copies vendor rate limits or prices onto the gateway row', () => {
    const intake = row();
    const research = {
      records: [record({
        // One entry per published tier/condition. A vendor that publishes Start/Build/Scale
        // gets three entries; collapsing them into one number would invent a limit.
        vendorRateLimits: [
          {
            tier: 'Start',
            rpm: 4000,
            inputTpm: 500000,
            outputTpm: 100000,
            quote: 'Gemini 4 Carbon 4,000 500,000 100,000',
            sourceUrl: 'https://ai.google.dev/gemini-api/docs/rate-limits'
          },
          {
            tier: 'Build',
            rpm: 10000,
            inputTpm: 1500000,
            outputTpm: 300000,
            quote: 'Gemini 4 Carbon 10,000 1,500,000 300,000',
            sourceUrl: 'https://ai.google.dev/gemini-api/docs/rate-limits'
          }
        ],
        vendorPricing: [{
          inputPerMillion: 1.25,
          outputPerMillion: 10,
          quote: 'Gemini 4 Carbon $1.25 $10.00',
          sourceUrl: 'https://ai.google.dev/pricing'
        }]
      })]
    };
    const [enriched] = applyResearchToRows([intake], research);
    expect(enriched.model.rateLimits).toEqual({});
    expect(enriched.model.pricing.priceSource).toBe('gateway');
    expect(enriched.model.pricing.source?.url).toBe('https://openrouter.ai/api/v1/models');
    expect(enriched.model.pricing.inputPerMillion).toBe(2);
  });

  it('survives a row id whose family key matches but whose registry variant changed', () => {
    const free = buildRow('google/gemini-4-carbon:free', reading({ input: 0, output: 0 }), TODAY);
    const research = { records: [record({ registryId: 'google/gemini-4-carbon', modelId: 'or-google__gemini-4-carbon' })] };
    const [enriched] = applyResearchToRows([free], research);
    expect(enriched.registryId).toBe('google/gemini-4-carbon:free');
    expect(enriched.model.parameterSize).toBe('120B total (12B active)');
  });
});

describe('record lifetime and candidate selection', () => {
  it('drops research when its row is no longer in the intake', () => {
    const kept = mergeResearchRecords({ existingRecords: [record()], rows: [row()], refreshedRecords: [] });
    expect(kept).toHaveLength(1);
    const dropped = mergeResearchRecords({ existingRecords: [record()], rows: [], refreshedRecords: [] });
    expect(dropped).toEqual([]);
  });

  it('adopts the current row id after a variant swap', () => {
    const current = buildRow('google/gemini-4-carbon:free', reading({ input: 0, output: 0 }), TODAY);
    const [updated] = mergeResearchRecords({
      existingRecords: [record()],
      rows: [current],
      refreshedRecords: []
    });
    expect(updated.registryId).toBe('google/gemini-4-carbon:free');
    expect(updated.modelId).toBe('or-google__gemini-4-carbon');
    expect(updated.familyKey).toBe('gemini4carbon');
  });

  it('keeps an earlier verified fact that a later reading did not reproduce', () => {
    const old = record({
      facts: [
        fact(),
        fact({
          field: 'knowledgeCutoff',
          value: '2026-06',
          quote: 'Knowledge cutoff June 2026'
        })
      ]
    });
    const fresh = record({
      researchedAt: '2026-11-13',
      facts: [fact()],
      sources: old.sources
    });
    const [merged] = mergeResearchRecords({
      existingRecords: [old],
      rows: [row()],
      refreshedRecords: [fresh]
    });
    expect(merged.facts.map((entry) => entry.field)).toEqual(['parameterSize', 'knowledgeCutoff']);
    expect(merged.facts.find((entry) => entry.field === 'knowledgeCutoff')?.value).toBe('2026-06');
    expect(merged.gaps).not.toContain('knowledgeCutoff');
    expect(merged.researchedAt).toBe('2026-11-13');
    expect(merged.status).toBe('researched');
  });

  it('does not let a failed refresh erase a researched record or move its clock', () => {
    const old = record();
    const failed = record({
      researchedAt: '2026-11-13',
      status: 'not-found',
      sources: [],
      facts: [],
      rejected: []
    });
    const [merged] = mergeResearchRecords({
      existingRecords: [old],
      rows: [row()],
      refreshedRecords: [failed]
    });
    expect(merged.status).toBe('researched');
    expect(merged.facts).toHaveLength(1);
    expect(merged.sources).toHaveLength(1);
    expect(merged.researchedAt).toBe(TODAY);
    expect(merged.note).toContain('Earlier verified evidence');
  });

  it('lets a re-verified fact replace the earlier value', () => {
    const old = record();
    const fresh = record({
      researchedAt: '2026-11-13',
      facts: [fact({ value: '130B total (13B active)', quote: 'Parameters 130B total (13B active)' })]
    });
    const [merged] = mergeResearchRecords({
      existingRecords: [old],
      rows: [row()],
      refreshedRecords: [fresh]
    });
    expect(merged.facts.find((entry) => entry.field === 'parameterSize')?.value)
      .toBe('130B total (13B active)');
  });

  it('merges vendor tiers and price conditions instead of dropping unseen ones', () => {
    const source = page().url;
    const old = record({
      vendorRateLimits: [
        { tier: 'Start', rpm: 4000, quote: 'Start tier Gemini 4 Carbon 4,000', sourceUrl: source },
        { tier: 'Scale', rpm: 13000, quote: 'Scale tier Gemini 4 Carbon 13,000', sourceUrl: source }
      ],
      vendorPricing: [
        { condition: 'Base tokens', inputPerMillion: 8, outputPerMillion: 40, quote: 'Base tokens Gemini 4 Carbon $8 $40', sourceUrl: source },
        { condition: 'Cache read', cacheReadPerMillion: 0.2, quote: 'Cache read Gemini 4 Carbon $0.20', sourceUrl: source }
      ]
    });
    const fresh = record({
      vendorRateLimits: [
        { tier: 'Start', rpm: 4500, quote: 'Start tier Gemini 4 Carbon 4,500', sourceUrl: source }
      ],
      vendorPricing: [
        { condition: 'Base tokens', inputPerMillion: 9, outputPerMillion: 45, quote: 'Base tokens Gemini 4 Carbon $9 $45', sourceUrl: source }
      ]
    });
    const [merged] = mergeResearchRecords({
      existingRecords: [old],
      rows: [row()],
      refreshedRecords: [fresh]
    });
    expect(merged.vendorRateLimits.map((entry) => entry.tier)).toEqual(['Start', 'Scale']);
    expect(merged.vendorRateLimits.find((entry) => entry.tier === 'Start')?.rpm).toBe(4500);
    expect(merged.vendorPricing.map((entry) => entry.condition)).toEqual(['Base tokens', 'Cache read']);
    expect(merged.vendorPricing.find((entry) => entry.condition === 'Base tokens')?.inputPerMillion).toBe(9);
  });

  it('refreshes only missing or stale records, within the run budget', () => {
    const rows = [
      row(),
      buildRow('anthropic/claude-fable-5.2', reading({ name: 'Anthropic: Claude Fable 5.2' }), TODAY),
      buildRow('openai/gpt-6.1-terra', reading({ name: 'OpenAI: GPT-6.1 Terra' }), TODAY)
    ];
    const fresh = record({ researchedAt: TODAY });
    const stale = record({
      registryId: 'anthropic/claude-fable-5.2',
      familyKey: 'claudefable52',
      modelId: 'or-anthropic__claude-fable-5-2',
      name: 'Anthropic: Claude Fable 5.2',
      researchedAt: '2026-01-01'
    });
    const candidates = researchCandidates({
      rows,
      records: [fresh, stale],
      today: TODAY,
      refreshDays: 30,
      maxModels: 6
    });
    expect(candidates.map((candidate) => candidate.registryId)).toEqual([
      'openai/gpt-6.1-terra',
      'anthropic/claude-fable-5.2'
    ]);
  });

  it('offers a record with a gap again sooner than the full refresh clock', () => {
    const rows = [
      row(),
      buildRow('openai/gpt-6.1-terra', reading({ name: 'OpenAI: GPT-6.1 Terra' }), TODAY)
    ];
    const gapped = record({
      researchedAt: '2026-11-05',
      gaps: ['parameterSize', 'vendorPricing']
    });
    const candidates = researchCandidates({
      rows,
      records: [gapped],
      today: TODAY,
      refreshDays: 30,
      gapRetryDays: 7,
      maxModels: 6
    });
    // Nine days old, far inside the 30-day refresh clock, but still missing something.
    expect(candidates.map((candidate) => candidate.registryId)).toContain('google/gemini-4-carbon');
  });

  it('researches rows with no record before rows that only need a gap filled', () => {
    const rows = [
      row(),
      buildRow('openai/gpt-6.1-terra', reading({ name: 'OpenAI: GPT-6.1 Terra' }), TODAY)
    ];
    const gapped = record({
      researchedAt: '2026-11-05',
      gaps: ['vendorPricing']
    });
    const candidates = researchCandidates({
      rows,
      records: [gapped],
      today: TODAY,
      refreshDays: 30,
      gapRetryDays: 7,
      maxModels: 1
    });
    expect(candidates.map((candidate) => candidate.registryId)).toEqual(['openai/gpt-6.1-terra']);
  });

  it('lets a human force one model and ignores the refresh clock', () => {
    const rows = [row(), buildRow('openai/gpt-6.1-terra', reading({ name: 'OpenAI: GPT-6.1 Terra' }), TODAY)];
    const candidates = researchCandidates({
      rows,
      records: [record({ researchedAt: TODAY })],
      today: TODAY,
      refreshDays: 30,
      explicitIds: ['google/gemini-4-carbon']
    });
    expect(candidates.map((candidate) => candidate.registryId)).toEqual(['google/gemini-4-carbon']);
  });

  it('names every still-unknown field, including the vendor-direct gaps', () => {
    const gaps = researchGaps(row({ parameterSize: undefined }), { facts: [] });
    expect(gaps).toContain('parameterSize');
    expect(gaps).toContain('vendorRateLimits');
    expect(gaps).toContain('vendorPricing');
    expect(gaps).not.toContain('contextWindow');
    expect(gaps).not.toContain('releaseDate');
  });

  it('stops naming a vendor gap once at least one tier or condition is recorded', () => {
    const gaps = researchGaps(row(), {
      facts: [],
      vendorRateLimits: [{ rpm: 4000, quote: 'a quote long enough to be real', sourceUrl: 'https://x.test' }],
      vendorPricing: [{ inputPerMillion: 8, quote: 'another quote long enough to be real', sourceUrl: 'https://x.test' }]
    });
    expect(gaps).not.toContain('vendorRateLimits');
    expect(gaps).not.toContain('vendorPricing');
  });

  it('treats an empty vendor list as a gap, not as evidence', () => {
    expect(hasVendorEntries([])).toBe(false);
    expect(hasVendorEntries(undefined)).toBe(false);
    expect(hasVendorEntries([{ rpm: 4000 }])).toBe(true);
    const gaps = researchGaps(row(), { facts: [], vendorRateLimits: [], vendorPricing: [] });
    expect(gaps).toContain('vendorRateLimits');
    expect(gaps).toContain('vendorPricing');
  });
});

describe('naming the model in a quote', () => {
  it('ignores the punctuation a publisher uses for its own model name', () => {
    expect(quoteNamesModel('Ling-3.2-flash is the latest model', 'Ling 3.2 Flash')).toBe(true);
    expect(quoteNamesModel('Claude-Fable-5-2 overview', 'Claude Fable 5.2')).toBe(true);
  });

  it('ignores the offer marker the registry adds', () => {
    expect(stripVariantSuffix('Ling 3.2 Flash (free)')).toBe('Ling 3.2 Flash');
    expect(quoteNamesModel('Ling 3.2 Flash has 560B parameters', 'Ling 3.2 Flash (free)')).toBe(true);
  });

  it('does not match a different model', () => {
    expect(quoteNamesModel('Ling 3.1-flash has 560B parameters', 'Ling 3.2 Flash')).toBe(false);
    expect(quoteNamesModel('Gemini 4 Carbon context window', 'Claude Fable 5.2')).toBe(false);
  });

  it('lets a family name stand in only when no other model carries it', () => {
    const names = ['Beam 1.0 501B A23B', 'Muse Ember', 'Muse Spark Open'];
    const shared = sharedFamilyTokens(names);
    expect(shared.has('muse')).toBe(true);
    expect(shared.has('beam')).toBe(false);
    expect(familyAllowedFor('Beam 1.0 501B A23B', shared)).toBe(true);
    expect(familyAllowedFor('Muse Ember', shared)).toBe(false);
    expect(quoteNamesModel('Beam is a sparse Mixture-of-Experts model', 'Beam 1.0 501B A23B')).toBe(false);
    expect(quoteNamesModel('Beam is a sparse Mixture-of-Experts model', 'Beam 1.0 501B A23B', { allowFamily: true }))
      .toBe(true);
  });

  it('reduces a name to letters and digits when comparing it', () => {
    expect(normaliseModelName('Ling 3.2 Flash (free)')).toBe('ling32flashfree');
    expect(normaliseModelName('Mi:dm K 3.0 Pro')).toBe('midmk30pro');
  });
});

describe('reading a price table', () => {
  it('knows which cell is a price and which is a label', () => {
    expect(parseMoneyCell('$8 / MTok')).toBe(8);
    expect(parseMoneyCell('$0.20 / MTok')).toBe(0.2);
    expect(parseMoneyCell('1,000')).toBe(1000);
    expect(parseMoneyCell('5m writes')).toBeNull();
    expect(parseMoneyCell('Input (uncached)')).toBeNull();
    expect(parseMoneyCell('Hits and refreshes')).toBeNull();
  });

  it('knows which kind of cache rate a label names', () => {
    expect(cacheDirection('5m writes')).toBe('write');
    expect(cacheDirection('1h writes')).toBe('write');
    expect(cacheDirection('Cached input')).toBe('read');
    expect(cacheDirection('Hits and refreshes')).toBe('read');
    // "uncached" contains "cache" but is the model's ordinary input price.
    expect(cacheDirection('Input (uncached)')).toBeNull();
    // A label that does not say which kind is not guessed.
    expect(cacheDirection('Prompt caching')).toBeNull();
  });

  it('maps a column label to the field it holds', () => {
    expect(priceFieldForLabel('Input')).toBe('inputPerMillion');
    expect(priceFieldForLabel('Output')).toBe('outputPerMillion');
    expect(priceFieldForLabel('Input (uncached)')).toBe('inputPerMillion');
    expect(priceFieldForLabel('Cached input')).toBe('cacheReadPerMillion');
    expect(priceFieldForLabel('5m writes')).toBe('cacheWritePerMillion');
    expect(priceFieldForLabel('Hits and refreshes')).toBe('cacheReadPerMillion');
    expect(priceFieldForLabel('Prompt caching')).toBeNull();
  });

  it("reads this model's columns out of a quoted table row", () => {
    const quote = '| Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00';
    expect(alignPriceColumns(quote, 'Particle-1')).toEqual([
      { label: 'Input (uncached)', field: 'inputPerMillion', value: 0.25 },
      { label: 'Cached input', field: 'cacheReadPerMillion', value: 0.03 },
      { label: 'Output', field: 'outputPerMillion', value: 1 }
    ]);
  });

  it('reads the cache columns the extractor skipped', () => {
    const quote = '| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes '
      + '| Hits and refreshes | Claude Fable 5.2 For demanding reasoning | $8 / MTok | $40 / MTok '
      + '| $10 / MTok | $16 / MTok | $0.20 / MTok';
    const columns = alignPriceColumns(quote, 'Claude Fable 5.2');
    expect(columns).toEqual([
      { label: 'Input', field: 'inputPerMillion', value: 8 },
      { label: 'Output', field: 'outputPerMillion', value: 40 },
      { label: '5m writes', field: 'cacheWritePerMillion', value: 10 },
      { label: '1h writes', field: 'cacheWritePerMillion', value: 16 },
      { label: 'Hits and refreshes', field: 'cacheReadPerMillion', value: 0.2 }
    ]);
  });

  it('reads nothing when the passage is not a table row it understands', () => {
    expect(alignPriceColumns('Moondream 3.1 9B A2B — Batch $0.15 / 1M input tokens', 'Moondream 3.1')).toEqual([]);
    // A label it does not understand: the whole row is left alone rather than half-read.
    const unknown = '| Model | Input | Output | Widgets | particle-1 | $0.25 | $0.03 | $1.00';
    expect(alignPriceColumns(unknown, 'Particle-1')).toEqual([]);
    // A row that does not name this model is not this model's row.
    const other = '| Model | Input | Output | particle-2 | $0.25 | $0.03 | $1.00';
    expect(alignPriceColumns(other, 'Particle-1')).toEqual([]);
  });

  it('matches a row that names the model without the catalogue’s publisher prefix', () => {
    // The catalogue's display name is "Anthropic: Claude Fable 5.2"; the publisher's own table
    // names only the model, so the part after the prefix is the name the row has to match.
    const quote = '| Model | Input | Output | Claude Fable 5.2 | $8 / MTok | $40 / MTok';
    expect(alignPriceColumns(quote, 'Anthropic: Claude Fable 5.2')).toEqual([
      { label: 'Input', field: 'inputPerMillion', value: 8 },
      { label: 'Output', field: 'outputPerMillion', value: 40 }
    ]);
    // The prefix is a colon followed by a space on purpose: KT's model is called "Mi:dm K 3.0
    // Pro", and that colon belongs to the model's own name, not to a publisher prefix.
    expect(modelNameCandidates('KT: Mi:dm K 3.0 Pro')).toContain('midmk30pro');
  });

  it('refuses a row whose quote stops before the row does', () => {
    // Z.ai's quote names four value columns but stops after the second number: the labels read
    // backwards are the LAST headings, the numbers are the FIRST cells, and pairing them would
    // file $0.37 as a cache-storage fee and $0.075 as the output price.
    const truncated = '| Model | Input | Cached Input | Cached Input Storage | Output | GLM-5.3-FlashX-Legal | $0.37 | $0.075 | Limit';
    expect(alignPriceColumns(truncated, 'Z.ai: GLM 5.3 FlashX Legal')).toEqual([]);
    expect(priceFieldForLabel('Cached Input Storage')).toBeNull();
  });

  it('finds the header across the rows that sit between it and this model', () => {
    // OpenAI's pricing page prints the header, then another model's row, then this model's row.
    // The header is still the header, so the row's numbers are still read under it.
    const quote = '| Model | Input | Output | Cached input | 30m write | 12h write '
      + '| gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 '
      + '| gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00';
    expect(alignPriceColumns(quote, 'GPT-6.1 Sol')).toEqual([
      { label: 'Input', field: 'inputPerMillion', value: 2 },
      { label: 'Output', field: 'outputPerMillion', value: 10 },
      { label: 'Cached input', field: 'cacheReadPerMillion', value: 0.1 },
      { label: '30m write', field: 'cacheWritePerMillion', value: 2.5 },
      { label: '12h write', field: 'cacheWritePerMillion', value: 5 }
    ]);

    // Two rows in between: the walk goes back over both of them.
    const deeper = quote + ' | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50';
    expect(alignPriceColumns(deeper, 'GPT-6.1 Terra')).toEqual([
      { label: 'Input', field: 'inputPerMillion', value: 1 },
      { label: 'Output', field: 'outputPerMillion', value: 5 },
      { label: 'Cached input', field: 'cacheReadPerMillion', value: 0.05 },
      { label: '30m write', field: 'cacheWritePerMillion', value: 1.25 },
      { label: '12h write', field: 'cacheWritePerMillion', value: 2.5 }
    ]);
  });

  it('reads a column that holds words as a column with no price', () => {
    // Z.ai's "Cached Input Storage" column says "Limited-time Free" — a column the page prints
    // but this catalogue has no field for. The row is still read, and the column is left alone.
    const quote = '| Model | Input | Cached Input | Cached Input Storage | Output '
      + '| GLM-5.3-FlashX-Legal | $0.37 | $0.075 | Limited-time Free | $1.25';
    expect(alignPriceColumns(quote, 'Z.ai: GLM 5.3 FlashX Legal')).toEqual([
      { label: 'Input', field: 'inputPerMillion', value: 0.37 },
      { label: 'Cached Input', field: 'cacheReadPerMillion', value: 0.075 },
      { label: 'Output', field: 'outputPerMillion', value: 1.25 }
    ]);
  });

  it('names a price group with both of the page’s own words', () => {
    // "Cached input" is printed under Standard, Batch, Fast and Ultrafast, so the label alone
    // does not say which group's number it is. The group's heading travels with it.
    expect(conditionParts('Standard · Cached input')).toEqual(['Standard', 'Cached input']);
    expect(conditionInQuote('Standard · Cached input', 'Standard | Model | Cached input | $0.10')).toBe(true);
    expect(conditionInQuote('Standard · Cached input', 'Batch | Model | Cached input | $0.05')).toBe(false);
    // A label the page prints once stands alone.
    expect(labelOccurrences('| Model | 5m writes | Hits and refreshes |', '5m writes')).toBe(1);
  });

  it('reads the price group’s name out of the quote itself', () => {
    expect(quoteHeading('Standard | Model | Input | Output | gpt-6.1-sol | $2.00')).toBe('Standard');
    // A quote that starts with the table itself names no group.
    expect(quoteHeading('| Model | Input | Output | gpt-6.1-sol | $2.00')).toBe('');
    // A caption is not a heading.
    expect(quoteHeading('Prices per 1M tokens. | Model | Input | gpt-6.1-sol | $2.00')).toBe('');
    // A passage that is not a table names no group either: its first words are a sentence.
    expect(quoteHeading('Base tokens Gemini 4 Carbon $8 $40')).toBe('');
  });

  it('finds the row by the page’s own numbers when the extractor misread them', () => {
    // OpenAI prints the same model in four tables. The extractor once read the Standard row as
    // $200 and $1000; the quote still says $2.00 and $10.00, so the row is found by the page.
    const page = [
      'Standard',
      '| Model | Input | Output | Cached input | 30m write | 12h write',
      '| gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00',
      '| gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00',
      'Batch',
      '| Model | Input | Output | Cached input | 30m write | 12h write',
      '| gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50',
      '| gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50'
    ].join('\n');
    const quote = '| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00';
    const rebuilt = tableQuoteFromPage(page, 'GPT-6.1 Sol', {
      condition: 'Standard',
      values: [200, 1000, 10, 250],
      quote
    });
    expect(rebuilt?.heading).toBe('Standard');
    expect(rebuilt?.row).toContain('$2.00');
    expect(rebuilt?.row).not.toContain('$1.00');
    expect(rebuilt?.quote).toContain('Standard');
    expect(rebuilt?.quote).toContain('$2.00');

    // The same row is not found twice over: the Batch table's numbers are different.
    const batch = tableQuoteFromPage(page, 'GPT-6.1 Sol', {
      condition: 'Batch',
      values: [1, 5, 0.05, 1.25, 2.5],
      quote: '| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50'
    });
    expect(batch?.heading).toBe('Batch');
    expect(batch?.row).toContain('$1.00');
  });

  it('reads the prices a passage prints and nothing else', () => {
    expect(quoteMoneyValues('| Model | Input | gpt-6.1-sol | $2.00 | $10.00')).toEqual([2, 10]);
    // A caption that mentions a unit is not a price.
    expect(quoteMoneyValues('Prices per 1M tokens.')).toEqual([]);
    // A sentence that states an amount with its currency is one.
    expect(quoteMoneyValues('The input price is $2 per 1M tokens.')).toEqual([2]);
  });

  it('keeps both cache-write columns and never corrects one with the other', () => {
    // "5m writes" and "1h writes" are two prices for the same field. They are not a
    // disagreement about one price, so neither may overwrite the other.
    const columns = [
      { label: 'Input', field: 'inputPerMillion', value: 8 },
      { label: 'Output', field: 'outputPerMillion', value: 40 },
      { label: '5m writes', field: 'cacheWritePerMillion', value: 10 },
      { label: '1h writes', field: 'cacheWritePerMillion', value: 16 },
      { label: 'Hits and refreshes', field: 'cacheReadPerMillion', value: 0.2 }
    ];
    const fiveMinutes = mergePriceColumns(
      { sourceUrl: 'https://x.test/pricing', quote: 'q', condition: '5m writes', cacheWritePerMillion: 10 },
      columns
    );
    expect(fiveMinutes.value.cacheWritePerMillion).toBe(10);
    expect(fiveMinutes.corrections).toEqual([]);

    // The columns the extractor skipped become their own entries — once the table's entries are
    // read together, so one price is never published twice.
    const quote = '| Model | Input | Output | 5m writes | 1h writes | Hits and refreshes '
      + '| Claude Fable 5.2 | $8 | $40 | $10 | $16 | $0.20';
    const completed = completeVendorPricingEntries([
      {
        sourceUrl: 'https://x.test/pricing',
        quote,
        condition: 'Base tokens',
        inputPerMillion: 8,
        outputPerMillion: 40
      }
    ], 'Claude Fable 5.2');
    expect(completed.map((entry) => [
      entry.condition,
      entry.cacheWritePerMillion ?? entry.cacheReadPerMillion
    ])).toEqual([
      ['Base tokens', undefined],
      ['5m writes', 10],
      ['1h writes', 16],
      ['Hits and refreshes', 0.2]
    ]);
  });

  it('refuses a cell that prints several prices for one column', () => {
    // Ling prints a list price and a promotional price in the same cell; the quoted row never
    // says which applies, so choosing one is a guess.
    const ling = '| Model | Input (per 1M tokens) | Output (per 1M tokens) | Ling-3.1-flash '
      + '| $0.30 $0.075 | $0.90 $0.225';
    expect(moneyAmountsInCell('$0.30 $0.075')).toEqual([
      { currency: '$', value: 0.3 },
      { currency: '$', value: 0.075 }
    ]);
    expect(tableRowHasUnexplainedFigures(ling, 'Ling 3.1 Flash')).toBe(true);
    expect(completeVendorPricingEntries([
      { sourceUrl: 'https://x.test/pricing', quote: ling, condition: 'Input (per 1M tokens)', inputPerMillion: 0.075 }
    ], 'Ling 3.1 Flash')).toEqual([]);

    // KT also prints two figures per currency, but its row has a discount column ("30 %"), so
    // the pair is a list price and its discounted price — a relation the row itself states.
    const kt = '| 제공사 | 입력단가/1M | 출력단가/1M | 할인율 | KT 대표 | ₩187 ₩266 $0.14 $0.2';
    expect(tableRowHasUnexplainedFigures(kt, 'KT: Mi:dm K 3.0 Pro', { allowFamily: true })).toBe(false);
  });

  it('drops a price read from a row that stops mid-way', () => {
    const zai = {
      sourceUrl: 'https://docs.z.ai/pricing',
      quote: '| Model | Input | Cached Input | Cached Input Storage | Output | GLM-5.3-FlashX-Legal | $0.37 | $0.075 | Limit',
      condition: 'Cached Input Storage',
      cacheReadPerMillion: 0.37
    };
    expect(completeVendorPricingEntries([zai], 'Z.ai: GLM 5.3 FlashX Legal', { allowFamily: true })).toEqual([]);

    // A readable row is the authority: a price the page never printed for this row is dropped.
    const particle = {
      sourceUrl: 'https://particle.test/pricing',
      quote: '| Model | Input | Output | Particle-1 | $0.25 | $1.00',
      condition: 'Cached input',
      cacheReadPerMillion: 0.03
    };
    expect(completeVendorPricingEntries([particle], 'Particle AI: Particle-1')).toEqual([]);

    // KT's cells hold several currencies ("₩187 ₩266 $0.14 $0.2"), so the row cannot be read as
    // one number per column — but it is not truncated, and the entry's quote still stands.
    const kt = {
      sourceUrl: 'https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro',
      quote: '| 제공사 | 입력단가/1M | 출력단가/1M | 캐시 읽기/1M | 캐시 쓰기/1M | KT 대표 | ₩187 ₩266 $0.14 $0.2',
      condition: '입력단가/1M',
      inputPerMillion: 0.14
    };
    expect(completeVendorPricingEntries([kt], 'KT: Mi:dm K 3.0 Pro', { allowFamily: true })).toHaveLength(1);
  });

  it('states one price once when a table names it twice', () => {
    const entries = [
      { sourceUrl: 'https://x.test/pricing', condition: 'Input', inputPerMillion: 8 },
      { sourceUrl: 'https://x.test/pricing', condition: 'Base tokens', inputPerMillion: 8, outputPerMillion: 40 },
      { sourceUrl: 'https://x.test/pricing', condition: '5m writes', cacheWritePerMillion: 10 }
    ];
    const deduped = dedupeVendorPrices(entries);
    expect(deduped).toHaveLength(2);
    expect(deduped[0].condition).toBe('Base tokens');
    expect(deduped[1].condition).toBe('5m writes');
  });
});

describe('reading a rate-limit table', () => {
  const QUOTE = 'Start tier | Model | Maximum requests per minute (RPM) | Maximum input tokens '
    + 'per minute (ITPM) | Maximum output tokens per minute (OTPM) | Claude Fable 5.2 '
    + '| 4,000 | 500,000 | 100,000';

  it('knows which cell is a limit and which is a label', () => {
    expect(parseLimitCell('4,000')).toBe(4000);
    expect(parseLimitCell('500,000')).toBe(500000);
    expect(parseLimitCell('1.5M')).toBe(1_500_000);
    expect(parseLimitCell('Maximum requests per minute (RPM)')).toBeNull();
    expect(parseLimitCell('Start tier')).toBeNull();
  });

  it('knows which limit a column label names', () => {
    expect(limitFieldForLabel('Maximum requests per minute (RPM)')).toBe('rpm');
    expect(limitFieldForLabel('Maximum requests per day (RPD)')).toBe('rpd');
    expect(limitFieldForLabel('Maximum input tokens per minute (ITPM)')).toBe('inputTpm');
    expect(limitFieldForLabel('Maximum output tokens per minute (OTPM)')).toBe('outputTpm');
    expect(limitFieldForLabel('Tokens per minute (TPM)')).toBe('tpm');
    expect(limitFieldForLabel('Concurrent requests')).toBe('concurrent');
    expect(limitFieldForLabel('Batch size')).toBeNull();
  });

  it("reads this model's limit columns out of a quoted table row", () => {
    expect(alignLimitColumns(QUOTE, 'Claude Fable 5.2')).toEqual([
      { label: 'Maximum requests per minute (RPM)', field: 'rpm', value: 4000 },
      { label: 'Maximum input tokens per minute (ITPM)', field: 'inputTpm', value: 500000 },
      { label: 'Maximum output tokens per minute (OTPM)', field: 'outputTpm', value: 100000 }
    ]);
  });

  it('reads nothing when the passage is not a row it understands', () => {
    // Another model's row is not this model's row.
    const other = 'Model | Maximum requests per minute (RPM) | Claude Fable 5.1 | 4,000';
    expect(alignLimitColumns(other, 'Claude Fable 5.2')).toEqual([]);
    // A label it does not understand: the whole row is left alone rather than half-read.
    const unknown = 'Model | Maximum requests per minute (RPM) | Batch size | Claude Fable 5.2 | 4,000 | 8';
    expect(alignLimitColumns(unknown, 'Claude Fable 5.2')).toEqual([]);
    // A prose sentence is not a table.
    expect(alignLimitColumns('Claude Fable 5.2 allows 4,000 requests per minute.', 'Claude Fable 5.2')).toEqual([]);
  });

  it('corrects a rate filed under the wrong column and adds a skipped one', () => {
    const merged = mergeLimitColumns(
      { rpm: 500_000 },
      alignLimitColumns(QUOTE, 'Claude Fable 5.2')
    );
    expect(merged.value).toEqual({ rpm: 4000, inputTpm: 500_000, outputTpm: 100_000 });
    expect(merged.corrections).toHaveLength(1);
    expect(merged.corrections[0].reason).toContain('Maximum requests per minute (RPM)');
  });

  it('completes a stored entry from its own quote, without reading the page again', () => {
    const completed = completeVendorLimitEntry(
      { sourceUrl: 'https://x.test/limits', quote: QUOTE, tier: 'Start tier', rpm: 4000 },
      'Claude Fable 5.2'
    );
    expect(completed).toEqual({
      sourceUrl: 'https://x.test/limits',
      quote: QUOTE,
      tier: 'Start tier',
      rpm: 4000,
      inputTpm: 500_000,
      outputTpm: 100_000
    });
  });
});

describe('the field vocabulary is closed', () => {  it('is exactly the intrinsic fields the writer and checker share', () => {
    expect(INTRINSIC_FIELDS).toEqual([
      'contextWindow',
      'maxOutputTokens',
      'modality',
      'parameterSize',
      'knowledgeCutoff',
      'huggingFaceId',
      'releaseDate',
      'officialDocUrl'
    ]);
  });

  it('treats a zero or empty string as present when the field is numeric/string', () => {
    expect(fieldPresent({ contextWindow: 0 }, 'contextWindow')).toBe(true);
    expect(fieldPresent({ parameterSize: '' }, 'parameterSize')).toBe(false);
    expect(fieldPresent({}, 'officialDocUrl')).toBe(false);
  });
});

/* ── Round 8: the shapes that were still gaps ────────────────────────────────────────────────── */

const DEEPSEEK_PAGE = [
  'Models & Pricing | DeepSeek API Docs',
  '',
  'Model Details ​',
  '',
  '| MODEL | deepseek-flash (1) | deepseek-v4-pro',
  '| MODEL VERSION | DeepSeek-V4.1-Flash-1017 | DeepSeek-V4-Pro-0813',
  '| CONTEXT LENGTH | 1M',
  '| MAX OUTPUT | MAXIMUM: 384K',
  '| PRICING (2) | 1M INPUT TOKENS',
  '(CACHE HIT) | OFF-PEAK | $0.003 | $0.022',
  '| PEAK | $0.006 | $0.044',
  '| Concurrency Limit (3) | 2500 | 500'
].join('\n');

const LING_PAGE = [
  'Pricing',
  '',
  'Limited-Time Benefits :',
  '',
  'Ling-3.1-flash 75% off, Ling-3.0-flash 72% off — on sale now! Original prices will gradually resume after the promotional period ends.',
  '',
  'Model Pricing',
  '',
  'All prices below are in CNY.',
  '',
  '| Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit',
  '',
  '| Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens',
  '',
  'Third-Party Platforms',
  '',
  'All prices below are in USD.',
  '',
  'OpenRouter',
  '',
  '| Model | Input (per 1M tokens) | Output (per 1M tokens) | Cache Read (per 1M tokens)',
  '',
  '| Ling-3.1-flash | $0.30 $0.075 | $0.90 $0.225 | $0.06 $0.015'
].join('\n');

const GOOGLE_STUDIO_PAGE = [
  'Gemini Omni Flash - Gemini API | Google AI Studio',
  '',
  '## gemini-omni-1.2-flash {% id="gemini-omni-1.2-flash" %}',
  '',
  'Model code',
  '',
  'Gemini API',
  'gemini-omni-1.2-flash',
  '',
  'Input token limit 131,072 tokens',
  '',
  '## gemini-omni-1.1-flash {% id="gemini-omni-1.1-flash" %}',
  '',
  'Input token limit 131,072 tokens'
].join('\n');

describe('reading a table that prints the models as columns', () => {
  it('reads this model’s column out of a transposed table', () => {
    const entries = transposedVendorPricing(DEEPSEEK_PAGE, 'DeepSeek V4.1 Flash 1017');
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({
      condition: '1M INPUT TOKENS (CACHE HIT) · OFF-PEAK',
      cacheReadPerMillion: 0.003
    });
    expect(entries[1]).toMatchObject({
      condition: '1M INPUT TOKENS (CACHE HIT) · PEAK',
      cacheReadPerMillion: 0.006
    });
  });

  it('quotes the row it read, from the row that names the model to the row that prices it', () => {
    const [entry] = transposedVendorPricing(DEEPSEEK_PAGE, 'DeepSeek V4.1 Flash 1017');
    const flat = entry.quote.replace(/\s+/g, ' ');
    expect(entry.quote).toContain('DeepSeek-V4.1-Flash-1017');
    expect(flat).toContain('1M INPUT TOKENS (CACHE HIT)');
    expect(entry.quote).toContain('$0.003');
    expect(entry.quote.length).toBeLessThanOrEqual(600);
    expect(conditionInQuote(entry.condition, entry.quote)).toBe(true);
  });

  it('reads the other model’s column as the other model’s price', () => {
    const entries = transposedVendorPricing(DEEPSEEK_PAGE, 'DeepSeek V4 Pro');
    expect(entries).toHaveLength(2);
    expect(entries[0].cacheReadPerMillion).toBe(0.022);
    expect(entries[1].cacheReadPerMillion).toBe(0.044);
  });

  it('never reads a limit row as a price', () => {
    // "Concurrency Limit | 2500 | 500" is two limits, not two prices.
    const entries = transposedVendorPricing(DEEPSEEK_PAGE, 'DeepSeek V4.1 Flash 1017');
    expect(entries.every((entry) => entry.inputPerMillion === undefined
      && entry.outputPerMillion === undefined)).toBe(true);
  });

  it('reads nothing out of an ordinary table', () => {
    const ordinary = [
      '| Model | Input | Output',
      '| Claude Fable 5.2 | $8 | $40'
    ].join('\n');
    expect(transposedVendorPricing(ordinary, 'Claude Fable 5.2')).toEqual([]);
    expect(transposedTableFromPage(ordinary, 'Claude Fable 5.2')).toBeNull();
  });

  it('keeps a price whose passage would be too long to check out of the dossier', () => {
    // The later rows of DeepSeek’s table sit more than 600 characters below the row that names
    // the model. A quote that cannot be checked is not a quote, so the price stays a gap.
    const filler = [
      '| Long context | Supports both non-thinking and thinking (default) modes with a long explanation the publisher printed inside the cell | ✓ | ✓',
      '| Long output | Supports both non-thinking and thinking (default) modes with a long explanation the publisher printed inside the cell | ✓ | ✓',
      '| Long input | Supports both non-thinking and thinking (default) modes with a long explanation the publisher printed inside the cell | ✓ | ✓',
      '| Long tools | Supports both non-thinking and thinking (default) modes with a long explanation the publisher printed inside the cell | ✓ | ✓'
    ].join('\n');
    const padded = [
      DEEPSEEK_PAGE,
      filler,
      '| 1M INPUT TOKENS',
      '(CACHE MISS) | OFF-PEAK | $0.15 | $0.66',
      '| PEAK | $0.3 | $1.32',
      '| 1M OUTPUT TOKENS | OFF-PEAK | $0.6 | $1.98',
      '| PEAK | $1.2 | $3.96'
    ].join('\n');
    const entries = transposedVendorPricing(padded, 'DeepSeek V4.1 Flash 1017');
    expect(entries.map((entry) => entry.condition)).toEqual([
      '1M INPUT TOKENS (CACHE HIT) · OFF-PEAK',
      '1M INPUT TOKENS (CACHE HIT) · PEAK'
    ]);
  });
});

describe('reading a price that is on sale', () => {
  it('finds the discount the publisher states for this model', () => {
    const offer = discountOfferFromPage(LING_PAGE, 'Ling 3.1 Flash');
    expect(offer.percent).toBe(75);
    expect(offer.quote).toContain('Ling-3.1-flash 75% off');
    expect(offer.quote).toContain('Original prices');
  });

  it('takes the percentage printed next to this model, not a sibling’s', () => {
    expect(discountOfferFromPage(LING_PAGE, 'Ling 3.0 Flash').percent).toBe(72);
  });

  it('reads both the list price and the price on sale, labelled with the publisher’s words', () => {
    const entries = discountVendorPricing(LING_PAGE, 'Ling 3.1 Flash');
    const byCondition = Object.fromEntries(entries.map((entry) => [entry.condition, entry]));
    expect(Object.keys(byCondition).sort()).toEqual([
      'Cache Read · 75% off',
      'Cache Read · original',
      'Input Price · 75% off',
      'Input Price · original',
      'Output Price · 75% off',
      'Output Price · original'
    ]);
    expect(byCondition['Input Price · 75% off'].inputPerMillion).toBe(0.5);
    expect(byCondition['Input Price · original'].inputPerMillion).toBe(2);
    expect(byCondition['Output Price · 75% off'].outputPerMillion).toBe(1.5);
    expect(byCondition['Output Price · original'].outputPerMillion).toBe(6);
    expect(byCondition['Cache Read · 75% off'].cacheReadPerMillion).toBe(0.1);
    expect(byCondition['Cache Read · original'].cacheReadPerMillion).toBe(0.4);
  });

  it('keeps the publisher’s sentence with the price, so the pair can be checked', () => {
    const [entry] = discountVendorPricing(LING_PAGE, 'Ling 3.1 Flash');
    expect(entry.discount.percent).toBe(75);
    expect(entry.discount.quote).toContain('75% off');
    expect(entry.quote).toContain('¥2.00 ¥0.50');
    expect(discountPairAgrees(entry, entry.discount.percent)).toBe(true);
  });

  it('accepts a condition the publisher’s own sentence carries', () => {
    const [entry] = discountVendorPricing(LING_PAGE, 'Ling 3.1 Flash');
    expect(conditionInQuote(entry.condition, entry.quote)).toBe(false);
    expect(conditionInQuote(entry.condition, entry.quote, { also: [entry.discount.quote] })).toBe(true);
  });

  it('does not read a platform’s reprint of the table as the publisher’s own price', () => {
    const entries = discountVendorPricing(LING_PAGE, 'Ling 3.1 Flash');
    expect(entries.some((entry) => entry.inputPerMillion === 0.075)).toBe(false);
    expect(entries.some((entry) => entry.currency === 'USD')).toBe(false);
  });

  it('refuses a pair that does not fit the publisher’s percentage', () => {
    // The input column now prints two figures that are not 75% apart, so that column is not
    // read — the other columns still are.
    const page = LING_PAGE.replace('¥2.00 ¥0.50', '¥2.00 ¥1.90');
    const entries = discountVendorPricing(page, 'Ling 3.1 Flash');
    expect(entries.some((entry) => entry.condition.startsWith('Input Price'))).toBe(false);
    expect(entries.some((entry) => entry.condition === 'Output Price · 75% off')).toBe(true);
  });
});

describe('reading a page that gives each version its own section', () => {
  it('widens a quote to the section that names this model', () => {
    const quote = sectionQuoteFor(GOOGLE_STUDIO_PAGE, 'Gemini Omni 1.2 Flash', 'Input token limit 131,072 tokens');
    expect(quote).toContain('gemini-omni-1.2-flash');
    expect(quote).toContain('131,072');
    expect(quoteNamesModel(quote, 'Gemini Omni 1.2 Flash')).toBe(true);
  });

  it('widens to the section that names THIS version, not the one above it', () => {
    const quote = sectionQuoteFor(GOOGLE_STUDIO_PAGE, 'Gemini Omni 1.1 Flash', 'Input token limit 131,072 tokens');
    expect(quote).toContain('gemini-omni-1.1-flash');
    expect(quote).not.toContain('gemini-omni-1.2-flash');
  });

  it('accepts a family page as a model’s documentation when a section names the model', () => {
    const fact = officialDocFact({
      url: 'https://aistudio.google.com/docs/models/gemini-omni-flash',
      authority: 'vendor',
      kind: 'docs',
      title: 'Gemini Omni Flash - Gemini API | Google AI Studio',
      text: GOOGLE_STUDIO_PAGE
    }, 'Gemini Omni 1.2 Flash');
    expect(fact).not.toBeNull();
    expect(fact.value).toBe('https://aistudio.google.com/docs/models/gemini-omni-flash');
    expect(fact.quote).toContain('gemini-omni-1.2-flash');
  });

  it('still refuses a page that never names the model', () => {
    const fact = officialDocFact({
      url: 'https://aistudio.google.com/docs/models',
      authority: 'vendor',
      kind: 'docs',
      title: 'Models - Gemini API | Google AI Studio',
      text: 'Gemini Omni Flash - Gemini API | Google AI Studio\n\nA list of models.'
    }, 'Gemini Omni 1.2 Flash');
    expect(fact).toBeNull();
  });
});

describe('a busy publisher is worth another try', () => {
  it('retries a server that is answering 5xx or 429', () => {
    expect(isTransientFailure(new Error('gemini-2.5-flash-lite: HTTP 503'))).toBe(true);
    expect(isTransientFailure(new Error('gemini-2.5-flash-lite: HTTP 502'))).toBe(true);
    expect(isTransientFailure(new Error('HTTP 429'))).toBe(true);
    expect(isTransientFailure(new Error('fetch failed'))).toBe(true);
  });

  it('does not retry a page that does not exist', () => {
    expect(isTransientFailure(new Error('HTTP 404'))).toBe(false);
    expect(isTransientFailure(new Error('HTTP 401'))).toBe(false);
  });
});

/* ── Round 9: the pages that name the model without saying so in the title ───────────────────── */

const LING_DOCS_PAGE = [
  'Ling',
  '',
  'Ling is a series of models from inclusionAI. The models below are documented on this page.',
  '',
  '| Model | Context | Release |',
  '| Ling-3.1-flash | 128K | 2026-09-01 |',
  '| Ling-3.2-flash | 256K | 2026-10-20 |',
  '',
  'See the pricing page for the rates.'
].join('\n');

describe('a documentation page that names the model in its own text', () => {
  it('is the model’s documentation, and the quote says so', () => {
    const fact = officialDocFact({
      url: 'https://developer.ant-ling.com/en/docs/models/ling',
      authority: 'vendor',
      kind: 'docs',
      title: 'Ling',
      text: LING_DOCS_PAGE
    }, 'Ling 3.1 Flash');
    expect(fact).not.toBeNull();
    expect(fact.value).toBe('https://developer.ant-ling.com/en/docs/models/ling');
    expect(fact.quote).toContain('Ling-3.1-flash');
    expect(quoteNamesModel(fact.quote, 'Ling 3.1 Flash')).toBe(true);
  });

  it('does not lend the page to a model the page never names', () => {
    const fact = officialDocFact({
      url: 'https://developer.ant-ling.com/en/docs/models/ling',
      authority: 'vendor',
      kind: 'docs',
      title: 'Ling',
      text: LING_DOCS_PAGE
    }, 'Ling 3.0 Flash');
    expect(fact).toBeNull();
  });

  it('does not accept a family name that several catalogue models carry', () => {
    // "Pareto" is carried by three rows, so a page that says only "Pareto" answers for none of
    // them: the page names "Pareto 26.10", which is a different row.
    const fact = officialDocFact({
      url: 'https://unbiased.ai/model-card/',
      authority: 'vendor',
      kind: 'docs',
      title: 'Pareto 26.10 Model Card | Unbiased',
      text: 'Pareto 26.10 Model Card\n\nPareto is a family of models. The 26.10 release is described here.'
    }, 'Pareto Latest');
    expect(fact).toBeNull();
  });

  it('refuses a page that is not documentation', () => {
    const fact = officialDocFact({
      url: 'https://developer.ant-ling.com/en/docs/models/price',
      authority: 'vendor',
      kind: 'pricing',
      title: 'Pricing',
      text: 'Pricing\n\nLing-3.1-flash costs ¥2.00 per 1M input tokens on this page.'
    }, 'Ling 3.1 Flash');
    expect(fact).toBeNull();
  });
});

const MOTIF_CARD = [
  'Motif-Technologies/Motif-3 · Hugging Face',
  '',
  'Motif-3 is a mixture-of-experts model published by Motif Technologies.'
].join('\n');

describe('the publisher’s own model card', () => {
  it('may stand as the model’s documentation', () => {
    const page = {
      url: 'https://huggingface.co/Motif-Technologies/Motif-3',
      authority: 'vendor',
      kind: 'hugging-face',
      title: 'Motif-Technologies/Motif-3 · Hugging Face',
      text: MOTIF_CARD
    };
    expect(isPublisherModelCard(page, 'Motif 3')).toBe(true);
    const fact = officialDocFact(page, 'Motif 3');
    expect(fact).not.toBeNull();
    expect(fact.value).toBe('https://huggingface.co/Motif-Technologies/Motif-3');
    expect(fact.quote).toContain('Motif-3');
  });

  it('does not answer for a sibling the card does not name', () => {
    const page = {
      url: 'https://huggingface.co/Motif-Technologies/Motif-3-mini',
      authority: 'vendor',
      kind: 'hugging-face',
      title: 'Motif-Technologies/Motif-3-mini · Hugging Face',
      text: 'Motif-Technologies/Motif-3-mini · Hugging Face\n\nA smaller card.'
    };
    expect(isPublisherModelCard(page, 'Motif 3')).toBe(false);
    expect(officialDocFact(page, 'Motif 3')).toBeNull();
  });

  it('is not a card from the publisher when the organisation is somebody else’s', () => {
    const page = {
      url: 'https://huggingface.co/someone-else/Motif-3',
      authority: 'secondary',
      kind: 'hugging-face',
      title: 'someone-else/Motif-3 · Hugging Face',
      text: 'someone-else/Motif-3 · Hugging Face\n\nNot the publisher’s card.'
    };
    expect(isPublisherModelCard(page, 'Motif 3')).toBe(false);
    expect(officialDocFact(page, 'Motif 3')).toBeNull();
  });
});

describe('a quote written without spaces', () => {
  it('is still rebuilt from the page, by its own characters', () => {
    const page = [
      '腾讯混元大模型计费说明',
      '',
      '| 模型 | 输入价格 | 输出价格 |',
      '| 混元 hy4 | 输入价格 ¥1.00 | 输出价格 ¥4.00 |',
      '',
      '计费说明结束'
    ].join('\n');
    // The extractor returned the row's two prices but dropped the headings between them.
    const rebuilt = expandQuoteSpan('| 混元 hy4 | ¥1.00 | ¥4.00 |', page, { minChars: 12 });
    expect(rebuilt).not.toBeNull();
    expect(rebuilt.quote).toContain('输入价格');
    expect(rebuilt.quote).toContain('¥1.00');
    expect(rebuilt.quote.length).toBeLessThanOrEqual(600);
  });
});

/* ── Round 10: a sibling version is not this model, and a short name is not a quote ───────────── */

describe('a sibling version', () => {
  it('does not speak for this model when only the family name is shared', () => {
    // "Nex" is carried by one catalogue row, so the family name may stand in for the model — but
    // "Nex-N2.5" is a different release of it.
    expect(quoteNamesModel('Nex-N2.5 · 所见，即行动', 'Nex-N2.6', { allowFamily: true })).toBe(false);
    expect(quoteNamesModel('Nex-N2.6 is our latest agentic model.', 'Nex-N2.6', { allowFamily: true })).toBe(true);
  });

  it('still lets the family name stand when the quote carries no version', () => {
    expect(quoteNamesModel('Nex is a model for computer use.', 'Nex-N2.6', { allowFamily: true })).toBe(true);
    expect(quoteNamesModel('Nex-N2.6 is built on GLM-5.3-Flash.', 'Nex-N2.6', { allowFamily: true })).toBe(true);
  });

  it('does not read a number from elsewhere in the sentence as a version', () => {
    expect(quoteNamesModel('Nex reads 128K tokens of context.', 'Nex-N2.6', { allowFamily: true })).toBe(true);
  });

  it('keeps a page that names the sibling out of the model’s documentation', () => {
    const fact = officialDocFact({
      url: 'https://nex-agi.com/',
      authority: 'vendor',
      kind: 'docs',
      title: 'Nex-N2.5 · 所见，即行动',
      text: [
        'Nex-N2.5 · 所见，即行动',
        '',
        'Nex-N2.5 is our latest agentic model, built on GLM-5.3-Flash with about 295B parameters.'
      ].join('\n')
    }, 'Nex-N2.6', { allowFamily: true });
    expect(fact).toBeNull();
  });
});

describe('a documentation quote', () => {
  it('is never shorter than a reader can check', () => {
    const fact = officialDocFact({
      url: 'https://nex-agi.com/',
      authority: 'vendor',
      kind: 'docs',
      title: 'Nex-N2.6',
      text: [
        'Nex-N2.6',
        '',
        'Nex-N2.6 is our latest agentic model, built on GLM-5.3-Flash with about 321B parameters.'
      ].join('\n')
    }, 'Nex-N2.6');
    expect(fact).not.toBeNull();
    expect(fact.quote.length).toBeGreaterThanOrEqual(20);
    expect(fact.quote).toContain('Nex-N2.6 is our latest agentic model');
  });

  it('skips a name printed on its own and takes the sentence that names the model', () => {
    const fact = officialDocFact({
      url: 'https://nex-agi.com/',
      authority: 'vendor',
      kind: 'docs',
      title: 'Nex',
      text: [
        'Nex-N2.6',
        '',
        'Nex-N2.6 is our latest agentic model, built on GLM-5.3-Flash with about 321B parameters.'
      ].join('\n')
    }, 'Nex-N2.6');
    expect(fact).not.toBeNull();
    expect(fact.quote).toContain('is our latest agentic model');
  });
});

describe('the page that stands as the documentation', () => {
  const docsPage = {
    url: 'https://docs.liquid.ai/lfm/models/lfm3-1.7b',
    authority: 'vendor',
    kind: 'docs',
    title: 'LFM3-1.7B - Liquid AI Docs',
    text: 'LFM3-1.7B - Liquid AI Docs'
  };
  const cardPage = {
    url: 'https://huggingface.co/LiquidAI/LFM3-1.7B',
    authority: 'vendor',
    kind: 'hugging-face',
    title: 'LiquidAI/LFM3-1.7B · Hugging Face',
    text: 'LiquidAI/LFM3-1.7B · Hugging Face'
  };
  const familyPage = {
    url: 'https://developer.ant-ling.com/en/docs/models/ling',
    authority: 'vendor',
    kind: 'docs',
    title: 'Ling',
    text: 'Ling\n\nLing-3.1-flash : Context window up to 1M .'
  };

  it('prefers a page titled with the model’s name, then the publisher’s card', () => {
    expect(officialDocRank(docsPage, 'LFM3-1.7B')).toBe(0);
    expect(officialDocRank(cardPage, 'LFM3-1.7B')).toBe(1);
    expect(officialDocRank(familyPage, 'Ling 3.1 Flash')).toBe(2);
  });

  it('does not promote a page that belongs to somebody else', () => {
    const secondary = { ...cardPage, authority: 'secondary' };
    expect(officialDocRank(secondary, 'LFM3-1.7B')).toBe(99);
  });
});
