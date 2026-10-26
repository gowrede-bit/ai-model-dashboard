import type { BenchmarkId } from '../types/model';

/**
 * The benchmarks this catalogue records scores for.
 *
 * WHY A CLOSED CATALOGUE
 * A free-text benchmark field cannot be compared, labelled or validated, and the 2026-10-20
 * survey of the comparison sites found exactly the failure that invites: SWE-bench Verified
 * figures quoted by four sites that disagree with each other by more than ten points, because
 * each silently mixes the agentic harness, the scaffold and the date into one unlabelled number.
 * Every score recorded against an id here inherits that id's definition and citation rule, so
 * the card and the drawer can state what was measured alongside the score.
 *
 * WHY THE URL LIVES HERE
 * A benchmark's leaderboard is a fact about the benchmark, not about any one model — the same
 * reasoning that keeps a pricing URL on the `Provider` and copies it onto models in
 * `attachProviderSources`. Each score still carries its own `SourceRef` (a curator may cite a
 * vendor's own model page that quotes the figure); this is the canonical leaderboard the
 * citation is expected to point at.
 */
export interface BenchmarkDefinition {
  id: BenchmarkId;
  /** Display name, as the benchmark publisher writes it. */
  label: string;
  /** What the benchmark measures — shown next to the score, because the label alone is not enough. */
  measures: string;
  /** The benchmark publisher's own leaderboard: the only authority that may cite a score. */
  leaderboardUrl: string;
  /** The date the leaderboard URL was last read, ISO. A source with no date cannot be re-checked. */
  readAt: string;
}

export const BENCHMARKS: BenchmarkDefinition[] = [
  {
    id: 'swe-bench-verified',
    label: 'SWE-bench Verified',
    measures: 'Real GitHub issues resolved end-to-end, human-filtered for solvable tasks',
    leaderboardUrl: 'https://www.swebench.com/',
    readAt: '2026-10-20'
  },
  {
    id: 'gpqa-diamond',
    label: 'GPQA Diamond',
    measures: 'Graduate-level science questions, hardest expert-written subset',
    leaderboardUrl: 'https://epoch.ai/benchmarks/gpqa-diamond',
    readAt: '2026-10-20'
  },
  {
    id: 'terminal-bench',
    label: 'Terminal-Bench',
    measures: 'Multi-step tasks completed in a real terminal environment',
    leaderboardUrl: 'https://www.tbench.ai/leaderboard',
    readAt: '2026-10-20'
  },
  {
    id: 'hle',
    label: "Humanity's Last Exam",
    measures: 'Expert-level questions across the sciences and humanities, closed-book',
    leaderboardUrl: 'https://lastexam.ai/',
    readAt: '2026-10-20'
  },
  {
    id: 'aime-2026',
    label: 'AIME 2026',
    measures: 'Competition mathematics problems, pass@1',
    leaderboardUrl: 'https://artofproblemsolving.com/wiki/index.php/AIME_Problems_and_Solutions',
    readAt: '2026-10-20'
  }
];

/** Lookup by id, so a score can be rendered without scanning the catalogue. */
export const BENCHMARK_BY_ID: ReadonlyMap<BenchmarkId, BenchmarkDefinition> = new Map(
  BENCHMARKS.map((benchmark) => [benchmark.id, benchmark])
);
