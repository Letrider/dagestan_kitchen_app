import { useEffect, useState } from "react";
import { applyDishFilters, enrichDishWithMetadata } from "../../data/dish-metadata";
import { productsByLang } from "../../data/products";
import { DishFilters, DishType } from "../../types";
import { useI18nLanguage } from "../use-i18n-language";
import { buildApiUrl } from "./api-url";

export function useDishes(useApi: boolean = false, filters?: DishFilters) {
	const [dishes, setDishes] = useState<DishType[]>([]);
	const language = useI18nLanguage();

	useEffect(() => {
		async function fetchDishes() {
			try {
				if (useApi) {
					const queryParams = new URLSearchParams();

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

					const queryString = queryParams.toString();
					const response = await fetch(buildApiUrl(`/api/dishes${queryString ? `?${queryString}` : ''}`));
					const data = await response.json(); 5;
					setDishes((data as DishType[]).map(enrichDishWithMetadata));
				} else {
					const localData = productsByLang[language]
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
							persons: dish.persons ?? 1,
							size: dish.size ?? "",
						}))
						.map(enrichDishWithMetadata);

					setDishes(applyDishFilters(localData, filters));
				}
			} catch (error) {
				setDishes([]);
			}
		}

		fetchDishes();
	}, [filters, language, useApi]);

	return {
		dishes,
	};
}
