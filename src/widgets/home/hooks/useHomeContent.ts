import { useDishes } from '@/entities/dish';
import { useDishEngagement } from '@/features/dish-engagement';
import { useI18nLanguage } from '@/shared/hooks/use-i18n-language';
import { CATEGORY_IMAGES } from '@/shared/constants/images';
import { i18n } from '@/shared/i18n/i18n';
import { PopularItem } from '@/shared/types';
import { useMemo } from 'react';

export interface HomeContentData {
  dishes: ReturnType<typeof useDishes>['dishes'];
  isLoading: boolean;
  refresh: () => Promise<void>;
  mustTryDishes: ReturnType<typeof useDishes>['dishes'];
  hasMustTryDishes: boolean;
  isAuthRequiredOpen: boolean;
  closeAuthRequired: () => void;
  isFavorite: (dishId: string) => boolean;
  toggleFavorite: (dishId: string) => Promise<boolean>;
}

export const useHomeContent = () => {
  const { dishes, isLoading, refresh } = useDishes();
  const mustTryDishes = useMemo(
    () => dishes.filter((dish) => dish.isMustTry).slice(0, 5),
    [dishes],
  );

  const dishIds = useMemo(() => dishes.map((dish) => dish.id), [dishes]);
  const { isFavorite, toggleFavorite, isAuthRequiredOpen, closeAuthRequired } =
    useDishEngagement(dishIds);

  return {
    dishes,
    isLoading,
    refresh,
    mustTryDishes,
    hasMustTryDishes: mustTryDishes.length > 0,
    isAuthRequiredOpen,
    closeAuthRequired,
    isFavorite,
    toggleFavorite,
  } satisfies HomeContentData;
};

export const usePopularBlocks = (): PopularItem[] => {
  const language = useI18nLanguage();

  return useMemo(
    () => [
      {
        title: i18n.chudu,
        img: CATEGORY_IMAGES.Chudu,
        category: 'Chudu',
      },
      {
        title: i18n.trKitchen,
        img: CATEGORY_IMAGES.Traditional,
        category: 'Traditional',
      },
      {
        title: i18n.curze,
        img: CATEGORY_IMAGES.Curze,
        category: 'Curze',
      },
      {
        title: i18n.kebab,
        img: CATEGORY_IMAGES.Kebab,
        category: 'Kebab',
      },
    ],
    [language],
  );
};
