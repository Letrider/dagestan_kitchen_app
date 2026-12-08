import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SHOPPING_LIST_KEY } from '../constants/storage-keys';
import { useShoppingList } from './use-shopping-list';

describe('useShoppingList', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      clear: () => values.clear(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('preserves the existing list and synchronizes mounted consumers', () => {
    const saved = [{ id: 'existing', text: 'Мука', checked: false }];
    localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(saved));
    const first = renderHook(() => useShoppingList());
    const second = renderHook(() => useShoppingList());

    expect(first.result.current.items).toEqual(saved);
    expect(JSON.parse(localStorage.getItem(SHOPPING_LIST_KEY) ?? '')).toEqual(saved);

    act(() => {
      first.result.current.updateItems((items) => [
        ...items,
        { id: 'new', text: 'Соль', checked: false },
      ]);
    });
    expect(second.result.current.items).toHaveLength(2);

    act(() => {
      second.result.current.updateItems((items) =>
        items.map((item) =>
          item.id === 'existing' ? { ...item, checked: true } : item,
        ),
      );
    });
    expect(first.result.current.items).toEqual([
      { id: 'existing', text: 'Мука', checked: true },
      { id: 'new', text: 'Соль', checked: false },
    ]);
  });

  it('reports corrupt stored data without overwriting it', () => {
    localStorage.setItem(SHOPPING_LIST_KEY, '{broken');
    const list = renderHook(() => useShoppingList());

    expect(list.result.current.hasStorageError).toBe(true);
    act(() => {
      expect(list.result.current.updateItems(() => [])).toBe(false);
    });
    expect(localStorage.getItem(SHOPPING_LIST_KEY)).toBe('{broken');
  });

  it('refreshes when another tab changes the list', () => {
    const list = renderHook(() => useShoppingList());
    const saved = [{ id: 'other-tab', text: 'Хлеб', checked: false }];
    act(() => {
      localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(saved));
      window.dispatchEvent(new StorageEvent('storage', { key: SHOPPING_LIST_KEY }));
    });
    expect(list.result.current.items).toEqual(saved);
  });

  it('reports a failed write without claiming the item was saved', () => {
    const list = renderHook(() => useShoppingList());
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    act(() => {
      expect(list.result.current.updateItems(() => [
        { id: 'new', text: 'Milk', checked: false },
      ])).toBe(false);
    });
    expect(list.result.current.hasStorageError).toBe(true);
    expect(list.result.current.items).toEqual([]);
  });
});
