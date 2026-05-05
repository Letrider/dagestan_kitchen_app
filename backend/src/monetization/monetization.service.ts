import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../common/redis.service';
import { GetPlacementDto } from './dto/get-placement.dto';
import { TrackMonetizationEventDto } from './dto/track-monetization-event.dto';
import {
  MonetizationPlacementContext,
  MonetizationPlacementId,
  MonetizationPlacementResponse,
  MonetizationTone,
  MonetizationVariant,
} from './monetization.types';

type SupportedLanguage = 'ru' | 'en' | 'fr';

type LocalizedText = Record<SupportedLanguage, string>;

type HouseCampaign = {
  id: string;
  placementId: MonetizationPlacementId;
  sponsorName: string;
  imageSrc: string;
  tone: MonetizationTone;
  variant: MonetizationVariant;
  fullSpan?: boolean;
  ctaUrl?: string;
  title: LocalizedText;
  description: LocalizedText;
  meta: LocalizedText;
  ctaLabel: LocalizedText;
};

const TRACKING_TTL_SECONDS = 60 * 60 * 24 * 120;

const HOUSE_CAMPAIGNS: Record<MonetizationPlacementId, HouseCampaign> = {
  home_tourist: {
    id: 'house-home-tourist',
    placementId: 'home_tourist',
    sponsorName: 'Dagestan Kitchen Guide',
    imageSrc: '/images/food/chudu-full.png',
    tone: 'sunset',
    variant: 'feed',
    ctaUrl: '/dish-list/filtered?mustTry=true',
    title: {
      ru: 'Гастро-подборка для первого дня',
      en: 'A gastro starter pack for day one',
      fr: 'Une sélection gastro pour le premier jour',
    },
    description: {
      ru: 'Мягкий нативный слот под экскурсию, дегустацию или локальное заведение после блока must try.',
      en: 'A soft native slot for tours, tastings, or a local venue right after the must-try block.',
      fr: 'Un emplacement natif discret pour une visite, une dégustation ou un lieu local après le bloc incontournable.',
    },
    meta: {
      ru: 'Лучше всего продаётся пакетами для туристов и локальных гидов.',
      en: 'This placement works best for tourist packages and local guides.',
      fr: 'Cet emplacement fonctionne très bien pour les offres touristiques et les guides locaux.',
    },
    ctaLabel: {
      ru: 'Открыть подборку',
      en: 'Open picks',
      fr: 'Voir la sélection',
    },
  },
  home_feed: {
    id: 'house-home-feed',
    placementId: 'home_feed',
    sponsorName: 'Dagestan Kitchen Guide',
    imageSrc: '/images/food/traditional-full.png',
    tone: 'sky',
    variant: 'feed',
    ctaUrl: '/filters',
    title: {
      ru: 'Нативный спонсор внутри ленты',
      en: 'A native sponsor slot inside the feed',
      fr: 'Un sponsor natif dans le flux',
    },
    description: {
      ru: 'Хорошая позиция для ресторана, бренда или локального оффера без агрессивного баннера.',
      en: 'A strong place for a restaurant, brand, or local offer without an aggressive banner.',
      fr: 'Un bon emplacement pour un restaurant, une marque ou une offre locale sans bannière agressive.',
    },
    meta: {
      ru: 'Работает как прямой placement, house-campaign или Adfox.',
      en: 'Works as a direct placement, a house campaign, or Adfox inventory.',
      fr: 'Fonctionne comme placement direct, campagne maison ou inventaire Adfox.',
    },
    ctaLabel: {
      ru: 'Смотреть формат',
      en: 'See format',
      fr: 'Voir le format',
    },
  },
  category_feed: {
    id: 'house-category-feed',
    placementId: 'category_feed',
    sponsorName: 'Dagestan Kitchen Guide',
    imageSrc: '/images/food/curze-full.png',
    tone: 'forest',
    variant: 'feed',
    fullSpan: true,
    ctaUrl: '/filters',
    title: {
      ru: 'Партнёр внутри категории {category}',
      en: 'A partner placement inside {category}',
      fr: 'Un partenaire dans la catégorie {category}',
    },
    description: {
      ru: 'Когда интерес пользователя уже понятен, категорийный слот лучше конвертирует в бронь и офлайн-опыт.',
      en: 'Once user intent is clear, a category slot converts better into bookings and offline experiences.',
      fr: 'Quand l’intérêt de l’utilisateur est clair, un slot de catégorie convertit mieux en réservations et expériences hors ligne.',
    },
    meta: {
      ru: 'Хорошая точка для тематических ресторанов и локальных брендов.',
      en: 'A good placement for themed restaurants and local brands.',
      fr: 'Un bon emplacement pour les restaurants thématiques et les marques locales.',
    },
    ctaLabel: {
      ru: 'Открыть фильтры',
      en: 'Open filters',
      fr: 'Ouvrir les filtres',
    },
  },
  filtered_feed: {
    id: 'house-filtered-feed',
    placementId: 'filtered_feed',
    sponsorName: 'Dagestan Kitchen Guide',
    imageSrc: '/images/food/kebab-full.png',
    tone: 'sunset',
    variant: 'feed',
    fullSpan: true,
    ctaUrl: '/filters',
    title: {
      ru: 'Оффер после точного фильтра',
      en: 'An offer after precise filtering',
      fr: 'Une offre après un filtrage précis',
    },
    description: {
      ru: 'Здесь лучше всего работают узкие локальные предложения: бронь, гастротур, мастер-класс.',
      en: 'This is where narrow local offers shine: bookings, gastro tours, and workshops.',
      fr: 'C’est ici que les offres locales ciblées performent le mieux : réservations, gastro-tours et ateliers.',
    },
    meta: {
      ru: 'У пользователя уже есть явный интерес, поэтому CTR обычно выше.',
      en: 'User intent is already explicit here, so CTR is usually higher.',
      fr: 'L’intention de l’utilisateur est déjà explicite, donc le CTR y est souvent plus élevé.',
    },
    ctaLabel: {
      ru: 'Сменить фильтр',
      en: 'Adjust filters',
      fr: 'Ajuster les filtres',
    },
  },
  nearby_places: {
    id: 'house-nearby-places',
    placementId: 'nearby_places',
    sponsorName: 'Dagestan Kitchen Guide',
    imageSrc: '/images/food/plov-full.png',
    tone: 'sky',
    variant: 'near',
    ctaUrl: '/dish-list/filtered?mustTry=true',
    title: {
      ru: 'Где попробовать {dish} рядом',
      en: 'Where to try {dish} nearby',
      fr: 'Où goûter {dish} à proximité',
    },
    description: {
      ru: 'Самое сильное коммерческое место в приложении для ресторанов, столов и гастро-маршрутов.',
      en: 'The strongest commercial location in the app for restaurants, bookings, and gastro routes.',
      fr: 'L’emplacement commercial le plus fort de l’app pour les restaurants, réservations et parcours gastro.',
    },
    meta: {
      ru: 'Эту точку стоит продавать первой: пользователь уже думает про офлайн-действие.',
      en: 'Sell this spot first: the user is already considering an offline action.',
      fr: 'C’est le premier emplacement à vendre : l’utilisateur pense déjà à une action hors ligne.',
    },
    ctaLabel: {
      ru: 'Открыть маршрут',
      en: 'Open route',
      fr: 'Ouvrir le parcours',
    },
  },
};

