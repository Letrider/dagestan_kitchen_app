import { InputInputEventDetail, IonInputCustomEvent } from '@ionic/core';
import {
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAppNavigation } from '../../../../shared/hooks/use-app-navigation';
import { useDishes } from '../../../../entities/dish';
import { RECENT_SEARCHES_KEY } from '../../../../shared/constants/storage-keys';
import { APP_ROUTES } from '../../../../shared/constants/routes';
import { useI18nLanguage } from '../../../../shared/hooks/use-i18n-language';
import { useNavigateDish } from '../../../../shared/hooks/use-navigate-dish';
import {
  buildSearchResults,
  buildTrendingDishes,
  normalizeSearchQuery,
  upsertRecentSearches,
} from '../../../../shared/utils/search';

const MAX_RECENT_SEARCHES = 6;

export const useSearchBox = () => {
  useI18nLanguage();
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLIonInputElement | null>(null);
  const { openDish } = useNavigateDish();
  const { open } = useAppNavigation();
  const { dishes: productList } = useDishes();

  const normalizedQuery = normalizeSearchQuery(query);

  useEffect(() => {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);

    if (!raw) {
      return;
    }

    try {
      setRecentSearches(JSON.parse(raw));
    } catch {
      setRecentSearches([]);
    }
  }, []);

  const results = useMemo(
    () => buildSearchResults(productList, normalizedQuery, 10),
    [productList, normalizedQuery],
  );
  const trending = useMemo(
    () => buildTrendingDishes(productList, 5),
    [productList],
  );
  const keyboardItems = normalizedQuery ? results : trending;

  useEffect(() => {
    setActiveIndex(-1);
  }, [normalizedQuery, isFocused]);

  const handleInput = useCallback(
    (ev: IonInputCustomEvent<InputInputEventDetail>) => {
      setQuery(ev.detail.value ?? '');
      setActiveIndex(-1);
    },
    [],
  );

  const clearQuery = useCallback(() => {
    setQuery('');
  }, []);

  const saveRecent = useCallback((value: string) => {
    setRecentSearches((prev) => {
      const next = upsertRecentSearches(prev, value, MAX_RECENT_SEARCHES);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const closePanel = useCallback(() => {
    setIsFocused(false);
    setActiveIndex(-1);
  }, []);

  const openByDish = useCallback(
    (dish: { id: string; name: string }) => {
      saveRecent(dish.name);
      setIsFocused(false);
      setQuery('');
      setActiveIndex(-1);
      openDish(dish.id);
    },
    [openDish, saveRecent],
  );

  const handleSearchKeyDown = useCallback(
    (event: KeyboardEvent<HTMLIonInputElement>) => {
      if (!keyboardItems.length) {
        if (event.key === 'Escape') {
          closePanel();
          inputRef.current?.blur();
        }

        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % keyboardItems.length);
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          prev <= 0 ? keyboardItems.length - 1 : prev - 1,
        );
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        const selectedDish = keyboardItems[activeIndex] ?? keyboardItems[0];

        if (selectedDish) {
          openByDish(selectedDish);
        }

        return;
      }

      if (event.key === 'Escape') {
        closePanel();
        inputRef.current?.blur();
      }
    },
    [activeIndex, closePanel, keyboardItems, openByDish],
  );

  const shouldShowPanel = isFocused || normalizedQuery.length > 0;

  const openFilters = useCallback(() => {
    open(APP_ROUTES.filters);
  }, [history]);

  return {
    query,
    setQuery,
    isFocused,
    setIsFocused,
    recentSearches,
    activeIndex,
    inputRef,
    normalizedQuery,
    results,
    trending,
    handleInput,
    clearQuery,
    openByDish,
    handleSearchKeyDown,
    shouldShowPanel,
    openFilters,
  };
};
