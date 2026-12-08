import { describe, expect, it } from 'vitest';
import type { AuthorDraft } from '../../../shared/hooks/api/authors';
import { toFormState, toPayload } from './draft-form';

describe('draft form', () => {
  it('preserves existing multiline descriptions, steps, and translated lists on save', () => {
    const draft: AuthorDraft = {
      id: 'draft-1',
      status: 'draft',
      name: 'Recipe',
      info: 'First line\nSecond line',
      steps: ['First action\nSecond action'],
      ingredients: ['Flour - 2 кг'],
      translations: {
        en: {
          name: 'Dish',
          info: 'First line\nSecond line',
          ingredients: ['Flour', 'Water'],
          steps: ['Mix', 'Bake'],
        },
        fr: { ingredients: ['Farine', 'Eau'], steps: ['Mélanger'] },
      },
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };

    const form = toFormState(draft);
    form.translations.en.ingredientsText += '\nSalt';
    const payload = toPayload(form);

    expect(payload.info).toBe(draft.info);
    expect(payload.steps).toEqual(draft.steps);
    expect(payload.translations?.en).toEqual({
      name: 'Dish',
      info: draft.translations?.en?.info,
      ingredients: ['Flour', 'Water', 'Salt'],
      steps: ['Mix', 'Bake'],
    });
    expect(payload.translations?.fr?.ingredients).toEqual(['Farine', 'Eau']);
    expect(payload.translations?.fr?.steps).toEqual(['Mélanger']);
  });
});
