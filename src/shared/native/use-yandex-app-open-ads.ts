import { App as CapacitorApp } from '@capacitor/app';
import { useEffect, useRef, useState } from 'react';
import { trackMonetizationEvent } from '../../features/monetization/model/tracking';
import { YandexAppOpenAds } from './yandex-app-open-ads';

type UseYandexAppOpenAdsOptions = {
  canShow: boolean;
};

const appOpenAdsEnabled =
  import.meta.env.VITE_YANDEX_APP_OPEN_ENABLED !== 'false';
const appOpenTestMode =
  import.meta.env.VITE_YANDEX_APP_OPEN_TEST_MODE === 'true';
const configuredAdUnitId = String(
  import.meta.env.VITE_YANDEX_APP_OPEN_AD_UNIT_ID ?? '',
).trim();
const appOpenAdUnitId =
  configuredAdUnitId || (appOpenTestMode ? 'demo-appopenad-yandex' : '');
const configuredAppOpenMinIntervalSeconds = Number(
  import.meta.env.VITE_YANDEX_APP_OPEN_MIN_INTERVAL_SECONDS ?? '600',
);
const appOpenMinIntervalMs =
  (Number.isFinite(configuredAppOpenMinIntervalSeconds)
    ? Math.max(0, configuredAppOpenMinIntervalSeconds)
    : 600) * 1000;
const enableLogging =
  import.meta.env.DEV || import.meta.env.VITE_YANDEX_APP_OPEN_DEBUG === 'true';
const appOpenCampaignId = `yandex-app-open:${appOpenAdUnitId}`;
const appOpenSponsorName = 'Yandex Advertising Network';

export const useYandexAppOpenAds = ({
  canShow,
}: UseYandexAppOpenAdsOptions) => {
  const [isConfigured, setIsConfigured] = useState(false);
  const didAttemptLaunchShowRef = useRef(false);
  const lastShownAtRef = useRef(0);

  useEffect(() => {
    if (!appOpenAdsEnabled || !appOpenAdUnitId) {
      return;
    }

    let isCancelled = false;

    const configure = async () => {
      const supported = await YandexAppOpenAds.isSupported();

      if (!supported || isCancelled) {
        return;
      }

      const configured = await YandexAppOpenAds.configure({
        appOpenAdUnitId,
        enableLogging,
      });

      if (!configured || isCancelled) {
        return;
      }

      setIsConfigured(true);
      await YandexAppOpenAds.preload();
    };

    void configure();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!canShow || !isConfigured) {
      return;
    }

    let isCancelled = false;

    const canShowByCooldown = () =>
      lastShownAtRef.current === 0 ||
      Date.now() - lastShownAtRef.current >= appOpenMinIntervalMs;

    const showAd = async () => {
      if (!canShowByCooldown()) {
        return;
      }

      const shown = await YandexAppOpenAds.showIfAvailable();

      if (shown) {
        lastShownAtRef.current = Date.now();
      }

      await YandexAppOpenAds.preload();
    };

    if (!didAttemptLaunchShowRef.current) {
      didAttemptLaunchShowRef.current = true;
      void showAd();
    }

    const removeHandlers: Array<() => Promise<void>> = [];

    void CapacitorApp.addListener('resume', () => {
      void showAd();
    }).then((listener) => {
      if (isCancelled) {
        void listener.remove();
        return;
      }

      removeHandlers.push(() => listener.remove());
    });

    const impressionListenerPromise = YandexAppOpenAds.addListener?.(
      'appOpenAdImpression',
      () => {
        void trackMonetizationEvent({
          placementId: 'app_open',
          campaignId: appOpenCampaignId,
          campaignType: 'yandex-app-open',
          eventType: 'impression',
          sponsorName: appOpenSponsorName,
        });
      },
    );

    void impressionListenerPromise?.then((listener) => {
      if (isCancelled) {
        void listener.remove();
        return;
      }

      removeHandlers.push(() => listener.remove());
    });

    const clickListenerPromise = YandexAppOpenAds.addListener?.(
      'appOpenAdClick',
      () => {
        void trackMonetizationEvent({
          placementId: 'app_open',
          campaignId: appOpenCampaignId,
          campaignType: 'yandex-app-open',
          eventType: 'click',
          sponsorName: appOpenSponsorName,
        });
      },
    );

    void clickListenerPromise?.then((listener) => {
      if (isCancelled) {
        void listener.remove();
        return;
      }

      removeHandlers.push(() => listener.remove());
    });

    return () => {
      isCancelled = true;
      for (const removeHandler of removeHandlers) {
        void removeHandler();
      }
    };
  }, [canShow, isConfigured]);
};
