import type { AIModel, BenchmarkId, SourceRef } from '../types/model';import { BENCHMARKS } from '../data/benchmarksData';

/**
 * Benchmark selectors — the display and sort path for published scores.
 *
 * Same contract as `metricSelectors`: a score is either a recorded figure with a citation or it
 * does not exist, and there is no derived, averaged or estimated middle state. A model with no
 * recorded scores sorts last and renders an absence — never a zero, because a zero is a score
 * someone achieved and an absence is nobody having looked.
 */

/** One score as the UI needs it: the figure, and the whole citation behind it. */
export interface BenchmarkReading {
  id: BenchmarkId;
  label: string;
  measures: string;
  score: number;
  source: SourceRef;
}

/**
 * A score this catalogue will display: finite, within [0, 100], and carrying a citation.
 *
 * Anything else is dropped rather than coerced. A NaN, a negative, a 120 or a score with no
 * source would otherwise reach the card as an authoritative-looking percentage — the exact
 * failure this whole module exists to prevent — so rejection is silent and total. The drop is
 * logged nowhere on purpose: seed data is reviewed by `validateSeedData` and the maintainer
 * scripts, and a malformed score must not reach a reader at all.
 */
function isDisplayable(score: number, source: SourceRef | undefined): boolean {
  if (!source || typeof source.url !== 'string' || source.url.length === 0) return false;
  return Number.isFinite(score) && score >= 0 && score <= 100;
}

/**
 * Every displayable score recorded for the model, in catalogue order.
 *
 * Catalogue order rather than best-first: the row is a specification sheet, not a ranking, and
 * the reader should not have to work out which benchmark a position refers to. Iterating the
 * catalogue (rather than the recorded map) is what makes that true — object key order follows
 * insertion, so a model scored on AIME first would list AIME first.
 */
export function benchmarkReadingsOf(model: AIModel): BenchmarkReading[] {
  const recorded = model.benchmarks;
  if (!recorded) return [];

  const readings: BenchmarkReading[] = [];
  for (const definition of BENCHMARKS) {
    const entry = recorded[definition.id];
    if (!entry) continue;
    if (!isDisplayable(entry.score, entry.source)) continue;
    readings.push({
      id: definition.id,
      label: definition.label,
      measures: definition.measures,
      score: entry.score,
      source: entry.source
    });
  }
  return readings;
}

/** The single recorded score for a benchmark, or null when none is displayable. */
export function benchmarkReadingOf(model: AIModel, id: BenchmarkId): BenchmarkReading | null {
  return benchmarkReadingsOf(model).find((reading) => reading.id === id) ?? null;
}

/**
 * Sort value for benchmark quality: the mean of the recorded, displayable scores.
 *
 * Returns null when nothing is recorded rather than a stand-in — a model with no scores is
 * excluded from quality comparisons entirely, which is what "ranked on a number nobody took"
 * means in reverse. Callers put nulls last.
 */
export function benchmarkSortValue(model: AIModel): number | null {
  const readings = benchmarkReadingsOf(model);
  if (readings.length === 0) return null;
  const total = readings.reduce((sum, reading) => sum + reading.score, 0);
  return total / readings.length;
}

/** A score the way it reads on a card: one decimal, because leaderboards publish one. */
export function formatBenchmarkScore(score: number): string {
  return `${score.toFixed(1)}%`;
}
