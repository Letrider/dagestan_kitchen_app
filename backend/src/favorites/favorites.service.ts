import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../common/redis.service';

type ReactionRating = 1 | 2 | 3 | 4 | 5;

type ReactionSummary = Record<
  string,
  {
    average: number;
    votes: number;
    distribution: {
      '1': number;
      '2': number;
      '3': number;
      '4': number;
      '5': number;
    };
  }
>;

@Injectable()
export class FavoritesService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async addFavorite(userId: string, dishId: string) {
    return this.prisma.favorite.upsert({
      where: {
        userId_dishId: {
          userId,
          dishId,
        },
      },
      update: {},
      create: { userId, dishId },
    });
  }

  async removeFavorite(userId: string, dishId: string) {
    return this.prisma.favorite.deleteMany({
      where: { userId, dishId },
    });
  }

  async getFavorites(userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleFavorite(userId: string, dishId: string) {
    const existing = await this.prisma.favorite.findUnique({
      where: {
        userId_dishId: {
          userId,
          dishId,
        },
      },
    });

    if (existing) {
      await this.removeFavorite(userId, dishId);
      return { active: false };
    }

    await this.addFavorite(userId, dishId);
    return { active: true };
  }

  async setReaction(userId: string, dishId: string, rating: number) {
    const reaction = this.prisma.reaction as any;

    const result = await reaction.upsert({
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
        userId,
        dishId,
        rating,
      },
    });

    await this.redis.delByPrefix('reactions:summary:');
    return result;
  }

  async removeReaction(userId: string, dishId: string) {
    const reaction = this.prisma.reaction as any;

    const result = await reaction.deleteMany({
      where: { userId, dishId },
    });

    await this.redis.delByPrefix('reactions:summary:');
    return result;
  }

  async getReactionsByUser(userId: string) {
    const reaction = this.prisma.reaction as any;

    return reaction.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getReactionSummary(dishIds: string[]) {
    if (!dishIds.length) {
      return {};
    }

    const sortedDishIds = [...dishIds].sort();
    const cacheKey = `reactions:summary:${sortedDishIds.join(',')}`;
    const cached = await this.redis.getJson<ReactionSummary>(cacheKey);

    if (cached) {
      return cached;
    }

    const reaction = this.prisma.reaction as any;

    const reactions = (await reaction.findMany({
      where: {
        dishId: {
          in: dishIds,
        },
      },
      select: {
        dishId: true,
        rating: true,
      },
    })) as Array<{ dishId: string; rating: ReactionRating }>;

    const result = reactions.reduce((acc, current) => {
      if (!acc[current.dishId]) {
        acc[current.dishId] = {
          average: 0,
          votes: 0,
          distribution: {
            '1': 0,
            '2': 0,
            '3': 0,
            '4': 0,
            '5': 0,
          },
        };
      }

      const dish = acc[current.dishId];
      dish.votes += 1;
      dish.distribution[
        String(current.rating) as keyof typeof dish.distribution
      ] += 1;
      dish.average = Number(
        (
          (dish.distribution['1'] * 1 +
            dish.distribution['2'] * 2 +
            dish.distribution['3'] * 3 +
            dish.distribution['4'] * 4 +
            dish.distribution['5'] * 5) /
          dish.votes
        ).toFixed(2),
      );

      return acc;
    }, {} as ReactionSummary);

    await this.redis.setJson(cacheKey, result, 20);
    return result;
  }
}
