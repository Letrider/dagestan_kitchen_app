import { Prisma } from '@prisma/client';

const dateRange = (token: string) => {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(token);
  const local = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(token);
  if (!iso && !local) return null;

  const year = Number(iso ? iso[1] : local?.[3]);
  const month = Number(iso ? iso[2] : local?.[2]);
  const day = Number(iso ? iso[3] : local?.[1]);
  const start = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1000 ||
    start.getUTCFullYear() !== year ||
    start.getUTCMonth() !== month - 1 ||
    start.getUTCDate() !== day
  ) {
    return null;
  }
  return { gte: start, lt: new Date(start.getTime() + 86_400_000) };
};

export const moderationSearchConditions = (
  query?: string,
): Prisma.RecipeDraftWhereInput[] =>
  (query?.trim().split(/\s+/).filter(Boolean) ?? []).map((token) => {
    const range = dateRange(token);
    if (range) {
      return {
        OR: [{ submittedAt: range }, { submittedAt: null, updatedAt: range }],
      };
    }

    return {
      OR: [
        { name: { contains: token, mode: 'insensitive' } },
        { author: { displayName: { contains: token, mode: 'insensitive' } } },
        { user: { name: { contains: token, mode: 'insensitive' } } },
      ],
    };
  });
