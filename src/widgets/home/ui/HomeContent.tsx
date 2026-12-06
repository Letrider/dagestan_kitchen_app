import { DishItem, DishItemSkeleton, Search } from '@/components/main';
import {
  AdfoxInlineSlot,
  injectMonetizationCard,
  MonetizationCard,
  useMonetizationPlacement,
} from '@/features/monetization';
import s from '@/pages/Home.module.scss';
import { i18n } from '@/shared/i18n/i18n';
import { AuthRequiredModal } from '@/shared/ui/AuthRequiredModal';
import { IonImg } from '@ionic/react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { HomeContentData } from '../hooks';
import { usePopularBlocks } from '../hooks';

export const HomeContent: React.FC<HomeContentData> = ({
  dishes,
  isLoading,
  mustTryDishes,
  hasMustTryDishes,
  isFavorite,
  toggleFavorite,
  isAuthRequiredOpen,
  closeAuthRequired,
}) => {
  const popularBlocks = usePopularBlocks();
  const skeletonItems = Array.from({ length: 5 }, (_, index) => index);
  const touristPromoCard = useMonetizationPlacement('home_tourist');
  const homeFeedPromoCard = useMonetizationPlacement('home_feed');
  const monetizedMustTryDishes = useMemo(
    () => injectMonetizationCard(mustTryDishes, touristPromoCard, 1),
    [mustTryDishes, touristPromoCard],
  );
  const monetizedFeedDishes = useMemo(
    () => injectMonetizationCard(dishes, homeFeedPromoCard, 1),
    [dishes, homeFeedPromoCard],
  );
  const monetizedSkeletonFeed = useMemo(
    () => injectMonetizationCard(skeletonItems, homeFeedPromoCard, 1),
    [homeFeedPromoCard, skeletonItems],
  );
  const monetizedSkeletonTourist = useMemo(
    () =>
      injectMonetizationCard(skeletonItems.slice(0, 3), touristPromoCard, 1),
    [skeletonItems, touristPromoCard],
  );

  return (
    <div className={s['body']}>
      <div className={s['content']}>
        <div className={s['main-title']}>
          <h1>{i18n.header}</h1>
        </div>

        <Search />

        {(isLoading || hasMustTryDishes) && (
          <div className={s['tourist-start']}>
            <div className={s['list-title']}>
              <h1>{i18n.touristStart}</h1>
            </div>
            <div className={s['list__item-group']}>
              {isLoading
                ? monetizedSkeletonTourist.map((entry) =>
                    entry.type === 'promo' ? (
                      <MonetizationCard key={entry.card.id} card={entry.card} />
                    ) : (
                      <DishItemSkeleton
                        key={`must-try-skeleton-${entry.item}`}
                      />
                    ),
                  )
                : monetizedMustTryDishes.map((entry) =>
                    entry.type === 'promo' ? (
                      <MonetizationCard key={entry.card.id} card={entry.card} />
                    ) : (
                      <DishItem
                        key={`must-try-${entry.item.id}`}
                        {...entry.item}
                        isFavorite={isFavorite(entry.item.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    ),
                  )}
            </div>
          </div>
        )}

        <div className={s['popular']}>
          <div className={s['bar-title']}>
            <h1>{i18n.popular}</h1>
          </div>
          <div className={s['popular-container']}>
            {popularBlocks.slice(0, 4).map((item, idx) => (
              <Link
                to={`/dish-list/${item.category}`}
                key={item.category}
                className={s[`bar__item_${idx + 1}`]}
              >
                <div className={s['bar-container']}>
                  <div className={s['container-title']}>
                    <h1>{item.title}</h1>
                  </div>
                  <div className={s['bar-image']}>
                    <IonImg src={item.img} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className={s['list']}>
            <div className={s['list-title']}>
              <h1>{i18n.list}</h1>
            </div>
            <div className={s['list__item-group']}>
              {isLoading
                ? monetizedSkeletonFeed.map((entry) =>
                    entry.type === 'promo' ? (
                      <AdfoxInlineSlot
                        key={entry.card.id}
                        placementId="home_feed"
                        fallbackCard={entry.card}
                      />
                    ) : (
                      <DishItemSkeleton key={`dish-skeleton-${entry.item}`} />
                    ),
                  )
                : monetizedFeedDishes.map((entry) =>
                    entry.type === 'promo' ? (
                      <AdfoxInlineSlot
                        key={entry.card.id}
                        placementId="home_feed"
                        fallbackCard={entry.card}
                      />
                    ) : (
                      <DishItem
                        key={entry.item.id}
                        {...entry.item}
                        isFavorite={isFavorite(entry.item.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    ),
                  )}
            </div>
          </div>
        </div>
      </div>
      <AuthRequiredModal
        isOpen={isAuthRequiredOpen}
        onClose={closeAuthRequired}
      />
    </div>
  );
};