const normalizeLanguage = (lang?: string): SupportedLanguage => {
  if (lang === 'en' || lang === 'fr') {
    return lang;
  }

  return 'ru';
};

const applyContext = (
  value: string,
  context: Pick<MonetizationPlacementContext, 'categoryTitle' | 'dishName'>,
) =>
  value
    .replace(/\{category\}/g, context.categoryTitle?.trim() || 'категории')
    .replace(/\{dish\}/g, context.dishName?.trim() || 'этого блюда');

@Injectable()
export class MonetizationService {
  private readonly logger = new Logger(MonetizationService.name);

  constructor(private readonly redis: RedisService) {}

  private isEnabled() {
    return process.env.MONETIZATION_ENABLED !== 'false';
  }

  getPlacement(
    placementId: MonetizationPlacementId,
    query: GetPlacementDto = {},
  ): MonetizationPlacementResponse | null {
    if (!this.isEnabled()) {
      return null;
    }

    const campaign = HOUSE_CAMPAIGNS[placementId];

    if (!campaign) {
      return null;
    }

    const lang = normalizeLanguage(query.lang);
    const context = {
      categoryTitle: query.categoryTitle,
      dishName: query.dishName,
    };

    return {
      id: campaign.id,
      campaignId: campaign.id,
      placementId: campaign.placementId,
      campaignType: 'house',
      sponsorName: campaign.sponsorName,
      title: applyContext(campaign.title[lang], context),
      description: applyContext(campaign.description[lang], context),
      meta: applyContext(campaign.meta[lang], context),
      ctaLabel: applyContext(campaign.ctaLabel[lang], context),
      ctaUrl: campaign.ctaUrl,
      imageSrc: campaign.imageSrc,
      tone: campaign.tone,
      variant: campaign.variant,
      fullSpan: campaign.fullSpan,
    };
  }

  async trackEvent(body: TrackMonetizationEventDto) {
    if (!this.isEnabled()) {
      return;
    }

    const campaignId = body.campaignId?.trim() || 'unknown';
    const dayKey = new Date().toISOString().slice(0, 10);
    const summaryKey = `monetization:summary:${dayKey}:${body.placementId}:${campaignId}`;
    const totalsKey = `monetization:totals:${dayKey}:${body.placementId}`;

    await Promise.all([
      this.redis.incrementHashField(
        summaryKey,
        body.eventType,
        1,
        TRACKING_TTL_SECONDS,
      ),
      this.redis.incrementHashField(
        summaryKey,
        `campaignType:${body.campaignType ?? 'unknown'}`,
        1,
        TRACKING_TTL_SECONDS,
      ),
      this.redis.increment(totalsKey, TRACKING_TTL_SECONDS),
    ]);

    this.logger.log(
      `Tracked monetization ${body.eventType} for ${body.placementId} (${campaignId})`,
    );
  }
}
