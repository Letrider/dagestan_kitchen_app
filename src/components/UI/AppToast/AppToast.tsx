import { IonIcon } from '@ionic/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  alertCircleOutline,
  checkmarkCircleOutline,
  closeOutline,
  informationCircleOutline,
} from 'ionicons/icons';
import React, { useEffect } from 'react';
import s from './AppToast.module.scss';

interface AppToastProps {
  open: boolean;
  message: string;
  title?: string;
  duration?: number;
  onClose: () => void;
  variant?: 'danger' | 'success' | 'info';
}

const TOAST_META = {
  danger: {
    icon: alertCircleOutline,
    fallbackTitle: 'Что-то пошло не так',
  },
  success: {
    icon: checkmarkCircleOutline,
    fallbackTitle: 'Готово',
  },
  info: {
    icon: informationCircleOutline,
    fallbackTitle: 'Обратите внимание',
  },
} as const;

export const AppToast: React.FC<AppToastProps> = ({
  open,
  message,
  title,
  duration = 3000,
  onClose,
  variant = 'info',
}) => {
  const reduceMotion = useReducedMotion();
  const meta = TOAST_META[variant];

  useEffect(() => {
    if (!open || duration <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timeoutId);
  }, [duration, onClose, open]);

  return (
    <div
      className={s.viewport}
      aria-live={variant === 'danger' ? 'assertive' : 'polite'}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            className={`${s.toast} ${s[variant]}`}
            role={variant === 'danger' ? 'alert' : 'status'}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12, scale: 0.98 }
            }
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 31,
              mass: 0.8,
            }}
          >
            <div className={s.icon} aria-hidden="true">
              <IonIcon icon={meta.icon} />
            </div>

            <div className={s.content}>
              <strong className={s.title}>{title || meta.fallbackTitle}</strong>
              <p className={s.message}>{message}</p>
            </div>

            <button
              className={s.close}
              type="button"
              onClick={onClose}
              aria-label="Закрыть уведомление"
            >
              <IonIcon icon={closeOutline} aria-hidden="true" />
            </button>

            {duration > 0 && (
              <span
                className={s.progress}
                style={{ animationDuration: `${duration}ms` }}
                aria-hidden="true"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
