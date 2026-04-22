import { useCallback, useEffect, useRef, useState } from "react";
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { fetchDishes } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishes(filters?: DishFilters) {
	const language = useI18nLanguage();
	const [dishes, setDishes] = useState<Dish[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const isMountedRef = useRef(true);

	const loadDishes = useCallback(async () => {
		setIsLoading(true);

		try {
			const nextDishes = await fetchDishes(filters, language);

			if (!isMountedRef.current) {
				return;
			}

			setDishes(nextDishes);
		} catch {
			if (!isMountedRef.current) {
				return;
			}

			setDishes([]);
		} finally {
			if (isMountedRef.current) {
				setIsLoading(false);
			}
		}
	}, [filters, language]);

	useEffect(() => {
		void loadDishes();
	}, [loadDishes]);

	useEffect(() => {
		isMountedRef.current = true;

		return () => {
			isMountedRef.current = false;
		};
	}, []);

	return {
		dishes,
		isLoading,
		refresh: loadDishes,
	};
}
