import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useMemo } from 'react';
import { DishItem, Header } from '../components/main';
import { APP_ROUTES } from '../shared/constants/routes';
import { useDishes } from '../entities/dish';
import { useDishEngagement } from '../features/dish-engagement';
import { i18n } from '../shared/i18n/i18n';
import { AuthRequiredModal } from '../shared/ui/AuthRequiredModal';
import s from './Favorites.module.scss';

export const Favorites = () => {
  const router = useIonRouter();
  const { dishes } = useDishes();
  const {
    favoriteIds,
    isFavorite,
    toggleFavorite,
    isAuthRequiredOpen,
    closeAuthRequired,
  } = useDishEngagement(dishes.map((dish) => dish.id));

  const favoriteDishes = useMemo(
    () => dishes.filter((dish) => favoriteIds.has(dish.id)),
    [dishes, favoriteIds],
  );

  return (
    <IonPage data-route="/favorites">
      <Header
        currentState="dish"
        title={i18n.routeLovely}
        onExit={() => router.push(APP_ROUTES.home, 'back', 'replace')}
      />
      <IonContent fullscreen scrollY>
        <div className={s['body']}>
          <div className={s['titleWrap']}>
            <h1>{i18n.favoritesTitle}</h1>
            <p>{i18n.favoritesSubtitle}</p>
          </div>

          <div className={s['items']}>
            {favoriteDishes.length ? (
              favoriteDishes.map((dish) => (
                <DishItem
                  key={dish.id}
                  {...dish}
                  isFavorite={isFavorite(dish.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))
            ) : (
              <div className={s['emptyState']}>
                <div className={s['emptyTitle']}>{i18n.favoritesEmpty}</div>
                <div className={s['emptySubtitle']}>
                  {i18n.favoritesEmptySubtitle}
                </div>
              </div>
            )}
          </div>
          <AuthRequiredModal
            isOpen={isAuthRequiredOpen}
            onClose={closeAuthRequired}
          />
        </div>
      </IonContent>
    </IonPage>
  );
};
