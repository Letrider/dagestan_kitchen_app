import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { DishItem } from '../components/main/dishItem/DishItem';
import { DishItemSkeleton } from '../components/main/dishItem/DishItemSkeleton';
import { StarIcon } from '../shared/ui/icons';
import {
  injectMonetizationCard,
  MonetizationCard,
  useMonetizationPlacement,
} from '../features/monetization';
import { Header } from '../components/main/header/Header';
import { APP_ROUTES } from '../shared/constants/routes';
import { useDishes } from '../entities/dish';
import { useDishEngagement } from '../features/dish-engagement';
import { useI18nLanguage } from '../shared/hooks/use-i18n-language';
import { i18n } from '../shared/i18n/i18n';
import { DishFilters } from '../shared/types';
import { AuthRequiredModal } from '../shared/ui/AuthRequiredModal';
import s from './DishList.module.scss';

const buildFiltersFromQuery = (search: string): DishFilters => {
  const params = new URLSearchParams(search);

  const maxTimeRaw = params.get('maxTime');
  const minRateRaw = params.get('minRate');

  const maxTime = maxTimeRaw ? Number(maxTimeRaw) : undefined;
  const minRate = minRateRaw ? Number(minRateRaw) : undefined;

  return {
    maxTime: Number.isFinite(maxTime) ? maxTime : undefined,
    minRate: Number.isFinite(minRate) ? minRate : undefined,
    mustTry: params.get('mustTry') === 'true',
    vegetarianOnly: params.get('vegetarianOnly') === 'true',
    halalOnly: params.get('halalOnly') === 'true',
  };
};

export const FilteredDishes: React.FC = () => {
  const router = useIonRouter();
  const { search } = useLocation();
  useI18nLanguage();

  const filters = useMemo(() => buildFiltersFromQuery(search), [search]);
  const { dishes, isLoading } = useDishes(filters);
  const dishIds = useMemo(() => dishes.map((dish) => dish.id), [dishes]);
  const { isFavorite, toggleFavorite, isAuthRequiredOpen, closeAuthRequired } =
    useDishEngagement(dishIds);

  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];

    if (typeof filters.maxTime === 'number') {
      labels.push(`<= ${filters.maxTime} ${i18n.minute}`);
    }

    if (typeof filters.minRate === 'number') {
      labels.push(`${filters.minRate}+`);
    }

    if (filters.mustTry) {
      labels.push(i18n.filterMustTry);
    }

    if (filters.vegetarianOnly) {
      labels.push(i18n.filterVegetarian);
    }

    if (filters.halalOnly) {
      labels.push(i18n.filterHalal);
    }

    return labels;
  }, [
    filters.halalOnly,
    filters.maxTime,
    filters.minRate,
    filters.mustTry,
    filters.vegetarianOnly,
  ]);

  const averageRate = dishes.length
    ? (
        dishes.reduce((sum, dish) => sum + dish.rate, 0) / dishes.length
      ).toFixed(1)
    : '0.0';
  const filteredPromoCard = useMonetizationPlacement('filtered_feed');
  const monetizedDishes = useMemo(
    () => injectMonetizationCard(dishes, filteredPromoCard, 2),
    [dishes, filteredPromoCard],
  );

  return (
    <IonPage data-route="/dish-list/filtered">
      <Header
        title={i18n.searchResults}
        currentState="dish"
        onExit={() => router.push(APP_ROUTES.filters, 'back', 'replace')}
      />
      <IonContent fullscreen scrollY={true}>
        <div className={`${s['dish-list']} ${s['filtered-page']}`}>
          <section className={s['filter-summary']}>
            <div className={s['filter-summary-top']}>
              <div>
                <div className={s['eyebrow']}>{i18n.searchFiltersApplied}</div>
                <h1>{i18n.searchResults}</h1>
              </div>
              <div
                className={s['result-count']}
                aria-label={`${dishes.length} ${i18n.categoryDishesCount}`}
              >
                <strong>{isLoading ? '…' : dishes.length}</strong>
                <span>{i18n.categoryDishesCount}</span>
              </div>
            </div>

            <div className={s['active-filters']}>
              {activeFilterLabels.length > 0 ? (
                activeFilterLabels.map((label) => (
                  <span className={s['active-filter']} key={label}>
                    {label}
                  </span>
                ))
              ) : (
                <span className={s['active-filter']}>{i18n.filterAny}</span>
              )}
            </div>

            <div className={s['summary-footer']}>
              <div className={s['average-rate']}>
                <StarIcon className={s['summary-star']} />
                <span>
                  {averageRate} · {i18n.categoryAverageRate}
                </span>
              </div>
              <button
                type="button"
                onClick={() => router.push(APP_ROUTES.filters, 'back')}
              >
                {i18n.routeFilters}
              </button>
            </div>
          </section>

          <div className={s['section-header']}>
            <h2>{i18n.list}</h2>
            {!isLoading && <span>{dishes.length}</span>}
          </div>

          <div className={s['dish-list-items']}>
            {isLoading ? (
              <>
                <DishItemSkeleton />
                <DishItemSkeleton />
                <DishItemSkeleton />
              </>
            ) : dishes.length > 0 ? (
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
                <div className={s['empty-icon']} aria-hidden="true">
                  ⌕
                </div>
                <div className={s['empty-title']}>{i18n.noResults}</div>
                <div className={s['empty-subtitle']}>
                  {i18n.searchNoFilteredResults}
                </div>
                <div className={s['empty-actions']}>
                  <button
                    type="button"
                    onClick={() => router.push(APP_ROUTES.filters, 'back')}
                  >
                    {i18n.routeFilters}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      router.push(APP_ROUTES.home, 'back', 'replace')
                    }
                  >
                    {i18n.routeHome}
                  </button>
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
