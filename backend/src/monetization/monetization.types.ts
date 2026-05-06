export const MONETIZATION_PLACEMENTS = [
  'home_tourist',
  'home_feed',
  'category_feed',
  'filtered_feed',
  'nearby_places',
  'app_open',
] as const;

export const MONETIZATION_EVENT_TYPES = ['impression', 'click'] as const;

export const MONETIZATION_CAMPAIGN_TYPES = [
  'house',
  'direct',
  'adfox',
  'yandex-banner',
  'yandex-native',
  'yandex-app-open',
] as const;

export const MONETIZATION_TONES = ['sunset', 'forest', 'sky'] as const;

export const MONETIZATION_VARIANTS = ['feed', 'near'] as const;

export type MonetizationPlacementId =
  (typeof MONETIZATION_PLACEMENTS)[number];

export type MonetizationEventType = (typeof MONETIZATION_EVENT_TYPES)[number];

export type MonetizationCampaignType =
  (typeof MONETIZATION_CAMPAIGN_TYPES)[number];

export type MonetizationTone = (typeof MONETIZATION_TONES)[number];

export type MonetizationVariant = (typeof MONETIZATION_VARIANTS)[number];

export type MonetizationPlacementContext = {
  lang?: string;
  categoryTitle?: string;
  dishName?: string;
};

export type MonetizationPlacementResponse = {
  id: string;
  campaignId: string;
  placementId: MonetizationPlacementId;
  campaignType: MonetizationCampaignType;
  sponsorName: string;
  title: string;
  description: string;
  meta: string;
  ctaLabel: string;
  ctaUrl?: string;
  imageSrc: string;
  tone: MonetizationTone;
  variant: MonetizationVariant;
  fullSpan?: boolean;
};

export const isMonetizationPlacementId = (
  value: string,
): value is MonetizationPlacementId =>
  MONETIZATION_PLACEMENTS.includes(value as MonetizationPlacementId);
