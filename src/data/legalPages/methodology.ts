import type { LegalPageContent } from '../legalPages';

export const METHODOLOGY_PAGE: LegalPageContent = {
  slug: 'methodology',
  title: 'Methodology',
  navLabel: 'Methodology',
  lead: 'What this site measures, what it records, and what it refuses to guess.',
  metaDescription:
    'AI Model Pulse methodology: live gateway probes and real one-call inference samples from your machine; recorded specs carry dated source references; four verification verdicts; an unknown shows as unknown.',
  sections: [
    {
      heading: 'Measured live, in front of you',
      blocks: [
        {
          kind: 'ul',
          items: [
            'Gateway round-trip time \u2014 one HTTP probe per provider gateway, one gateway at a time, from your browser or the local service. The header shows the cadence actually achieved, because a fixed \u201cevery 20 seconds\u201d would be a claim the sweep does not keep.',
            'Real inference samples \u2014 one streaming call per model, recording time to first token and output speed. Only with your key, and only when you press Measure. A probe that fails produces no sample, never a fabricated one.',
            'Provider status and incidents, from the publishers\u2019 own status feeds.'
          ]
        }
      ]
    },
    {
      heading: 'Recorded, not measured by us',
      blocks: [
        {
          kind: 'p',
          text: 'Context windows, prices, rate limits, free-tier terms, parameter counts, knowledge cutoffs and benchmark scores are read from what publishers have published. Every hand-written claim carries a source reference \u2014 the URL, who published it, and the date it was read. A figure with no source reads \u201cnot published\u201d; it is never shown as zero, and it is never estimated.'
        }
      ]
    },
    {
      heading: 'The four verdicts',
      blocks: [
        {
          kind: 'p',
          text: 'Where a second source exists to check against, a claim is machine-checked: availability, context window, lifecycle status, link and registry. The verdict is CONFIRMED, DIFFERS, REFERENCE or UNVERIFIED \u2014 a count of checks, not a badge of approval. Descriptions, \u201cbest for\u201d lists, categories and tags have no independent source to check them against, so they are counted and never called verified.'
        }
      ]
    },
    {
      heading: 'What this site does not measure',
      blocks: [
        {
          kind: 'ul',
          items: [
            'Output quality, accuracy or safety. A benchmark score is a citation from a published leaderboard; this site does not run benchmarks.',
            'Long-horizon uptime. A status feed and your own sweep are all anyone honestly has.',
            'Anything requiring a paid call you did not authorise.',
            'Anything with no source. An unknown shows as unknown.'
          ]
        }
      ]
    },
    {
      heading: 'Gateway versus publisher',
      blocks: [
        {
          kind: 'p',
          text: 'The provider id is who made the model; the gateway id is who answers the call. A price through an aggregator is labelled as the aggregator\u2019s rate, not the publisher\u2019s, and the rail a model is measured over is counted by whoever answers \u2014 because that is where your request goes.'
        }
      ]
    },
    {
      heading: 'Static pages versus the live app',
      blocks: [
        {
          kind: 'p',
          text: 'The per-model and comparison pages are generated from the curated catalogue. A static file cannot probe anything, so those pages show recorded values labelled as catalogue records \u2014 a static page that looked live would be claiming a measurement it never took.'
        }
      ]
    }
  ]
};
