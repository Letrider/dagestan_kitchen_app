import { useEffect, useState } from "react";
import { applyDishFilters, enrichDishWithMetadata } from "../../data/dish-metadata";
import { productsByLang } from "../../data/products";
import { i18n } from "../../i18n/i18n";
import { DishFilters, DishType } from "../../types";
import { buildApiUrl } from "./api-url";

export function useDishesByCategory(category: string, useApi: boolean = false, filters?: DishFilters) {
	const [dishes, setDishes] = useState<DishType[]>([]);
	const formattedCategory = category.toLowerCase();

	useEffect(() => {
		async function fetchDishes() {
			try {
				if (useApi) {
					const queryParams = new URLSearchParams({
						category,
					});

					if (filters?.search) {
						queryParams.set('search', filters.search);
					}

					if (typeof filters?.maxTime === 'number') {
						queryParams.set('maxTime', String(filters.maxTime));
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

					const response = await fetch(
						buildApiUrl(`/api/dishes?${queryParams.toString()}`)
					);
					const data = await response.json();
					setDishes((data as DishType[]).map(enrichDishWithMetadata));
				} else {

					const lang = i18n.getLanguage() as "ru" | "en" | "fr";

					const localData = productsByLang[lang]
						.filter((dish) => dish.categories?.includes(formattedCategory))
						.map((dish) => ({
							id: dish.id,
							name: dish.name,
							img: dish.img,
							imgClass: dish.imgClass,
							time: dish.time ?? 0,
							rate: dish.rate ?? 0,
							categories: dish.categories,
							ingredients: dish.ingredients,
							steps: dish.steps,
							persons: dish.persons,
							size: dish.size,
						}))
						.map(enrichDishWithMetadata);

					setDishes(applyDishFilters(localData, filters));
				}
			} catch (error) {
				setDishes([]);
			}
		}

		fetchDishes();
	}, [category, filters, useApi]);

	return {
		dishes,
		category,
	};
}
