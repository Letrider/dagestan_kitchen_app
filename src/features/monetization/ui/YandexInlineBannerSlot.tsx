import { useEffect, useMemo, useRef, useState } from 'react';
import { MonetizationPlacementCard, trackMonetizationEvent } from '../model';
import { YandexInlineBannerAds } from '../../../shared/native/yandex-inline-banner-ads';
import { MonetizationCard } from './MonetizationCard';
import s from './YandexInlineBannerSlot.module.scss';

type YandexInlineBannerSlotProps = {
  slotId: string;
  placementId: 'home_feed';
  fallbackCard?: MonetizationPlacementCard | null;
};

const bannerEnabled =
  import.meta.env.VITE_YANDEX_HOME_FEED_BANNER_ENABLED !== 'false';
const bannerTestMode =
  import.meta.env.VITE_YANDEX_HOME_FEED_BANNER_TEST_MODE === 'true';
const configuredBannerAdUnitId = String(
  import.meta.env.VITE_YANDEX_HOME_FEED_BANNER_AD_UNIT_ID ?? '',
).trim();
const bannerAdUnitId = bannerTestMode
  ? 'demo-banner-yandex'
  : configuredBannerAdUnitId;
const configuredBannerMaxHeight = Number(
  import.meta.env.VITE_YANDEX_HOME_FEED_BANNER_MAX_HEIGHT ?? '180',
);
const bannerMaxHeight = Number.isFinite(configuredBannerMaxHeight)
  ? Math.max(120, configuredBannerMaxHeight)
  : 180;
const bannerSponsorName = 'Yandex Advertising Network';

