import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma.service';
import { AuthUser } from '../auth/auth-user.type';
import { RedisService } from '../common/redis.service';
import { GetPlacementDto } from './dto/get-placement.dto';
import { ListMonetizationCampaignsDto } from './dto/list-monetization-campaigns.dto';
import { TrackMonetizationEventDto } from './dto/track-monetization-event.dto';
import { UpsertMonetizationCampaignDto } from './dto/upsert-monetization-campaign.dto';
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
  app_open: {
    id: 'house-app-open',
    placementId: 'app_open',
    sponsorName: 'Yandex Advertising Network',
    imageSrc: '/images/food/traditional-full.png',
    tone: 'sky',
    variant: 'feed',
    title: {
      ru: 'Полноэкранный показ после запуска приложения',
      en: 'A full-screen placement after app launch',
      fr: 'Un placement plein écran après le lancement',
    },
    description: {
      ru: 'Этот placement лучше ограничивать по частоте и показывать только после загрузки интерфейса.',
      en: 'This placement should be frequency-capped and shown only after the interface is ready.',
      fr: 'Ce placement doit être limité en fréquence et affiché seulement après le chargement de l’interface.',
    },
    meta: {
      ru: 'Подходит как аккуратный fill-слой поверх прямой монетизации ленты.',
      en: 'Works well as a soft fill layer on top of direct feed monetization.',
      fr: 'Convient comme couche de remplissage discrète au-dessus de la monétisation directe du flux.',
    },
    ctaLabel: {
      ru: 'App Open',
      en: 'App Open',
      fr: 'App Open',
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

const normalizeComparableValue = (value?: string) =>
  value
    ?.trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N}\s-]/gu, '') ?? '';

@Injectable()
export class MonetizationService {
  private readonly logger = new Logger(MonetizationService.name);

  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private isEnabled() {
    return process.env.MONETIZATION_ENABLED !== 'false';
  }

  private resolveHouseCampaign(
    placementId: MonetizationPlacementId,
    query: GetPlacementDto = {},
  ) {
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
      campaignType: 'house' as const,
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

  private matchesCampaignContext(
    campaign: { categories: string[]; cities: string[] },
    context: Pick<MonetizationPlacementContext, 'categoryTitle'>,
  ) {
    if (campaign.categories.length > 0) {
      const normalizedCategory = normalizeComparableValue(
        context.categoryTitle,
      );

      if (!normalizedCategory) {
        return false;
      }

      const categoryMatches = campaign.categories.some(
        (item) => normalizeComparableValue(item) === normalizedCategory,
      );

      if (!categoryMatches) {
        return false;
      }
    }

    return true;
  }

  private async assertAdmin(user: AuthUser) {
    if (!user?.sub || user.isGuest) {
      throw new ForbiddenException('Admin access required');
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { email: true, role: true },
    });

    const adminEmails = new Set(
      this.configService
        .get<string>('ADMIN_EMAILS')
        ?.split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean) ?? [],
    );

    const isAdmin =
      dbUser?.role === 'admin' ||
      adminEmails.has((dbUser?.email ?? '').toLowerCase());

