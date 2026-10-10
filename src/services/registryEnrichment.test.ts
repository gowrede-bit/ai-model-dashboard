import { describe, it, expect } from 'vitest';
import { enrichFromRegistry } from './registryEnrichment';
import { makeModel, makeRegistryModel } from '../test/makeModel';

/**
 * The enrichment pass exists to close one specific gap: a curated entry never learns the facts the
 * registry publishes about the same model, because the runtime merge only ever appends. Every test
 * here is about the boundary — what it may copy, and what it must leave alone.
 */
describe('enrichFromRegistry', () => {
  /** A curated listing and the registry listing of the same model. */
  const curated = () =>
    makeModel({
      id: 'groq-llama-3.3-70b',
      shortName: 'Llama 3.3 70B',
      providerId: 'groq',
      contextWindow: 32768
    });

  const REGISTRY_READ_AT = '2026-10-10';

  /** The registry listing of the same model, carrying its own citation for every fact it states. */
  const registryListing = () =>
    makeRegistryModel({
      id: 'or-meta-llama__llama-3.3-70b-instruct',
      modality: 'text->text',
      knowledgeCutoff: '2024-12-06',
      huggingFaceId: 'meta-llama/Llama-3.3-70B-Instruct',
      contextWindow: 131072,
      maxOutputTokens: 4096,
      isModerated: true,
      provenance: {
        modality: { url: 'https://openrouter.ai/api/v1/models', authority: 'registry', readAt: REGISTRY_READ_AT },
        knowledgeCutoff: { url: 'https://openrouter.ai/api/v1/models', authority: 'registry', readAt: REGISTRY_READ_AT },
        huggingFaceId: { url: 'https://openrouter.ai/api/v1/models', authority: 'registry', readAt: REGISTRY_READ_AT },
        contextWindow: { url: 'https://openrouter.ai/api/v1/models', authority: 'registry', readAt: REGISTRY_READ_AT }
      }
    });

  it('fills the model-level facts a curated entry left absent', () => {
    const [enriched] = enrichFromRegistry([curated()], [registryListing()]);
    expect(enriched.modality).toBe('text->text');
    expect(enriched.knowledgeCutoff).toBe('2024-12-06');
    expect(enriched.huggingFaceId).toBe('meta-llama/Llama-3.3-70B-Instruct');
  });

  it('widens the context window to the registry figure', () => {
    const [enriched] = enrichFromRegistry([curated()], [registryListing()]);
    expect(enriched.contextWindow).toBe(131072);
  });

  it('never narrows a context window a curator typed wider', () => {
    // The registry advertises less for its listing; the model's window does not shrink.
    const wide = makeModel({ id: 'groq-llama-3.3-70b', contextWindow: 200000 });
    const [enriched] = enrichFromRegistry([wide], [registryListing()]);
    expect(enriched.contextWindow).toBe(200000);
  });

  it('never overwrites a fact the curator already stated', () => {
    const stated = makeModel({
      id: 'groq-llama-3.3-70b',
      contextWindow: 32768,
      modality: 'text->text',
      knowledgeCutoff: 'curated-value',
      huggingFaceId: 'curated/repo'
    });
    const [enriched] = enrichFromRegistry([stated], [registryListing()]);
    expect(enriched.knowledgeCutoff).toBe('curated-value');
    expect(enriched.huggingFaceId).toBe('curated/repo');
  });

  it('does not copy the listing-level facts, which describe OpenRouter rather than the publisher', () => {
    // maxOutputTokens and isModerated belong to the listing. Every registry entry is served by
    // OpenRouter, so copying them would attribute its completion cap and moderation policy to
    // a publisher that sets its own.
    const [enriched] = enrichFromRegistry([curated()], [registryListing()]);
    expect(enriched.maxOutputTokens).toBeUndefined();
    expect(enriched.isModerated).toBeUndefined();
  });

  it('leaves an entry with no registry counterpart exactly as it was', () => {
    const unmatched = makeModel({ id: 'groq-mistral-large', contextWindow: 32768 });
    const [result] = enrichFromRegistry([unmatched], [registryListing()]);
    expect(result).toBe(unmatched);
  });

  it('does not touch a registry-sourced listing, which already carries these facts', () => {
    const listing = registryListing();
    const [result] = enrichFromRegistry([listing], [registryListing()]);
    expect(result).toBe(listing);
  });

  it('returns the original object when nothing changed, so a reload does not churn state', () => {
    const alreadyComplete = makeModel({
      id: 'groq-llama-3.3-70b',
      contextWindow: 131072,
      modality: 'text->text',
      knowledgeCutoff: '2024-12-06',
      huggingFaceId: 'meta-llama/Llama-3.3-70B-Instruct'
    });
    const [result] = enrichFromRegistry([alreadyComplete], [registryListing()]);
    expect(result).toBe(alreadyComplete);
  });

  it('does not mutate the entry it was given', () => {
    const entry = curated();
    enrichFromRegistry([entry], [registryListing()]);
    expect(entry.modality).toBeUndefined();
    expect(entry.contextWindow).toBe(32768);
  });

  it('is a no-op when the registry returned nothing', () => {
    const models = [curated()];
    expect(enrichFromRegistry(models, [])).toBe(models);
  });

  it('carries the registry citation along with the fact it copied', () => {
    // A fact and its citation travel together. Copying the value without the source would produce
    // a modality that looks like it was always there, typed by whoever wrote the entry.
    const [enriched] = enrichFromRegistry([curated()], [registryListing()]);
    expect(enriched.provenance?.modality?.url).toBe('https://openrouter.ai/api/v1/models');
    expect(enriched.provenance?.modality?.authority).toBe('registry');
    expect(enriched.provenance?.modality?.readAt).toBe(REGISTRY_READ_AT);
    expect(enriched.provenance?.contextWindow?.readAt).toBe(REGISTRY_READ_AT);
  });

  it('records no citation for a fact it did not copy', () => {
    // The curator stated the window and the modality, so neither was adopted — and neither may
    // acquire a registry citation, which would attribute a hand-written value to a source.
    const stated = makeModel({
      id: 'groq-llama-3.3-70b',
      contextWindow: 200000,
      modality: 'text->text'
    });
    const [enriched] = enrichFromRegistry([stated], [registryListing()]);
    expect(enriched.provenance?.contextWindow).toBeUndefined();
    expect(enriched.provenance?.modality).toBeUndefined();
    expect(enriched.provenance?.knowledgeCutoff).toBeDefined();
  });

  it('leaves a curator-stated fact and its own citation alone', () => {
    const own = makeModel({
      id: 'groq-llama-3.3-70b',
      knowledgeCutoff: 'curated-value',
      provenance: {
        knowledgeCutoff: { url: 'https://own.example/spec', authority: 'vendor', readAt: '2020-01-01' }
      }
    });
    const [enriched] = enrichFromRegistry([own], [registryListing()]);
    expect(enriched.knowledgeCutoff).toBe('curated-value');
    expect(enriched.provenance?.knowledgeCutoff?.url).toBe('https://own.example/spec');
  });

  it('does not attach provenance to an entry it left untouched', () => {
    const unmatched = makeModel({ id: 'groq-mistral-large' });
    const [result] = enrichFromRegistry([unmatched], [registryListing()]);
    expect(result.provenance).toBeUndefined();
  });
});
