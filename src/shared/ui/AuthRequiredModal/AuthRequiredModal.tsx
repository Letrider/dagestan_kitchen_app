import { useIonRouter } from '@ionic/react';
import { AppButton } from '../../../components/UI/AppButton';
import { i18n } from '../../i18n/i18n';
import s from './AuthRequiredModal.module.scss';

type AuthRequiredModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const AuthRequiredModal = ({
  isOpen,
  onClose,
}: AuthRequiredModalProps) => {
  const router = useIonRouter();

  if (!isOpen) {
    return null;
  }

  const openAuth = (path: '/login' | '/register') => {
    onClose();
    router.push(path, 'forward', 'push');
  };

  return (
    <div className={s.overlay}>
      <section className={s.card} role="dialog" aria-modal="true">
        <div className={s.badge}>{i18n.authRequiredBadge}</div>
        <h2>{i18n.authRequiredTitle}</h2>
        <p>{i18n.authRequiredText}</p>
        <div className={s.actions}>
          <AppButton fullWidth onClick={() => openAuth('/login')}>
            {i18n.authGoLogin}
          </AppButton>
          <AppButton
            variant="secondary"
            fullWidth
            onClick={() => openAuth('/register')}
          >
            {i18n.authGoRegister}
          </AppButton>
        </div>
        <AppButton variant="ghost" fullWidth onClick={onClose}>
          {i18n.shoppingUndoCancel}
        </AppButton>
      </section>
    </div>
  );
};
