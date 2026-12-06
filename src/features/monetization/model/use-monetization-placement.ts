import { useEffect, useMemo, useState } from 'react';
import { requestApi } from '../../../shared/hooks/api/api-client';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import {
  buildMonetizationCard,
  MonetizationCampaignType,
  MonetizationPlacementCard,
  MonetizationPlacementContext,
  MonetizationPlacementId,
} from './placements';

type MonetizationPlacementResponse = {
  id: string;
  campaignId?: string;
  placementId: MonetizationPlacementId;
  campaignType?: MonetizationCampaignType;
  sponsorName?: string;
  title?: string;
  description?: string;
  meta?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  imageSrc?: string;
  tone?: 'sunset' | 'forest' | 'sky';
  variant?: 'feed' | 'near';
  fullSpan?: boolean;
};

const remotePlacementsEnabled =
  import.meta.env.VITE_MONETIZATION_REMOTE_ENABLED !== 'false';

const buildPlacementQuery = (
  language: string,
  context: MonetizationPlacementContext,
) => {
  const params = new URLSearchParams();

  if (language) {
    params.set('lang', language);
  }

  if (context.categoryTitle) {
    params.set('categoryTitle', context.categoryTitle);
  }

  if (context.dishName) {
    params.set('dishName', context.dishName);
  }

  return params.toString();
};

const mergePlacementCard = (
  fallbackCard: MonetizationPlacementCard,
  response: MonetizationPlacementResponse,
): MonetizationPlacementCard => ({
  ...fallbackCard,
  id: response.id || fallbackCard.id,
  campaignId: response.campaignId || response.id || fallbackCard.campaignId,
  placementId: response.placementId || fallbackCard.placementId,
  campaignType: response.campaignType || fallbackCard.campaignType,
  sponsorName: response.sponsorName || fallbackCard.sponsorName,
  title: response.title || fallbackCard.title,
  description: response.description || fallbackCard.description,
  meta: response.meta || fallbackCard.meta,
  ctaLabel: response.ctaLabel || fallbackCard.ctaLabel,
  ctaUrl: response.ctaUrl || fallbackCard.ctaUrl,
  imageSrc: response.imageSrc || fallbackCard.imageSrc,
  tone: response.tone || fallbackCard.tone,
  variant: response.variant || fallbackCard.variant,
  fullSpan: response.fullSpan ?? fallbackCard.fullSpan,
});

export const useMonetizationPlacement = (
  placementId: MonetizationPlacementId,
  context: MonetizationPlacementContext = {},
) => {
  const language = useI18nLanguage();
  const fallbackCard = useMemo(
    () => buildMonetizationCard(placementId, context),
    [context.categoryTitle, context.dishName, language, placementId],
  );
  const [card, setCard] = useState<MonetizationPlacementCard | null>(
    fallbackCard,
  );

  useEffect(() => {
    setCard(fallbackCard);
  }, [fallbackCard]);

  useEffect(() => {
    if (!fallbackCard || !remotePlacementsEnabled) {
      return;
    }

    let isCancelled = false;
    const queryString = buildPlacementQuery(language, context);
    const path = `/api/monetization/placements/${placementId}${queryString ? `?${queryString}` : ''}`;

    const loadPlacement = async () => {
      try {
        const response = await requestApi<MonetizationPlacementResponse | null>(
          path,
        );

        if (!response || isCancelled) {
          return;
        }

        setCard(mergePlacementCard(fallbackCard, response));
      } catch {
        if (!isCancelled) {
          setCard(fallbackCard);
        }
      }
    };

    void loadPlacement();

    return () => {
      isCancelled = true;
    };
  }, [
    context.categoryTitle,
    context.dishName,
    fallbackCard,
    language,
    placementId,
  ]);

  return card;
};
