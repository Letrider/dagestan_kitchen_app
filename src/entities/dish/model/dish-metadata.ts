import { Dish, DishFilters } from './dish';

type DishMetadata = {
  region: string;
  tags: string[];
  isMustTry: boolean;
  isHalalFriendly: boolean;
  isVegetarian: boolean;
};

const defaultMetadata: DishMetadata = {
  region: 'Dagestan',
  tags: [],
  isMustTry: false,
  isHalalFriendly: true,
  isVegetarian: false,
};

export const dishMetadataMap: Record<string, DishMetadata> = {
  dolma: {
    region: 'Dagestan',
    tags: ['meat', 'traditional', 'family-style', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  plov: {
    region: 'Dagestan',
    tags: ['rice', 'hot', 'family-style', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  dargin_chudu_meat_potato: {
    region: 'Dargin',
    tags: ['dough', 'meat', 'traditional', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chudu_with_pumpkin: {
    region: 'Dagestan',
    tags: ['dough', 'vegetarian', 'traditional', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  lamb_shashlik: {
    region: 'Makhachkala',
    tags: ['meat', 'grill', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  shurpa: {
    region: 'Dagestan',
    tags: ['soup', 'meat', 'traditional', 'comfort-food'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  avar_hinkal: {
    region: 'Avar',
    tags: ['traditional', 'broth', 'meat', 'family-style', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  kurze_meat: {
    region: 'Kumyk',
    tags: ['dumplings', 'meat', 'traditional', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chepalgash_cottage_cheese: {
    region: 'Mountain villages',
    tags: ['flatbread', 'vegetarian', 'traditional'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  kebab: {
    region: 'Makhachkala',
    tags: ['meat', 'grill', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  hinkal: {
    region: 'Avar',
    tags: ['traditional', 'broth', 'family-style'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chudu_with_potato: {
    region: 'Dargin',
    tags: ['dough', 'street-food', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chepalgash: {
    region: 'Mountain villages',
    tags: ['flatbread', 'vegetarian', 'traditional'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  urbech: {
    region: 'South Dagestan',
    tags: ['dessert', 'healthy', 'vegan'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  kurze: {
    region: 'Kumyk',
    tags: ['dumplings', 'meat', 'traditional'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  lak_pie: {
    region: 'Lak',
    tags: ['baking', 'home-style', 'traditional'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  kurut_soup: {
    region: 'Mountain villages',
    tags: ['soup', 'traditional', 'comfort-food'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: false,
  },
};

export const enrichDishWithMetadata = (dish: Dish): Dish => {
  const metadata = dishMetadataMap[dish.id] ?? defaultMetadata;

  return {
    ...dish,
    region: metadata.region,
    tags: metadata.tags,
    isMustTry: metadata.isMustTry,
    isHalalFriendly: metadata.isHalalFriendly,
    isVegetarian: metadata.isVegetarian,
  };
};

export const applyDishFilters = (
  dishes: Dish[],
  filters?: DishFilters,
): Dish[] => {
  if (!filters) {
    return dishes;
  }

  const normalizedSearch = filters.search?.trim().toLowerCase();

  return dishes.filter((dish) => {
    if (
      normalizedSearch &&
      !dish.name.toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }

    if (
      typeof filters.maxTime === 'number' &&
      (dish.time ?? 0) > filters.maxTime
    ) {
      return false;
    }

    if (
      typeof filters.minRate === 'number' &&
      (dish.rate ?? 0) < filters.minRate
    ) {
      return false;
    }

    if (filters.mustTry && !dish.isMustTry) {
      return false;
    }

    if (filters.vegetarianOnly && !dish.isVegetarian) {
      return false;
    }

    if (filters.halalOnly && !dish.isHalalFriendly) {
      return false;
    }

    if (filters.tags?.length) {
      const normalizedTags = filters.tags.map((tag) => tag.toLowerCase());
      const dishTags = (dish.tags ?? []).map((tag) => tag.toLowerCase());
      const hasAllTags = normalizedTags.every((tag) => dishTags.includes(tag));

      if (!hasAllTags) {
        return false;
      }
    }

    return true;
  });
};
