import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BenchmarkQuality } from './BenchmarkQuality';
import { makeModel } from '../test/makeModel';

const SOURCE = {
  url: 'https://www.swebench.com/',
  authority: 'vendor' as const,
  title: 'SWE-bench Verified leaderboard',
  readAt: '2026-10-20'
};

describe('BenchmarkQuality', () => {
  it('states the absence explicitly when no score was recorded', () => {
    const html = renderToString(<BenchmarkQuality model={makeModel()} />);

    expect(html).toContain('No benchmark score is recorded');
    expect(html).not.toContain('%');
  });

  it('renders each score with its definition and citation', () => {
    const model = makeModel({
      benchmarks: { 'swe-bench-verified': { score: 77.2, source: SOURCE } }
    });

    const html = renderToString(<BenchmarkQuality model={model} />);

    expect(html).toContain('SWE-bench Verified');
    expect(html).toContain('77.2%');
    expect(html).toContain('https://www.swebench.com/');
    expect(html).toContain('2026-10-20');
    expect(html).toContain('vendor');
  });

  it('renders nothing that looks like a score when the only entry is uncited', () => {
    const model = makeModel({
      benchmarks: { 'swe-bench-verified': { score: 99, source: undefined as never } }
    });

    const html = renderToString(<BenchmarkQuality model={model} />);

    expect(html).toContain('No benchmark score is recorded');
  });
});
