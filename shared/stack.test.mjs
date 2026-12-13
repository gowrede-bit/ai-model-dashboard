import { describe, expect, it } from 'vitest';
import {
  buildStackReport,
  createCatalogueIndex,
  estimateMonthlyCost,
  renderStackBadge,
  renderStackReportMarkdown,
  renderStackReportText,
  reportHeadline
} from './stack.mjs';

const CATALOGUE = [
  {
    id: 'frontier-a',
    name: 'Frontier A',
    shortName: 'Frontier A',
    provider: 'Provider A',
    providerId: 'provider-a',
    category: 'coding',
    lifecycle: 'active',
    inputPerMillion: 10,
    outputPerMillion: 30,
    contextWindow: 200_000,
    freeTier: false
  },
  {
    id: 'frontier-b',
    name: 'Frontier B',
    shortName: 'Frontier B',
    provider: 'Provider B',
    providerId: 'provider-b',
    category: 'coding',
    lifecycle: 'active',
    inputPerMillion: 2,
    outputPerMillion: 8,
    contextWindow: 400_000,
    freeTier: false
  },
  {
    id: 'retired-c',
    name: 'Retired C',
    shortName: 'Retired C',
    provider: 'Provider C',
    providerId: 'provider-c',
    category: 'coding',
    lifecycle: 'retired',
    retiredAt: '2025-10-28',
    successorId: 'frontier-b',
    successorLabel: 'Frontier B',
    inputPerMillion: 3,
    outputPerMillion: 15
  },
  {
    id: 'doomed-e',
    name: 'Doomed E',
    shortName: 'Doomed E',
    provider: 'Provider E',
    providerId: 'provider-e',
    category: 'coding',
    lifecycle: 'deprecated',
    deprecatedAt: '2026-10-14',
    retiresAt: '2027-01-14',
    successorId: 'frontier-b',
    successorLabel: 'Frontier B',
    inputPerMillion: 3,
    outputPerMillion: 15
  },
  {
    id: 'unpriced-d',
    name: 'Unpriced D',
    shortName: 'Unpriced D',
    provider: 'Provider D',
    providerId: 'provider-d',
    category: 'chat',
    lifecycle: 'active',
    inputPerMillion: null,
    outputPerMillion: null
  },
  {
    id: 'free-e',
    name: 'Free E',
    shortName: 'Free E',
    provider: 'Provider E',
    providerId: 'provider-e',
    category: 'coding',
    lifecycle: 'active',
    inputPerMillion: 0,
    outputPerMillion: 0,
    freeTier: true
  }
];

