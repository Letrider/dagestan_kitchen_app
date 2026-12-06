import s from '@/pages/Dish.module.scss';
import {
  MonetizationCard,
  useMonetizationPlacement,
} from '@/features/monetization';
import { i18n } from '@/shared/i18n/i18n';
import { IconButton } from '@/shared/ui/IconButton';
import { CloseIcon } from '@/shared/ui/icons';
import { IonContent } from '@ionic/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { CategoriesInfo } from '../../sub/CategoriesInfo/CategoriesInfo';
import { DishImageWithArrows } from '../../sub/DishImageWithArrows/DishImageWithArrows';
import { DishRecipe } from '../../sub/DishRecipe/DishRecipe';
import { DishTabs } from '../../sub/DishTabs/DishTabs';
import { MapView } from '../map/Map';
import { DishOrderGuide } from './DishOrderGuide';
import { DishDetailsSkeleton } from './DishDetailsSkeleton';
import { useDishDetailsTab } from './hooks';

type DishDetailsContentProps = {
  dishId: string;
  onClose: () => void;
  className?: string;
};

export const DishDetailsContent = ({
  dishId,
  onClose,
  className,
}: DishDetailsContentProps) => {
  const { tab, setTab, dish, isLoading, nearDataState } =
    useDishDetailsTab(dishId);
  const contentRef = useRef<HTMLIonContentElement | null>(null);
  const nearPromoCard = useMonetizationPlacement('nearby_places', {
    dishName: dish?.name,
  });

  useEffect(() => {
    const content = contentRef.current;

    if (!content) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void content.scrollToTop(0);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [dish?.id, dishId]);

  if (isLoading) {
    return (
      <IonContent
        key={`${dishId}-loading`}
        ref={contentRef}
        fullscreen={true}
        scrollY={true}
        className={className}
      >
        <DishDetailsSkeleton onClose={onClose} />
      </IonContent>
    );
  }

  if (!dish) {
    return null;
  }

  const { nearData, restaurantCoords, userCoords, loading, nearbyPlaces } =
    nearDataState;

  return (
    <IonContent
      key={dishId}
      ref={contentRef}
      fullscreen={true}
      scrollY={true}
      className={className}
    >
      <header className={s['dishHeader']}>
        <IconButton
          size="sm"
          label={i18n.actionClose}
          icon={<CloseIcon size={16} />}
          onClick={onClose}
        />
      </header>
      <div className={s.body}>
        <CategoriesInfo categories={dish.categories} />
        <DishImageWithArrows
          media={dish.media}
          imageSrc={dish.img}
          imageVariants={dish.imageVariants}
          nearData={loading ? [] : nearData}
          tab={tab}
        />
        <DishTabs tab={tab} setTab={setTab} nearDisabled />
        {tab === 'recipe' && (
          <>
            <DishRecipe dish={dish} />
            <DishOrderGuide dish={dish} />
          </>
        )}
        <AnimatePresence mode="wait">
          {tab === 'near' && (
            <motion.div
              key="near-panel"
              className={s['nearPanel']}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.14 }}
              >
                <MapView
                  className={s['map']}
                  userCoords={userCoords}
                  restaurantCoords={restaurantCoords}
                  nearbyPlaces={nearbyPlaces}
                />
              </motion.div>

              {nearPromoCard && <MonetizationCard card={nearPromoCard} />}

              <motion.div className={s['nearPlaces']} layout>
                <AnimatePresence initial={false}>
                  {nearbyPlaces.map((place, index) => (
                    <motion.div
                      key={place.id}
                      className={s['nearPlaceCard']}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.12, delay: index * 0.04 }}
                    >
                      <div className={s['nearPlaceTop']}>
                        <h2>{place.name}</h2>
                        <span>
                          {place.distanceKm.toFixed(1)} {i18n.distanceKm}
                        </span>
                      </div>
                      <p>{place.address}</p>
                      <div className={s['nearPlaceMeta']}>
                        <span>{place.hours}</span>
                        <span>
                          {i18n.avgCheckLabel}: {place.avgCheck}₽
                        </span>
                        <span>
                          {i18n.nearTaxi}: {place.taxiMinutes} {i18n.minute},{' '}
                          {i18n.priceLabel}: {place.taxiPrice}₽
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {nearbyPlaces.length === 0 && (
                  <motion.p
                    className={s['nearEmpty']}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {i18n.nearPlacesNotFound}
                  </motion.p>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </IonContent>
  );
};
