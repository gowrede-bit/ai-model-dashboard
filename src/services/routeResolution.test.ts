import { describe, expect, it } from 'vitest';
import { MODELS_DATA } from '../data/modelsData';
import { resolveSiteRoute } from './routeResolution';

const [firstModel] = MODELS_DATA;
const known = new Set(MODELS_DATA.map((model) => model.id));

describe('resolveSiteRoute', () => {
  it('owns the landing and dashboard paths', () => {
    expect(resolveSiteRoute('')).toEqual({ kind: 'landing' });
    expect(resolveSiteRoute('/')).toEqual({ kind: 'landing' });
    expect(resolveSiteRoute('/app')).toEqual({ kind: 'app' });
    expect(resolveSiteRoute('/app/')).toEqual({ kind: 'app' });
  });

  it('routes legal, provider and best pages to their own documents', () => {
    expect(resolveSiteRoute('/privacy')).toEqual({ kind: 'legal', slug: 'privacy' });
    expect(resolveSiteRoute('/providers/anthropic').kind).toBe('provider');
    expect(resolveSiteRoute('/providers/anthropic/').kind).toBe('provider');
    expect(resolveSiteRoute('/best/cheap-models').kind).toBe('best');
    expect(resolveSiteRoute('/best/cheap-models/').kind).toBe('best');
  });

  it('keeps valid model and comparison paths on the app', () => {
    expect(resolveSiteRoute(`/models/${firstModel.id}`, known).kind).toBe('app');
    expect(resolveSiteRoute(`/models/${firstModel.id}/`, known).kind).toBe('app');
    expect(
      resolveSiteRoute(`/compare/${firstModel.id}-vs-${MODELS_DATA[1].id}`, known).kind
    ).toBe('app');
  });

  it('turns unknown paths into a real 404 instead of a silent catalogue', () => {
    for (const path of [
      '/nope',
      '/providers/nope',
      '/best/nope',
      '/models/not-a-model',
      '/compare/not-a-model-vs-another',
      '/privacy/extra'
    ]) {
      expect(resolveSiteRoute(path, known)).toEqual({ kind: 'notFound' });
    }
  });
});
