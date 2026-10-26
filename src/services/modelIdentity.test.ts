import { describe, it, expect } from 'vitest';

import {
  canonicalModelKey,
  groupModelsIntoFamilies,
  normaliseModelKey,
  recommendedOffer
} from './modelIdentity';
import { MODELS_DATA } from '../data/modelsData';
import { isRecommendable } from './modelLifecycle';
import { makeFamily, makeModel, makeRegistryModel } from '../test/makeModel';

/**
 * Grouping is a claim about identity, so these tests are mostly about what must **not** merge.
 *
 * A missed merge shows two cards and costs the reader a little scrolling. A wrong merge publishes
 * one model's price as another model's, which is the failure mode this project exists to avoid.
 * The assertions below are therefore weighted towards separation.
 */

describe('normaliseModelKey — what is not part of a model’s identity', () => {
  it('ignores the hosting namespace, so a gateway prefix does not split a model', () => {
    expect(normaliseModelKey('meta-llama/llama-3.3-70b-instruct')).toBe('llama3370b');
    expect(normaliseModelKey('meta/llama-3.3-70b-instruct')).toBe('llama3370b');
    expect(normaliseModelKey('llama-3.3-70b')).toBe('llama3370b');
  });

  it('ignores packaging qualifiers that do not change the weights', () => {
    // All four are the same weights, differently described.
    for (const id of [
      'llama-3.3-70b-instruct',
      'llama-3.3-70b-versatile',
      'llama-3.3-70b-turbo',
      'llama-3.3-70b-nim'
    ]) {
      expect(normaliseModelKey(id)).toBe('llama3370b');
    }
    expect(normaliseModelKey('claude-3-5-sonnet-latest')).toBe('claude35sonnet');
    expect(normaliseModelKey('claude-3.5-sonnet')).toBe('claude35sonnet');
  });

  it('ignores OpenRouter’s endpoint variant suffix', () => {
    // `:free` names an endpoint, not a model; left in place it would become `deepseekr1free`.
    expect(normaliseModelKey('deepseek/deepseek-r1:free')).toBe('deepseekr1');
    expect(normaliseModelKey('deepseek/deepseek-r1:nitro')).toBe('deepseekr1');
    expect(normaliseModelKey('deepseek/deepseek-r1')).toBe('deepseekr1');
  });

  it('keeps version, size and architecture tokens, which do change the model', () => {
    // Each pair below is a different model. Merging any of them would compare two things.
    expect(normaliseModelKey('llama-3.3-70b')).not.toBe(normaliseModelKey('llama-3.1-70b'));
    expect(normaliseModelKey('llama-3.3-70b')).not.toBe(normaliseModelKey('llama-3.3-405b'));
    // The Llama-70B distillation of R1 is not R1.
    expect(normaliseModelKey('deepseek-r1-distill-llama-70b')).not.toBe(normaliseModelKey('deepseek-r1'));
    // A quantised export is the same weights, but a 4-bit one is a different artefact to call.
    expect(normaliseModelKey('qwen-2.5-coder-32b')).not.toBe(normaliseModelKey('qwen-2.5-coder-7b'));
  });

  it('separates versions written with a dot from those written with dashes', () => {
    // `3.3` must not collapse to `33` and then collide with an unrelated `33`.
    expect(normaliseModelKey('llama-3.3-70b')).toBe(normaliseModelKey('llama-3-3-70b'));
    expect(normaliseModelKey('gemini-2.5-flash')).toBe(normaliseModelKey('gemini-2-5-flash'));
  });

  it('returns empty rather than a key when nothing identifying survives', () => {
    // Callers must be able to tell "no key from this source" from a key of `''`, which would put
    // every such model in one family.
    expect(normaliseModelKey('latest')).toBe('');
    expect(normaliseModelKey('instruct')).toBe('');
  });
});

describe('canonicalModelKey — declared identity wins over derived', () => {
  it('uses familyId when a curator declared it', () => {
    const model = makeModel({
      id: 'together-llama-3.3-70b',
      familyId: 'llama-3.3-70b'
    });
    expect(canonicalModelKey(model)).toBe('llama3370b');
  });

  it('falls back to the display name when the id normalises away entirely', () => {
    // The id `instruct` is nothing but a packaging token, so it yields no key and the name is the
    // only thing left that identifies the model.
    const model = makeModel({ id: 'instruct', name: 'Mystery', shortName: 'Gemini 2.5 Flash' });
    expect(canonicalModelKey(model)).toBe('gemini25flash');
  });

  it('never returns an empty key, even for an id made only of packaging tokens', () => {
    const model = makeModel({ id: 'instruct', name: 'Instruct', shortName: 'instruct' });
    expect(canonicalModelKey(model)).not.toBe('');
  });
});

