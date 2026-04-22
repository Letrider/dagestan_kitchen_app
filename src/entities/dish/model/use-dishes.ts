import { useEffect, useState } from "react";
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { fetchDishes } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishes(filters?: DishFilters) {
	const language = useI18nLanguage();
	const [dishes, setDishes] = useState<Dish[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		let isMounted = true;

		const loadDishes = async () => {
			setIsLoading(true);

			try {
				const nextDishes = await fetchDishes(filters, language);

				if (!isMounted) {
					return;
				}

				setDishes(nextDishes);
			} catch {
				if (!isMounted) {
					return;
				}

				setDishes([]);
			} finally {
				if (isMounted) {
					setIsLoading(false);
				}
			}
		};

		void loadDishes();

		return () => {
			isMounted = false;
		};
	}, [filters, language]);

	return {
		dishes,
		isLoading,
	};
}
