import { useAuth } from "../../../shared/hooks/use-auth";
import { DishType } from "../../../shared/types";
import { DishRecipeHeader } from "./components/DishRecipeHeader";
import { DishRecipeRatingSection } from "./components/DishRecipeRatingSection";
import { DishRecipeShoppingListSection } from "./components/DishRecipeShoppingListSection";
import { DishRecipeStepsSection } from "./components/DishRecipeStepsSection";
import { ShoppingUndoDialog } from "./components/ShoppingUndoDialog";
import s from "./DishRecipe.module.scss";
import { useDishRecipeNavigation } from "./hooks/use-dish-recipe-navigation";
import { useDishRecipeRating } from "./hooks/use-dish-recipe-rating";
import { useDishRecipeServings } from "./hooks/use-dish-recipe-servings";
import { useDishRecipeShoppingList } from "./hooks/use-dish-recipe-shopping-list";
import { useDishRecipeTimer } from "./hooks/use-dish-recipe-timer";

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
	const { openAuthPage } = useDishRecipeNavigation();
	const { servings, scaledIngredients, decreaseServings, increaseServings } = useDishRecipeServings(dish);
	const { activeStepIndex, timeLeft, isTimerRunning, setActiveStepIndex, toggleTimer, resetTimer } = useDishRecipeTimer(dish);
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

			<DishRecipeStepsSection
				scaledIngredients={scaledIngredients}
				activeStepIndex={activeStepIndex}
				steps={dish.steps}
				timeLeft={timeLeft}
				isTimerRunning={isTimerRunning}
				hasAddedShoppingItems={hasAddedShoppingItems}
				shoppingButtonLabel={shoppingButtonLabel}
				onShoppingButtonClick={handleShoppingButtonClick}
				onSelectStep={setActiveStepIndex}
				onToggleTimer={toggleTimer}
				onResetTimer={resetTimer}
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
				showRatingAuthPrompt={showRatingAuthPrompt}
				isSavingRating={isSavingRating}
				userDishRating={userDishRating}
				dishRatingAverage={dishRatingAverage}
				dishRatingVotes={dishRatingVotes}
				onOpenAuthPage={openAuthPage}
				onSubmitRating={submitDishRating}
				sectionTransition={sectionTransition}
			/>
		</div>
	);
};