describe('groupModelsIntoFamilies — against the real catalogue', () => {
  const families = groupModelsIntoFamilies(MODELS_DATA);
  const familyOf = (modelId: string) => {
    const family = families.find((f) => f.offers.some((offer) => offer.id === modelId));
    if (!family) throw new Error(`no family contains ${modelId}`);
    return family;
  };

  it('places every catalogue entry in exactly one family', () => {
    const placed = families.flatMap((family) => family.offers.map((offer) => offer.id));
    expect(placed).toHaveLength(MODELS_DATA.length);
    expect(new Set(placed).size).toBe(MODELS_DATA.length);
  });

  it('collapses Llama 3.3 70B across its gateways into one family', () => {
    // The whole point of the change: one card, three gateways, three sets of terms.
    const family = familyOf('groq-llama-3.3-70b');
    const providers = family.offers.map((offer) => offer.id).sort();
    expect(providers).toEqual(['groq-llama-3.3-70b', 'llama-3.3-70b-nim', 'together-llama-3.3-70b']);
    expect(family.key).toBe('llama3370b');
  });

  it('collapses DeepSeek-R1 across Direct and NVIDIA, but not its 70B distillation', () => {
    const r1 = familyOf('deepseek-r1-direct');
    expect(r1.offers.map((o) => o.id).sort()).toEqual(['deepseek-r1-direct', 'deepseek-r1-nim']);

    // The distillation is a different model and must be in a different family.
    const distill = familyOf('groq-deepseek-r1-70b');
    expect(distill.key).not.toBe(r1.key);
    expect(distill.key).toBe('deepseekr1distillllama70b');
  });

  it('keeps Llama 3.1 405B out of the Llama 3.3 70B family', () => {
    expect(familyOf('llama-3.1-405b-nim').key).not.toBe('llama3370b');
  });

  it('keeps the local 8B distillation out of the full DeepSeek-R1 family', () => {
    expect(familyOf('ollama-deepseek-r1-8b').key).not.toBe('deepseekr1');
  });

  it('marks a merged family as inferred, and a declared one as not', () => {
    // Merged by normalisation alone — the reader is told the grouping was derived.
    expect(familyOf('llama-3.3-70b-nim').groupedByInference).toBe(true);
    // Single-offer families assert nothing about identity.
    expect(familyOf('gpt-4o').groupedByInference).toBe(false);
  });

  it('takes specification fields from a documented offer, and names the family after the model', () => {
    const family = familyOf('groq-llama-3.3-70b');

    // The family is offered by three gateways, and only the curated entries publish a window.
    expect(family.contextWindow).toBeGreaterThan(0);
    // A family must not be named after one gateway, so the `<Provider>: ` prefix is stripped.
    expect(family.name).not.toMatch(/^[^:]{1,40}:\s/);
    expect(family.name).toContain('Llama 3.3');
    // The reference offer is one of the offers, never an outside entry.
    expect(family.offers.map((o) => o.id)).toContain(family.referenceOffer.id);
  });

  it('lists offers best-first so the card and the table agree', () => {
    // The invariant only exists when there is something to recommend. A family whose every
    // offer is retired or deprecated has no recommendation, and the card must say so rather
    // than dress the cheapest dead listing as the pick.
    for (const family of groupModelsIntoFamilies(MODELS_DATA)) {
      if (!family.ranking.recommended) {
        expect(family.offers.every((offer) => !isRecommendable(offer))).toBe(true);
        continue;
      }
      expect(family.offers[0].id).toBe(family.ranking.recommended.id);
    }
  });

  it('recommends nothing for a family with no live offer', () => {
    // Llama 3.3 70B is the worked example: Groq ended its free and developer tiers in
    // August, Together removes it from serverless on 2026-10-22, and NVIDIA never hosted it.
    // Every offer is therefore historical, and the family must report no recommendation.
    const family = familyOf('llama-3.3-70b-nim');
    expect(family.ranking.recommended).toBeNull();
    expect(family.offers.every((offer) => !isRecommendable(offer))).toBe(true);
  });
});

describe('recommendedOffer', () => {
  it('prefers a live offer over a cheaper retired listing', () => {
    const family = makeFamily(
      makeModel({
        id: 'retired-cheap',
        familyId: 'same-model',
        lifecycle: 'retired',
        status: 'deprecated',
        pricing: {
          freeTier: true,
          freeTierDescription: 'Retired',
          inputPerMillion: 0,
          outputPerMillion: 0,
          priceSource: 'publisher'
        }
      }),
      makeModel({
        id: 'active-paid',
        familyId: 'same-model',
        lifecycle: 'active',
        pricing: {
          freeTier: false,
          freeTierDescription: 'Paid',
          inputPerMillion: 2,
          outputPerMillion: 4,
          priceSource: 'publisher'
        }
      })
    );

    expect(family.offers.map((offer) => offer.id)).toEqual(['active-paid', 'retired-cheap']);
    expect(recommendedOffer(family).id).toBe('active-paid');
  });
});

describe('groupModelsIntoFamilies — registry listings join curated families', () => {
  it('puts an OpenRouter gpt-4o-mini listing in the same family as the curated one', () => {
    const families = groupModelsIntoFamilies([
      makeModel({ id: 'gpt-4o-mini', shortName: 'GPT-4o mini', providerId: 'openai' }),
      makeRegistryModel()
    ]);

    expect(families).toHaveLength(1);
    // Two different serving providers: OpenAI direct, and OpenRouter. Same model, two choices.
    expect(families[0].offers.map((o) => o.id).sort()).toEqual([
      'gpt-4o-mini',
      'or-openai__gpt-4o-mini'
    ]);
    expect(families[0].groupedByInference).toBe(true);
  });

  it('does not merge a registry listing into a different model', () => {
    const families = groupModelsIntoFamilies([
      makeModel({ id: 'gpt-4o', shortName: 'GPT-4o', providerId: 'openai' }),
      makeRegistryModel({ id: 'or-openai__gpt-4o-mini', shortName: 'GPT-4o mini' })
    ]);
    expect(families).toHaveLength(2);
  });

  it('reports a retired family as retired, rather than defaulting to operational', () => {
    // `bestStatus` takes a *minimum* over the family's offers. It used to seed that search from
    // `operational` — severity 0 — which made the comparison unsatisfiable, so the function was a
    // no-op that returned `operational` for every family. A family whose only provider had
    // retired therefore reported a status healthier than anything observed, which is precisely
    // the failure the provenance contract exists to prevent.
    const families = groupModelsIntoFamilies([makeModel({ status: 'deprecated' })]);

    expect(families).toHaveLength(1);
    expect(families[0].status).toBe('deprecated');
  });
});
