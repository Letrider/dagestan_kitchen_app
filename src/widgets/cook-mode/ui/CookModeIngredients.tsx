import { i18n } from '../../../shared/i18n/i18n';
import s from './CookModeContent.module.scss';

type CookModeIngredientsProps = {
  servings: number;
  ingredients: string[];
  onDecreaseServings: () => void;
  onIncreaseServings: () => void;
};

export const CookModeIngredients = ({
  servings,
  ingredients,
  onDecreaseServings,
  onIncreaseServings,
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
    <ul>
      {ingredients.map((ingredient, index) => (
        <li key={`${ingredient}-${index}`}>{ingredient}</li>
      ))}
    </ul>
  </section>
);
