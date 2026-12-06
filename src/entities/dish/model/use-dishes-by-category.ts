import { useEffect, useState } from 'react';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import { fetchDishesByCategory } from '../api';
import { Dish, DishFilters } from './index';

export function useDishesByCategory(category: string, filters?: DishFilters) {
  const language = useI18nLanguage();
  const [dishes, setDishes] = useState<Dish[]>([]);

  useEffect(() => {
    const loadDishes = async () => {
      try {
        const nextDishes = await fetchDishesByCategory(
          category,
          filters,
          language,
        );
        setDishes(nextDishes);
      } catch {
        setDishes([]);
      }
    };

    void loadDishes();
  }, [category, filters, language]);

  return {
    dishes,
    category,
  };
}
