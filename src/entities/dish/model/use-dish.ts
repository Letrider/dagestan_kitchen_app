import { useEffect, useState } from 'react';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import { fetchDishById } from '../api';
import { Dish } from './dish';

export function useDish(dishId: string) {
  const language = useI18nLanguage();
  const [dish, setDish] = useState<Dish | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDish = async () => {
      setIsLoading(true);

      try {
        const nextDish = await fetchDishById(dishId, language);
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
  }, [dishId, language]);

  return {
    dish,
    isLoading,
  };
}
