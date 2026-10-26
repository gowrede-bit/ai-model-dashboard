import { MODELS_DATA } from './modelsData';
import { PROVIDERS } from './providersData';
import { INCIDENTS_DATA } from './incidentsData';
import { DEFAULT_FALLBACK_TARGET_ID, PLAYGROUND_DEFAULT_MODEL_IDS } from './uiDefaults';
import { isRecommendable, lifecycleOf } from '../services/modelLifecycle';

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
  const modelsById = new Map(MODELS_DATA.map((model) => [model.id, model]));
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

    const lifecycle = lifecycleOf(model);
    if (!model.lifecycle) {
      problems.push(`model "${model.id}" has no lifecycle`);
    }
    if (lifecycle === 'retired' && !model.retiredAt && !model.successorLabel && !model.successorId) {
      problems.push(`retired model "${model.id}" has no retirement date or named successor`);
    }
    if ((lifecycle === 'retired' || lifecycle === 'deprecated') && model.status !== 'deprecated') {
      problems.push(`model "${model.id}" is ${lifecycle} but its status is "${model.status}"`);
    }
    if (lifecycle !== 'retired' && lifecycle !== 'deprecated' && model.status === 'deprecated') {
      problems.push(`model "${model.id}" is "${lifecycle}" but its status is deprecated`);
    }
    if ((lifecycle === 'retired' || lifecycle === 'deprecated') && !model.successorId && !model.successorLabel) {
      problems.push(`${lifecycle} model "${model.id}" does not name a successor`);
    }

    // A row the site recommends must say when someone last checked it. Unverified rows are the
    // exception by definition; every other lifecycle state has a date in the lifecycle map.
    if (lifecycle !== 'unverified' && !model.lastVerified) {
      problems.push(`${lifecycle} model "${model.id}" has no last-verified date`);
    }
    if (model.lastVerified && !/^\d{4}-\d{2}-\d{2}$/.test(model.lastVerified)) {
      problems.push(`model "${model.id}" has a malformed last-verified date "${model.lastVerified}"`);
    }

    if (model.successorId) {
      const successor = modelsById.get(model.successorId);
      if (!successor) {
        problems.push(`model "${model.id}" names unknown successor "${model.successorId}"`);
      } else if (successor.id === model.id) {
        problems.push(`model "${model.id}" names itself as its successor`);
      } else if (!isRecommendable(successor)) {
        problems.push(
          `model "${model.id}" names ${lifecycleOf(successor)} successor "${model.successorId}"`
        );
      }
    }

    for (const fbId of model.recommendedFallbacks) {
      const fallback = modelsById.get(fbId);
      if (!fallback) {
        problems.push(`model "${model.id}" recommends unknown fallback "${fbId}"`);
        continue;
      }
      if (fallback.id === model.id) {
        problems.push(`model "${model.id}" recommends itself as a fallback`);
      } else if (!isRecommendable(fallback)) {
        problems.push(
          `model "${model.id}" recommends ${lifecycleOf(fallback)} fallback "${fbId}"`
        );
      }
    }
  }

  // A default is a recommendation even when it is only the value a selector opens on.
  for (const defaultId of [DEFAULT_FALLBACK_TARGET_ID, ...PLAYGROUND_DEFAULT_MODEL_IDS]) {
    const model = modelsById.get(defaultId);
    if (!model) {
      problems.push(`UI default references unknown model "${defaultId}"`);
    } else if (!isRecommendable(model)) {
      problems.push(`UI default references ${lifecycleOf(model)} model "${defaultId}"`);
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
    for (const fbId of incident.recommendedFallbacks) {
      const fallback = modelsById.get(fbId);
      if (!fallback) {
        problems.push(`incident "${incident.id}" recommends unknown fallback "${fbId}"`);
      } else if (!isRecommendable(fallback)) {
        problems.push(`incident "${incident.id}" recommends ${lifecycleOf(fallback)} fallback "${fbId}"`);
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
