type DishMetadata = {
  tags: string[];
  isMustTry: boolean;
  isHalalFriendly: boolean;
  isVegetarian: boolean;
};

const defaultMetadata: DishMetadata = {
  tags: [],
  isMustTry: false,
  isHalalFriendly: true,
  isVegetarian: false,
};

const dishMetadataMap: Record<string, DishMetadata> = {
  dolma: {
    tags: ['traditional', 'grape-leaves', 'meat'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chudu_with_pumpkin: {
    tags: ['flatbread', 'pumpkin', 'vegetarian'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  dargin_chudu_meat_potato: {
    tags: ['flatbread', 'meat', 'traditional'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  peanut_halva: {
    tags: ['dessert', 'nuts', 'sweet'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  lamb_shashlik: {
    tags: ['meat', 'grill', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  plov: {
    tags: ['rice', 'meat', 'traditional'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  lecho: {
    tags: ['vegetable', 'preserve', 'vegetarian'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  shurpa: {
    tags: ['soup', 'meat', 'traditional'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  urbech_peanut: {
    tags: ['dessert', 'healthy', 'nuts'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  apricot_porridge_with_urbech: {
    tags: ['dessert', 'porridge', 'fruit'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  avar_hinkal: {
    tags: ['traditional', 'broth', 'meat', 'family-style', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  kurze_meat: {
    tags: ['dumplings', 'meat', 'traditional', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chepalgash_cottage_cheese: {
    tags: ['flatbread', 'vegetarian', 'traditional'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  kebab: {
    tags: ['meat', 'grill', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  hinkal: {
    tags: ['traditional', 'broth', 'family-style'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chudu_with_potato: {
    tags: ['dough', 'street-food', 'tourist-friendly'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  chepalgash: {
    tags: ['flatbread', 'vegetarian', 'traditional'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  urbech: {
    tags: ['dessert', 'healthy', 'vegan'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  kurze: {
    tags: ['dumplings', 'meat', 'traditional'],
    isMustTry: true,
    isHalalFriendly: true,
    isVegetarian: false,
  },
  lak_pie: {
    tags: ['baking', 'home-style', 'traditional'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: true,
  },
  kurut_soup: {
    tags: ['soup', 'traditional', 'comfort-food'],
    isMustTry: false,
    isHalalFriendly: true,
    isVegetarian: false,
  },
};

type DishWithId = {
  id: string;
  name?: string;
  time?: number | null;
};

type DishesFilter = {
  search?: string;
  maxTime?: number;
  tags?: string[];
  mustTry?: boolean;
  vegetarianOnly?: boolean;
  halalOnly?: boolean;
};

export const getMetadataDishIds = (filter: DishesFilter) => {
  const normalizedTags = filter.tags?.map((tag) => tag.toLowerCase()) ?? [];

  const filteredIds = Object.entries(dishMetadataMap)
    .filter(([, metadata]) => {
      if (filter.mustTry && !metadata.isMustTry) {
        return false;
      }

      if (filter.vegetarianOnly && !metadata.isVegetarian) {
        return false;
      }

      if (filter.halalOnly && !metadata.isHalalFriendly) {
        return false;
      }

      if (normalizedTags.length) {
        const dishTags = metadata.tags.map((tag) => tag.toLowerCase());
        const hasAllTags = normalizedTags.every((tag) =>
          dishTags.includes(tag),
        );

        if (!hasAllTags) {
          return false;
        }
      }

      return true;
    })
    .map(([dishId]) => dishId);

  if (
    !filter.mustTry &&
    !filter.vegetarianOnly &&
    !filter.halalOnly &&
    !normalizedTags.length
  ) {
    return undefined;
  }

  return filteredIds;
};

export const applyDishesFilter = <T extends DishWithId>(
  dishes: T[],
  filter: DishesFilter,
): T[] => {
  const normalizedSearch = filter.search?.trim().toLowerCase();
  const normalizedTags = filter.tags?.map((tag) => tag.toLowerCase()) ?? [];

  return dishes.filter((dish) => {
    const metadata = dishMetadataMap[dish.id] ?? defaultMetadata;

    if (
      normalizedSearch &&
      !dish.name?.toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }

    if (
      typeof filter.maxTime === 'number' &&
      Number.isFinite(filter.maxTime) &&
      (dish.time ?? 0) > filter.maxTime
    ) {
      return false;
    }

    if (filter.mustTry && !metadata.isMustTry) {
      return false;
    }

    if (filter.vegetarianOnly && !metadata.isVegetarian) {
      return false;
    }

    if (filter.halalOnly && !metadata.isHalalFriendly) {
      return false;
    }

    if (normalizedTags.length) {
      const dishTags = metadata.tags.map((tag) => tag.toLowerCase());
      const hasAllTags = normalizedTags.every((tag) => dishTags.includes(tag));

      if (!hasAllTags) {
        return false;
      }
    }

    return true;
  });
};