describe('shared stack core', () => {
  it('resolves a model by catalogue id and provider upstream id', () => {
    const index = createCatalogueIndex([
      ...CATALOGUE,
      { ...CATALOGUE[0], id: 'catalogue-id', upstreamModelId: 'vendor/model-real' }
    ]);
    expect(index.get('catalogue-id')?.id).toBe('catalogue-id');
    expect(index.get('vendor/model-real')?.id).toBe('catalogue-id');
    expect(index.get('VENDOR/MODEL-REAL')?.id).toBe('catalogue-id');
  });

  it('starts the catalogue index with a search that never guesses', () => {
    const index = createCatalogueIndex(CATALOGUE);
    expect(index.search('frontier').map((entry) => entry.id)).toEqual(['frontier-a', 'frontier-b']);
    expect(index.search('nothing-like-this')).toEqual([]);
    expect(index.search('retired')).toEqual([]);
    expect(index.search('retired', { includeRetired: true }).map((entry) => entry.id)).toEqual([
      'retired-c'
    ]);
  });

  it('prices a zero rate as zero and an absent rate as unknown', () => {
    const index = createCatalogueIndex(CATALOGUE);
    const free = index.get('free-e');
    const unpriced = index.get('unpriced-d');
    expect(estimateMonthlyCost(free, { inputTokens: 1_000_000, outputTokens: 1_000_000 })).toBe(0);
    expect(estimateMonthlyCost(unpriced, { inputTokens: 1_000_000 })).toBeNull();
    expect(
      estimateMonthlyCost(index.get('frontier-a'), {
        inputTokens: 2_000_000,
        outputTokens: 500_000
      })
    ).toBe(35);
  });

  it('marks a retired model retired even when the provider still answers', () => {
    const report = buildStackReport({
      stack: { name: 'Production', models: [{ id: 'retired-c', inputTokens: 1_000_000 }] },
      catalogue: CATALOGUE,
      statusByProvider: { 'provider-c': 'operational' }
    });
    expect(report.models[0].risk).toBe('retired');
    expect(report.models[0].deprecation?.replacement).toBe('Frontier B');
    expect(report.summary.retired).toBe(1);
    expect(report.warnings.join(' ')).toContain('retired');
  });

  it('reports a down provider as down before lifecycle', () => {
    const report = buildStackReport({
      stack: { name: 'Production', models: ['frontier-b'] },
      catalogue: CATALOGUE,
      statusByProvider: { 'provider-b': 'down' }
    });
    expect(report.models[0].risk).toBe('down');
    expect(report.summary.down).toBe(1);
  });

  it('does not turn no status into healthy', () => {
    const report = buildStackReport({
      stack: { name: 'Production', models: ['frontier-a'] },
      catalogue: CATALOGUE
    });
    expect(report.models[0].risk).toBe('unknown');
    expect(report.summary.healthy).toBe(0);
    expect(report.summary.statusUnknown).toBe(1);
    expect(report.warnings.join(' ')).toContain('no recorded provider status');
  });

  it('finds a cheaper alternative in the same category', () => {
    const report = buildStackReport({
      stack: { name: 'Production', models: ['frontier-a'] },
      catalogue: CATALOGUE,
      statusByProvider: { 'provider-a': 'operational' }
    });
    expect(report.models[0].alternatives[0].id).toBe('frontier-b');
    expect(report.models[0].alternatives[0].reason).toContain('cheaper');
  });

  it('keeps a model outside the catalogue visible and unresolved', () => {
    const report = buildStackReport({
      stack: { name: 'Production', models: ['not-in-catalogue'] },
      catalogue: CATALOGUE
    });
    expect(report.models[0].found).toBe(false);
    expect(report.models[0].risk).toBe('unknown');
    expect(report.summary.unresolved).toBe(1);
    expect(report.warnings.join(' ')).toContain('could not be resolved');
  });

  it('counts down to a removal the publisher has dated', () => {
    // A date the publisher gave is the strongest thing in the report, so it is counted rather
    // than printed bare: "in 32 days" lands differently from "on 14 Jan 2027".
    const now = Date.parse('2026-12-13T00:00:00.000Z');
    const report = buildStackReport({
      stack: { name: 'Production', models: ['doomed-e'] },
      catalogue: CATALOGUE,
      statusByProvider: { 'provider-e': 'operational' },
      now
    });

    const model = report.models[0];
    expect(model.deprecation?.retiresAt).toBe('2027-01-14');
    expect(model.deprecation?.daysUntilRetirement).toBe(32);
    expect(report.summary.removingSoon).toBe(1);
    expect(report.warnings.join(' ')).toContain('removed from the API on 2027-01-14');
    expect(renderStackReportText(report)).toContain('32 days from now');
    expect(reportHeadline(report)).toContain('stop being served soon');
  });

  it('renders text, markdown and a badge without inventing a price', () => {
    const report = buildStackReport({
      stack: { name: 'Production', models: ['frontier-a', 'unpriced-d'] },
      catalogue: CATALOGUE,
      statusByProvider: { 'provider-a': 'operational' }
    });
    const text = renderStackReportText(report);
    const markdown = renderStackReportMarkdown(report);
    const badge = renderStackBadge(report);
    expect(text).toContain('Production');
    expect(text).toContain('Not published');
    // The model name is a link to the model's own page: the report is the thing people paste
    // into an issue, and the link is what turns it into a visit.
    expect(markdown).toContain('| [Frontier A](https://aimodeldashboard.com/models/frontier-a) |');
    expect(badge).toContain('<svg');
    expect(badge).toContain('unknown');
  });
});
