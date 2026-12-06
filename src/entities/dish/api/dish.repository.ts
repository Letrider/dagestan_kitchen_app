import { buildApiUrl } from '../../../shared/hooks/api/api-url';
import { Dish, DishFilters } from '../model/dish';
import {
  applyDishFilters,
  enrichDishWithMetadata,
} from '../model/dish-metadata';
import { productsByLang } from '../model/products';

const DISH_CACHE_VERSION = 'v1';
const DISH_CACHE_PREFIX = `dagestan_dishes_${DISH_CACHE_VERSION}`;
const DISH_REQUEST_TIMEOUT_MS = 2500;
export const DISH_LOAD_FALLBACK_EVENT = 'dagestan:dish-load-fallback';

const emitDishLoadFallback = (usedCache: boolean) => {
  window.dispatchEvent(
    new CustomEvent(DISH_LOAD_FALLBACK_EVENT, {
      detail: { usedCache },
    }),
  );
};

const getDishCacheKey = (language: string) =>
  `${DISH_CACHE_PREFIX}_${language}`;

const fetchWithTimeout = async (url: string): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    DISH_REQUEST_TIMEOUT_MS,
  );

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
};

const normalizeDish = (dish: Dish): Dish => {
  const imageUrl = (value: string) =>
    value.startsWith('/uploads/') ? buildApiUrl(value) : value;

  return {
    ...dish,
    img: imageUrl(dish.img ?? ''),
    media: dish.media
      ? { ...dish.media, image: imageUrl(dish.media.image) }
      : undefined,
    imageVariants: dish.imageVariants
      ? {
          small: imageUrl(dish.imageVariants.small),
          medium: imageUrl(dish.imageVariants.medium),
          large: imageUrl(dish.imageVariants.large),
        }
      : undefined,
    time: dish.time ?? 0,
    rate: dish.rate ?? 0,
    persons: dish.persons ?? 1,
    size: dish.size ?? '',
  };
};

const normalizeAndEnrichDish = (dish: Dish): Dish =>
  enrichDishWithMetadata(normalizeDish(dish));

const getLocalDishes = (language: string): Dish[] => {
  const localDishes =
    productsByLang[language as keyof typeof productsByLang] ??
    productsByLang.ru;
  return localDishes.map(normalizeAndEnrichDish);
};

const readCachedDishes = (language: string): Dish[] => {
  try {
    const value = localStorage.getItem(getDishCacheKey(language));
    const parsed = value ? JSON.parse(value) : null;
    return Array.isArray(parsed?.dishes)
      ? parsed.dishes.map(normalizeAndEnrichDish)
      : [];
  } catch {
    return [];
  }
};

const cacheDishes = (dishes: Dish[], language: string) => {
  try {
    const cachedById = new Map(
      readCachedDishes(language).map((dish) => [dish.id, dish]),
    );

    dishes.forEach((dish) => {
      cachedById.set(dish.id, normalizeAndEnrichDish(dish));
    });

    localStorage.setItem(
      getDishCacheKey(language),
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        dishes: Array.from(cachedById.values()),
      }),
    );
  } catch {
    // use toast hook to show error message
  }
};

const categoryAliases: Record<string, string[]> = {
  chudu: ['chudu', 'чуду'],
  traditional: ['traditional', 'традиционное'],
  curze: ['curze', 'курзе', 'kurze'],
  kebab: ['kebab', 'кебаб', 'мясо'],
};

const matchesCategoryAlias = (dish: Dish, category: string) => {
  const normalizedCategory = category.trim().toLowerCase();
  const aliases = categoryAliases[normalizedCategory] ?? [normalizedCategory];
  const normalizedDishCategories = (dish.categories ?? []).map((item) =>
    item.toLowerCase(),
  );
  const normalizedDishId = dish.id.toLowerCase();
  const normalizedDishName = dish.name.toLowerCase();

  return aliases.some(
    (alias) =>
      normalizedDishCategories.includes(alias) ||
      normalizedDishId.includes(alias) ||
      normalizedDishName.includes(alias),
  );
};

