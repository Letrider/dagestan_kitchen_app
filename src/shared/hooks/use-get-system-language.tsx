import { Device } from '@capacitor/device';
import { useEffect, useState } from 'react';
import type { GetLanguageCodeResult } from '@capacitor/device';
import { runMobileCode } from '../utils/check-platform';

export const useGetSystemLang = () => {
  const [systemLanguage, setSystemLanguage] = useState<GetLanguageCodeResult>();

  useEffect(() => {
    runMobileCode(() => {
      Device.getLanguageCode().then((l) => {
        setSystemLanguage(l);
      });
    });
  }, []);

  return {
    systemLanguage,
  };
};
