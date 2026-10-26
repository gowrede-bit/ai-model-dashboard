import type { AIModel, Provider, SourceRef } from '../types/model';
import { servingProviderId } from './apiProber';

/**
 * Attach each provider's own documentation to the models it serves.
 *
 * WHY THIS IS A PASS OVER THE LIST RATHER THAN FIELDS IN `modelsData.ts`
 *
 * The claim "GPT-4o costs $2.50 in / $10 out per 1M" is not a fact about the GPT-4o entry — it is
 * a fact about OpenAI's pricing page, which every OpenAI model shares. Typing the same URL onto
 * 45 entries creates 45 places for it to drift, and a drift here is silent: one entry keeps
 * pointing at a page that moved while the rest are correct, and nothing fails.
 *
 * So the URL lives once, on the `Provider`, and this pass copies it onto every model that
 * provider serves. Same reasoning as `priceLabel` qualifying a gateway figure inside the one
 * formatter instead of at each call site: one place to be right, one place to be wrong.
 *
 * WHICH PROVIDER
 *
 * `servingProviderId`, not `providerId`. The source of a price is whoever published the page you
 * would call to get that price — which for a registry listing is the gateway that serves it, not
 * the lab that trained the weights. Conflating the two is the same mistake that once sent an
 * OpenAI key to openrouter.ai.
 *
 * WHAT IT WILL NOT DO
 *
 *   - **It never overwrites a source.** An entry that names its own page keeps it. This pass can
 *     fill a gap, it cannot contradict a curator.
 *   - **It attaches nothing without a read date.** `SourceRef.readAt` is required because a link
 *     with no date looks current for ever, and a rate limit with no date is indistinguishable from
 *     one that was true two years ago. A provider with a URL but no `sourcesReadAt` gets no
 *     source — the honest outcome, since we cannot say when we read it.
 *   - **It does not invent a source for an absent URL.** Google publishes a rate-limits page that
 *     declines to state figures; Mistral's and NVIDIA's rate-limit URLs both 404'd on the
 *     2026-10-10 pass. Those providers carry no `rateLimitsUrl`, so their models get no
 *     `rateLimits.source` — which is the difference between `Not published` meaning *the vendor
 *     publishes none* and it meaning *nobody looked*.
 *
 * Authority is always `'vendor'` here: these are the provider's own pages, which are
 * authoritative for that provider's own service and for nothing else.
 */
export function attachProviderSources(models: AIModel[], providers: Provider[]): AIModel[] {
  if (providers.length === 0) return models;

  const byId = new Map(providers.map((provider) => [provider.id, provider]));

  return models.map((model) => {
    const provider = byId.get(servingProviderId(model));
    if (!provider) return model;

    const pricingSource = ref(provider.officialPricingUrl, provider.sourcesReadAt, `${provider.name} — pricing`);
    const limitsSource = ref(provider.rateLimitsUrl, provider.sourcesReadAt, `${provider.name} — rate limits`);

    // Returns the original object when nothing was added, so re-running this on every render does
    // not churn React state with a fresh object holding the same values.
    let next: AIModel | null = null;

    if (pricingSource && !model.pricing.source) {
      next = { ...(next ?? model) };
      next.pricing = { ...model.pricing, source: pricingSource };
    }

    if (limitsSource && !model.rateLimits.source) {
      next = { ...(next ?? model) };
      next.rateLimits = { ...model.rateLimits, source: limitsSource };
    }

    return next ?? model;
  });
}

/** A source reference, or nothing when either half is missing. */
function ref(url: string | undefined, readAt: string | undefined, title: string): SourceRef | undefined {
  if (!url || !readAt) return undefined;
  return { url, authority: 'vendor', title, readAt };
}

/**
 * The source for a model-level claim, if one was recorded.
 *
 * Kept beside the attach pass so callers read the map the same way it is written. Returns
 * `undefined` — never a placeholder — when nobody recorded a source, because an absent source is
 * a gap the UI must show as a gap.
 */
export function provenanceOf(model: AIModel, field: keyof NonNullable<AIModel['provenance']>): SourceRef | undefined {
  return model.provenance?.[field];
}
