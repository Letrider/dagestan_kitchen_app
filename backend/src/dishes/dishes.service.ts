import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../common/redis.service';
import { enrichDishWithMedia } from './dish-media';
import { applyDishesFilter, getMetadataDishIds } from './dish-metadata';

type FindAllQuery = {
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

@Injectable()
export class DishesService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) { }

  async findAll(query: FindAllQuery = {}) {
    const cacheKey = `dishes:list:${JSON.stringify(query)}`;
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
          name: {
            contains: search,
            mode: 'insensitive',
          },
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
    });

    const result = applyDishesFilter(dishes, {
      search,
      maxTime,
      tags,
      mustTry,
      vegetarianOnly,
      halalOnly,
    }).map(enrichDishWithMedia);

    await this.redis.setJson(cacheKey, result, 30);
    return result;
  }

  async findOne(dishId: string) {
    const cacheKey = `dishes:item:${dishId}`;
    const cached = await this.redis.getJson<unknown>(cacheKey);

    if (cached) {
      return cached;
    }

    const dish = await this.prisma.dish.findUnique({
      where: { id: dishId },
    });

    if (!dish) {
      return null;
    }

    const result = enrichDishWithMedia(dish);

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
