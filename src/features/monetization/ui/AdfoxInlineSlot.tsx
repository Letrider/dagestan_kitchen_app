import { useEffect, useId, useMemo, useState } from 'react';
import { MonetizationPlacementCard, trackMonetizationEvent } from '../model';
import { MonetizationCard } from './MonetizationCard';
import s from './AdfoxInlineSlot.module.scss';

type AdfoxInlineSlotProps = {
  placementId: 'home_feed';
  fallbackCard?: MonetizationPlacementCard | null;
};

type AdfoxCode = {
  create: (
    options: Record<string, unknown>,
  ) => { destroy?: () => void } | undefined;
};

declare global {
  interface Window {
    Ya?: {
      adfoxCode?: AdfoxCode;
    };
    yaContextCb?: Array<() => void>;
  }
}

const adfoxEnabled = import.meta.env.VITE_ADFOX_HOME_FEED_ENABLED === 'true';
const adfoxOwnerId = Number(import.meta.env.VITE_ADFOX_OWNER_ID ?? '');
const adfoxP1 = String(import.meta.env.VITE_ADFOX_HOME_FEED_P1 ?? '').trim();
const adfoxP2 = String(import.meta.env.VITE_ADFOX_HOME_FEED_P2 ?? '').trim();
const adfoxPt = String(import.meta.env.VITE_ADFOX_HOME_FEED_PT ?? '').trim();
const adfoxPp = String(import.meta.env.VITE_ADFOX_HOME_FEED_PP ?? '').trim();
const adfoxPs = String(import.meta.env.VITE_ADFOX_HOME_FEED_PS ?? '').trim();
const configuredAdfoxContainerId = String(
  import.meta.env.VITE_ADFOX_HOME_FEED_CONTAINER_ID ?? '',
).trim();
const adfoxContainerPrefix = String(
  import.meta.env.VITE_ADFOX_HOME_FEED_CONTAINER_PREFIX ?? 'adfox_home_feed',
).trim();
const adfoxPageUrl = String(import.meta.env.VITE_ADFOX_PAGE_URL ?? '').trim();
const adfoxDebug =
  import.meta.env.DEV || import.meta.env.VITE_ADFOX_DEBUG === 'true';
const adfoxScriptId = 'yandex-adfox-context-js';
const adfoxScriptSrc = 'https://yandex.ru/ads/system/context.js';
const adfoxSponsorName = 'Adfox';

const hasAdfoxLegacyParams = Boolean(adfoxP1);
const hasAdfoxWebParams = Boolean(adfoxPp && adfoxPs);
const canRenderAdfox =
  adfoxEnabled &&
  Number.isFinite(adfoxOwnerId) &&
  adfoxOwnerId > 0 &&
  (hasAdfoxLegacyParams || hasAdfoxWebParams);

const buildAdfoxParams = () => ({
  ...(adfoxP1 ? { p1: adfoxP1 } : {}),
  ...(adfoxPp ? { pp: adfoxPp } : {}),
  ...(adfoxPs ? { ps: adfoxPs } : {}),
  ...(adfoxP2 ? { p2: adfoxP2 } : {}),
  ...(adfoxPt ? { pt: adfoxPt } : {}),
});

const ensureAdfoxScript = () => {
  window.yaContextCb = window.yaContextCb || [];

  if (window.Ya?.adfoxCode) {
    if (adfoxDebug) {
      console.info('[AdfoxInlineSlot] context is already available');
    }
    return;
  }

  if (document.getElementById(adfoxScriptId)) {
    if (adfoxDebug) {
      console.info('[AdfoxInlineSlot] context script is already loading');
    }
    return;
  }

  if (adfoxDebug) {
    console.info('[AdfoxInlineSlot] loading context script', adfoxScriptSrc);
  }

  const script = document.createElement('script');
  script.id = adfoxScriptId;
  script.src = adfoxScriptSrc;
  script.async = true;
  script.onload = () => {
    if (adfoxDebug) {
      console.info('[AdfoxInlineSlot] context script loaded');
    }
  };
  script.onerror = () => {
    if (adfoxDebug) {
      console.warn('[AdfoxInlineSlot] context script failed');
    }
  };
  document.head.appendChild(script);
};

