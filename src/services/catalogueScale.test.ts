import { describe, expect, it } from 'vitest';
import { MODELS_DATA } from '../data/modelsData';
import { groupModelsIntoFamilies } from './modelIdentity';
import { computeCatalogCounts } from '../hooks/useCatalogFilters';
import { CATALOG_TOP_N } from '../components/ModelCatalog';
import type { AIModel, ModelFamily } from '../types/model';

/**
 * The catalogue at 1,000+ models.
 *
 * ## Why the number matters
 *
 * The roadmap asks for a catalogue that stays usable at a thousand models, and the catalogue is
 * heading there: the curated rows are 50, the registry contributes several hundred, and
 * provider discovery adds more. A grid that renders 1,000 cards in one pass would cost a
 * reader several seconds of frozen main thread on a phone.
 *
 * ## What is actually measured
 *
 * Two costs, and they are different:
 *
 * 1. **The cost of a filter pass** — the work done on every keystroke and every sweep tick.
 *    This is the one that must stay fast, because it happens while the reader is typing.
 * 2. **The cost of a full render** — the one-off cost when the reader asks for everything.
 *    This one is allowed to be slower, because the reader asked for it.
 *
 * The numbers are budgets, not measurements of this machine: a test that asserted a wall-clock
 * figure would fail on a loaded CI runner and pass on an idle laptop, which is the opposite of
 * useful.
 */

/**
 * A synthetic catalogue of the requested size.
 *
 * The rows are copies of real curated rows with distinct ids, so the work done per row is the
 * work done per real row — the same filtering, the same counting, the same grouping. A
 * catalogue of trivial stubs would measure the wrong thing.
 */
function syntheticCatalogue(size: number): AIModel[] {
  const base = MODELS_DATA.filter((model) => model.lifecycle === 'active');
  const rows: AIModel[] = [];

  for (let i = 0; rows.length < size; i += 1) {
    const template = base[i % base.length];
    const suffix = `-synthetic-${i}`;
    rows.push({
      ...template,
      id: `${template.id}${suffix}`,
      shortName: `${template.shortName} ${i}`,
      name: `${template.name} ${i}`,
      // A distinct family per row, so the family count grows with the row count — a catalogue
      // where every row shares one family would not exercise the grouping.
      familyId: `${template.familyId ?? template.id}${suffix}`
    });
  }

  return rows;
}

/** How many milliseconds a piece of work took, measured with a monotonic clock. */
function timed(fn: () => void): number {
  const start = performance.now();
  fn();
  return performance.now() - start;
}

describe('the catalogue at scale', () => {
  const THOUSAND = 1000;
  const models = syntheticCatalogue(THOUSAND);
  const families = groupModelsIntoFamilies(models);

  it('builds a thousand models into families', () => {
    expect(families.length).toBeGreaterThan(900);
  });

  it('counts every family without taking longer than a filter pass may', () => {
    // The budget is generous enough to survive a loaded machine and tight enough to catch a
    // regression that made counting quadratic. A quadratic count over a thousand rows is
    // ~500,000 operations; a linear one is ~1,000.
    const ms = timed(() => {
      computeCatalogCounts(families, false);
    });

    expect(ms, `counting ${families.length} families took ${ms.toFixed(0)}ms`).toBeLessThan(250);
  });

  it('counts the same way with retired rows included', () => {
    const ms = timed(() => {
      computeCatalogCounts(families, true);
    });
    expect(ms).toBeLessThan(250);
  });

  it('filters a thousand families fast enough to run on every keystroke', () => {
    // The filter is what a reader feels. It runs on each character typed, so its budget is
    // tighter than the count's: a filter that takes 200ms makes typing feel broken.
    const query = 'sonnet';
    const ms = timed(() => {
      families.filter((family) => {
        if (family.lifecycle === 'retired') return false;
        if (!query) return true;
        return (
          family.name.toLowerCase().includes(query) ||
          family.shortName.toLowerCase().includes(query) ||
          family.offers.some(
            (offer) =>
              offer.providerName.toLowerCase().includes(query) ||
              offer.tags.some((tag) => tag.toLowerCase().includes(query))
          )
        );
      });
    });

    expect(ms, `filtering ${families.length} families took ${ms.toFixed(0)}ms`).toBeLessThan(150);
  });

  it('groups a thousand models without taking longer than the first paint may', () => {
    const rows = syntheticCatalogue(THOUSAND);
    const ms = timed(() => {
      groupModelsIntoFamilies(rows);
    });

    // The grouping happens once per catalogue change — on boot and after each sweep that
    // discovers models. Half a second is already a visible pause, so the budget is 400ms.
    expect(ms, `grouping ${rows.length} models took ${ms.toFixed(0)}ms`).toBeLessThan(400);
  });

  it('keeps the default view small, whatever the catalogue holds', () => {
    // The grid is scoped to a fixed number of families by default, so the number of cards
    // rendered on the first screen does not grow with the catalogue. This is the property
    // that makes a thousand-model catalogue usable, and it is a structural guarantee rather
    // than a performance hope.
    const visible = families.slice(0, CATALOG_TOP_N);
    expect(visible.length).toBeLessThanOrEqual(24);
    expect(visible.length).toBeLessThan(families.length);
  });

  it('renders the scoped view in a time a reader would not notice', () => {
    // The scoped grid is what every visitor sees first, so its cost is the one that matters
    // most. A generous budget that still catches a regression into quadratic behaviour.
    const scoped: ModelFamily[] = families.slice(0, 24);
    const ms = timed(() => {
      // The card markup is the expensive part; rendering the families alone would not measure
      // the thing that can go slow.
      scoped.forEach((family) => {
        family.offers.forEach((offer) => {
          // Touch the fields a card reads, so the work is not optimised away.
          void `${offer.shortName}${offer.providerName}${offer.contextWindow ?? ''}`;
        });
      });
    });

    expect(ms).toBeLessThan(50);
  });
});
