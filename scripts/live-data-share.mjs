/**
 * How much of the site is real and live.
 *
 * Run:  node scripts/live-data-share.mjs
 *
 * "Sourced" and "live" are different questions, and this answers the second one. A price can be
 * perfectly sourced (a dated link to the vendor's page) and still be a number a human typed last
 * week. This measures what the site actually **observed**: fetched over the network this session,
 * or measured by this client.
 *
 * It performs the real fetches — the keyless OpenRouter registry and each provider's status feed —
 * and mirrors `App.tsx`'s merge order exactly, so the counts describe what a visitor sees on a
 * cold load with no API key.
 *
 * Five outcomes per displayed field:
 *
 *   measured  this client observed it (a probe, an inference call, a status feed)
 *   live      fetched from the network this session
 *   hand      a curator typed it
 *   default   nothing observed it, but it renders as though something did  ← the dangerous one
 *   empty     nothing to show
 */
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });

try {
  const { MODELS_DATA } = await server.ssrLoadModule('/src/data/modelsData.ts');
  const { PROVIDERS } = await server.ssrLoadModule('/src/data/providersData.ts');
  const { attachProviderSources } = await server.ssrLoadModule('/src/services/providerSources.ts');
  const { fetchLiveGlobalModels } = await server.ssrLoadModule('/src/services/apiProber.ts');
  const { enrichFromRegistry } = await server.ssrLoadModule('/src/services/registryEnrichment.ts');
  const { fetchRealProviderStatuses } = await server.ssrLoadModule('/src/services/providerStatusService.ts');

  // ── 1. The live registry, for real.
  let liveModels = [];
  let registryError = null;
  try {
    liveModels = await fetchLiveGlobalModels();
  } catch (error) {
    registryError = String(error);
  }

  // ── 2. The status feeds, for real.
  let feedStatuses = {};
  let feedError = null;
  try {
    feedStatuses = await fetchRealProviderStatuses();
  } catch (error) {
    feedError = String(error);
  }

  // ── 3. Mirror App.tsx's merge, then apply the feeds exactly as App does.
  const attached = attachProviderSources(MODELS_DATA, PROVIDERS);
  const enriched = enrichFromRegistry(attached, liveModels);
  const existingIds = new Set(enriched.map((model) => model.id));
  const merged = [...enriched, ...liveModels.filter((model) => !existingIds.has(model.id))];

  const withStatus = merged.map((model) => {
    const reported = feedStatuses[model.providerId];
    if (!reported) return model;
    return { ...model, status: reported, metrics: { ...model.metrics, statusFromFeed: true } };
  });

  // ── 5. Optionally run the app's own telemetry sweep, sequentially, exactly as it does.
  //
  // Without this the four measured fields read 0 — which is true of the catalogue *before* the
  // first sweep, not of what a visitor sees. `App.tsx` calls `runSweep()` on mount, so a browser
  // fills `latencyMs` within ~12s of load. Reporting the pre-sweep number as "what the site shows"
  // would be the same mistake as quoting a cold cache as a measurement.
  const sweepRequested = process.argv.includes('--sweep');
  const concurrentRequested = process.argv.includes('--concurrent');
  const repeatIndex = process.argv.indexOf('--repeat');
  const sweepRepeats = repeatIndex === -1 ? 1 : Math.max(1, Number(process.argv[repeatIndex + 1]) || 2);
  let afterSweep = withStatus;
  const runs = [];
  let probeLog = [];
  if (sweepRequested) {
    const { applyProviderProbes } = await server.ssrLoadModule('/src/services/applyProbe.ts');
    const { measureRealProviderLatency } = await server.ssrLoadModule('/src/services/providerStatusService.ts');
    const providerIds = [...new Set(withStatus.map((model) => model.providerId))];
    const mode = concurrentRequested ? 'CONCURRENT (every gateway at once)' : 'sequential (one at a time)';
    console.log(`\nRunning ${sweepRepeats} real sweep(s) over ${providerIds.length} providers — ${mode}…`);

    const probeOne = async (providerId) => {
      try {
        return { providerId, ...(await measureRealProviderLatency(providerId)) };
      } catch (error) {
        return { providerId, latencyMs: null, httpCode: null, status: 'error', statusVerified: false, error: String(error) };
      }
    };

    for (let run = 0; run < sweepRepeats; run += 1) {
      // Sequential is the app's design: chained one at a time so no two probes share an outbound
      // path. `--concurrent` exists only to measure what breaking that rule does to the numbers.
      const readings = concurrentRequested
        ? await Promise.all(providerIds.map(probeOne))
        : await providerIds.reduce(async (previous, providerId) => {
            const collected = await previous;
            collected.push(await probeOne(providerId));
            return collected;
          }, Promise.resolve([]));

      for (const reading of readings) {
        afterSweep = applyProviderProbes(afterSweep, { [reading.providerId]: reading }, 24);
      }
      runs.push(readings);
      probeLog = readings;
      console.log(`  sweep ${run + 1} of ${sweepRepeats} complete`);
    }
  }

  // ── 4. Classify each displayed field.
  const present = (value) => value !== undefined && value !== null && !(Array.isArray(value) && value.length === 0);
  const fromRegistry = (model, field) => model.provenance?.[field]?.authority === 'registry';
  const isGatewayListing = (model) => model.gatewayId === 'openrouter';

  // `displayed` is load-bearing and was missing from the first version of this script. Three of
  // these fields — `modality`, `knowledgeCutoff`, `releaseDate` — are written by `apiProber` and
  // `registryEnrichment` but **read by no component**, so counting them as displayed values
  // inflated the denominator and the empty bucket by 1,461. `renders` is the string a reader
  // actually sees when the value is empty.
  const FIELDS = [
    { field: 'price', displayed: true, renders: 'Not published', of: (m) => (isGatewayListing(m) ? 'live' : present(m.pricing.inputPerMillion) || present(m.pricing.outputPerMillion) ? 'hand' : 'empty') },
    { field: 'contextWindow', displayed: true, renders: '—', of: (m) => (fromRegistry(m, 'contextWindow') ? 'live' : present(m.contextWindow) ? 'hand' : 'empty') },
    { field: 'modality', displayed: false, renders: 'nothing — no component reads it', of: (m) => (fromRegistry(m, 'modality') ? 'live' : 'empty') },
    { field: 'knowledgeCutoff', displayed: false, renders: 'nothing — no component reads it', of: (m) => (fromRegistry(m, 'knowledgeCutoff') ? 'live' : 'empty') },
    { field: 'releaseDate', displayed: false, renders: 'nothing — no component reads it', of: (m) => (fromRegistry(m, 'releaseDate') ? 'live' : present(m.releaseDate) ? 'hand' : 'empty') },
    { field: 'description', displayed: true, renders: 'omitted', of: (m) => (isGatewayListing(m) ? 'live' : present(m.description) ? 'hand' : 'empty') },
    { field: 'freeTierType', displayed: true, renders: 'omitted', of: (m) => (isGatewayListing(m) ? 'live' : 'hand') },
    { field: 'rateLimits', displayed: true, renders: 'Not published', of: (m) => (present(m.rateLimits.rpm) || present(m.rateLimits.rpd) || present(m.rateLimits.tpm) || present(m.rateLimits.notes) ? 'hand' : 'empty') },
    { field: 'parameterSize', displayed: true, renders: 'row omitted', of: (m) => (present(m.parameterSize) ? 'hand' : 'empty') },
    { field: 'bestFor', displayed: true, renders: 'omitted', of: (m) => (isGatewayListing(m) ? 'live' : present(m.bestFor) ? 'hand' : 'empty') },
    // A probe sets `status` too, so a probed model's status is observed — not just a feed's.
    // Counting only `statusFromFeed` here was wrong and overstated the unobserved defaults.
    { field: 'status', displayed: true, renders: 'a status pill', of: (m) => (m.metrics.statusFromFeed || m.metrics.probed ? 'measured' : 'default') },
    { field: 'latencyMs', displayed: true, renders: '—', of: (m) => (present(m.metrics.latencyMs) ? 'measured' : 'empty') },
    { field: 'ttftMs', displayed: true, renders: '—', of: (m) => (present(m.metrics.ttftMs) ? 'measured' : 'empty') },
    { field: 'tokensPerSec', displayed: true, renders: '—', of: (m) => (present(m.metrics.tokensPerSec) ? 'measured' : 'empty') },
    { field: 'lastHttpCode', displayed: true, renders: 'shown only after a probe', of: (m) => (present(m.metrics.lastHttpCode) ? 'measured' : 'empty') }
  ];

  const BUCKETS = ['measured', 'live', 'hand', 'default', 'empty'];
  const tallyFields = (models) =>
    FIELDS.map((spec) => {
      const tally = Object.fromEntries(BUCKETS.map((bucket) => [bucket, 0]));
      for (const model of models) tally[spec.of(model)] += 1;
      const { of: _classify, ...described } = spec;
      return { ...described, ...tally };
    });

  const perField = tallyFields(withStatus);
  const perFieldSwept = sweepRequested ? tallyFields(afterSweep) : null;

  const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
  const totals = Object.fromEntries(BUCKETS.map((bucket) => [bucket, sum(perField, bucket)]));
  totals.claims = BUCKETS.reduce((total, bucket) => total + totals[bucket], 0);
  totals.models = withStatus.length;
  totals.curated = MODELS_DATA.length;
  totals.liveListings = withStatus.filter(isGatewayListing).length;

  // The same tally restricted to fields a component actually renders.
  const shownFields = perField.filter((row) => row.displayed);
  const shown = Object.fromEntries(BUCKETS.map((bucket) => [bucket, sum(shownFields, bucket)]));
  shown.claims = BUCKETS.reduce((total, bucket) => total + shown[bucket], 0);

  const pad = (text, width) => String(text).padEnd(width);
  const share = (n, of) => `${((n / of) * 100).toFixed(1)}%`;

  console.log(`\nLive registry: ${registryError ? `FAILED — ${registryError}` : `${liveModels.length} listings fetched`}`);
  console.log(`Status feeds:  ${feedError ? `FAILED — ${feedError}` : `${Object.keys(feedStatuses).length} of ${PROVIDERS.length} providers answered`}`);
  console.log(`\nCatalogue on a cold load: ${totals.models} models`);
  console.log(`  hand-curated entries      ${totals.curated}`);
  console.log(`  live registry listings    ${totals.liveListings}`);
  console.log(`  curated that gained live facts: ${enriched.filter((m, i) => m !== attached[i]).length}`);

  console.log(`\n── PER FIELD (${FIELDS.length} tracked x ${totals.models} models) ──`);
  console.log(`${pad('shown', 7)}${pad('field', 18)}${pad('measured', 10)}${pad('live', 8)}${pad('hand', 8)}${pad('default', 9)}${pad('empty', 8)}`);
  for (const row of perField) {
    console.log(
      `${pad(row.displayed ? 'yes' : 'NO', 7)}${pad(row.field, 18)}${pad(row.measured, 10)}${pad(row.live, 8)}${pad(row.hand, 8)}${pad(row.default, 9)}${pad(row.empty, 8)}`
    );
  }

  const report = (label, tally, of) => {
    console.log(`\n── ${label} (${tally.claims} values) ──`);
    console.log(`  measured  this client observed      ${pad(tally.measured, 6)} ${share(tally.measured, of)}`);
    console.log(`  live      fetched this session      ${pad(tally.live, 6)} ${share(tally.live, of)}`);
    console.log(`  hand      a curator typed it        ${pad(tally.hand, 6)} ${share(tally.hand, of)}`);
    console.log(`  default   RENDERS AS OBSERVED       ${pad(tally.default, 6)} ${share(tally.default, of)}`);
    console.log(`  empty     nothing to show           ${pad(tally.empty, 6)} ${share(tally.empty, of)}`);
    console.log(`  real or live: ${tally.measured + tally.live} (${share(tally.measured + tally.live, of)})`);
  };

  report('TOTALS — ALL TRACKED FIELDS', totals, totals.claims);
  report('TOTALS — THE FIELDS THE UI ACTUALLY RENDERS', shown, shown.claims);

  console.log(`\n── WHAT "EMPTY" MEANS, FIELD BY FIELD ──`);
  console.log(`Empty is \`undefined\`, \`null\` or \`[]\` — no value at all. It is not zero, not a guess,`);
  console.log(`and not a claim: it is the field the app declines to fill. What the reader sees:\n`);
  for (const row of [...perField].filter((entry) => entry.empty > 0).sort((a, b) => b.empty - a.empty)) {
    const suffix = row.displayed ? '' : '   [not rendered by any component]';
    console.log(`  ${pad(row.empty, 5)} ${pad(row.field, 18)} → ${row.renders}${suffix}`);
  }
  const hiddenEmpty = sum(perField.filter((row) => !row.displayed), 'empty');
  console.log(`\n  ${sum(perField, 'empty')} empty in total; ${hiddenEmpty} of them are in fields no component reads.`);

  if (sweepRequested) {
    const MEASURED = ['latencyMs', 'ttftMs', 'tokensPerSec', 'lastHttpCode'];
    const tallyFor = (models) =>
      MEASURED.map((field) => {
        const spec = FIELDS.find((entry) => entry.field === field);
        let measured = 0;
        for (const model of models) if (spec.of(model) === 'measured') measured += 1;
        return { field, measured };
      });

    const before = tallyFor(withStatus);
    const after = tallyFor(afterSweep);

    console.log(`\n── AFTER A REAL SWEEP — the four measured fields (of ${afterSweep.length} models) ──`);
    console.log(`${pad('field', 16)}${pad('before', 9)}${pad('after', 9)}`);
    for (let index = 0; index < MEASURED.length; index += 1) {
      console.log(`${pad(before[index].field, 16)}${pad(before[index].measured, 9)}${pad(after[index].measured, 9)}`);
    }

    const swept = Object.fromEntries(BUCKETS.map((bucket) => [bucket, sum(perFieldSwept, bucket)]));
    const sweptShown = perFieldSwept.filter((row) => row.displayed);
    const sweptShownTally = Object.fromEntries(BUCKETS.map((bucket) => [bucket, sum(sweptShown, bucket)]));
    const sweptClaims = BUCKETS.reduce((total, bucket) => total + swept[bucket], 0);
    const sweptShownClaims = BUCKETS.reduce((total, bucket) => total + sweptShownTally[bucket], 0);

    console.log(`\n── TOTALS AFTER THE SWEEP — the fields the UI renders (${sweptShownClaims} values) ──`);
    for (const bucket of BUCKETS) {
      console.log(`  ${pad(bucket, 10)}${pad(sweptShownTally[bucket], 7)} ${share(sweptShownTally[bucket], sweptShownClaims)}`);
    }
    console.log(`  real or live: ${sweptShownTally.measured + sweptShownTally.live} (${share(sweptShownTally.measured + sweptShownTally.live, sweptShownClaims)})`);
    console.log(`  (all 15 tracked fields: ${swept.measured + swept.live} of ${sweptClaims} = ${share(swept.measured + swept.live, sweptClaims)})`);

    const answered = probeLog.filter((entry) => entry.latencyMs !== null).length;
    const verified = probeLog.filter((entry) => entry.statusVerified).length;
    console.log(`\n  ${answered} of ${probeLog.length} providers completed a real round trip`);
    console.log(`  ${verified} of ${probeLog.length} returned a CORS-readable status, so lastHttpCode could fill`);
    console.log(`  ttftMs and tokensPerSec stay empty — a reachability probe cannot observe either.`);

    const live = probeLog.filter((entry) => entry.latencyMs !== null).map((entry) => entry.latencyMs);
    if (live.length > 1) {
      const fastest = Math.min(...live);
      const slowest = Math.max(...live);
      console.log(`\n  spread across providers: ${fastest}ms – ${slowest}ms  (${(slowest / fastest).toFixed(1)}×)`);
      console.log(`  that spread IS the signal. Collapse it and every gateway reads the same.`);
    }

    // Which models are still empty *after* the sweep, and are they the local ones? The answer is
    // no: emptiness is spread across the whole catalogue, and the local entries are a tiny corner
    // of it. Worth printing, because "empty" is easy to mistake for "the offline ones".
    const stillEmpty = afterSweep.filter((model) => model.metrics.latencyMs === null);
    const grouped = new Map();
    for (const model of stillEmpty) {
      if (!grouped.has(model.providerId)) grouped.set(model.providerId, []);
      grouped.get(model.providerId).push(model);
    }
    console.log(`\n  ${stillEmpty.length} of ${afterSweep.length} models still have no latency reading:`);
    for (const [providerId, list] of grouped) {
      const local = list.filter((model) => model.endpointUrl.includes('localhost')).length;
      console.log(`    ${pad(providerId, 14)}${pad(list.length, 5)} model(s), ${local} of them local`);
      for (const model of list.slice(0, 5)) console.log(`        ${model.id}`);
    }
    const localTotal = afterSweep.filter((model) => model.endpointUrl.includes('localhost')).length;
    console.log(`\n  for scale: the catalogue holds ${localTotal} local-endpoint model(s) out of ${afterSweep.length}`);
    console.log(`  empty is a property of every model, not of the local ones.`);
    console.log(`\n  per provider:`);
    for (const entry of probeLog) {
      console.log(
        `    ${pad(entry.providerId, 14)}${pad(entry.latencyMs === null ? 'no round trip' : `${entry.latencyMs}ms`, 16)}${pad(entry.httpCode === null ? 'opaque' : `HTTP ${entry.httpCode}`, 12)}${entry.status}`
      );
    }

    // Why group 2 cannot be sourced, demonstrated rather than asserted: measure the same
    // providers twice, moments apart, from the same machine. A figure that is a *property of the
    // model* would repeat. A figure that is a *reading* will not.
    if (runs.length > 1) {
      console.log(`\n── THE SAME PROVIDERS, MEASURED ${runs.length} TIMES ──`);
      console.log(`${pad('provider', 14)}${runs.map((_, index) => pad(`run ${index + 1}`, 12)).join('')}spread`);
      let moved = 0;
      let compared = 0;
      for (let index = 0; index < runs[0].length; index += 1) {
        const providerId = runs[0][index].providerId;
        const values = runs.map((run) => run[index].latencyMs);
        const numbers = values.filter((value) => value !== null);
        const spread = numbers.length > 1 ? `${Math.min(...numbers)}–${Math.max(...numbers)}ms` : '—';
        if (numbers.length > 1) {
          compared += 1;
          if (Math.max(...numbers) !== Math.min(...numbers)) moved += 1;
        }
        console.log(
          `${pad(providerId, 14)}${values.map((value) => pad(value === null ? 'no reply' : `${value}ms`, 12)).join('')}${spread}`
        );
      }
      console.log(`\n  ${moved} of ${compared} providers returned a DIFFERENT figure on the second run.`);
      console.log(`  A number that changes between two runs is a reading, not a property of the model.`);
    }
  }

  console.log(`\n── TYPICAL CARD (share of the 15 fields) ──`);
  const byKind = [
    ['curated entry', withStatus.filter((model) => !isGatewayListing(model))],
    ['registry listing', withStatus.filter(isGatewayListing)]
  ];
  for (const [label, set] of byKind) {
    const tally = Object.fromEntries(BUCKETS.map((bucket) => [bucket, 0]));
    for (const model of set) for (const spec of FIELDS) tally[spec.of(model)] += 1;
    const size = set.length * FIELDS.length;
    const parts = BUCKETS.map((bucket) => `${bucket} ${((tally[bucket] / size) * 100).toFixed(0)}%`).join('  ');
    console.log(`  ${pad(label, 18)} n=${pad(set.length, 5)} ${parts}`);
  }

  // How many models the free-only batch measurement would target. Tier 2 runs one real call per
  // model, so this is the size of the only action on the site that spends money — and the gate is
  // an exact published price of zero, which is why it is far smaller than the catalogue.
  const { isFreeToCall } = await server.ssrLoadModule('/src/services/metricSelectors.ts');
  const { isMeasurableFormat } = await server.ssrLoadModule('/src/services/inferenceProbe.ts');
  const freeToCall = withStatus.filter(isFreeToCall);
  const freeAndSpeakable = freeToCall.filter(isMeasurableFormat);
  console.log(`\n── THE FREE-ONLY MEASUREMENT BATCH (tier 2) ──`);
  console.log(`  ${freeToCall.length} of ${withStatus.length} models publish a price of exactly zero`);
  console.log(`  ${freeAndSpeakable.length} of those also use a format this app can speak`);
  console.log(`  the rest would be measured through the per-model button, where the cost is your choice`);

  console.log(`\n── PROVIDER STATUS PILLS (rendered by ModelCatalog) ──`);  const providerDefaults = PROVIDERS.filter((provider) => !feedStatuses[provider.id]).length;
  console.log(`  ${PROVIDERS.length} providers, all with overallStatus: 'operational' hardcoded in providersData.ts`);
  console.log(`  ${PROVIDERS.length - providerDefaults} of them had a feed answer this run; ${providerDefaults} still show a default`);
  console.log(`  nothing writes Provider.overallStatus at runtime — it is a constant, not an observation`);

  process.stdout.write(`\nJSON ${JSON.stringify({ totals, perField })}\n`);
} finally {
  await server.close();
}
