import { i18n } from '../../../shared/i18n/i18n';
import s from './CookModeContent.module.scss';

type CookModeIngredientsProps = {
  servings: number;
  ingredients: string[];
  onDecreaseServings: () => void;
  onIncreaseServings: () => void;
  shoppingButtonLabel: string;
  hasAddedShoppingItems: boolean;
  onAddIngredientsToShoppingList: () => void;
};

export const CookModeIngredients = ({
  servings,
  ingredients,
  onDecreaseServings,
  onIncreaseServings,
  shoppingButtonLabel,
  hasAddedShoppingItems,
  onAddIngredientsToShoppingList,
}: CookModeIngredientsProps) => (
  <section className={s.ingredients}>
    <div className={s.ingredientsHead}>
      <h2>{i18n.ingredientsTitle}</h2>
      <div className={s.servingsControls}>
        <button type="button" onClick={onDecreaseServings}>
          -
        </button>
        <span>
          {servings} {i18n.servings}
        </span>
        <button type="button" onClick={onIncreaseServings}>
          +
        </button>
      </div>
    </div>
    <button
      type="button"
      className={`${s.shoppingButton} ${hasAddedShoppingItems ? s.shoppingButtonAdded : ''}`}
      onClick={onAddIngredientsToShoppingList}
      disabled={hasAddedShoppingItems}
    >
      {shoppingButtonLabel}
    </button>
    <ul>
      {ingredients.map((ingredient, index) => (
        <li key={`${ingredient}-${index}`}>{ingredient}</li>
      ))}
    </ul>
  </section>
);
