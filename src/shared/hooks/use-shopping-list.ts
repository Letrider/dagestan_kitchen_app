import { useCallback, useEffect, useState } from 'react';
import { SHOPPING_LIST_KEY } from '../constants/storage-keys';
import { ShoppingListItem } from '../types';

const SHOPPING_LIST_CHANGED_EVENT = 'dagestan:shopping-list-changed';

const isShoppingListItem = (value: unknown): value is ShoppingListItem => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.text === 'string' &&
    typeof item.checked === 'boolean'
  );
};

export const readShoppingList = (): ShoppingListItem[] => {
  const raw = localStorage.getItem(SHOPPING_LIST_KEY);
  if (raw === null) return [];

  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value) || !value.every(isShoppingListItem)) {
    throw new Error('Invalid shopping list');
  }
  return value;
};

type ShoppingListState = {
  items: ShoppingListItem[];
  hasStorageError: boolean;
};

const loadShoppingList = (): ShoppingListState => {
  try {
    return { items: readShoppingList(), hasStorageError: false };
  } catch {
    return { items: [], hasStorageError: true };
  }
};

export const useShoppingList = () => {
  const [state, setState] = useState(loadShoppingList);

  useEffect(() => {
    const refresh = () => setState(loadShoppingList());
    const onStorage = (event: StorageEvent) => {
      if (event.key === SHOPPING_LIST_KEY || event.key === null) refresh();
    };

    window.addEventListener(SHOPPING_LIST_CHANGED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    refresh();
    return () => {
      window.removeEventListener(SHOPPING_LIST_CHANGED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const updateItems = useCallback(
    (update: (items: ShoppingListItem[]) => ShoppingListItem[]) => {
      try {
        const next = update(readShoppingList());
        localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(next));
        setState({ items: next, hasStorageError: false });
        window.dispatchEvent(new Event(SHOPPING_LIST_CHANGED_EVENT));
        return true;
      } catch {
        setState((previous) => ({ ...previous, hasStorageError: true }));
        return false;
      }
    },
    [],
  );

  return { ...state, updateItems };
};
