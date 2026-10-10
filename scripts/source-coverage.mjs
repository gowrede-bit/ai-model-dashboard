/**
 * How much of the catalogue still has no source.
 *
 * Run:  node scripts/source-coverage.mjs
 *
 * Loads the real modules through Vite's SSR loader, so it measures the app's own code paths
 * rather than a re-implementation of them:
 *
 *   1. `attachProviderSources` over the real catalogue and provider table;
 *   2. `fetchLiveGlobalModels` fed the committed registry snapshot, reshaped into the payload
 *      OpenRouter actually returns — so `registryProvenance` runs for real;
 *   3. `enrichFromRegistry` to merge those facts (and their citations) onto the curated entries.
 *
 * Five outcomes per field. The difference between the last three is the whole point, because
 * "unsourced" is not one thing:
 *
 *   registry  a machine read it, and the citation says which machine and when
 *   vendor    a URL and a read date are attached, so a human can check it
 *   checked   the verifier cross-checked it against the registry, but nothing cites that inline
 *   none      nothing checks it and nothing cites it. **This is the number worth reducing.**
 *   absent    the field is empty — there is no value to source
 *   editorial a judgement. No source can exist, so its absence is not a gap.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const VERIFICATION_REPORT = '.workbuddy-ai/verification/latest.json';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });

try {
  const { MODELS_DATA } = await server.ssrLoadModule('/src/data/modelsData.ts');
  const { PROVIDERS } = await server.ssrLoadModule('/src/data/providersData.ts');
  const { REGISTRY_SNAPSHOT } = await server.ssrLoadModule('/src/data/registrySnapshot.ts');
  const { attachProviderSources } = await server.ssrLoadModule('/src/services/providerSources.ts');
  const { fetchLiveGlobalModels } = await server.ssrLoadModule('/src/services/apiProber.ts');
  const { enrichFromRegistry } = await server.ssrLoadModule('/src/services/registryEnrichment.ts');

  // ── Reshape the committed snapshot into the payload OpenRouter's API returns, so the real
  //    `registryProvenance` builder is what runs. The snapshot prices per million; the API reports
  //    per token.
  const items = Object.entries(REGISTRY_SNAPSHOT.latest).map(([id, row]) => ({
    id,
    name: row.name,
    description: row.description ?? '',
    created: row.released ? Math.floor(Date.parse(row.released) / 1000) : undefined,
    context_length: row.context ?? undefined,
    architecture: { modality: row.modality ?? undefined, input_modalities: [] },
    pricing: { prompt: (row.input ?? 0) / 1e6, completion: (row.output ?? 0) / 1e6 },
    top_provider: { max_completion_tokens: row.maxOutput ?? null, is_moderated: row.moderated ?? false },
    knowledge_cutoff: row.knowledgeCutoff ?? null,
    hugging_face_id: row.huggingFaceId ?? null,
    reasoning: row.reasoning ?? false,
    supported_parameters: row.reasoning ? ['reasoning'] : []
  }));

  const registryModels = await fetchLiveGlobalModels(async () => ({ ok: true, json: async () => ({ data: items }) }));
  const attached = attachProviderSources(MODELS_DATA, PROVIDERS);
  const enriched = enrichFromRegistry(attached, registryModels);

  // ── What the verifier already cross-checks, per model. A field it confirmed against the
  //    registry is not "nothing behind it" — it is checked, just not cited inline. Read from the
  //    report rather than assumed, so this stays true if the verifier's coverage changes.
  const verifierChecked = new Map();
  let verifierRanAt = null;
  try {
    const report = JSON.parse(readFileSync(VERIFICATION_REPORT, 'utf8'));
    verifierRanAt = report.ranAt ?? null;
    for (const model of report.models ?? []) {
      for (const finding of model.findings ?? []) {
        if (finding.verdict !== 'CONFIRMED' && finding.verdict !== 'REFERENCE') continue;
        if (!verifierChecked.has(finding.check)) verifierChecked.set(finding.check, new Set());
        verifierChecked.get(finding.check).add(model.id);
      }
    }
  } catch {
    // No report yet. The counts then describe inline citations only, which is the stricter read.
  }

  const MODEL_FIELDS = [
    { field: 'contextWindow', slot: 'provenance', kind: 'spec' },
    { field: 'parameterSize', slot: 'provenance', kind: 'spec' },
    { field: 'releaseDate', slot: 'provenance', kind: 'spec' },
    { field: 'modality', slot: 'provenance', kind: 'spec' },
    { field: 'knowledgeCutoff', slot: 'provenance', kind: 'spec' },
    { field: 'upstreamModelId', slot: null, kind: 'spec' },
    { field: 'description', slot: 'provenance', kind: 'prose' },
    { field: 'freeTierType', slot: 'pricing', kind: 'commercial' },
    { field: 'pricing.freeTierDescription', slot: 'pricing', kind: 'commercial' },
    { field: 'creditsOnSignup', slot: 'pricing', kind: 'commercial' },
    { field: 'rateLimits', slot: 'rateLimits', kind: 'commercial' },
    { field: 'statusMessage', slot: null, kind: 'status' },
    { field: 'bestFor', slot: null, kind: 'editorial' },
    { field: 'recommendedFallbacks', slot: null, kind: 'editorial' },
    { field: 'category', slot: null, kind: 'editorial' },
    { field: 'tags', slot: null, kind: 'editorial' }
  ];

  const PROVIDER_FIELDS = [
    { field: 'description', slot: null, kind: 'editorial' },
    { field: 'freeTierSummary', slot: 'pricing', kind: 'prose' },
    { field: 'creditCardRequired', slot: null, kind: 'spec' }
  ];

  const present = (value) => value !== undefined && value !== null && !(Array.isArray(value) && value.length === 0);
  const pluck = (object, path) => path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);

  const classify = (model, spec) => {
    if (spec.kind === 'editorial') return 'editorial';
    if (!present(pluck(model, spec.field))) return 'absent';

    const ref =
      spec.slot === 'provenance' ? model.provenance?.[spec.field]
      : spec.slot === 'pricing' ? model.pricing.source
      : spec.slot === 'rateLimits' ? model.rateLimits.source
      : undefined;

    if (ref) return ref.authority === 'registry' ? 'registry' : 'vendor';
    if (verifierChecked.get(spec.field)?.has(model.id)) return 'checked';
    return 'none';
  };

  const tallyOver = (rows, entries, classifyOne) => {
    const buckets = ['registry', 'vendor', 'checked', 'none', 'absent', 'editorial'];
    return rows.map((spec) => {
      const tally = Object.fromEntries(buckets.map((bucket) => [bucket, 0]));
      for (const entry of entries) tally[classifyOne(entry, spec)] += 1;
      return { ...spec, ...tally };
    });
  };

  const perField = tallyOver(MODEL_FIELDS, enriched, classify);
  const perProvider = tallyOver(
    PROVIDER_FIELDS,
    PROVIDERS,
    (provider, spec) => {
      if (spec.kind === 'editorial') return 'editorial';
      if (spec.slot === 'pricing') return provider.officialPricingUrl && provider.sourcesReadAt ? 'vendor' : 'none';
      return verifierChecked.get(spec.field)?.has(provider.id) ? 'checked' : 'none';
    }
  );

  const BUCKETS = ['registry', 'vendor', 'checked', 'none', 'absent', 'editorial'];
  const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
  const totals = Object.fromEntries(BUCKETS.map((bucket) => [bucket, sum(perField, bucket) + sum(perProvider, bucket)]));
  totals.claims = BUCKETS.reduce((total, bucket) => total + totals[bucket], 0);
  totals.models = enriched.length;
  totals.providers = PROVIDERS.length;

  const pad = (text, width) => String(text).padEnd(width);
  const pct = (n) => `${((n / totals.claims) * 100).toFixed(1)}%`;
  const row = (label, values) =>
    `${pad(label, 30)}${pad(values.registry, 9)}${pad(values.vendor, 8)}${pad(values.checked, 9)}${pad(values.none, 7)}${pad(values.absent, 8)}${pad(values.editorial, 10)}`;
  const header = `${pad('field', 30)}${pad('registry', 9)}${pad('vendor', 8)}${pad('checked', 9)}${pad('none', 7)}${pad('absent', 8)}${pad('editorial', 10)}`;

  console.log(`\nCatalogue: ${totals.models} models, ${totals.providers} providers`);
  console.log(`Registry snapshot: ${Object.keys(REGISTRY_SNAPSHOT.latest).length} rows, read ${REGISTRY_SNAPSHOT.generatedAt.slice(0, 10)}`);
  console.log(`Curated entries that gained registry facts: ${enriched.filter((m, i) => m !== attached[i]).length}`);
  console.log(`Verifier cross-check: ${verifierRanAt ? `read ${verifierRanAt.slice(0, 10)}` : 'no report found — inline citations only'}`);

  console.log(`\n── PER MODEL (${MODEL_FIELDS.length} fields x ${totals.models} entries) ──`);
  console.log(header);
  for (const entry of perField) console.log(row(entry.field, entry));

  console.log(`\n── PER PROVIDER (${PROVIDER_FIELDS.length} fields x ${totals.providers} entries) ──`);
  console.log(header);
  for (const entry of perProvider) console.log(row(entry.field, entry));

  console.log(`\n── TOTALS (${totals.claims} claims) ──`);
  console.log(`  registry   machine-read, cited      ${pad(totals.registry, 5)} ${pct(totals.registry)}`);
  console.log(`  vendor     page cited and dated    ${pad(totals.vendor, 5)} ${pct(totals.vendor)}`);
  console.log(`  checked    verifier only, no cite  ${pad(totals.checked, 5)} ${pct(totals.checked)}`);
  console.log(`  none       NOTHING AT ALL          ${pad(totals.none, 5)} ${pct(totals.none)}`);
  console.log(`  absent     no value to source      ${pad(totals.absent, 5)} ${pct(totals.absent)}`);
  console.log(`  editorial  cannot have a source    ${pad(totals.editorial, 5)} ${pct(totals.editorial)}`);

  const sourceable = totals.claims - totals.editorial - totals.absent;
  console.log(`\nSourced: ${totals.registry + totals.vendor + totals.checked} of ${sourceable} sourceable claims.`);
  console.log(`Still with nothing behind them: ${totals.none}.`);

  console.log(`\n── WHERE THE ${totals.none} SIT ──`);
  const gaps = [...perField.map((e) => ({ ...e, scope: 'model' })), ...perProvider.map((e) => ({ ...e, scope: 'provider' }))]
    .filter((entry) => entry.none > 0)
    .sort((a, b) => b.none - a.none);
  for (const gap of gaps) {
    console.log(`  ${pad(gap.none, 4)} ${pad(gap.field, 30)} ${gap.scope}`);
  }
  console.log(`  ${pad(gaps.reduce((t, g) => t + g.none, 0), 4)} total`);

  process.stdout.write(`\nJSON ${JSON.stringify({ totals, perField, perProvider })}\n`);
} finally {
  await server.close();
}
