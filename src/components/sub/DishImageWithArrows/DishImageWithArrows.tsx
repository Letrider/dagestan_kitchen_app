import { AnimatePresence, motion } from 'framer-motion';
import { DishImageVariants, DishMedia } from '../../../shared/types';
import { Arrows } from '../arrows';
import s from './DishImageWithArrows.module.scss';

interface NearDataItem {
  title: string;
  value: string;
  note: string;
}

interface Props {
  tab: 'recipe' | 'near';
  media?: DishMedia;
  imageSrc?: string;
  imageVariants?: DishImageVariants;
  nearData?: NearDataItem[];
}

export const DishImageWithArrows = ({
  tab,
  media,
  imageSrc,
  imageVariants,
  nearData = [],
}: Props) => {
  const arrows = media?.arrows ?? [];
  const image = media?.image ?? imageSrc ?? '';

  return (
    <div className={s.imageContainer}>
      <img
        className={`${s.dishImage} ${tab === 'near' ? s.near : ''}`}
        src={image}
        srcSet={
          imageVariants
            ? `${imageVariants.medium} 1x, ${imageVariants.large} 2x`
            : undefined
        }
        alt="Dish"
      />

      <AnimatePresence mode="sync">
        {tab === 'near' && nearData.length > 0 && (
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className={s.nearTextContainer}
          >
            {nearData.map((item, i) => (
              <div key={i} className={s.textContainer}>
                <p>{item.title}</p>
                <h1>{item.value}</h1>
                <p>{item.note}</p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="sync">
        {tab === 'recipe' &&
          arrows.map((arrow, i) => {
            const ArrowComponent =
              Arrows[arrow.arrowComponent as keyof typeof Arrows];
            const arrowClassName = s[arrow.className] ?? s.arrowFallback;
            const labelPosition =
              arrow.labelPosition ?? (i % 2 === 0 ? 'after' : 'before');

            if (!ArrowComponent) {
              return null;
            }

            return (
              <motion.div
                key={arrow.id}
                className={`${s.arrowBase} ${arrowClassName}`}
                aria-label={arrow.label}
                initial={arrow.animation.initial}
                animate={arrow.animation.animate}
                exit={arrow.animation.exit}
                transition={{
                  duration: arrow.animation.duration,
                  ease: 'easeInOut',
                }}
              >
                {labelPosition === 'before' && <h1>{arrow.label}</h1>}
                <ArrowComponent />
                {labelPosition === 'after' && <h1>{arrow.label}</h1>}
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
};
