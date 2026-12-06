import { buildApiUrl } from '../../../shared/hooks/api/api-url';
import type {
  AuthorDraft,
  DraftTranslations,
  UpdateAuthorDraftPayload,
} from '../../../shared/hooks/api/authors';

export type AuthorDraftEditorParams = {
  draftId: string;
};

export type IngredientItem = {
  id: string;
  name: string;
  amount: string;
  unit: string;
};

export type StepItem = {
  id: string;
  text: string;
  seconds: string;
};

export type TranslationLanguage = 'en' | 'fr';

export type TranslationFields = {
  name: string;
  info: string;
  ingredientsText: string;
  stepsText: string;
};

export type DraftFormState = {
  name: string;
  info: string;
  categories: string[];
  ingredients: IngredientItem[];
  steps: StepItem[];
  timeText: string;
  personsText: string;
  size: RecipeSize;
  orderPhraseRu: string;
  imageUrl: string;
  translations: Record<TranslationLanguage, TranslationFields>;
};

export type RecipeSize = 'small' | 'medium' | 'large';

export const editableStatuses = new Set(['draft', 'needs_changes']);
export const units = [
  'г',
  'кг',
  'мл',
  'л',
  'шт.',
  'ст. л.',
  'ч. л.',
  'по вкусу',
];
export const translationLanguages: TranslationLanguage[] = ['en', 'fr'];

export const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const onlyDigits = (value: string) => value.replace(/\D/g, '');
export const parseMultilineList = (value: string) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

export const formatMultilineList = (items?: string[]) =>
  (items ?? []).join('\n');

export const parsePositiveInt = (value: string) => {
  const digits = onlyDigits(value);

  if (!digits) {
    return undefined;
  }

  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

export const parseIngredient = (value: string): IngredientItem => {
  const [rawName = '', rawRest = ''] = value.split(' - ');
  const restParts = rawRest.trim().split(' ').filter(Boolean);
  const amount = restParts[0] ?? '';
  const unit = restParts.slice(1).join(' ');

  return {
    id: createId(),
    name: rawName.trim(),
    amount,
    unit,
  };
};

export const formatIngredient = (item: IngredientItem) => {
  const name = item.name.trim();
  const amount = item.amount.trim();
  const unit = item.unit.trim();

  if (!name) {
    return '';
  }

  const quantity = [amount, unit].filter(Boolean).join(' ');
  return quantity ? `${name} - ${quantity}` : name;
};

export const toAbsoluteImageUrl = (value: string) => {
  if (!value) {
    return '';
  }

  if (/^https?:\/\//.test(value) || value.startsWith('data:')) {
    return value;
  }

  return buildApiUrl(value);
};

export const emptyTranslationFields = (): TranslationFields => ({
  name: '',
  info: '',
  ingredientsText: '',
  stepsText: '',
});

export const toTranslationFormState = (
  translations?: DraftTranslations | null,
): Record<TranslationLanguage, TranslationFields> => ({
  en: {
    name: translations?.en?.name ?? '',
    info: translations?.en?.info ?? '',
    ingredientsText: formatMultilineList(translations?.en?.ingredients),
    stepsText: formatMultilineList(translations?.en?.steps),
  },
  fr: {
    name: translations?.fr?.name ?? '',
    info: translations?.fr?.info ?? '',
    ingredientsText: formatMultilineList(translations?.fr?.ingredients),
    stepsText: formatMultilineList(translations?.fr?.steps),
  },
});

export const toDraftTranslationsPayload = (
  translations: Record<TranslationLanguage, TranslationFields>,
): DraftTranslations | undefined => {
  const normalizedTranslations = translationLanguages.reduce<DraftTranslations>(
    (acc, language) => {
      const translation = translations[language];
      const name = translation.name.trim();
      const info = translation.info.trim();
      const ingredients = parseMultilineList(translation.ingredientsText);
      const steps = parseMultilineList(translation.stepsText);

      if (!name && !info && ingredients.length === 0 && steps.length === 0) {
        return acc;
      }

      acc[language] = {
        name: name || undefined,
        info: info || undefined,
        ingredients,
        steps,
      };

      return acc;
    },
    {},
  );

  return Object.keys(normalizedTranslations).length > 0
    ? normalizedTranslations
    : undefined;
};

export const toFormState = (draft: AuthorDraft): DraftFormState => ({
  name: draft.name ?? '',
  info: draft.info ?? '',
  categories: draft.categories ?? [],
  ingredients: draft.ingredients?.length
    ? draft.ingredients.map(parseIngredient)
    : [parseIngredient('')],
  steps: draft.steps?.length
    ? draft.steps.map((step, index) => ({
        id: createId(),
        text: step,
        seconds: draft.stepSeconds?.[index]
          ? String(draft.stepSeconds[index])
          : '',
      }))
    : [{ id: createId(), text: '', seconds: '' }],
  timeText: draft.time ? String(draft.time) : '',
  personsText: draft.persons ? String(draft.persons) : '',
  size: (draft.size as RecipeSize) || 'medium',
  orderPhraseRu: draft.orderPhraseRu ?? '',
  imageUrl: draft.imageUrl ?? '',
  translations: toTranslationFormState(draft.translations),
});

export const toPayload = (form: DraftFormState): UpdateAuthorDraftPayload => ({
  name: form.name.trim(),
  info: form.info.trim() || undefined,
  categories: form.categories,
  ingredients: form.ingredients.map(formatIngredient).filter(Boolean),
  steps: form.steps.map((item) => item.text.trim()).filter(Boolean),
  stepSeconds: form.steps
    .map((item) => parsePositiveInt(item.seconds))
    .filter((item): item is number => Boolean(item)),
  time: parsePositiveInt(form.timeText),
  persons: parsePositiveInt(form.personsText),
  size: form.size,
  orderPhraseRu: form.orderPhraseRu.trim() || undefined,
  imageUrl: form.imageUrl.trim() || undefined,
  imgClass: 'Traditional_FULL',
  translations: toDraftTranslationsPayload(form.translations),
});

export const emptyFormState: DraftFormState = {
  name: '',
  info: '',
  categories: [],
  ingredients: [parseIngredient('')],
  steps: [{ id: createId(), text: '', seconds: '' }],
  timeText: '',
  personsText: '',
  size: 'medium',
  orderPhraseRu: '',
  imageUrl: '',
  translations: {
    en: emptyTranslationFields(),
    fr: emptyTranslationFields(),
  },
};
