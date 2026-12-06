import { useMemo, useState } from 'react';
import { DishType } from '../../../../shared/types';
import { scaleIngredientLine } from '../../../../shared/utils/recipe';

export const useDishRecipeServings = (dish: DishType) => {
  const baseServings = Math.max(1, Number(dish.persons) || 2);
  const [servings, setServings] = useState(baseServings);
  const factor = servings / baseServings;

  const scaledIngredients = useMemo(
    () =>
      dish.ingredients?.map((item) => scaleIngredientLine(item, factor)) ?? [],
    [dish.ingredients, factor],
  );

  const decreaseServings = () => {
    setServings((prev) => Math.max(1, prev - 1));
  };

  const increaseServings = () => {
    setServings((prev) => prev + 1);
  };

  return {
    servings,
    scaledIngredients,
    decreaseServings,
    increaseServings,
  };
};
