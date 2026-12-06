import { useNavigateDish } from '../../../shared/hooks/use-navigate-dish';
import { i18n } from '../../../shared/i18n/i18n';
import { DishType } from '../../../shared/types';
import { StarIcon } from '../../../shared/ui/icons';
import { IonImageWithFallback } from '../../UI/IonImageWithFallback/IonImageWithFallback';
import s from './DishItem.module.scss';
import { useEffect, useState } from 'react';

type DishItemProps = DishType & {
  isFavorite?: boolean;
  onToggleFavorite?: (dishId: string) => boolean | Promise<boolean>;
};

export const DishItem = ({
  id,
  name,
  img,
  imageVariants,
  imgClass,
  time,
  rate,
  isFavorite,
  onToggleFavorite,
  ...props
}: DishItemProps) => {
  const { openDish } = useNavigateDish();
  const [isFavoriteAnimating, setIsFavoriteAnimating] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    if (!isFavoriteAnimating) {
      return;
    }

    const timeoutId = window.setTimeout(
      () => setIsFavoriteAnimating(false),
      520,
    );
    return () => window.clearTimeout(timeoutId);
  }, [isFavoriteAnimating]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openDish(id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDish(id);
        }
      }}
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      className={`${s['list__item']} ${isPressed ? s['list__item--pressed'] : ''}`}
      {...props}
    >
      <button
        type="button"
        className={[
          s['favorite-btn'],
          isFavorite ? s['favorite-btn--active'] : '',
          isFavoriteAnimating ? s['favorite-btn--animate'] : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={async (event) => {
          event.stopPropagation();
          const didToggle = await onToggleFavorite?.(id);

          if (didToggle) {
            setIsFavoriteAnimating(true);
          }
        }}
        onPointerDown={(event) => event.stopPropagation()}
        aria-label={i18n.routeLovely}
      >
        <span className={s['favorite-btn__heart']}>
          {isFavorite ? '♥' : '♡'}
        </span>
        <span className={s['favorite-btn__burst']} aria-hidden="true" />
      </button>

      <div className={s['list-container']}>
        <div className={s['list-content']}>
          <div className={`${s['list__img']}`}>
            <IonImageWithFallback
              className={s['list__image']}
              src={imageVariants?.small ?? img}
              alt={name}
              fallbackText="No photo"
            />
          </div>
          <div className={s['list-content__title']}>
            <div className={s['list__title']}>{name}</div>

            <div className={s['list-rate']}>
              <div className={s['circle-rate']}></div>
              <div
                className={s['list__title__rate']}
              >{`${time} ${i18n.minute}`}</div>
            </div>

            <div className={s['list-star__rate']}>
              <StarIcon
                className={`${s['star']} ${rate > 4 ? s['best'] : ''}`}
              />
              <div className={s['list__title__rate']}>{rate}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
