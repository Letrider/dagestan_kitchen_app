import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../../../shared/constants/routes';
import { i18n } from '../../../../shared/i18n/i18n';
import s from '../DishRecipe.module.scss';

type DishRecipeIngredientsSectionProps = {
  scaledIngredients: string[];
  hasAddedShoppingItems: boolean;
  shoppingButtonLabel: string;
  onShoppingButtonClick: () => void;
  hasStorageError: boolean;
  alreadyAdded: boolean;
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
  hasStorageError,
  alreadyAdded,
  sectionTransition,
}: DishRecipeIngredientsSectionProps) => {
  return (
    <motion.div
      className={`${s.dishInfoRecept} ${s.ingredientsCard}`}
      {...sectionTransition}
    >
      <h1>{i18n.ingredientsTitle}</h1>
      <ul className={s.animatedList}>
        {scaledIngredients.map((item, index) => (
          <li key={`${item}-${index}`}>{item}</li>
        ))}
      </ul>
      {hasStorageError && <p role="alert">{i18n.shoppingStorageError}</p>}
      {alreadyAdded && !hasStorageError && (
        <p role="status">{i18n.shoppingAlreadyAdded}</p>
      )}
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
        className={`${s.actionBtn} ${s.shoppingAddButton} ${hasAddedShoppingItems ? s.actionBtnNeutral : ''}`}
        onClick={onShoppingButtonClick}
      >
        {shoppingButtonLabel}
      </motion.button>
      <Link to={APP_ROUTES.shoppingList} className={s.shoppingLink}>
        {i18n.shoppingOpenList}
      </Link>
    </motion.div>
  );
};