    if (!isAdmin) {
      throw new ForbiddenException('Admin access required');
    }
  }

  async getPlacement(
    placementId: MonetizationPlacementId,
    query: GetPlacementDto = {},
  ): Promise<MonetizationPlacementResponse | null> {
    if (!this.isEnabled()) {
      return null;
    }

    const context = {
      categoryTitle: query.categoryTitle,
      dishName: query.dishName,
    };

    const now = new Date();
    const dbCampaigns = await this.prisma.monetizationCampaign.findMany({
      where: {
        placementId,
        isActive: true,
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }],
    });

    const matchedDbCampaign = dbCampaigns.find((campaign) =>
      this.matchesCampaignContext(campaign, context),
    );

    if (matchedDbCampaign) {
      return {
        id: matchedDbCampaign.id,
        campaignId: matchedDbCampaign.id,
        placementId: matchedDbCampaign.placementId as MonetizationPlacementId,
        campaignType:
          matchedDbCampaign.campaignType as MonetizationPlacementResponse['campaignType'],
        sponsorName: matchedDbCampaign.sponsorName,
        title: applyContext(matchedDbCampaign.title, context),
        description: applyContext(matchedDbCampaign.description, context),
        meta: applyContext(matchedDbCampaign.meta ?? '', context),
        ctaLabel: applyContext(matchedDbCampaign.ctaLabel ?? '', context),
        ctaUrl: matchedDbCampaign.ctaUrl ?? undefined,
        imageSrc: matchedDbCampaign.imageUrl,
        tone: matchedDbCampaign.tone as MonetizationTone,
        variant: matchedDbCampaign.variant as MonetizationVariant,
        fullSpan: matchedDbCampaign.fullSpan,
      };
    }

    const houseCampaign = this.resolveHouseCampaign(placementId, query);

    if (!houseCampaign) {
      return null;
    }

    return {
      ...houseCampaign,
    };
  }

  async listCampaigns(
    user: AuthUser,
    query: ListMonetizationCampaignsDto = {},
  ) {
    await this.assertAdmin(user);

    return this.prisma.monetizationCampaign.findMany({
      where: {
        ...(query.placementId ? { placementId: query.placementId } : {}),
        ...(query.campaignType ? { campaignType: query.campaignType } : {}),
        ...(typeof query.isActive === 'boolean'
          ? { isActive: query.isActive }
          : {}),
        ...(query.query
          ? {
              OR: [
                {
                  sponsorName: {
                    contains: query.query,
                    mode: 'insensitive',
                  },
                },
                {
                  title: {
                    contains: query.query,
                    mode: 'insensitive',
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }],
    });
  }

  async createCampaign(user: AuthUser, dto: UpsertMonetizationCampaignDto) {
    await this.assertAdmin(user);

    return this.prisma.monetizationCampaign.create({
      data: {
        placementId: dto.placementId,
        campaignType: dto.campaignType,
        sponsorName: dto.sponsorName,
        title: dto.title,
        description: dto.description,
        meta: dto.meta,
        ctaLabel: dto.ctaLabel,
        ctaUrl: dto.ctaUrl,
        imageUrl: dto.imageUrl,
        tone: dto.tone ?? 'sky',
        variant: dto.variant ?? 'feed',
        fullSpan: dto.fullSpan ?? false,
        categories: dto.categories ?? [],
        cities: dto.cities ?? [],
        priority: dto.priority ?? 0,
        isActive: dto.isActive ?? true,
        startsAt: dto.startsAt,
        endsAt: dto.endsAt,
      },
    });
  }

  async updateCampaign(
    user: AuthUser,
    campaignId: string,
    dto: UpsertMonetizationCampaignDto,
  ) {
    await this.assertAdmin(user);

    const existing = await this.prisma.monetizationCampaign.findUnique({
      where: { id: campaignId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Campaign not found');
    }

    return this.prisma.monetizationCampaign.update({
      where: { id: campaignId },
      data: {
        placementId: dto.placementId,
        campaignType: dto.campaignType,
        sponsorName: dto.sponsorName,
        title: dto.title,
        description: dto.description,
        meta: dto.meta,
        ctaLabel: dto.ctaLabel,
        ctaUrl: dto.ctaUrl,
        imageUrl: dto.imageUrl,
        tone: dto.tone ?? 'sky',
        variant: dto.variant ?? 'feed',
        fullSpan: dto.fullSpan ?? false,
        categories: dto.categories ?? [],
        cities: dto.cities ?? [],
        priority: dto.priority ?? 0,
        isActive: dto.isActive ?? true,
        startsAt: dto.startsAt,
        endsAt: dto.endsAt,
      },
    });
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
