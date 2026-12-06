import { IonMenuToggle } from '@ionic/react';
import { i18n } from '../../../shared/i18n/i18n';
import { IconButton } from '../../../shared/ui/IconButton';
import { BackIcon, MenuIcon, UserIcon } from '../../../shared/ui/icons';
import { useAppNavigation } from '../../../shared/hooks/use-app-navigation';
import s from './Header.module.scss';

interface HeaderProps {
  currentState?: 'main' | 'dish' | 'clear';
  title: string;
  onExit?: () => void;
}

export const Header = ({
  currentState = 'clear',
  title,
  onExit,
}: HeaderProps) => {
  const headerTitle = title || i18n.routeHome;
  const { open } = useAppNavigation();

  const handleGoToProfile = () => {
    open('/profile');
  };

  return (
    <header className={s['Header']}>
      <div className={s['container_icons']}>
        {currentState === 'dish' ? (
          <IconButton
            variant="light"
            label={i18n.actionBack}
            icon={<BackIcon />}
            onClick={onExit}
          />
        ) : (
          <IconButton
            label={i18n.routeUser}
            icon={<UserIcon />}
            onClick={handleGoToProfile}
          />
        )}
        <h1 className={s['current_path']}>{headerTitle}</h1>

        <div className={s['rightArea']}>
          <IonMenuToggle menu="main-side-menu" autoHide={false}>
            <IconButton label={i18n.actionOpenMenu} icon={<MenuIcon />} />
          </IonMenuToggle>
        </div>
      </div>
    </header>
  );
};
