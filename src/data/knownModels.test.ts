import { describe, it, expect } from 'vitest';

import {
  KNOWN_MODEL_RAILS,
  KNOWN_INDEX_SCOPE_NOTE,
  KNOWN_MODELS_DESCRIPTION,
  knownRailForSlug,
  withoutRegionPrefix
} from './knownModels';
import { LITELLM_PROVIDER_MAP } from '../../scripts/lib/referencePriceImport.mjs';

/**
 * The known-models index.
 *
 * Two things are worth pinning here. The first is that every rail says **why** it is not
 * callable, in words that can be checked — a rail without a reason would be an assertion the
 * reader cannot test. The second is that the slug mapping is exact: a rail that swallowed a
 * slug it does not own would move a host's models into the wrong section.
 */

describe('the known-model rails', () => {
  it('gives every rail a label, a kind and a reason', () => {
    for (const rail of KNOWN_MODEL_RAILS) {
      expect(rail.id).toMatch(/^[a-z0-9-]+$/);
      expect(rail.label.length).toBeGreaterThan(2);
      expect(rail.why.length).toBeGreaterThan(30);
      expect(rail.why.endsWith('.')).toBe(true);
      expect(rail.slugs.length).toBeGreaterThan(0);
    }
  });

  it('gives every rail a distinct id and a distinct set of slugs', () => {
    const ids = KNOWN_MODEL_RAILS.map((rail) => rail.id);
    expect(new Set(ids).size).toBe(ids.length);

    const slugs = KNOWN_MODEL_RAILS.flatMap((rail) => rail.slugs);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('maps a slug to the rail that owns it, and matches Vertex by prefix', () => {
    expect(knownRailForSlug('bedrock')?.id).toBe('bedrock');
    expect(knownRailForSlug('bedrock_converse')?.id).toBe('bedrock');
    expect(knownRailForSlug('azure_ai')?.id).toBe('azure');
    expect(knownRailForSlug('vertex_ai-anthropic_models')?.id).toBe('vertex');
    // Fireworks left the index on 2026-12-10: its chat route is live, so its models are
    // catalogue rows now.
    expect(knownRailForSlug('fireworks_ai')).toBeNull();
  });

  it('claims no slug it does not own', () => {
    // A rail the site serves, a synthetic fixture and a rail nobody declared.
    expect(knownRailForSlug('deepinfra')).toBeNull();
    expect(knownRailForSlug('novita')).toBeNull();
    expect(knownRailForSlug('empiolabs')).toBeNull();
    expect(knownRailForSlug('gmi')).toBeNull();
    expect(knownRailForSlug('')).toBeNull();
  });

  it('lists no rail whose rows are already catalogue rows', () => {
    // The index says "these models cannot be called from here". A rail that *is* callable and
    // still sits on the index is the index lying — and the reason it would happen is the
    // ordinary one: a provider's chat route gets probed, found live, and wired up, and the
    // index is not updated with it.
    //
    // Fireworks was exactly that case. Its chat route was probed on 2026-12-10 and found live,
    // so its models moved into the catalogue and the rail left this list. The check is on the
    // **mapping**, not on the provider id: a mapped slug means the catalogue's rows for that
    // rail are catalogue rows, and a rail cannot be both.
    //
    // Cerebras is the case that needs the distinction. Its chat route is live too, so this site
    // can call it — but the price catalogue prices eight models its shared endpoint no longer
    // serves, and those rows are not mapped into the catalogue. It stays on the index with that
    // reason, because a reader who finds a Cerebras price for a Llama model the rail has
    // retired deserves to be told why.
    for (const rail of KNOWN_MODEL_RAILS) {
      for (const slug of rail.slugs) {
        const bare = slug.replace('*', '');
        expect(
          LITELLM_PROVIDER_MAP[bare],
          `${rail.label} is on the known-models index but its rows are mapped into the catalogue`
        ).toBeUndefined();
      }
    }
  });

  it('strips the region from a region-qualified id and nothing else', () => {
    expect(withoutRegionPrefix('us.anthropic.claude-3-5-haiku-20241022-v1:0')).toBe(
      'anthropic.claude-3-5-haiku-20241022-v1:0'
    );
    expect(withoutRegionPrefix('eu.anthropic.claude-3-5-haiku-20241022-v1:0')).toBe(
      'anthropic.claude-3-5-haiku-20241022-v1:0'
    );
    // A model whose own name starts with "us." is not a region.
    expect(withoutRegionPrefix('openai/gpt-4o')).toBe('openai/gpt-4o');
  });
});

describe('the page copy', () => {
  it('states the scope and what the index does not cover', () => {
    expect(KNOWN_MODELS_DESCRIPTION.length).toBeGreaterThan(80);
    expect(KNOWN_INDEX_SCOPE_NOTE).toContain('not models at all');
  });
});
