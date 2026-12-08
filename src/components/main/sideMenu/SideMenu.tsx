import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
} from '@ionic/react';
import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../shared/hooks/use-auth';
import { i18n } from '../../../shared/i18n/i18n';
import s from './SideMenu.module.scss';

type MenuTitleKey =
  | 'menuHome'
  | 'menuFavorites'
  | 'menuShoppingList'
  | 'menuProfile'
  | 'menuLanguage'
  | 'menuModeration';

type MenuItem = {
  path: string;
  titleKey: MenuTitleKey;
};

const baseMenuItems: MenuItem[] = [
  { path: '/home', titleKey: 'menuHome' as const },
  { path: '/favorites', titleKey: 'menuFavorites' as const },
  { path: '/shopping-list', titleKey: 'menuShoppingList' as const },
  { path: '/profile', titleKey: 'menuProfile' as const },
  { path: '/choose-language', titleKey: 'menuLanguage' as const },
];

export const SideMenu = () => {
  const location = useLocation();
  const { user } = useAuth();
  const menuItems = useMemo<MenuItem[]>(() => {
    if (!user?.canModerate) {
      return baseMenuItems;
    }

    return [
      ...baseMenuItems,
      { path: '/moderation', titleKey: 'menuModeration' },
    ];
  }, [user?.canModerate]);

  return (
    <IonMenu
      menuId="main-side-menu"
      contentId="main-router-content"
      side="end"
      type="overlay"
    >
      <IonContent className={s['menuContent']}>
        <div className={s['menuHeader']}>
          <div className={s['menuTitle']}>{i18n.menuTitle}</div>
          <div className={s['menuSubtitle']}>{i18n.menuSubtitle}</div>
        </div>

        <IonList lines="none" className={s['menuList']}>
          {menuItems.map((item) => (
            <IonMenuToggle autoHide key={item.path}>
              <IonItem
                button
                detail={false}
                routerLink={item.path}
                className={`${s['menuItem']} ${location.pathname === item.path ? s['menuItemActive'] : ''}`}
              >
                <IonLabel>{i18n[item.titleKey]}</IonLabel>
              </IonItem>
            </IonMenuToggle>
          ))}
        </IonList>
      </IonContent>
    </IonMenu>
  );
};
