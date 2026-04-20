import { buildApiUrl } from "../../../shared/hooks/api/api-url";
import { Dish, DishFilters } from "../model/dish";
import { enrichDishWithMetadata } from "../model/dish-metadata";

const normalizeDish = (dish: Dish): Dish => {
	return {
		...dish,
		time: dish.time ?? 0,
		rate: dish.rate ?? 0,
		persons: dish.persons ?? 1,
		size: dish.size ?? "",
	};
};

const categoryAliases: Record<string, string[]> = {
	chudu: ["chudu", "чуду"],
	traditional: ["traditional", "традиционное"],
	curze: ["curze", "курзе", "kurze"],
	kebab: ["kebab", "кебаб", "мясо"],
};

const matchesCategoryAlias = (dish: Dish, category: string) => {
	const normalizedCategory = category.trim().toLowerCase();
	const aliases = categoryAliases[normalizedCategory] ?? [normalizedCategory];
	const normalizedDishCategories = (dish.categories ?? []).map((item) => item.toLowerCase());

	return aliases.some((alias) => normalizedDishCategories.includes(alias));
};

const buildDishQueryParams = (filters?: DishFilters, baseParams?: Record<string, string>) => {
	const queryParams = new URLSearchParams(baseParams ?? {});

	if (filters?.search) {
		queryParams.set("search", filters.search);
	}

	if (typeof filters?.maxTime === "number") {
		queryParams.set("maxTime", String(filters.maxTime));
	}

	if (typeof filters?.minRate === "number") {
		queryParams.set("minRate", String(filters.minRate));
	}

	if (filters?.mustTry) {
		queryParams.set("mustTry", "true");
	}

	if (filters?.vegetarianOnly) {
		queryParams.set("vegetarianOnly", "true");
	}

	if (filters?.halalOnly) {
		queryParams.set("halalOnly", "true");
	}

	if (filters?.tags?.length) {
		queryParams.set("tags", filters.tags.join(","));
	}

	return queryParams;
};

export const fetchDishes = async (filters?: DishFilters, language = "ru"): Promise<Dish[]> => {
	const queryString = buildDishQueryParams(filters, { lang: language }).toString();
	const response = await fetch(buildApiUrl(`/api/dishes${queryString ? `?${queryString}` : ""}`));

	if (!response.ok) {
		throw new Error(`Failed to fetch dishes: ${response.status}`);
	}

	const data = (await response.json()) as Dish[];
	return data.map(enrichDishWithMetadata);
};

export const fetchDishesByCategory = async (category: string, filters?: DishFilters, language = "ru"): Promise<Dish[]> => {
	const queryString = buildDishQueryParams(filters, { category, lang: language }).toString();
	const response = await fetch(buildApiUrl(`/api/dishes?${queryString}`));

	if (!response.ok) {
		throw new Error(`Failed to fetch dishes by category: ${response.status}`);
	}

	const data = (await response.json()) as Dish[];

	if (data.length > 0) {
		return data.map(enrichDishWithMetadata);
	}

	const fallbackQuery = buildDishQueryParams(filters, { lang: language }).toString();
	const fallbackResponse = await fetch(
		buildApiUrl(`/api/dishes${fallbackQuery ? `?${fallbackQuery}` : ""}`),
	);

	if (!fallbackResponse.ok) {
		throw new Error(
			`Failed to fetch fallback dishes by category: ${fallbackResponse.status}`,
		);
	}

	const fallbackData = (await fallbackResponse.json()) as Dish[];
	return fallbackData
		.filter((dish) => matchesCategoryAlias(dish, category))
		.map(enrichDishWithMetadata);
};

export const fetchDishById = async (dishId: string, language = "ru"): Promise<Dish> => {
	const queryString = new URLSearchParams({ lang: language }).toString();
	const response = await fetch(buildApiUrl(`/api/dishes/${encodeURIComponent(dishId)}?${queryString}`));

	if (!response.ok) {
		throw new Error(`Failed to fetch dish: ${response.status}`);
	}

	const data = (await response.json()) as Dish;
	return enrichDishWithMetadata(normalizeDish(data));
};
