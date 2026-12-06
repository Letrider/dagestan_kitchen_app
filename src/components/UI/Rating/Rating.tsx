// components/UI/Rating/Rating.tsx
import React from 'react';
import { StarIcon } from '../../../shared/ui/icons';
import s from './Rating.module.scss';

interface RatingProps {
  stars: number; // from 0 to 5
  votes: number;
}

export const Rating: React.FC<RatingProps> = ({ stars, votes }) => {
  const filledStars = Math.min(Math.max(Math.round(stars), 0), 5);

  return (
    <div className={s['ratingContainer']}>
      <div className={s['stars']}>
        {[...Array(5)].map((_, i) => (
          <StarIcon
            key={i}
            className={s['star']}
            style={{ opacity: i < filledStars ? 1 : 0.3 }}
          />
        ))}
      </div>
      <div className={s['ratesText']}>
        {votes} голос{votes === 1 ? '' : 'ов'}
      </div>
    </div>
  );
};
