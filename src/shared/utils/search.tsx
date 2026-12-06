import { SearchDish } from '../types';

export const normalizeSearchQuery = (value: string) =>
  value.trim().toLowerCase();

export const getSearchDishScore = (dish: SearchDish, query: string) => {
  const name = dish.name.toLowerCase();

  if (name.startsWith(query)) return 120;
  if (name.includes(query)) return 90;
  if (dish.categories.some((cat) => cat.toLowerCase().includes(query)))
    return 60;
  if (
    dish.ingredients.some((ingredient) =>
      ingredient.toLowerCase().includes(query),
    )
  )
    return 40;

  return 0;
};

export const buildSearchResults = (
  dishes: SearchDish[],
  query: string,
  limit = 10,
) => {
  if (!query) {
    return [];
  }

  return dishes
    .map((dish) => ({
      ...dish,
      score: getSearchDishScore(dish, query),
    }))
    .filter((dish) => dish.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

export const buildTrendingDishes = (dishes: SearchDish[], limit = 5) =>
  dishes
    .slice()
    .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))
    .slice(0, limit);

export const highlightSearchText = (text: string, query: string) => {
  if (!query) {
    return text;
  }

  const normalizedText = text.toLowerCase();
  const index = normalizedText.indexOf(query);

  if (index === -1) {
    return text;
  }

  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
};

export const upsertRecentSearches = (
  existing: string[],
  value: string,
  limit: number,
) => {
  const normalized = value.trim();

  if (!normalized) {
    return existing;
  }

  return [
    normalized,
    ...existing.filter(
      (item) => item.toLowerCase() !== normalized.toLowerCase(),
    ),
  ].slice(0, limit);
};
