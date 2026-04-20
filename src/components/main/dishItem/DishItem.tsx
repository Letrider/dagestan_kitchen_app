import { useNavigateDish } from "../../../shared/hooks/use-navigate-dish";
import { i18n } from "../../../shared/i18n/i18n";
import { DishType } from "../../../shared/types";
import { StarIcon } from "../../icons/StarIcon/StarIcon";
import { IonImageWithFallback } from "../../UI/IonImageWithFallback/IonImageWithFallback";
import s from './DishItem.module.scss';
import { useEffect, useState } from "react";

type DishItemProps = DishType & {
  isFavorite?: boolean;
  onToggleFavorite?: (dishId: string) => boolean | Promise<boolean>;
};

export const DishItem = ({
  id,
  name,
  img,
  imgClass,
  time,
  rate,
  isFavorite,
  onToggleFavorite,
  ...props
}: DishItemProps) => {
  const { openDish } = useNavigateDish();
  const [isFavoriteAnimating, setIsFavoriteAnimating] = useState(false);

  useEffect(() => {
    if (!isFavoriteAnimating) {
      return;
    }

    const timeoutId = window.setTimeout(() => setIsFavoriteAnimating(false), 520);
    return () => window.clearTimeout(timeoutId);
  }, [isFavoriteAnimating]);

  return (
    <div onClick={() => openDish(id)} className={s['list__item']} {...props}>
      <button
        type="button"
        className={[
          s['favorite-btn'],
          isFavorite ? s['favorite-btn--active'] : '',
          isFavoriteAnimating ? s['favorite-btn--animate'] : '',
        ].filter(Boolean).join(' ')}
        onClick={async (event) => {
          event.stopPropagation();
          const didToggle = await onToggleFavorite?.(id);

          if (didToggle) {
            setIsFavoriteAnimating(true);
          }
        }}
        aria-label={i18n.routeLovely}
      >
        <span className={s['favorite-btn__heart']}>{isFavorite ? '♥' : '♡'}</span>
        <span className={s['favorite-btn__burst']} aria-hidden="true" />
      </button>

      <div className={s['list-container']}>
        <div className={s['list-content']}>
          <div className={`${s['list__img']}`}>
            <IonImageWithFallback
              className={s['list__image']}
              src={img}
              alt={name}
              fallbackText="No photo"
            />
          </div>
          <div className={s['list-content__title']}>
            <div className={s['list__title']}>{name}</div>

            <div className={s['list-rate']}>
              <div className={s['circle-rate']}></div>
              <div className={s['list__title__rate']}>{`${time} ${i18n.minute}`}</div>
            </div>

            <div className={s['list-star__rate']}>
              <StarIcon className={`${s['star']} ${rate > 4 ? s['best'] : ''}`} />
              <div className={s['list__title__rate']}>{rate}</div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
