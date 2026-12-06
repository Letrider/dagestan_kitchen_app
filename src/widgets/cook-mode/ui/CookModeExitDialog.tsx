import { createPortal } from 'react-dom';
import { i18n } from '../../../shared/i18n/i18n';
import s from './CookModeContent.module.scss';

type CookModeExitDialogProps = {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export const CookModeExitDialog = ({
  isOpen,
  onCancel,
  onConfirm,
}: CookModeExitDialogProps) => {
  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className={s.exitOverlay}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <section
        className={s.exitCard}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cook-mode-exit-title"
      >
        <div className={s.exitBadge}>{i18n.cookModeTitle}</div>
        <h2 id="cook-mode-exit-title">{i18n.cookModeExitTitle}</h2>
        <p>{i18n.cookModeExitText}</p>
        <div className={s.exitActions}>
          <button type="button" className={s.exitCancel} onClick={onCancel}>
            {i18n.cookModeExitCancel}
          </button>
          <button type="button" className={s.exitConfirm} onClick={onConfirm}>
            {i18n.cookModeExitConfirm}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
};
