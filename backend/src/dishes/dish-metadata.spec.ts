import { getMetadataDishIds } from './dish-metadata';

describe('dish metadata helpers', () => {
  it('returns undefined when no metadata filters are set', () => {
    expect(getMetadataDishIds({})).toBeUndefined();
  });

  it('filters by vegetarian metadata', () => {
    const ids = getMetadataDishIds({ vegetarianOnly: true });

    expect(ids).toBeDefined();
    expect(ids).toContain('chepalgash');
    expect(ids).not.toContain('kebab');
  });

  it('filters by tags with all-tags strategy', () => {
    const ids = getMetadataDishIds({ tags: ['traditional', 'broth'] });

    expect(ids).toEqual(['avar_hinkal', 'hinkal']);
  });
});
