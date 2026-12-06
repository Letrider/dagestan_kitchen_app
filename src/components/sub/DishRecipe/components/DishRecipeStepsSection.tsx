import { motion } from 'framer-motion';
import { i18n } from '../../../../shared/i18n/i18n';
import s from '../DishRecipe.module.scss';

type DishRecipeIngredientsSectionProps = {
  scaledIngredients: string[];
  hasAddedShoppingItems: boolean;
  shoppingButtonLabel: string;
  onShoppingButtonClick: () => void;
  sectionTransition: {
    initial: { opacity: number; y: number };
    animate: { opacity: number; y: number };
    transition: { duration: number };
  };
};

export const DishRecipeIngredientsSection = ({
  scaledIngredients,
  hasAddedShoppingItems,
  shoppingButtonLabel,
  onShoppingButtonClick,
  sectionTransition,
}: DishRecipeIngredientsSectionProps) => {
  return (
    <motion.div className={s.dishInfoRecept} {...sectionTransition}>
      <div className={s.actionsRow}>
        <h1>{i18n.ingredientsTitle}</h1>
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          animate={
            hasAddedShoppingItems
              ? {
                  scale: 1,
                  boxShadow: '0 2px 0 rgba(0, 0, 0, 0.12)',
                }
              : { scale: 1, boxShadow: '0 2px 0 rgba(0, 0, 0, 0.18)' }
          }
          transition={{ duration: 0.36 }}
          className={`${s.actionBtn} ${hasAddedShoppingItems ? s.actionBtnNeutral : ''}`}
          onClick={onShoppingButtonClick}
        >
          {shoppingButtonLabel}
        </motion.button>
      </div>
      <ul className={s.animatedList}>
        {scaledIngredients.map((item, index) => (
          <li key={`${item}-${index}`}>{item}</li>
        ))}
      </ul>
    </motion.div>
  );
};
