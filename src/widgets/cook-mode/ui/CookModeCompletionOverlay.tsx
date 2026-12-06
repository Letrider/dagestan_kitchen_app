import { StarIcon } from '../../../shared/ui/icons';
import { i18n } from '../../../shared/i18n/i18n';
import { ReactionType } from '../../../shared/types';
import s from './CookModeContent.module.scss';

type CookModeCompletionOverlayProps = {
  selectedRating?: ReactionType;
  onSelectRating: (rating: ReactionType) => void;
  onClose: () => void;
};

const ratings: ReactionType[] = [1, 2, 3, 4, 5];

export const CookModeCompletionOverlay = ({
  selectedRating,
  onSelectRating,
  onClose,
}: CookModeCompletionOverlayProps) => (
  <div className={s.completionOverlay}>
    <section className={s.completionCard} role="dialog" aria-modal="true">
      <div className={s.completionBadge}>{i18n.timerDone}</div>
      <h2>{i18n.cookModeCompletionTitle}</h2>
      <p>{i18n.cookModeCompletionText}</p>

      <div className={s.completionRating}>
        <strong>{i18n.cookModeCompletionRateTitle}</strong>
        <span>
          {selectedRating
            ? i18n.cookModeCompletionRateThanks
            : i18n.cookModeCompletionRateHint}
        </span>
        <div className={s.completionStars}>
          {ratings.map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onSelectRating(rating)}
              aria-label={`${i18n.rateDishAria} ${rating}`}
            >
              <StarIcon
                style={{
                  color:
                    selectedRating && rating <= selectedRating
                      ? '#FF734A'
                      : '#BCBCBC',
                }}
                className={s.completionStarIcon}
              />
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={s.completionDoneButton}
        onClick={onClose}
      >
        {i18n.cookModeCompletionDone}
      </button>
    </section>
  </div>
);
