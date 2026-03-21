import { buildApiUrl } from "../../../shared/hooks/api/api-url";
import { Languages } from "../../../shared/types";
import { Dish, DishFilters } from "../model/dish";
import { applyDishFilters, enrichDishWithMetadata } from "../model/dish-metadata";
import { productsByLang } from "../model/products";

const normalizeDish = (dish: Dish): Dish => {
	return {
		...dish,
		time: dish.time ?? 0,
		rate: dish.rate ?? 0,
		persons: dish.persons ?? 1,
		size: dish.size ?? "",
	};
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

export const getLocalDishes = (language: Languages, filters?: DishFilters): Dish[] => {
	const localData = productsByLang[language]
		.map(normalizeDish)
		.map(enrichDishWithMetadata);

	return applyDishFilters(localData, filters);
};

export const getLocalDishesByCategory = (
	language: Languages,
	category: string,
	filters?: DishFilters,
): Dish[] => {
	const formattedCategory = category.toLowerCase();
	const localData = productsByLang[language]
		.filter((dish) => dish.categories?.includes(formattedCategory))
		.map(normalizeDish)
		.map(enrichDishWithMetadata);

	return applyDishFilters(localData, filters);
};

export const fetchDishes = async (filters?: DishFilters): Promise<Dish[]> => {
	const queryString = buildDishQueryParams(filters).toString();
	const response = await fetch(buildApiUrl(`/api/dishes${queryString ? `?${queryString}` : ""}`));
	const data = (await response.json()) as Dish[];
	return data.map(enrichDishWithMetadata);
};

export const fetchDishesByCategory = async (category: string, filters?: DishFilters): Promise<Dish[]> => {
	const queryString = buildDishQueryParams(filters, { category }).toString();
	const response = await fetch(buildApiUrl(`/api/dishes?${queryString}`));
	const data = (await response.json()) as Dish[];
	return data.map(enrichDishWithMetadata);
};