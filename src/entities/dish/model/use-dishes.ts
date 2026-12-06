import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import { fetchDishes } from '../api';
import { Dish, DishFilters } from './index';

export function useDishes(filters?: DishFilters) {
  const language = useI18nLanguage();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isMountedRef = useRef(true);
  const tagsKey = filters?.tags?.join('\u0000');

  const stableFilters = useMemo<DishFilters | undefined>(() => {
    if (!filters) {
      return undefined;
    }

    return {
      search: filters.search,
      maxTime: filters.maxTime,
      minRate: filters.minRate,
      tags: filters.tags ? [...filters.tags] : undefined,
      mustTry: filters.mustTry,
      vegetarianOnly: filters.vegetarianOnly,
      halalOnly: filters.halalOnly,
    };
  }, [
    filters?.halalOnly,
    filters?.maxTime,
    filters?.minRate,
    filters?.mustTry,
    filters?.search,
    filters?.vegetarianOnly,
    tagsKey,
  ]);

  const loadDishes = useCallback(async () => {
    setIsLoading(true);

    try {
      const nextDishes = await fetchDishes(stableFilters, language);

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
  }, [language, stableFilters]);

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
