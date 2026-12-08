import { useEffect, useState } from 'react';
import { useShoppingList } from '../../../../shared/hooks/use-shopping-list';
import { i18n } from '../../../../shared/i18n/i18n';
import { ShoppingListItem } from '../../../../shared/types';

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
  const { items, updateItems, hasStorageError } = useShoppingList();
  const [lastAddedIds, setLastAddedIds] = useState<string[]>([]);
  const [showRemoveLastAddedModal, setShowRemoveLastAddedModal] =
    useState(false);
  const [alreadyAdded, setAlreadyAdded] = useState(false);

  useEffect(() => {
    const availableIds = new Set(items.map((item) => item.id));
    setLastAddedIds((previous) => {
      const remaining = previous.filter((id) => availableIds.has(id));
      return remaining.length === previous.length ? previous : remaining;
    });
  }, [items]);

  const addIngredientsToShoppingList = () => {
    const newItems: ShoppingListItem[] = [];
    const saved = updateItems((current) => {
      const existing = new Set(current.map((item) => item.text));
      scaledIngredients.forEach((ingredient, index) => {
        const text = `${dishName} — ${ingredient}`;
        if (existing.has(text)) return;
        existing.add(text);
        newItems.push({
          id: `${dishId}-${Date.now()}-${index}`,
          text,
          checked: false,
        });
      });
      return [...current, ...newItems];
    });

    if (saved) {
      setLastAddedIds(newItems.map((item) => item.id));
      setAlreadyAdded(newItems.length === 0);
    }
  };

  const handleShoppingButtonClick = () => {
    if (lastAddedIds.length) {
      setShowRemoveLastAddedModal(true);
    } else {
      addIngredientsToShoppingList();
    }
  };

  const removeLastAddedShoppingItems = () => {
    const removableIds = new Set(lastAddedIds);
    if (
      updateItems((current) =>
        current.filter((item) => !removableIds.has(item.id)),
      )
    ) {
      setLastAddedIds([]);
      setShowRemoveLastAddedModal(false);
    }
  };

  return {
    showRemoveLastAddedModal,
    hasAddedShoppingItems: lastAddedIds.length > 0,
    shoppingButtonLabel: lastAddedIds.length
      ? i18n.addedToShoppingList
      : i18n.addToShoppingList,
    hasStorageError,
    alreadyAdded,
    handleShoppingButtonClick,
    closeRemoveLastAddedModal: () => setShowRemoveLastAddedModal(false),
    removeLastAddedShoppingItems,
  };
};
