import { Preferences } from '@capacitor/preferences';
import { I18N_setLanguage } from './i18n';
import { LANGUAGE_KEY, Languages } from '../types';
import { Device } from '@capacitor/device';
import { useGetSystemLang } from '../hooks/use-get-system-language';
import { runMobileCode } from '../utils/check-platform';

export const initLanguage = async () => {
  let value: string | null = null;

  try {
    ({ value } = await Preferences.get({ key: LANGUAGE_KEY }));
  } catch {
    I18N_setLanguage(Languages.ru);
    return;
  }

  if (value) {
    I18N_setLanguage(value as Languages);
  } else {
    runMobileCode(async () => {
      const { systemLanguage } = useGetSystemLang();
      const systemValue = systemLanguage?.value;

      if (!systemValue) {
        return;
      }

      I18N_setLanguage(systemValue as Languages);
      await Preferences.set({
        key: LANGUAGE_KEY,
        value: systemValue,
      });
    });
  }
};

export const changeLanguageInStorage = async (lang: Languages) => {
  I18N_setLanguage(lang);
  await Preferences.set({ key: LANGUAGE_KEY, value: lang });
};
