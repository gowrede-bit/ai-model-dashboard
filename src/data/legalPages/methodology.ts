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
      heading: 'What a gateway round trip here is \u2014 and what it is not',
      blocks: [
        {
          kind: 'p',
          text: 'The figure beside a provider is a round trip from your own machine to that provider\u2019s gateway: DNS, TCP, TLS and the request. It is a measurement of one path, not of the provider\u2019s capability, and it is not comparable with a figure taken on someone else\u2019s network. That is not a weakness to apologise for \u2014 it is the only honest place to stand when the reader wants to know what *their* calls will feel like.'
        },
        {
          kind: 'ul',
          items: [
            'It is one path, not a population. One city, one ISP, one VPN-or-not. Two readers can see 80ms and 600ms for the same provider in the same minute, and both numbers are right.',
            'The first request opens a connection; a client that keeps it open pays only the request. Press the measured figure to take a second, back-to-back request and see the two side by side.',
            'It is the provider\u2019s front door, not the model. The same figure sits beside every model that provider serves.',
            'A slow reading is judged against your own history for that gateway \u2014 the last thirty readings from this browser \u2014 and not against a fixed threshold that belongs to nobody.',
            'A reading is never inflated by a floor. The old code reported 12ms for anything faster, which made a real 4ms request look like 12ms; the floor is now the clock\u2019s own resolution, measured rather than guessed.',
            'The provider scorecards are this site\u2019s own collector, six-hourly, from one machine. They answer \u201cwas it answering\u201d and \u201chow does it compare with itself over time\u201d \u2014 not \u201chhow fast is it for you\u201d. Their latency figures are the repeat request over a connection that was already open, because that is the request time an application in steady state sees; the collector\u2019s first request, with its DNS, TCP and TLS, is kept beside it.'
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
