import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { i18n } from '../../../../shared/i18n/i18n';
import s from '../DishRecipe.module.scss';

type ShoppingUndoDialogProps = {
  isOpen: boolean;
  dishName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export const ShoppingUndoDialog = ({
  isOpen,
  dishName,
  onCancel,
  onConfirm,
}: ShoppingUndoDialogProps) => {
  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className={s.shoppingUndoOverlay}
      role="presentation"
      onClick={onCancel}
    >
      <motion.div
        className={s.shoppingUndoCard}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shopping-undo-title"
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.18 }}
      >
        <h2 id="shopping-undo-title">{i18n.shoppingUndoTitle}</h2>
        <p>{i18n.shoppingUndoText.replace('{dish}', dishName)}</p>
        <div className={s.shoppingUndoActions}>
          <button
            type="button"
            className={s.shoppingUndoCancel}
            onClick={onCancel}
          >
            {i18n.shoppingUndoCancel}
          </button>
          <button
            type="button"
            className={s.shoppingUndoConfirm}
            onClick={onConfirm}
          >
            {i18n.shoppingUndoConfirm}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
};
