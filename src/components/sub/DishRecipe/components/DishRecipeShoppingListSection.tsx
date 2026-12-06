import { AnimatePresence, motion } from 'framer-motion';
import { i18n } from '../../../../shared/i18n/i18n';
import { ShoppingListItem } from '../../../../shared/types';
import s from '../DishRecipe.module.scss';

type AnimationConfig = {
  initial: { opacity: number; y: number; scale?: number };
  animate: {
    opacity: number;
    y: number;
    scale?: number | number[];
    backgroundColor?: string[];
  };
  transition: { duration: number; times?: number[] };
};

type DishRecipeShoppingListSectionProps = {
  shoppingList: ShoppingListItem[];
  onClearChecked: () => void;
  onClearAll: () => void;
  onToggleItem: (id: string) => void;
  getShoppingItemAnimation: (itemId: string) => AnimationConfig;
  sectionTransition: {
    initial: { opacity: number; y: number };
    animate: { opacity: number; y: number };
    transition: { duration: number };
  };
};

export const DishRecipeShoppingListSection = ({
  shoppingList,
  onClearChecked,
  onClearAll,
  onToggleItem,
  getShoppingItemAnimation,
  sectionTransition,
}: DishRecipeShoppingListSectionProps) => {
  const hasShoppingItems = shoppingList.length > 0;
  const hasCheckedItems = shoppingList.some((item) => item.checked);

  return (
    <motion.div className={s.dishInfoRecept} {...sectionTransition}>
      <div className={s.actionsRow}>
        <h1>{i18n.shoppingListTitle}</h1>
        <div className={s.actionButtons}>
          <motion.button
            type="button"
            whileTap={{ scale: hasCheckedItems ? 0.98 : 1 }}
            className={s.actionBtn}
            onClick={onClearChecked}
            disabled={!hasCheckedItems}
          >
            {i18n.removeChecked}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: hasShoppingItems ? 0.98 : 1 }}
            className={`${s.actionBtn} ${s.actionBtnMuted}`}
            onClick={onClearAll}
            disabled={!hasShoppingItems}
          >
            {i18n.clearShoppingList}
          </motion.button>
        </div>
      </div>
      {shoppingList.length === 0 ? (
        <p className={s.emptyText}>{i18n.shoppingListEmpty}</p>
      ) : (
        <motion.ul className={s.shoppingList} layout>
          <AnimatePresence initial={false}>
            {shoppingList.map((item) => {
              const animation = getShoppingItemAnimation(item.id);

              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={animation.initial}
                  animate={animation.animate}
                  exit={{ opacity: 0, y: -6 }}
                  transition={animation.transition}
                  className={`${s.shoppingItem} ${item.checked ? s.checkedItem : ''}`}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleItem(item.id)}
                    />
                    <span>{item.text}</span>
                  </label>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </motion.div>
  );
};
