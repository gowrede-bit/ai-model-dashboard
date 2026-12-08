import { describe, expect, it } from 'vitest';
import { buildSystemPrompt, TOOL_SPECS } from './prompt.mjs';

/**
 * The prompt's counts are claims, and a claim in a prompt reaches the reader as an answer.
 *
 * These tests exist because the catalogue line once said "514 entries: 45 hand-curated" long
 * after the digest held 594 entries and 125 curated rows. The assistant then described a
 * catalogue smaller than the one its own tool searched. The fix is not a new number in the
 * string; it is passing the digest's counts in and pinning that they are the ones rendered.
 */
describe('buildSystemPrompt', () => {
  const siteContext = { tab: 'catalog' };

  it("uses the digest's own counts, not a number typed when the catalogue was smaller", () => {
    const prompt = buildSystemPrompt(siteContext, null, { total: 594, curated: 125, registry: 469 });

    expect(prompt).toContain('594 entries: 125 hand-curated and 469 registry listings');
    expect(prompt).not.toContain('514');
  });

  it('claims no count at all when the digest is absent', () => {
    const prompt = buildSystemPrompt(siteContext, null, null);

    expect(prompt).toContain('The catalogue, via search_catalogue.');
    expect(prompt).not.toMatch(/\d+ entries:/);
  });

  it('names the evidence tool and treats its dated facts as citable', () => {
    const prompt = buildSystemPrompt(siteContext, null, { total: 1, curated: 1, registry: 0 });

    expect(prompt).toContain('evidence_graph');
    expect(prompt).toContain('Every fact carries its date');
    expect(prompt).toMatch(
      /Every number must come from a search_catalogue result, an evidence_graph result/
    );
  });
});

describe('the tool declarations', () => {
  it('does not hard-code a catalogue count in the search description', () => {
    const search = TOOL_SPECS.find((spec) => spec.function.name === 'search_catalogue');

    expect(search.function.description).not.toMatch(/\d+ entries/);
  });

  it('declares evidence_graph with a bounded window', () => {
    const evidence = TOOL_SPECS.find((spec) => spec.function.name === 'evidence_graph');

    expect(evidence.function.parameters.properties).toMatchObject({
      modelId: { type: 'string' },
      gatewayId: { type: 'string' },
      days: { type: 'number', minimum: 1, maximum: 90, default: 30 }
    });
    // The result is a summary, and the model has to be told so — a clipped result read as a
    // broken tool and made it ask again, four times, for the same subject.
    expect(evidence.function.description).toMatch(/summary of the newest points/);
    expect(evidence.function.description).toMatch(/do not repeat the same call/);
  });
});
