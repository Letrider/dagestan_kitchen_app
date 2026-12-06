import { useAuth } from '../../../shared/hooks/use-auth';
import { i18n } from '../../../shared/i18n/i18n';
import { DishType } from '../../../shared/types';
import { AuthRequiredModal } from '../../../shared/ui/AuthRequiredModal';
import { DishRecipeHeader } from './components/DishRecipeHeader';
import { DishRecipeIngredientsSection } from './components/DishRecipeStepsSection';
import { DishRecipeRatingSection } from './components/DishRecipeRatingSection';
import { DishRecipeShoppingListSection } from './components/DishRecipeShoppingListSection';
import { ShoppingUndoDialog } from './components/ShoppingUndoDialog';
import s from './DishRecipe.module.scss';
import { useDishRecipeNavigation } from './hooks/use-dish-recipe-navigation';
import { useDishRecipeRating } from './hooks/use-dish-recipe-rating';
import { useDishRecipeServings } from './hooks/use-dish-recipe-servings';
import { useDishRecipeShoppingList } from './hooks/use-dish-recipe-shopping-list';

interface Props {
  dish: DishType;
}

export const DishRecipe = ({ dish }: Props) => {
  const { isGuest } = useAuth();
  const sectionTransition = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 },
  };
  const { openCookMode } = useDishRecipeNavigation();
  const { servings, scaledIngredients, decreaseServings, increaseServings } =
    useDishRecipeServings(dish);
  const {
    shoppingList,
    showRemoveLastAddedModal,
    hasAddedShoppingItems,
    shoppingButtonLabel,
    handleShoppingButtonClick,
    toggleShoppingItem,
    clearCheckedItems,
    clearShoppingList,
    closeRemoveLastAddedModal,
    removeLastAddedShoppingItems,
    getShoppingItemAnimation,
  } = useDishRecipeShoppingList({
    dishId: dish.id,
    dishName: dish.name,
    scaledIngredients,
  });
  const {
    userDishRating,
    dishRatingAverage,
    dishRatingVotes,
    isSavingRating,
    showRatingAuthPrompt,
    closeRatingAuthPrompt,
    submitDishRating,
  } = useDishRecipeRating(dish.id, isGuest);

  return (
    <div className={s.recipeContainer}>
      <ShoppingUndoDialog
        isOpen={showRemoveLastAddedModal}
        dishName={dish.name}
        onCancel={closeRemoveLastAddedModal}
        onConfirm={removeLastAddedShoppingItems}
      />
      <AuthRequiredModal
        isOpen={showRatingAuthPrompt}
        onClose={closeRatingAuthPrompt}
      />

      <DishRecipeHeader
        dishName={dish.name}
        time={dish.time}
        ratingValue={dishRatingAverage || dish.rate}
        ratingVotes={dishRatingVotes}
        servings={servings}
        onDecreaseServings={decreaseServings}
        onIncreaseServings={increaseServings}
        sectionTransition={sectionTransition}
      />

      <button
        type="button"
        className={s.cookModeButton}
        onClick={() => openCookMode(dish.id)}
      >
        <span>{i18n.cookModeStart}</span>
        <strong>{i18n.cookModeStartHint}</strong>
      </button>

      <DishRecipeIngredientsSection
        scaledIngredients={scaledIngredients}
        hasAddedShoppingItems={hasAddedShoppingItems}
        shoppingButtonLabel={shoppingButtonLabel}
        onShoppingButtonClick={handleShoppingButtonClick}
        sectionTransition={sectionTransition}
      />

      <DishRecipeShoppingListSection
        shoppingList={shoppingList}
        onClearChecked={clearCheckedItems}
        onClearAll={clearShoppingList}
        onToggleItem={toggleShoppingItem}
        getShoppingItemAnimation={getShoppingItemAnimation}
        sectionTransition={sectionTransition}
      />

      <DishRecipeRatingSection
        isSavingRating={isSavingRating}
        userDishRating={userDishRating}
        dishRatingAverage={dishRatingAverage}
        dishRatingVotes={dishRatingVotes}
        onSubmitRating={submitDishRating}
        sectionTransition={sectionTransition}
      />
    </div>
  );
};
