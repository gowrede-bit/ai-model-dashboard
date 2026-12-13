import { describe, expect, it } from 'vitest';
import { BEST_PATH_PREFIX, BEST_TOPIC_LINKS, bestPagePath } from './bestLinks';
import { BEST_TOPICS } from './directoryPages';

/**
 * `bestLinks.ts` exists so the landing does not import the catalogue. That is only safe if the
 * link list stays identical to the real topic list, so this test compares them field for field.
 */
describe('BEST_TOPIC_LINKS', () => {
  it('matches the real best-topic list', () => {
    expect(BEST_TOPIC_LINKS).toEqual(
      BEST_TOPICS.map((topic) => ({ slug: topic.slug, navLabel: topic.navLabel }))
    );
  });

  it('builds the canonical best-list path', () => {
    expect(BEST_PATH_PREFIX).toBe('/best/');
    expect(bestPagePath('free-models')).toBe('/best/free-models');
    expect(bestPagePath('coding-models-under-10-dollars')).toBe(
      '/best/coding-models-under-10-dollars'
    );
  });
});