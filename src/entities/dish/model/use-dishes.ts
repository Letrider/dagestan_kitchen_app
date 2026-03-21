import { useEffect, useState } from "react";
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { fetchDishes, getLocalDishes } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishes(useApi: boolean = false, filters?: DishFilters) {
	const [dishes, setDishes] = useState<Dish[]>([]);
	const language = useI18nLanguage();

	useEffect(() => {
		const loadDishes = async () => {
			try {
				const nextDishes = useApi ? await fetchDishes(filters) : getLocalDishes(language, filters);
				setDishes(nextDishes);
			} catch {
				setDishes([]);
			}
		};

		void loadDishes();
	}, [filters, language, useApi]);

	return {
		dishes,
	};
}