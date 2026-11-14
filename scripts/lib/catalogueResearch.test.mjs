import { describe, it, expect } from 'vitest';

import {
  INTRINSIC_FIELDS,
  alignLimitColumns,
  alignPriceColumns,
  applyResearchToRows,
  cacheDirection,
  completeVendorLimitEntry,
  dateSupportedByQuote,
  dedupeVendorPrices,
  familyAllowedFor,
  fieldPresent,
  filterSearchResults,
  findQuote,
  hasVendorEntries,
  hfIdSupportedByQuote,
  huggingFaceFact,
  limitFieldForLabel,
  mergeLimitColumns,
  mergeResearchRecords,
  mentionsCacheCondition,
  modalitySupportedByQuote,
  normaliseModelName,
  normalisePageText,
  numberSupportedByQuote,
  officialDocFact,
  pageHash,
  pageHasKind,
  parameterSupportedByQuote,
  parseLimitCell,
  parseMoneyCell,
  planSourceRequests,
  priceFieldForLabel,
  profileFor,
  quoteLabelsField,
  quoteNamesModel,
  researchCandidates,
  researchGaps,
  sharedFamilyTokens,
  sourceAuthorityForUrl,
  stripVariantSuffix,
  tokenCountSupportedByQuote,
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

  it('plans a model page, then the vendor rate and price pages', () => {
    const anthropic = profileFor('anthropic/claude-fable-5.2');
    const requests = planSourceRequests({
      registryId: 'anthropic/claude-fable-5.2',
      profile: anthropic,
      providerPages: {
        providerId: 'anthropic',
        rateLimitsUrl: 'https://docs.claude.com/en/api/rate-limits',
        officialPricingUrl: 'https://docs.claude.com/en/about-claude/pricing'
      },
      limit: 3
    });
    expect(requests[0].url).toContain('platform.claude.com/docs/en/models/fable-5-2/overview');
    expect(requests.some((request) => request.kind === 'rate-limits')).toBe(true);
    expect(requests.some((request) => request.kind === 'pricing')).toBe(true);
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
  it('accepts a page title that names the model and rejects a generic title', () => {
    const good = officialDocFact(page(), 'Gemini 4 Carbon');
    expect(good?.value).toBe(page().url);
    expect(good?.quote).toContain('Gemini 4 Carbon');
    expect(officialDocFact(page({ title: 'Gemini API | Google AI Studio' }), 'Gemini 4 Carbon')).toBeNull();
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
