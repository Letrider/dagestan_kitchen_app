import { useEffect, useState } from "react";
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { fetchDishesByCategory, getLocalDishesByCategory } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishesByCategory(category: string, useApi: boolean = false, filters?: DishFilters) {
	const [dishes, setDishes] = useState<Dish[]>([]);
	const language = useI18nLanguage();

	useEffect(() => {
		const loadDishes = async () => {
			try {
				const nextDishes = useApi
					? await fetchDishesByCategory(category, filters)
					: getLocalDishesByCategory(language, category, filters);
				setDishes(nextDishes);
			} catch {
				setDishes([]);
			}
		};

		void loadDishes();
	}, [category, filters, language, useApi]);

	return {
		dishes,
		category,
	};
}