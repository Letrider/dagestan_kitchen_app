import { useState } from 'react';
import { useDish } from '@/entities/dish';
import s from '@/pages/Dish.module.scss';
import { useNearData } from '@/shared/hooks/use-near-data';

type Tab = 'near' | 'recipe';

export const useDishDetailsTab = (dishId: string) => {
	const [tab, setTab] = useState<Tab>('recipe');
	const { dish, isLoading } = useDish(dishId);

	const nearDataState = useNearData({
		dishSize: String(dish?.size ?? '—'),
		persons: String(dish?.persons ?? '—'),
		dishId: dish?.id ?? '',
		enabled: tab === 'near',
	});

	return {
		tab,
		setTab,
		dish,
		isLoading,
		nearDataState,
	};
};

export const useDishDetailsLayout = (
	className: string | undefined,
	variant: 'page' | 'sheet' = 'page'
) => {
	const contentClassName = [className, variant === 'sheet' ? s.sheetContent : '']
		.filter(Boolean)
		.join(' ');

	return {
		contentClassName,
		isSheet: variant === 'sheet',
	};
};
