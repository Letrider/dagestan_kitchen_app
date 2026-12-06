import { useEffect, useMemo, useState } from 'react';
import { ACTIVE_DISH_FILTERS_KEY } from '../../../shared/constants/storage-keys';
import { DishFilters } from '../../../shared/types';

export type PersistentDishFilters = Pick<
  DishFilters,
  'maxTime' | 'minRate' | 'mustTry' | 'vegetarianOnly' | 'halalOnly'
>;

export const INITIAL_DISH_FILTERS: PersistentDishFilters = {
  maxTime: undefined,
  minRate: undefined,
  mustTry: false,
  vegetarianOnly: false,
  halalOnly: false,
};

const sanitizeFilters = (value: unknown): PersistentDishFilters => {
  if (!value || typeof value !== 'object') {
    return INITIAL_DISH_FILTERS;
  }

  const candidate = value as Partial<PersistentDishFilters>;

  return {
    maxTime:
      typeof candidate.maxTime === 'number' ? candidate.maxTime : undefined,
    minRate:
      typeof candidate.minRate === 'number' ? candidate.minRate : undefined,
    mustTry: Boolean(candidate.mustTry),
    vegetarianOnly: Boolean(candidate.vegetarianOnly),
    halalOnly: Boolean(candidate.halalOnly),
  };
};

export const readStoredDishFilters = (): PersistentDishFilters => {
  const raw = localStorage.getItem(ACTIVE_DISH_FILTERS_KEY);

  if (!raw) {
    return INITIAL_DISH_FILTERS;
  }

  try {
    return sanitizeFilters(JSON.parse(raw));
  } catch {
    return INITIAL_DISH_FILTERS;
  }
};

export const useDishFilters = () => {
  const [filters, setFilters] = useState<PersistentDishFilters>(() =>
    readStoredDishFilters(),
  );

  useEffect(() => {
    localStorage.setItem(ACTIVE_DISH_FILTERS_KEY, JSON.stringify(filters));
  }, [filters]);

  const hasActiveFilters = useMemo(() => {
    return (
      typeof filters.maxTime === 'number' ||
      typeof filters.minRate === 'number' ||
      filters.mustTry ||
      filters.vegetarianOnly ||
      filters.halalOnly
    );
  }, [filters]);

  return {
    filters,
    setFilters,
    hasActiveFilters,
  };
};
