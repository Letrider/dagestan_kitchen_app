import { useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RECENT_SEARCHES_KEY,
  SHOPPING_LIST_KEY,
} from '../../shared/constants/storage-keys';
import { APP_ROUTES } from '../../shared/constants/routes';
import { getGenericApiErrorMessage } from '../../shared/hooks/api/api-error-message';
import { useAuth } from '../../shared/hooks/use-auth';
import { useAppNavigation } from '../../shared/hooks/use-app-navigation';
import { useI18nLanguage } from '../../shared/hooks/use-i18n-language';
import { I18N_setLanguage, i18n } from '../../shared/i18n/i18n';
import { changeLanguageInStorage } from '../../shared/i18n/language';
import { Languages } from '../../shared/types';
import { useNotifications } from '../../shared/ui/notifications';

const getProfileSettingsKey = (userId?: string) =>
  `dagestan_profile_settings:${userId ?? 'guest'}`;
export type ProfileStats = {
  recentSearchesCount: number;
  shoppingItemsCount: number;
};
export type ProfileSettings = {
  name: string;
  city: string;
  about: string;
  preferredLanguage: Languages;
  prefersVegetarian: boolean;
  prefersHalal: boolean;
};
export const getDefaultProfileSettings = (
  language: Languages,
): ProfileSettings => ({
  name: '',
  city: '',
  about: '',
  preferredLanguage: language,
  prefersVegetarian: false,
  prefersHalal: true,
});

export const useProfilePage = () => {
  const { back, open, reset } = useAppNavigation();
  const currentLanguage = useI18nLanguage();
  const { user, isGuest, logout } = useAuth();
  const profileSettingsKey = useMemo(
    () => getProfileSettingsKey(user?.id),
    [user?.id],
  );
  const { success, error } = useNotifications();
  const [settings, setSettings] = useState<ProfileSettings>(
    getDefaultProfileSettings(currentLanguage),
  );
  const [stats, setStats] = useState<ProfileStats>({
    recentSearchesCount: 0,
    shoppingItemsCount: 0,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingsLoaded, setIsSettingsLoaded] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const loadSettings = useCallback(() => {
    try {
      const parsed = JSON.parse(
        localStorage.getItem(profileSettingsKey) ?? '{}',
      ) as Partial<ProfileSettings>;
      setSettings({
        ...getDefaultProfileSettings(currentLanguage),
        ...parsed,
        name: parsed.name || user?.name || '',
        city: parsed.city || user?.city || '',
        preferredLanguage: currentLanguage,
      });
    } catch {
      setSettings(getDefaultProfileSettings(currentLanguage));
    } finally {
      setIsSettingsLoaded(true);
    }
  }, [currentLanguage, profileSettingsKey, user?.city, user?.name]);
  const loadStats = useCallback(() => {
    const count = (key: string) => {
      try {
        return (JSON.parse(localStorage.getItem(key) ?? '[]') as unknown[])
          .length;
      } catch {
        return 0;
      }
    };
    setStats({
      recentSearchesCount: count(RECENT_SEARCHES_KEY),
      shoppingItemsCount: count(SHOPPING_LIST_KEY),
    });
  }, []);
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);
  useEffect(() => {
    loadStats();
  }, [loadStats]);
  useEffect(() => {
    setSettings((current) => ({
      ...current,
      name: current.name || user?.name || '',
      city: current.city || user?.city || '',
    }));
  }, [user?.city, user?.name]);
  useIonViewWillEnter(() => {
    loadSettings();
    loadStats();
  });
  const displayedName = settings.name || user?.name || i18n.profileDefaultName;
  const initials = useMemo(
    () =>
      displayedName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((item) => item[0]?.toUpperCase())
        .join('') || 'DK',
    [displayedName],
  );
  const updateField = useCallback(
    <K extends keyof ProfileSettings>(key: K, value: ProfileSettings[K]) =>
      setSettings((previous) => ({ ...previous, [key]: value })),
    [],
  );
  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout]);
  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      localStorage.setItem(profileSettingsKey, JSON.stringify(settings));
      await changeLanguageInStorage(settings.preferredLanguage);
      I18N_setLanguage(settings.preferredLanguage);
      success(i18n.profileSaved);
    } catch (saveError) {
      error(getGenericApiErrorMessage(saveError, i18n.profileSaveError));
    } finally {
      setIsSaving(false);
    }
  }, [error, profileSettingsKey, settings, success]);
  const applyLanguage = useCallback(
    async (language: Languages) => {
      const nextSettings = { ...settings, preferredLanguage: language };
      setSettings(nextSettings);
      try {
        localStorage.setItem(profileSettingsKey, JSON.stringify(nextSettings));
        await changeLanguageInStorage(language);
        I18N_setLanguage(language);
      } catch (saveError) {
        error(getGenericApiErrorMessage(saveError, i18n.profileSaveError));
      }
    },
    [error, profileSettingsKey, settings],
  );
  const handleReset = useCallback(() => {
    const value = getDefaultProfileSettings(currentLanguage);
    setSettings(value);
    localStorage.setItem(profileSettingsKey, JSON.stringify(value));
  }, [currentLanguage, profileSettingsKey]);
  const handleClose = useCallback(() => back(APP_ROUTES.home), [back]);
  const openLogin = useCallback(() => open(APP_ROUTES.login, true), [open]);
  const openRegister = useCallback(
    () => open(APP_ROUTES.register, true),
    [open],
  );
  return {
    user,
    isGuest,
    settings,
    stats,
    isSaving,
    isSettingsLoaded,
    isLoggingOut,
    displayedName,
    initials,
    updateField,
    handleLogout,
    handleSave,
    applyLanguage,
    handleReset,
    handleClose,
    openLogin,
    openRegister,
  };
};