export const YandexInlineBannerSlot = ({
  slotId,
  placementId,
  fallbackCard,
}: YandexInlineBannerSlotProps) => {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const hasTrackedImpressionRef = useRef(false);
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [failureReason, setFailureReason] = useState<string | null>(null);

  const shouldUseNativeBanner = useMemo(
    () =>
      bannerEnabled &&
      Boolean(bannerAdUnitId) &&
      isSupported !== false &&
      !hasFailed,
    [hasFailed, isSupported],
  );

  useEffect(() => {
    let isCancelled = false;

    const detectSupport = async () => {
      if (!bannerEnabled || !bannerAdUnitId) {
        setIsSupported(false);
        return;
      }

      const supported = await YandexInlineBannerAds.isSupported();

      if (!isCancelled) {
        setIsSupported(supported);
      }
    };

    void detectSupport();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!shouldUseNativeBanner) {
      return;
    }

    let isCancelled = false;
    const removeHandlers: Array<() => Promise<void>> = [];

    const loadListenerPromise = YandexInlineBannerAds.addListener?.(
      'inlineBannerDidLoad',
      ({ slotId: eventSlotId }) => {
        if (eventSlotId !== slotId || isCancelled) {
          return;
        }

        setFailureReason(null);
        setHasLoaded(true);
      },
    );

    void loadListenerPromise?.then((listener) => {
      if (isCancelled) {
        void listener.remove();
        return;
      }

      removeHandlers.push(() => listener.remove());
    });

    const failListenerPromise = YandexInlineBannerAds.addListener?.(
      'inlineBannerDidFailLoading',
      ({ slotId: eventSlotId, errorMessage }) => {
        if (eventSlotId !== slotId || isCancelled) {
          return;
        }

        const message =
          errorMessage?.trim() || 'Unknown Yandex banner loading error';
        setFailureReason(message);
        setHasFailed(true);
        void YandexInlineBannerAds.remove(slotId);
      },
    );

    void failListenerPromise?.then((listener) => {
      if (isCancelled) {
        void listener.remove();
        return;
      }

      removeHandlers.push(() => listener.remove());
    });

    const impressionListenerPromise = YandexInlineBannerAds.addListener?.(
      'inlineBannerDidTrackImpression',
      ({ slotId: eventSlotId }) => {
        if (
          eventSlotId !== slotId ||
          isCancelled ||
          hasTrackedImpressionRef.current
        ) {
          return;
        }

        hasTrackedImpressionRef.current = true;
        void trackMonetizationEvent({
          placementId,
          campaignId: bannerAdUnitId,
          campaignType: 'yandex-banner',
          eventType: 'impression',
          sponsorName: bannerSponsorName,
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

    return () => {
      isCancelled = true;
      for (const removeHandler of removeHandlers) {
        void removeHandler();
      }
    };
  }, [placementId, shouldUseNativeBanner, slotId]);

  useEffect(() => {
    if (!shouldUseNativeBanner) {
      return;
    }

    let isMounted = true;
    let ionContentElement: HTMLIonContentElement | null = null;
    let scrollElement: HTMLElement | null = null;

    const syncBanner = () => {
      const element = slotRef.current;

      if (!element) {
        return;
      }

      const rect = element.getBoundingClientRect();
      const contentRect = ionContentElement?.getBoundingClientRect();
      const visibleTop = contentRect ? Math.max(0, contentRect.top) : 0;
      const visibleBottom = contentRect
        ? Math.min(window.innerHeight, contentRect.bottom)
        : window.innerHeight;
      const isOutsideViewport =
        rect.top < visibleTop ||
        rect.bottom > visibleBottom ||
        rect.right <= 0 ||
        rect.left >= window.innerWidth;

      void YandexInlineBannerAds.upsert({
        slotId,
        adUnitId: bannerAdUnitId,
        x: Math.max(0, rect.left),
        y: Math.max(0, rect.top),
        width: Math.max(1, rect.width),
        maxHeight: Math.max(rect.height, bannerMaxHeight),
        hidden: isOutsideViewport || rect.width < 10 || rect.height < 10,
      }).then((mounted) => {
        if (mounted) {
          return;
        }

        setFailureReason(
          'Inline banner could not be mounted on the native host view.',
        );
        setHasFailed(true);
        void YandexInlineBannerAds.remove(slotId);
      });
    };

    const queueSync = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }

      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        syncBanner();
      });
    };

    queueSync();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && slotRef.current
        ? new ResizeObserver(() => {
            queueSync();
          })
        : null;

    if (resizeObserver && slotRef.current) {
      resizeObserver.observe(slotRef.current);
    }

    window.addEventListener('resize', queueSync);
    window.addEventListener('scroll', queueSync, true);

    ionContentElement = slotRef.current?.closest(
      'ion-content',
    ) as HTMLIonContentElement | null;
    void ionContentElement?.getScrollElement?.().then((element) => {
      if (!isMounted) {
        return;
      }

      scrollElement = element;
      scrollElement.addEventListener('scroll', queueSync, { passive: true });
      queueSync();
    });

    return () => {
      isMounted = false;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      resizeObserver?.disconnect();
      window.removeEventListener('resize', queueSync);
      window.removeEventListener('scroll', queueSync, true);
      scrollElement?.removeEventListener('scroll', queueSync);
      void YandexInlineBannerAds.remove(slotId);
    };
  }, [shouldUseNativeBanner, slotId]);

  if (!shouldUseNativeBanner) {
    return fallbackCard ? <MonetizationCard card={fallbackCard} /> : null;
  }

  return (
    <div
      ref={slotRef}
      className={`${s.slot} ${hasLoaded ? s.slotLoaded : ''}`}
      style={{ minHeight: `${bannerMaxHeight}px` }}
      aria-label="Yandex inline banner"
    >
      <div className={s.slotPlaceholder}>
        {!hasLoaded ? (
          <>
            <div className={s.slotBadges}>
              <span className={s.slotBadge}>Ad</span>
              <span className={s.slotSponsor}>Yandex</span>
            </div>
            <div className={s.slotCopy}>
              <h3>Подгружаем баннер в ленту</h3>
              <p>Блок зарезервирован под рекламу между блюдами на главной.</p>
              {failureReason ? <p>{failureReason}</p> : null}
            </div>
            <span className={s.slotHint}>{bannerAdUnitId}</span>
          </>
        ) : null}
      </div>
    </div>
  );
};
