import { useEffect, useState } from "react";
import { fetchDishById } from "../api";
import { Dish } from "./dish";

export function useDish(dishId: string) {
	const [dish, setDish] = useState<Dish | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const loadDish = async () => {
			setIsLoading(true);

			try {
				const nextDish = await fetchDishById(dishId);
				setDish(nextDish);
			} catch {
				setDish(null);
			} finally {
				setIsLoading(false);
			}
		};

		if (!dishId) {
			setDish(null);
			setIsLoading(false);
			return;
		}

		void loadDish();
	}, [dishId]);

	return {
		dish,
		isLoading,
	};
}