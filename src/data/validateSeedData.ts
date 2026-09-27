import { MODELS_DATA } from './modelsData';
import { PROVIDERS } from './providersData';
import { INCIDENTS_DATA } from './incidentsData';

/**
 * Referential integrity check for the hand-written seed data.
 *
 * Every id in the seed files is a plain `string`, so a typo compiles cleanly and then fails
 * silently at runtime: `ModelDetailModal` renders `null` for an unresolvable fallback id, and
 * a model whose `providerId` has no `PROVIDERS` record loses its provider chip and official
 * links. Neither shows up in a type check, so we assert it explicitly instead.
 *
 * Returns a list of human-readable problems; empty means the seed is consistent.
 */
export function findSeedDataProblems(): string[] {
  const problems: string[] = [];

  const modelIds = new Set<string>();
  const providerIds = new Set(PROVIDERS.map((p) => p.id));

  for (const model of MODELS_DATA) {
    if (modelIds.has(model.id)) {
      problems.push(`duplicate model id: ${model.id}`);
    }
    modelIds.add(model.id);
  }

  for (const model of MODELS_DATA) {
    if (!providerIds.has(model.providerId)) {
      problems.push(`model "${model.id}" references unknown provider "${model.providerId}"`);
    }
    for (const fbId of model.recommendedFallbacks) {
      if (!modelIds.has(fbId)) {
        problems.push(`model "${model.id}" recommends unknown fallback "${fbId}"`);
      }
    }
  }

  for (const provider of PROVIDERS) {
    if (!provider.statusPageUrl && !provider.website) {
      problems.push(`provider "${provider.id}" has neither a status page nor a website`);
    }
  }

  for (const incident of INCIDENTS_DATA) {
    if (!providerIds.has(incident.providerId)) {
      problems.push(`incident "${incident.id}" references unknown provider "${incident.providerId}"`);
    }
    for (const affectedId of incident.affectedModelIds) {
      if (!modelIds.has(affectedId)) {
        problems.push(`incident "${incident.id}" affects unknown model "${affectedId}"`);
      }
    }
  }

  return problems;
}

/** Dev-only boot check. Logs a warning when the seed data is inconsistent. */
export function validateSeedData(): void {
  const problems = findSeedDataProblems();
  if (problems.length > 0) {
    console.warn(
      `[seed-data] ${problems.length} referential integrity problem(s):\n` +
        problems.map((p) => `  - ${p}`).join('\n')
    );
  }
}
