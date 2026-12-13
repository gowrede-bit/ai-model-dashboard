/**
 * The best-list links, without the catalogue.
 *
 * `directoryPages.ts` builds the full ranked pages and therefore imports the whole model
 * catalogue. The landing only needs the five topic links, and importing `directoryPages` for them
 * pulled 231 kB of model data into the first bundle. This module is the link list on its own; a
 * drift test compares it to the real `BEST_TOPICS` so the two cannot disagree.
 */

/** The dimensions a best-of page can rank on without inventing a quality score. */
export type BestTopicSlug =
  | 'cheap-models'
  | 'coding-models-under-10-dollars'
  | 'reasoning-models'
  | 'long-context-models'
  | 'free-models';

export const BEST_PATH_PREFIX = '/best/';

/** The canonical best-list path. No trailing slash. */
export function bestPagePath(slug: string): string {
  return `${BEST_PATH_PREFIX}${slug}`;
}

export interface BestTopicLink {
  slug: BestTopicSlug;
  navLabel: string;
}

export const BEST_TOPIC_LINKS: BestTopicLink[] = [
  { slug: 'cheap-models', navLabel: 'Cheapest models' },
  { slug: 'coding-models-under-10-dollars', navLabel: 'Coding under $10' },
  { slug: 'reasoning-models', navLabel: 'Reasoning models' },
  { slug: 'long-context-models', navLabel: 'Long context' },
  { slug: 'free-models', navLabel: 'Free tier' }
];