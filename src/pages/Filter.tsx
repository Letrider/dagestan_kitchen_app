import { IonContent, IonPage } from '@ionic/react';
import { useMemo } from 'react';
import { useAppNavigation } from '../shared/hooks/use-app-navigation';
import { IconButton } from '../shared/ui/IconButton';
import { CloseIcon, StarIcon } from '../shared/ui/icons';
import { useDishes } from '../entities/dish';
import {
  INITIAL_DISH_FILTERS,
  useDishFilters,
} from '../features/dish-filters';
import { i18n } from '../shared/i18n/i18n';
import s from './Filter.module.scss';

export const Filter = () => {
  const { back, open } = useAppNavigation();
  const { filters, setFilters, hasActiveFilters } = useDishFilters();

  const { dishes } = useDishes({
    maxTime: filters.maxTime,
    minRate: filters.minRate,
    mustTry: filters.mustTry,
    vegetarianOnly: filters.vegetarianOnly,
    halalOnly: filters.halalOnly,
  });

  const countLabel = useMemo(
    () => i18n.searchFilteredCount.replace('{count}', String(dishes.length)),
    [dishes.length],
  );

  const toggleBooleanAdvancedFilter = (
    key: 'mustTry' | 'vegetarianOnly' | 'halalOnly',
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const selectMaxTime = (maxTime?: number) => {
    setFilters((prev) => ({
      ...prev,
      maxTime,
    }));
  };

  const selectMinRate = (minRate?: number) => {
    setFilters((prev) => ({
      ...prev,
      minRate,
    }));
  };

  const closeFilters = () => {
    back('/home');
  };

  const applyFilters = () => {
    const queryParams = new URLSearchParams();

    if (typeof filters.maxTime === 'number') {
      queryParams.set('maxTime', String(filters.maxTime));
    }

    if (typeof filters.minRate === 'number') {
      queryParams.set('minRate', String(filters.minRate));
    }

    if (filters.mustTry) {
      queryParams.set('mustTry', 'true');
    }

    if (filters.vegetarianOnly) {
      queryParams.set('vegetarianOnly', 'true');
    }

    if (filters.halalOnly) {
      queryParams.set('halalOnly', 'true');
    }

    const queryString = queryParams.toString();
    open(`/dish-list/filtered${queryString ? `?${queryString}` : ''}`);
  };

  return (
    <IonPage data-route="/filters">
      <IonContent fullscreen>
        <div className={s['body']}>
          <div className={s['pageHeader']}>
            <IconButton
              className={s['closeBtn']}
              label={i18n.actionClose}
              icon={<CloseIcon />}
              onClick={closeFilters}
            />
          </div>

          <div className={s['hero']}>
            <h1>{i18n.routeFilters}</h1>
            <p>{countLabel}</p>
          </div>

          <div className={s['section']}>
            <div className={s['sectionTitle']}>{i18n.filterTime}</div>
            <div className={s['chips']}>
              <button
                type="button"
                className={`${s['chip']} ${typeof filters.maxTime !== 'number' ? s['chipActive'] : ''}`}
                onClick={() => selectMaxTime(undefined)}
              >
                {i18n.filterAny}
              </button>
              {[30, 45, 60].map((time) => (
                <button
                  key={time}
                  type="button"
                  className={`${s['chip']} ${filters.maxTime === time ? s['chipActive'] : ''}`}
                  onClick={() => selectMaxTime(time)}
                >
                  {`<= ${time} ${i18n.minute}`}
                </button>
              ))}
            </div>
          </div>

          <div className={s['section']}>
            <div className={s['sectionTitle']}>{i18n.filterType}</div>
            <div className={s['chips']}>
              <button
                type="button"
                className={`${s['chip']} ${filters.mustTry ? s['chipActive'] : ''}`}
                onClick={() => toggleBooleanAdvancedFilter('mustTry')}
              >
                {i18n.filterMustTry}
              </button>
              <button
                type="button"
                className={`${s['chip']} ${filters.vegetarianOnly ? s['chipActive'] : ''}`}
                onClick={() => toggleBooleanAdvancedFilter('vegetarianOnly')}
              >
                {i18n.filterVegetarian}
              </button>
              <button
                type="button"
                className={`${s['chip']} ${filters.halalOnly ? s['chipActive'] : ''}`}
                onClick={() => toggleBooleanAdvancedFilter('halalOnly')}
              >
                {i18n.filterHalal}
              </button>
            </div>
          </div>

          <div className={s['section']}>
            <div className={s['sectionTitle']}>{i18n.filterRate}</div>
            <div className={s['chips']}>
              <button
                type="button"
                className={`${s['chip']} ${typeof filters.minRate !== 'number' ? s['chipActive'] : ''}`}
                onClick={() => selectMinRate(undefined)}
              >
                {i18n.filterAny}
              </button>
              {[4, 4.5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  className={`${s['chip']} ${filters.minRate === rating ? s['chipActive'] : ''}`}
                  onClick={() => selectMinRate(rating)}
                >
                  <span className={s['rateChipContent']}>
                    <StarIcon className={s['rateStar']} />
                    <span>{`${rating}+`}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className={s['actions']}>
            <button
              type="button"
              className={s['actionSecondary']}
              onClick={() => setFilters(INITIAL_DISH_FILTERS)}
              disabled={!hasActiveFilters}
            >
              {i18n.filterReset}
            </button>
            <button
              type="button"
              className={s['actionPrimary']}
              onClick={applyFilters}
            >
              {i18n.filterApply}
            </button>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};
