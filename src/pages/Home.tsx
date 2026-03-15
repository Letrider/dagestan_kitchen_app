import { IonContent, IonImg, IonPage } from '@ionic/react';
import { useMemo } from 'react';
import { Link } from "react-router-dom";
import { DishItem, Header } from "../components/main";
import { Search } from '../components/main/search/Search';
import { useDishes } from "../shared/hooks/api/use-dishes";
import { useDishEngagement } from '../shared/hooks/use-dish-engagement';
import { useDishFilters } from '../shared/hooks/use-dish-filters';
import { i18n } from '../shared/i18n/i18n';
import { DishFilters, PopularItem } from "../shared/types";
import s from './Home.module.scss';


export const Home: React.FC = () => {
  const { filters } = useDishFilters();

  const dishFilters: DishFilters = useMemo(() => ({
    maxTime: filters.maxTime,
    minRate: filters.minRate,
    vegetarianOnly: filters.vegetarianOnly,
    mustTry: filters.mustTry,
    halalOnly: filters.halalOnly,
  }), [filters.halalOnly, filters.maxTime, filters.minRate, filters.mustTry, filters.vegetarianOnly]);

  const popularBlocks: PopularItem[] = [
    { title: i18n.chudu, img: '/images/food/chudu-full.png', category: 'Chudu' },
    { title: i18n.trKitchen, img: '/images/food/traditional-full.png', category: 'Traditional' },
    { title: i18n.curze, img: '/images/food/curze-full.png', category: 'Curze' },
    { title: i18n.kebab, img: '/images/food/kebab-full.png', category: 'Kebab' },
  ];

  const { dishes } = useDishes(false, dishFilters);
  const mustTryDishes = dishes.filter((dish) => dish.isMustTry).slice(0, 5);
  const dishIds = useMemo(() => dishes.map((dish) => dish.id), [dishes]);
  const { isFavorite, toggleFavorite } = useDishEngagement(dishIds);

  return (
    <IonPage data-route={"/home"}>
      <Header currentState="main" title={i18n.routeHome} />
      <IonContent fullscreen scrollY={true}>
        <div className={s['body']}>
          <div className={s['content']}>
            <div className={s['main-title']}>
              <h1>{i18n.header}</h1>
            </div>

            <Search />

            <div className={s['tourist-start']}>
              <div className={s['list-title']}><h1>{i18n.touristStart}</h1></div>
              <div className={s['list__item-group']}>
                {mustTryDishes.map((item) => (
                  <DishItem
                    key={`must-try-${item.id}`}
                    {...item}
                    isFavorite={isFavorite(item.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            </div>

            <div className={s['popular']}>
              <div className={s['bar-title']}>
                <h1>{i18n.popular}</h1>
              </div>
              <div className={s['popular-container']}>
                {popularBlocks.slice(0, 4).map((item, idx) => (
                  <Link to={`/dish-list/${item.category}`} key={idx} className={s[`bar__item_${idx + 1}`]}>
                    <div className={s['bar-container']}>
                      <div className={s['container-title']}><h1>{item.title}</h1></div>
                      <div className={`${s['bar-image']}`}>
                        <IonImg src={item.img} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className={s['list']}>
                <div className={s['list-title']}><h1>{i18n.list}</h1></div>
                <div className={s['list__item-group']}>
                  {dishes.map((item) => (
                    <DishItem
                      key={item.id}
                      {...item}
                      isFavorite={isFavorite(item.id)}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};