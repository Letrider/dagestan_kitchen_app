import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../common/redis.service';
import { enrichDishWithMedia } from './dish-media';
import { applyDishesFilter, getMetadataDishIds } from './dish-metadata';

type FindAllQuery = {
  lang?: string;
  category?: string;
  search?: string;
  maxTime?: number;
  tags?: string[];
  mustTry?: boolean;
  vegetarianOnly?: boolean;
  halalOnly?: boolean;
  page?: number;
  limit?: number;
};

const supportedLanguages = new Set(['ru', 'en', 'fr']);

const normalizeLanguage = (lang?: string) => {
  const normalized = lang?.trim().toLowerCase();
  return normalized && supportedLanguages.has(normalized) ? normalized : 'ru';
};

type DishWithTranslations = Prisma.DishGetPayload<{
  include: {
    translations: true;
  };
}>;

const localizeDish = (dish: DishWithTranslations, lang = 'ru') => {
  const { translations, ...baseDish } = dish;
  const normalizedLanguage = normalizeLanguage(lang);

  if (normalizedLanguage === 'ru') {
    return baseDish;
  }

  const translation = translations.find(
    (item) => item.language === normalizedLanguage,
  );

  if (!translation) {
    return baseDish;
  }

  return {
    ...baseDish,
    name: translation.name || baseDish.name,
    info: translation.info ?? baseDish.info,
    steps: translation.steps.length ? translation.steps : baseDish.steps,
    ingredients: translation.ingredients.length
      ? translation.ingredients
      : baseDish.ingredients,
  };
};

@Injectable()
export class DishesService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async findAll(query: FindAllQuery = {}) {
    const lang = normalizeLanguage(query.lang);
    const cacheKey = `dishes:list:${lang}:${JSON.stringify(query)}`;
    const cached = await this.redis.getJson<unknown[]>(cacheKey);

    if (cached) {
      return cached;
    }

    const {
      category,
      search,
      maxTime,
      tags,
      mustTry,
      vegetarianOnly,
      halalOnly,
      page = 1,
      limit = 100,
    } = query;

    const metadataDishIds = getMetadataDishIds({
      tags,
      mustTry,
      vegetarianOnly,
      halalOnly,
    });

    const where: Prisma.DishWhereInput = {
      ...(category
        ? {
            categories: {
              has: category.toLowerCase(),
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: 'insensitive',
                },
              },
              {
                translations: {
                  some: {
                    language: lang,
                    name: {
                      contains: search,
                      mode: 'insensitive',
                    },
                  },
                },
              },
            ],
          }
        : {}),
      ...(typeof maxTime === 'number' && Number.isFinite(maxTime)
        ? {
            time: {
              lte: maxTime,
            },
          }
        : {}),
      ...(metadataDishIds
        ? {
            id: {
              in: metadataDishIds,
            },
          }
        : {}),
    };

    const normalizedLimit = Math.min(Math.max(Number(limit) || 1, 1), 100);
    const normalizedPage = Math.max(Number(page) || 1, 1);
    const skip = (normalizedPage - 1) * normalizedLimit;

    const dishes = await this.prisma.dish.findMany({
      where,
      skip,
      take: normalizedLimit,
      orderBy: {
        name: 'asc',
      },
      include: {
        translations: true,
      },
    });

    const result = applyDishesFilter(dishes, {
      search,
      maxTime,
      tags,
      mustTry,
      vegetarianOnly,
      halalOnly,
    }).map((dish) => enrichDishWithMedia(localizeDish(dish, lang)));

    await this.redis.setJson(cacheKey, result, 30);
    return result;
  }

  async findOne(dishId: string, lang?: string) {
    const normalizedLanguage = normalizeLanguage(lang);
    const cacheKey = `dishes:item:${dishId}:${normalizedLanguage}`;
    const cached = await this.redis.getJson<unknown>(cacheKey);

    if (cached) {
      return cached;
    }

    const dish = await this.prisma.dish.findUnique({
      where: { id: dishId },
      include: {
        translations: true,
      },
    });

    if (!dish) {
      return null;
    }

    const result = enrichDishWithMedia(localizeDish(dish, normalizedLanguage));

    await this.redis.setJson(cacheKey, result, 30);
    return result;
  }

  async create(data: any) {
    return this.prisma.dish.create({ data });
  }

  async getDishRating(dishId: string, userId?: string) {
    const cacheKey = `dishes:rating:${dishId}:${userId ?? 'anonymous'}`;
    const cached = await this.redis.getJson<{
      dishId: string;
      average: number;
      votes: number;
      userRating: number | null;
    }>(cacheKey);

    if (cached) {
      return cached;
    }

    const [aggregation, ownRating] = await Promise.all([
      this.prisma.dishRating.aggregate({
        where: { dishId },
        _avg: { rating: true },
        _count: { _all: true },
      }),
      userId
        ? this.prisma.dishRating.findUnique({
            where: {
              userId_dishId: {
                userId,
                dishId,
              },
            },
            select: {
              rating: true,
            },
          })
        : Promise.resolve(null),
    ]);

    const average = aggregation._avg.rating ?? 0;
    const votes = aggregation._count._all;

    const result = {
      dishId,
      average,
      votes,
      userRating: ownRating?.rating ?? null,
    };

    await this.redis.setJson(cacheKey, result, 20);
    return result;
  }

  async setDishRating(dishId: string, userId: string, rating: number) {
    const dish = await this.prisma.dish.findUnique({
      where: { id: dishId },
      select: { id: true },
    });

    if (!dish) {
      throw new NotFoundException('Dish not found');
    }

    await this.prisma.dishRating.upsert({
      where: {
        userId_dishId: {
          userId,
          dishId,
        },
      },
      update: {
        rating,
      },
      create: {
        dishId,
        userId,
        rating,
      },
    });

    await this.redis.delByPrefix(`dishes:rating:${dishId}:`);
    await this.redis.delByPrefix(`dishes:item:${dishId}`);
    await this.redis.delByPrefix('dishes:list:');

    return this.getDishRating(dishId, userId);
  }
}
