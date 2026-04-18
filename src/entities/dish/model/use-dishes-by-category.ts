import { useEffect, useState } from "react";
import { fetchDishesByCategory } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishesByCategory(category: string, filters?: DishFilters) {
	const [dishes, setDishes] = useState<Dish[]>([]);

	useEffect(() => {
		const loadDishes = async () => {
			try {
				const nextDishes = await fetchDishesByCategory(category, filters);
				setDishes(nextDishes);
			} catch {
				setDishes([]);
			}
		};

		void loadDishes();
	}, [category, filters]);

	return {
		dishes,
		category,
	};
}