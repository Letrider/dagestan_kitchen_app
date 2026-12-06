import { useEffect, useState } from 'react';
import { i18n } from '../../../../shared/i18n/i18n';
import { ShoppingListItem } from '../../../../shared/types';
import { SHOPPING_LIST_KEY } from '../../../../shared/constants/storage-keys';

type ShoppingItemAnimation = {
  initial: { opacity: number; y: number; scale?: number };
  animate: {
    opacity: number;
    y: number;
    scale?: number | number[];
    backgroundColor?: string[];
  };
  transition: { duration: number; times?: number[] };
};

type UseDishRecipeShoppingListParams = {
  dishId: string;
  dishName: string;
  scaledIngredients: string[];
};

export const useDishRecipeShoppingList = ({
  dishId,
  dishName,
  scaledIngredients,
}: UseDishRecipeShoppingListParams) => {
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [recentlyAddedShoppingIds, setRecentlyAddedShoppingIds] = useState<
    string[]
  >([]);
  const [lastAddedShoppingIds, setLastAddedShoppingIds] = useState<string[]>(
    [],
  );
  const [showRemoveLastAddedModal, setShowRemoveLastAddedModal] =
    useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(SHOPPING_LIST_KEY);

    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as ShoppingListItem[];
      setShoppingList(parsed);
    } catch {
      setShoppingList([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    if (!recentlyAddedShoppingIds.length) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setRecentlyAddedShoppingIds([]);
    }, 1600);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [recentlyAddedShoppingIds]);

  useEffect(() => {
    if (!lastAddedShoppingIds.length) {
      if (showRemoveLastAddedModal) {
        setShowRemoveLastAddedModal(false);
      }
      return;
    }

    const availableIds = new Set(shoppingList.map((item) => item.id));
    const nextLastAddedIds = lastAddedShoppingIds.filter((id) =>
      availableIds.has(id),
    );

    if (nextLastAddedIds.length !== lastAddedShoppingIds.length) {
      setLastAddedShoppingIds(nextLastAddedIds);
    }
  }, [lastAddedShoppingIds, shoppingList, showRemoveLastAddedModal]);

  const addIngredientsToShoppingList = () => {
    const listPrefix = `${dishName} — `;
    const existing = new Set(shoppingList.map((item) => item.text));
    const newItems: ShoppingListItem[] = [];

    scaledIngredients.forEach((ingredient, index) => {
      const text = `${listPrefix}${ingredient}`;

      if (existing.has(text)) {
        return;
      }

      newItems.push({
        id: `${dishId}-${Date.now()}-${index}`,
        text,
        checked: false,
      });
    });

    if (!newItems.length) {
      return;
    }

    const newItemIds = newItems.map((item) => item.id);
    setRecentlyAddedShoppingIds(newItemIds);
    setLastAddedShoppingIds(newItemIds);
    setShoppingList((prev) => [...prev, ...newItems]);
  };

  const handleShoppingButtonClick = () => {
    if (lastAddedShoppingIds.length) {
      setShowRemoveLastAddedModal(true);
      return;
    }

    addIngredientsToShoppingList();
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              checked: !item.checked,
            }
          : item,
      ),
    );
  };

  const clearCheckedItems = () => {
    setShoppingList((prev) => prev.filter((item) => !item.checked));
  };

  const clearShoppingList = () => {
    setShoppingList([]);
    setRecentlyAddedShoppingIds([]);
    setLastAddedShoppingIds([]);
    setShowRemoveLastAddedModal(false);
  };

  const closeRemoveLastAddedModal = () => {
    setShowRemoveLastAddedModal(false);
  };

  const removeLastAddedShoppingItems = () => {
    if (!lastAddedShoppingIds.length) {
      setShowRemoveLastAddedModal(false);
      return;
    }

    const removableIds = new Set(lastAddedShoppingIds);
    setShoppingList((prev) =>
      prev.filter((item) => !removableIds.has(item.id)),
    );
    setRecentlyAddedShoppingIds([]);
    setLastAddedShoppingIds([]);
    setShowRemoveLastAddedModal(false);
  };

  const getShoppingItemAnimation = (itemId: string): ShoppingItemAnimation => {
    if (recentlyAddedShoppingIds.includes(itemId)) {
      return {
        initial: { opacity: 0, y: 16, scale: 0.94 },
        animate: {
          opacity: 1,
          y: 0,
          scale: [0.94, 1.03, 1],
          backgroundColor: [
            'rgba(255, 255, 255, 0.75)',
            'rgba(255, 115, 74, 0.22)',
            'rgba(255, 255, 255, 0.75)',
          ],
        },
        transition: {
          duration: 0.62,
          times: [0, 0.45, 1],
        },
      };
    }

    return {
      initial: { opacity: 0, y: 6 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.2 },
    };
  };

  return {
    shoppingList,
    showRemoveLastAddedModal,
    hasAddedShoppingItems: lastAddedShoppingIds.length > 0,
    shoppingButtonLabel: lastAddedShoppingIds.length
      ? i18n.addedToShoppingList
      : i18n.addToShoppingList,
    addIngredientsToShoppingList,
    handleShoppingButtonClick,
    toggleShoppingItem,
    clearCheckedItems,
    clearShoppingList,
    closeRemoveLastAddedModal,
    removeLastAddedShoppingItems,
    getShoppingItemAnimation,
  };
};
