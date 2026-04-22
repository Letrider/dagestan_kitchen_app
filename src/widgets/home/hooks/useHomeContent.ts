import { useDishes } from '@/entities/dish';
import { useDishEngagement } from '@/features/dish-engagement';
import { useDishFilters } from '@/features/dish-filters';
import { useI18nLanguage } from '@/shared/hooks/use-i18n-language';
import { i18n } from '@/shared/i18n/i18n';
import { DishFilters, PopularItem } from '@/shared/types';
import { useMemo } from 'react';

export const useHomeContent = () => {
	const { filters } = useDishFilters();

	const dishFilters: DishFilters = useMemo(
		() => ({
			maxTime: filters.maxTime,
			minRate: filters.minRate,
			vegetarianOnly: filters.vegetarianOnly,
			mustTry: filters.mustTry,
			halalOnly: filters.halalOnly,
		}),
		[filters.halalOnly, filters.maxTime, filters.minRate, filters.mustTry, filters.vegetarianOnly],
	);

	const { dishes, isLoading } = useDishes(dishFilters);
	const mustTryDishes = useMemo(
		() => dishes.filter((dish) => dish.isMustTry).slice(0, 5),
		[dishes]
	);

	const dishIds = useMemo(() => dishes.map((dish) => dish.id), [dishes]);
	const { isFavorite, toggleFavorite, isAuthRequiredOpen, closeAuthRequired } = useDishEngagement(dishIds);

	return {
		dishes,
		isLoading,
		mustTryDishes,
		hasMustTryDishes: mustTryDishes.length > 0,
		isAuthRequiredOpen,
		closeAuthRequired,
		isFavorite,
		toggleFavorite,
	};
};

export const usePopularBlocks = (): PopularItem[] => {
	const language = useI18nLanguage();

	return useMemo(
		() => [
			{ title: i18n.chudu, img: '/images/food/chudu-full.png', category: 'Chudu' },
			{ title: i18n.trKitchen, img: '/images/food/traditional-full.png', category: 'Traditional' },
			{ title: i18n.curze, img: '/images/food/curze-full.png', category: 'Curze' },
			{ title: i18n.kebab, img: '/images/food/kebab-full.png', category: 'Kebab' },
		],
		[language]
	);
};
