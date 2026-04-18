import { useEffect, useState } from "react";
import { fetchDishes } from "../api";
import { Dish, DishFilters } from "./index";

export function useDishes(filters?: DishFilters) {
	const [dishes, setDishes] = useState<Dish[]>([]);

	useEffect(() => {
		const loadDishes = async () => {
			try {
				const nextDishes = await fetchDishes(filters);
				setDishes(nextDishes);
			} catch {
				setDishes([]);
			}
		};

		void loadDishes();
	}, [filters]);

	return {
		dishes,
	};
}