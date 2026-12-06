import s from './DishItemSkeleton.module.scss';

export const DishItemSkeleton = () => {
  return (
    <div className={s.item} aria-hidden="true">
      <div className={s.favoriteGhost} />
      <div className={s.content}>
        <div className={s.image} />
        <div className={s.text}>
          <div className={`${s.line} ${s.title}`} />
          <div className={`${s.line} ${s.meta}`} />
          <div className={`${s.line} ${s.rating}`} />
        </div>
      </div>
    </div>
  );
};