const buildDishQueryParams = (
  filters?: DishFilters,
  baseParams?: Record<string, string>,
) => {
  const queryParams = new URLSearchParams(baseParams ?? {});

  if (filters?.search) {
    queryParams.set('search', filters.search);
  }

  if (typeof filters?.maxTime === 'number') {
    queryParams.set('maxTime', String(filters.maxTime));
  }

  if (typeof filters?.minRate === 'number') {
    queryParams.set('minRate', String(filters.minRate));
  }

  if (filters?.mustTry) {
    queryParams.set('mustTry', 'true');
  }

  if (filters?.vegetarianOnly) {
    queryParams.set('vegetarianOnly', 'true');
  }

  if (filters?.halalOnly) {
    queryParams.set('halalOnly', 'true');
  }

  if (filters?.tags?.length) {
    queryParams.set('tags', filters.tags.join(','));
  }

  return queryParams;
};

export const fetchDishes = async (
  filters?: DishFilters,
  language = 'ru',
): Promise<Dish[]> => {
  try {
    const queryString = buildDishQueryParams(filters, {
      lang: language,
    }).toString();
    const response = await fetchWithTimeout(
      buildApiUrl(`/api/dishes${queryString ? `?${queryString}` : ''}`),
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch dishes: ${response.status}`);
    }

    const data = (await response.json()) as Dish[];
    const dishes = data.map(normalizeAndEnrichDish);
    cacheDishes(dishes, language);
    return dishes;
  } catch (error) {
    const cachedDishes = readCachedDishes(language);
    if (cachedDishes.length > 0) {
      emitDishLoadFallback(true);
      return applyDishFilters(cachedDishes, filters);
    }

    const localDishes = getLocalDishes(language);
    if (localDishes.length > 0) {
      emitDishLoadFallback(false);
      return applyDishFilters(localDishes, filters);
    }

    emitDishLoadFallback(false);
    throw error;
  }
};

export const fetchDishesByCategory = async (
  category: string,
  filters?: DishFilters,
  language = 'ru',
): Promise<Dish[]> => {
  try {
    const queryString = buildDishQueryParams(filters, {
      category,
      lang: language,
    }).toString();
    const response = await fetchWithTimeout(
      buildApiUrl(`/api/dishes?${queryString}`),
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch dishes by category: ${response.status}`);
    }

    const data = (await response.json()) as Dish[];

    if (data.length > 0) {
      const dishes = data.map(normalizeAndEnrichDish);
      cacheDishes(dishes, language);
      return dishes;
    }

    const fallbackQuery = buildDishQueryParams(filters, {
      lang: language,
    }).toString();
    const fallbackResponse = await fetchWithTimeout(
      buildApiUrl(`/api/dishes${fallbackQuery ? `?${fallbackQuery}` : ''}`),
    );

    if (!fallbackResponse.ok) {
      throw new Error(
        `Failed to fetch fallback dishes by category: ${fallbackResponse.status}`,
      );
    }

    const fallbackData = (await fallbackResponse.json()) as Dish[];
    const dishes = fallbackData
      .filter((dish) => matchesCategoryAlias(dish, category))
      .map(normalizeAndEnrichDish);
    cacheDishes(dishes, language);
    return dishes;
  } catch (error) {
    const cachedDishes = applyDishFilters(
      readCachedDishes(language),
      filters,
    ).filter((dish) => matchesCategoryAlias(dish, category));
    if (cachedDishes.length > 0) {
      emitDishLoadFallback(true);
      return cachedDishes;
    }

    const localDishes = applyDishFilters(
      getLocalDishes(language),
      filters,
    ).filter((dish) => matchesCategoryAlias(dish, category));
    if (localDishes.length > 0) {
      emitDishLoadFallback(false);
      return localDishes;
    }

    emitDishLoadFallback(false);
    throw error;
  }
};

export const fetchDishById = async (
  dishId: string,
  language = 'ru',
): Promise<Dish> => {
  try {
    const queryString = new URLSearchParams({ lang: language }).toString();
    const response = await fetchWithTimeout(
      buildApiUrl(`/api/dishes/${encodeURIComponent(dishId)}?${queryString}`),
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch dish: ${response.status}`);
    }

    const data = (await response.json()) as Dish;
    const dish = normalizeAndEnrichDish(data);
    cacheDishes([dish], language);
    return dish;
  } catch (error) {
    const cachedDish = readCachedDishes(language).find(
      (dish) => dish.id === dishId,
    );
    if (cachedDish) {
      emitDishLoadFallback(true);
      return cachedDish;
    }

    const localDish = getLocalDishes(language).find(
      (dish) => dish.id === dishId,
    );
    if (localDish) {
      emitDishLoadFallback(false);
      return localDish;
    }

    emitDishLoadFallback(false);
    throw error;
  }
};
