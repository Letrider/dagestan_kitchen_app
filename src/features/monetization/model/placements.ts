import { FOOD_IMAGES } from '../../../shared/constants/images';
import { APP_ROUTES } from '../../../shared/constants/routes';
import { i18n } from '../../../shared/i18n/i18n';

export type MonetizationPlacementId =
  | 'home_tourist'
  | 'home_feed'
  | 'category_feed'
  | 'filtered_feed'
  | 'nearby_places'
  | 'app_open';

export type MonetizationCampaignType =
  | 'house'
  | 'direct'
  | 'adfox'
  | 'yandex-banner'
  | 'yandex-native'
  | 'yandex-app-open';

export type MonetizationPlacementContext = {
  categoryTitle?: string;
  dishName?: string;
};

export type MonetizationPlacementCard = {
  id: string;
  campaignId: string;
  placementId: MonetizationPlacementId;
  campaignType: MonetizationCampaignType;
  badge: string;
  demoBadge?: string;
  sponsorName?: string;
  title: string;
  description: string;
  meta?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  imageSrc: string;
  tone: 'sunset' | 'forest' | 'sky';
  variant: 'feed' | 'near';
  fullSpan?: boolean;
};

export type MonetizedFeedEntry<T> =
  | {
      type: 'item';
      item: T;
    }
  | {
      type: 'promo';
      card: MonetizationPlacementCard;
    };

const monetizationEnabled =
  import.meta.env.VITE_MONETIZATION_ENABLED !== 'false';

const withFallback = (value: string | undefined, fallback: string) =>
  value?.trim() || fallback;

export const buildMonetizationCard = (
  placementId: MonetizationPlacementId,
  context: MonetizationPlacementContext = {},
): MonetizationPlacementCard | null => {
  if (!monetizationEnabled) {
    return null;
  }

  switch (placementId) {
    case 'home_tourist':
      return {
        id: 'house-home-tourist',
        campaignId: 'house-home-tourist',
        placementId,
        campaignType: 'house',
        badge: i18n.monetizationAdLabel,
        demoBadge: i18n.monetizationDemoLabel,
        sponsorName: i18n.monetizationHouseSponsor,
        title: i18n.monetizationTouristTitle,
        description: i18n.monetizationTouristText,
        meta: i18n.monetizationMetaText,
        ctaLabel: i18n.monetizationCtaLabel,
        ctaUrl: `${APP_ROUTES.filteredDishes}?mustTry=true`,
        imageSrc: FOOD_IMAGES.chudu,
        tone: 'sunset',
        variant: 'feed',
      };
    case 'home_feed':
      return {
        id: 'house-home-feed',
        campaignId: 'house-home-feed',
        placementId,
        campaignType: 'house',
        badge: i18n.monetizationAdLabel,
        demoBadge: i18n.monetizationDemoLabel,
        sponsorName: i18n.monetizationHouseSponsor,
        title: i18n.monetizationHomeInlineTitle,
        description: i18n.monetizationHomeInlineText,
        meta: i18n.monetizationMetaText,
        ctaLabel: i18n.monetizationCtaLabel,
        ctaUrl: APP_ROUTES.filters,
        imageSrc: FOOD_IMAGES.traditional,
        tone: 'sky',
        variant: 'feed',
      };
    case 'category_feed':
      return {
        id: `house-category-${context.categoryTitle ?? 'general'}`,
        campaignId: `house-category-${context.categoryTitle ?? 'general'}`,
        placementId,
        campaignType: 'house',
        badge: i18n.monetizationAdLabel,
        demoBadge: i18n.monetizationDemoLabel,
        sponsorName: i18n.monetizationHouseSponsor,
        title: i18n.monetizationCategoryTitle.replace(
          '{category}',
          withFallback(context.categoryTitle, i18n.categories),
        ),
        description: i18n.monetizationCategoryText,
        meta: i18n.monetizationMetaText,
        ctaLabel: i18n.monetizationCtaLabel,
        ctaUrl: APP_ROUTES.filters,
        imageSrc: FOOD_IMAGES.curze,
        tone: 'forest',
        variant: 'feed',
        fullSpan: true,
      };
    case 'filtered_feed':
      return {
        id: 'house-filtered-feed',
        campaignId: 'house-filtered-feed',
        placementId,
        campaignType: 'house',
        badge: i18n.monetizationAdLabel,
        demoBadge: i18n.monetizationDemoLabel,
        sponsorName: i18n.monetizationHouseSponsor,
        title: i18n.monetizationFilteredTitle,
        description: i18n.monetizationFilteredText,
        meta: i18n.monetizationMetaText,
        ctaLabel: i18n.monetizationCtaLabel,
        ctaUrl: APP_ROUTES.filters,
        imageSrc: FOOD_IMAGES.kebab,
        tone: 'sunset',
        variant: 'feed',
        fullSpan: true,
      };
    case 'nearby_places':
      return {
        id: `house-near-${context.dishName ?? 'dish'}`,
        campaignId: `house-near-${context.dishName ?? 'dish'}`,
        placementId,
        campaignType: 'house',
        badge: i18n.monetizationAdLabel,
        demoBadge: i18n.monetizationDemoLabel,
        sponsorName: i18n.monetizationHouseSponsor,
        title: i18n.monetizationNearTitle,
        description: i18n.monetizationNearText.replace(
          '{dish}',
          withFallback(context.dishName, i18n.nearestNoDish),
        ),
        meta: i18n.monetizationMetaText,
        ctaLabel: i18n.monetizationCtaLabel,
        ctaUrl: `${APP_ROUTES.filteredDishes}?mustTry=true`,
        imageSrc: FOOD_IMAGES.plov,
        tone: 'sky',
        variant: 'near',
      };
    default:
      return null;
  }
};

export const injectMonetizationCard = <T>(
  items: T[],
  card: MonetizationPlacementCard | null,
  afterIndex: number,
): MonetizedFeedEntry<T>[] => {
  const contentEntries: MonetizedFeedEntry<T>[] = items.map((item) => ({
    type: 'item',
    item,
  }));

  if (!card || items.length === 0) {
    return contentEntries;
  }

  const insertAt = Math.min(Math.max(afterIndex + 1, 1), contentEntries.length);
  contentEntries.splice(insertAt, 0, {
    type: 'promo',
    card,
  });

  return contentEntries;
};
