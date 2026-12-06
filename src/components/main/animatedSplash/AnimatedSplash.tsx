import { Preferences } from '@capacitor/preferences';
import { IonApp } from '@ionic/react';
import React, { useEffect, useState } from 'react';
import LottieImport from 'lottie-react';
import { DISH_LOAD_FALLBACK_EVENT } from '../../../entities/dish';
import { AppRouter as Router } from '../../../app/router';
import { ONBOARDING_SEEN_KEY } from '../../../shared/constants/storage-keys';
import animationData from '../../../shared/data/logoLottie.json';
import { useServerHealth } from '../../../shared/hooks/api/use-server-health';
import { i18n } from '../../../shared/i18n/i18n';
import { useYandexAppOpenAds } from '../../../shared/native/use-yandex-app-open-ads';
import {
  NotificationProvider,
  useNotifications,
} from '../../../shared/ui/notifications';
import { Onboarding } from '../onboarding/Onboarding';
import s from './AnimatedSplash.module.scss';

const Lottie =
  (LottieImport as unknown as { default?: { default?: typeof LottieImport } })
    .default?.default ??
  (LottieImport as unknown as { default?: typeof LottieImport }).default ??
  LottieImport;

export const AnimatedSplash: React.FC = () => {
  return (
    <IonApp>
      <NotificationProvider>
        <AnimatedSplashContent />
      </NotificationProvider>
    </IonApp>
  );
};

const AnimatedSplashContent: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const { shouldShowConnectionToast } = useServerHealth();
  const { error } = useNotifications();
  useYandexAppOpenAds({ canShow: !showSplash && showOnboarding === false });

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const resolveOnboarding = async () => {
      try {
        const { value } = await Preferences.get({ key: ONBOARDING_SEEN_KEY });
        setShowOnboarding(value !== '1');
      } catch {
        setShowOnboarding(true);
      }
    };

    void resolveOnboarding();
  }, []);

  useEffect(() => {
    if (shouldShowConnectionToast) {
      error(i18n.connectionLostMessage, i18n.connectionLostTitle);
    }
  }, [error, shouldShowConnectionToast]);

  useEffect(() => {
    let lastNotificationAt = 0;

    const handleDishFallback = (event: Event) => {
      const now = Date.now();

      if (now - lastNotificationAt < 2500) {
        return;
      }

      lastNotificationAt = now;
      const usedCache = (event as CustomEvent<{ usedCache?: boolean }>).detail
        ?.usedCache;

      if (usedCache) return;

      error(i18n.commonErrorNetwork, i18n.connectionLostTitle);
    };

    window.addEventListener(DISH_LOAD_FALLBACK_EVENT, handleDishFallback);
    return () =>
      window.removeEventListener(DISH_LOAD_FALLBACK_EVENT, handleDishFallback);
  }, [error]);

  return (
    <>
      {showSplash || showOnboarding === null ? (
        <div className={s['loadingPage']}>
          <Lottie
            animationData={animationData}
            autoplay
            autoPlay
            loop={true}
            className={s['lottie']}
          />
        </div>
      ) : showOnboarding ? (
        <Onboarding
          onFinish={async () => {
            await Preferences.set({ key: ONBOARDING_SEEN_KEY, value: '1' });
            setShowOnboarding(false);
          }}
        />
      ) : (
        <Router />
      )}
    </>
  );
};
