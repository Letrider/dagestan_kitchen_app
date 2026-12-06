import { motion } from 'framer-motion';
import { i18n } from '../../../../shared/i18n/i18n';
import { Rating } from '../../../UI/Rating/Rating';
import s from '../DishRecipe.module.scss';

type DishRecipeHeaderProps = {
  dishName: string;
  time: number | null;
  ratingValue: number;
  ratingVotes: number;
  servings: number;
  onDecreaseServings: () => void;
  onIncreaseServings: () => void;
  sectionTransition: {
    initial: { opacity: number; y: number };
    animate: { opacity: number; y: number };
    transition: { duration: number };
  };
};

export const DishRecipeHeader = ({
  dishName,
  time,
  ratingValue,
  ratingVotes,
  servings,
  onDecreaseServings,
  onIncreaseServings,
  sectionTransition,
}: DishRecipeHeaderProps) => {
  return (
    <motion.div className={s.dishInfoContainer} {...sectionTransition}>
      <h1 className={s.dishName}>{dishName}</h1>
      <Rating stars={ratingValue} votes={ratingVotes} />
      <div className={s.cookTimeContainer}>
        <div className={s.circle} />
        <h1 className={s.timeText}>
          {time} {i18n.minute}
        </h1>
      </div>
      <div className={s.servingsControls}>
        <motion.button
          type="button"
          className={s.servingsBtn}
          whileTap={{ scale: 0.94 }}
          onClick={onDecreaseServings}
        >
          −
        </motion.button>
        <div className={s.servingsBadge}>
          {servings} {i18n.servings}
        </div>
        <motion.button
          type="button"
          className={s.servingsBtn}
          whileTap={{ scale: 0.94 }}
          onClick={onIncreaseServings}
        >
          +
        </motion.button>
      </div>
    </motion.div>
  );
};
