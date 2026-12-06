import LocalizedStringsImport from 'react-localization';
import { Languages } from '../types';
import { en } from './locales/en';
import { fr } from './locales/fr';
import { ru } from './locales/ru';

export const I18N_LANGUAGE_CHANGED_EVENT = 'dagestan:i18n-language-changed';

const LocalizedStrings =
  (
    LocalizedStringsImport as unknown as {
      default?: typeof LocalizedStringsImport;
    }
  ).default ?? LocalizedStringsImport;

export const LanguageNameMap: Record<Languages, () => string> = {
  [Languages.ru]: () => i18n.langRu,
  [Languages.en]: () => i18n.langEn,
  [Languages.fr]: () => i18n.langFr,
};

export const i18n = new LocalizedStrings({ ru, en, fr });

export const categoryTitleMap: Record<string, () => string> = {
  Chudu: () => i18n.chudu,
  Traditional: () => i18n.trKitchen,
  Curze: () => i18n.curze,
  Kebab: () => i18n.kebab,
};

export const I18N_getLanguage = () => {
  return i18n.getLanguage() as Languages;
};

export const I18N_setLanguage = (lang: Languages) => {
  i18n.setLanguage(lang);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(I18N_LANGUAGE_CHANGED_EVENT, {
        detail: { lang },
      }),
    );
  }
};

export const flagMap: Record<Languages, string> = {
  [Languages.ru]: '🇷🇺',
  [Languages.en]: '🇬🇧',
  [Languages.fr]: '🇫🇷',
};
