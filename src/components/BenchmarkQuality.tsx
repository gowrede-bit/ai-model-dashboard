import React from 'react';
import { Info } from 'lucide-react';
import type { AIModel } from '../types/model';
import { benchmarkReadingsOf, formatBenchmarkScore } from '../services/benchmarkSelectors';

/**
 * The quality section of the model drawer: published benchmark scores, or an explicit absence.
 *
 * The empty state is the product, not a placeholder. As of 2026-10-20 no curated entry carries a
 * score, because the four comparison sites quote figures for SWE-bench Verified that disagree
 * with each other by more than ten points — so until each figure is read from the benchmark
 * publisher's own leaderboard and dated, this section says so instead of showing a number that
 * looks like knowledge.
 *
 * Every rendered score carries its citation inline: an unattributed benchmark score is exactly
 * the failure this catalogue exists to prevent.
 */
export const BenchmarkQuality: React.FC<{ model: AIModel }> = ({ model }) => {
  const readings = benchmarkReadingsOf(model);

  return (
    <section className="mp-section">
      <div className="mp-section__heading">
        <Info size={12} aria-hidden="true" />
        <span>Published benchmark scores</span>
        <span
          style={{
            marginLeft: 'auto',
            color: 'var(--text-tertiary)',
            fontFamily: 'var(--font-mono)'
          }}
        >
          {readings.length}
        </span>
      </div>

      {readings.length === 0 ? (
        <p className="mp-section__body" data-testid="benchmark-empty">
          No benchmark score is recorded for this model. A score appears here only when it has
          been read from the benchmark publisher&rsquo;s own leaderboard and carries a citation and
          a read date — comparison sites quote figures for the same benchmark that disagree with
          each other by more than ten points.
        </p>
      ) : (
        <ul className="mp-bench-list" data-testid="benchmark-list">
          {readings.map((reading) => (
            <li key={reading.id} className="mp-bench-row">
              <div className="mp-bench-row__head">
                <span className="mp-bench-row__label">{reading.label}</span>
                <span className="mp-bench-row__score">{formatBenchmarkScore(reading.score)}</span>
              </div>
              <div className="mp-bench-row__measures">{reading.measures}</div>
              <a
                className="mp-bench-row__source"
                href={reading.source.url}
                target="_blank"
                rel="noreferrer"
              >
                {reading.source.title ?? reading.source.url}
                <span className="mp-bench-row__meta">
                  {reading.source.authority} source · read {reading.source.readAt}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
