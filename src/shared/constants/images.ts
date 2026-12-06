export const FOOD_IMAGES = {
  chudu: '/images/food/chudu-full.webp',
  traditional: '/images/food/traditional-full.webp',
  curze: '/images/food/curze-full.webp',
  kebab: '/images/food/kebab-full.webp',
  plov: '/images/food/plov-full.webp',
} as const;

export const CATEGORY_IMAGES = {
  Chudu: FOOD_IMAGES.chudu,
  Traditional: FOOD_IMAGES.traditional,
  Curze: FOOD_IMAGES.curze,
  Kebab: FOOD_IMAGES.kebab,
} as const;

export const getCategoryImage = (category: string): string =>
  (CATEGORY_IMAGES as Record<string, string | undefined>)[category] ??
  CATEGORY_IMAGES.Chudu;
