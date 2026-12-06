import { DishItem } from '../../../components/main/dishItem/DishItem';
import { useDishesByCategory } from '../../../entities/dish';
import { useDishEngagement } from '../../../features/dish-engagement';
import {
  injectMonetizationCard,
  MonetizationCard,
  useMonetizationPlacement,
} from '../../../features/monetization';
import s from '../../../pages/DishList.module.scss';
import { getCategoryImage } from '../../../shared/constants/images';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import { categoryTitleMap, i18n } from '../../../shared/i18n/i18n';
import { AuthRequiredModal } from '../../../shared/ui/AuthRequiredModal';
import { useMemo } from 'react';

type CategoryDishListContentProps = {
  category: string;
};

export const CategoryDishListContent = ({
  category,
}: CategoryDishListContentProps) => {
  useI18nLanguage();
  const { dishes } = useDishesByCategory(category);
  const dishIds = useMemo(() => dishes.map((dish) => dish.id), [dishes]);
  const { isFavorite, toggleFavorite, isAuthRequiredOpen, closeAuthRequired } =
    useDishEngagement(dishIds);
  const categoryTitle = categoryTitleMap[category]?.() ?? category;

  const categoryDescriptions: Record<string, string> = {
    Chudu: i18n.categoryDescChudu,
    Traditional: i18n.categoryDescTraditional,
    Curze: i18n.categoryDescCurze,
    Kebab: i18n.categoryDescKebab,
  };

  const averageRate = dishes.length
    ? (
        dishes.reduce((sum, dish) => sum + dish.rate, 0) / dishes.length
      ).toFixed(1)
    : '0.0';
  const categoryPromoCard = useMonetizationPlacement('category_feed', {
    categoryTitle,
  });
  const monetizedDishes = useMemo(
    () => injectMonetizationCard(dishes, categoryPromoCard, 2),
    [categoryPromoCard, dishes],
  );

  return (
    <div className={s['dish-list']}>
      <div className={s['hero']}>
        <div className={s['hero-content']}>
          <div className={s['hero-chip']}>{i18n.categories}</div>
          <h1>{categoryTitle}</h1>
          <p>{categoryDescriptions[category] ?? i18n.categoryDescDefault}</p>
          <div className={s['hero-stats']}>
            <div className={s['hero-stat']}>
              <strong>{dishes.length}</strong>
              <span>{i18n.categoryDishesCount}</span>
            </div>
            <div className={s['hero-stat']}>
              <strong>{averageRate}</strong>
              <span>{i18n.categoryAverageRate}</span>
            </div>
          </div>
        </div>
        <div className={s['hero-image-wrap']}>
          <img
            className={s['hero-image']}
            src={getCategoryImage(category)}
            alt={categoryTitle}
          />
        </div>
      </div>

      <div className={s['section-header']}>
        <h2>{i18n.list}</h2>
      </div>

      <div className={s['dish-list-items']}>
        {dishes.length > 0 ? (
          monetizedDishes.map((entry) =>
            entry.type === 'promo' ? (
              <MonetizationCard key={entry.card.id} card={entry.card} />
            ) : (
              <DishItem
                key={entry.item.id}
                {...entry.item}
                isFavorite={isFavorite(entry.item.id)}
                onToggleFavorite={toggleFavorite}
              />
            ),
          )
        ) : (
          <div className={s['empty-state']}>
            <div className={s['empty-title']}>{i18n.noResults}</div>
            <div className={s['empty-subtitle']}>
              {i18n.categoryEmptySubtitle}
            </div>
          </div>
        )}
      </div>
      <AuthRequiredModal
        isOpen={isAuthRequiredOpen}
        onClose={closeAuthRequired}
      />
    </div>
  );
};
