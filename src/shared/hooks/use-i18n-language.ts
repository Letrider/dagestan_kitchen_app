import { useEffect, useState } from 'react';
import { I18N_getLanguage, I18N_LANGUAGE_CHANGED_EVENT } from '../i18n/i18n';
import { Languages } from '../types';

export const useI18nLanguage = () => {
  const [language, setLanguage] = useState<Languages>(I18N_getLanguage());

  useEffect(() => {
    const onLanguageChange = () => {
      setLanguage(I18N_getLanguage());
    };

    window.addEventListener(I18N_LANGUAGE_CHANGED_EVENT, onLanguageChange);

    return () => {
      window.removeEventListener(I18N_LANGUAGE_CHANGED_EVENT, onLanguageChange);
    };
  }, []);

  return language;
};
