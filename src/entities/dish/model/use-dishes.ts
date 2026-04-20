import { useEffect, useState } from "react";
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { fetchDishes } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishes(filters?: DishFilters) {
	const language = useI18nLanguage();
	const [dishes, setDishes] = useState<Dish[]>([]);

	useEffect(() => {
		const loadDishes = async () => {
			try {
				const nextDishes = await fetchDishes(filters, language);
				setDishes(nextDishes);
			} catch {
				setDishes([]);
			}
		};

		void loadDishes();
	}, [filters, language]);

	return {
		dishes,
	};
}
