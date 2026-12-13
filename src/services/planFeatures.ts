/**
 * Turning a plan's feature ids into sentences.
 *
 * The plan row stores features as a JSON array of ids (`data_api`, `history_365`, …) because they
 * are an entitlement contract, not copy: the data API checks `data_api_access`, not a string. But
 * the billing page was printing those ids straight into the bullet list — "email_alerts",
 * "status_page" — so the one page whose job is to explain what ₹299 buys read like a debug view.
 *
 * The mapping lives here rather than in the component so a missing label is a test failure rather
 * than a silent underscore soup on the pricing page. An id with no label still renders, because a
 * feature somebody paid for must not disappear; it just gets a readable fallback.
 */
import type { Plan } from './dataApiClient';

/** Ids to sentences. Keep the sentence honest: `history_365` is a ceiling, not a delivery. */
export const PLAN_FEATURE_LABELS: Record<string, string> = {
  email_alerts: 'Email alerts for the models you follow',
  status_page: 'The live status page',
  price_index: 'The price index and its recorded movements',
  data_api: 'Programmatic data API',
  data_export: 'CSV and JSON exports',
  pro_alerts: 'Follow as many models as you like',
  history_365: 'Up to a year of history, as it accrues',
  stack_basic: 'One saved stack of five models',
  stack_pro: 'Five saved stacks of 50 models, with public pages',
  alert_channels: 'Slack and webhook alerts for your stack'
};

/** A readable fallback for an id this file has not been taught yet. */
function fallbackLabel(id: string): string {
  const words = id.replace(/[_-]+/g, ' ').trim();
  return words === '' ? '' : words.charAt(0).toUpperCase() + words.slice(1);
}

export function planFeatureLabel(id: string): string {
  return PLAN_FEATURE_LABELS[id] ?? fallbackLabel(id);
}

/**
 * The bullets for a plan card.
 *
 * `features` is the JSON string from the database. Broken JSON yields no bullets rather than
 * throwing inside render — the price and the CTA are still worth showing.
 */
export function planFeatureBullets(plan: Pick<Plan, 'features'>): string[] {
  if (!plan.features) return [];
  let ids: unknown;
  try {
    ids = JSON.parse(plan.features);
  } catch {
    return [];
  }
  if (!Array.isArray(ids)) return [];
  return ids
    .filter((id): id is string => typeof id === 'string' && id.trim() !== '')
    .map((id) => planFeatureLabel(id.trim()))
    .filter((label) => label !== '');
}
