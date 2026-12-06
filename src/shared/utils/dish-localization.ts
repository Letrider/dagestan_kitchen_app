import { I18N_getLanguage, i18n } from '../i18n/i18n';
import { Languages } from '../types';

const categoryLabelMap: Record<string, Record<Languages, string>> = {
  традиционное: {
    ru: 'Традиционное',
    en: 'Traditional',
    fr: 'Traditionnel',
  },
  traditional: {
    ru: 'Традиционное',
    en: 'Traditional',
    fr: 'Traditionnel',
  },
  мясо: {
    ru: 'Мясо',
    en: 'Meat',
    fr: 'Viande',
  },
  чуду: {
    ru: 'Чуду',
    en: 'Chudu',
    fr: 'Chudu',
  },
  chudu: {
    ru: 'Чуду',
    en: 'Chudu',
    fr: 'Chudu',
  },
  вегетарианское: {
    ru: 'Вегетарианское',
    en: 'Vegetarian',
    fr: 'Végétarien',
  },
  десерт: {
    ru: 'Десерт',
    en: 'Dessert',
    fr: 'Dessert',
  },
  сладости: {
    ru: 'Сладости',
    en: 'Sweets',
    fr: 'Douceurs',
  },
  'на гриле': {
    ru: 'На гриле',
    en: 'Grilled',
    fr: 'Grillé',
  },
  рис: {
    ru: 'Рис',
    en: 'Rice',
    fr: 'Riz',
  },
  горячее: {
    ru: 'Горячее',
    en: 'Main course',
    fr: 'Plat chaud',
  },
  овощи: {
    ru: 'Овощи',
    en: 'Vegetables',
    fr: 'Légumes',
  },
  заготовки: {
    ru: 'Заготовки',
    en: 'Preserves',
    fr: 'Conserves',
  },
  суп: {
    ru: 'Суп',
    en: 'Soup',
    fr: 'Soupe',
  },
  'здоровое питание': {
    ru: 'Здоровое питание',
    en: 'Healthy',
    fr: 'Sain',
  },
  тесто: {
    ru: 'Тесто',
    en: 'Dough',
    fr: 'Pâte',
  },
  мучное: {
    ru: 'Мучное',
    en: 'Pastry',
    fr: 'Pâtisserie',
  },
  выпечка: {
    ru: 'Выпечка',
    en: 'Baking',
    fr: 'Boulangerie',
  },
  лепешки: {
    ru: 'Лепешки',
    en: 'Flatbreads',
    fr: 'Galettes',
  },
  курзе: {
    ru: 'Курзе',
    en: 'Kurze',
    fr: 'Kurze',
  },
  curze: {
    ru: 'Курзе',
    en: 'Kurze',
    fr: 'Kurze',
  },
  каша: {
    ru: 'Каша',
    en: 'Porridge',
    fr: 'Bouillie',
  },
};

const normalizeCategory = (value: string) => value.trim().toLowerCase();

export const localizeCategoryLabel = (
  value: string,
  language = I18N_getLanguage(),
) => {
  const normalized = normalizeCategory(value);
  return categoryLabelMap[normalized]?.[language] ?? value;
};

export const localizeCategoryList = (
  categories: string[],
  language = I18N_getLanguage(),
) => categories.map((category) => localizeCategoryLabel(category, language));

export const localizeRecipeSize = (value?: string | null) => {
  switch ((value ?? '').toLowerCase()) {
    case 'small':
      return i18n.authorDraftSizeSmall;
    case 'medium':
      return i18n.authorDraftSizeMedium;
    case 'large':
      return i18n.authorDraftSizeLarge;
    default:
      return value ?? '';
  }
};

export const approvedRecipeCategories = [
  'традиционное',
  'мясо',
  'чуду',
  'вегетарианское',
  'десерт',
  'сладости',
  'на гриле',
  'рис',
  'горячее',
  'овощи',
  'заготовки',
  'суп',
  'здоровое питание',
  'тесто',
  'мучное',
  'выпечка',
  'лепешки',
] as const;

export const getLocalizedCategoryLabel = (value: string, language: Languages) =>
  localizeCategoryLabel(value, language);