export const AdfoxInlineSlot = ({
  placementId,
  fallbackCard,
}: AdfoxInlineSlotProps) => {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const containerId = useMemo(
    () => configuredAdfoxContainerId || `${adfoxContainerPrefix}_${reactId}`,
    [reactId],
  );
  const [hasRendered, setHasRendered] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!canRenderAdfox || hasFailed) {
      return;
    }

    let isCancelled = false;
    let adfoxBanner: { destroy?: () => void } | undefined;
    const fallbackTimerId = window.setTimeout(() => {
      if (isCancelled) {
        return;
      }

      const container = document.getElementById(containerId);
      const hasAdContent = Boolean(container?.childElementCount);

      if (adfoxDebug) {
        console.info('[AdfoxInlineSlot] render timeout', {
          containerId,
          hasAdContent,
          childElementCount: container?.childElementCount ?? 0,
        });
      }

      if (!hasAdContent) {
        setHasFailed(true);
      }
    }, 6000);

    ensureAdfoxScript();

    window.yaContextCb?.push(() => {
      if (adfoxDebug) {
        console.info('[AdfoxInlineSlot] yaContext callback', {
          containerId,
          ownerId: adfoxOwnerId,
          p1: adfoxP1,
          pp: adfoxPp,
          ps: adfoxPs,
          p2: adfoxP2,
          pt: adfoxPt,
          hasAdfoxCode: Boolean(window.Ya?.adfoxCode),
        });
      }

      if (isCancelled || !window.Ya?.adfoxCode) {
        return;
      }

      adfoxBanner = window.Ya.adfoxCode.create({
        ownerId: adfoxOwnerId,
        containerId,
        params: buildAdfoxParams(),
        ...(adfoxPageUrl ? { dl: adfoxPageUrl, pr: adfoxPageUrl } : {}),
        onError: (...args: unknown[]) => {
          if (adfoxDebug) {
            console.warn('[AdfoxInlineSlot] onError', { containerId, args });
          }

          if (!isCancelled) {
            setHasFailed(true);
          }
        },
        onStub: (...args: unknown[]) => {
          if (adfoxDebug) {
            console.warn('[AdfoxInlineSlot] onStub', { containerId, args });
          }

          if (!isCancelled) {
            setHasFailed(true);
          }
        },
        onRender: () => {
          if (isCancelled) {
            return;
          }

          window.requestAnimationFrame(() => {
            const container = document.getElementById(containerId);
            const hasAdContent = Boolean(container?.childElementCount);

            if (adfoxDebug) {
              console.info('[AdfoxInlineSlot] onRender', {
                containerId,
                hasAdContent,
                childElementCount: container?.childElementCount ?? 0,
              });
            }

            if (hasAdContent) {
              setHasRendered(true);
              return;
            }

            setHasFailed(true);
          });

          void trackMonetizationEvent({
            placementId,
            campaignId: `adfox:${adfoxP1 || `${adfoxPp}:${adfoxPs}`}${adfoxP2 ? `:${adfoxP2}` : ''}`,
            campaignType: 'adfox',
            eventType: 'impression',
            sponsorName: adfoxSponsorName,
          });
        },
      });
    });

    return () => {
      isCancelled = true;
      window.clearTimeout(fallbackTimerId);
      adfoxBanner?.destroy?.();
    };
  }, [containerId, hasFailed, placementId]);

  if (!canRenderAdfox || hasFailed) {
    return fallbackCard ? <MonetizationCard card={fallbackCard} /> : null;
  }

  return (
    <aside className={s.slot} aria-label="Adfox advertisement">
      <div id={containerId} className={s.container} />
      {!hasRendered ? (
        <div className={s.placeholder}>
          <div className={s.badges}>
            <span className={s.badge}>Ad</span>
            <span className={s.sponsor}>Adfox</span>
          </div>
          <div className={s.copy}>
            <h3>Подгружаем рекламу</h3>
            <p>
              Блок встроен в ленту как обычная карточка и скроллится вместе со
              списком.
            </p>
          </div>
        </div>
      ) : null}
    </aside>
  );
};
