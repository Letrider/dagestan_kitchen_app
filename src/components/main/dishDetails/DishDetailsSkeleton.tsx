import s from '@/pages/Dish.module.scss';
import { i18n } from '@/shared/i18n/i18n';
import { IconButton } from '@/shared/ui/IconButton';
import { CloseIcon } from '@/shared/ui/icons';

type DishDetailsSkeletonProps = {
  onClose?: () => void;
};

export const DishDetailsSkeleton = ({ onClose }: DishDetailsSkeletonProps) => {
  return (
    <>
      <header className={s.dishHeader}>
        <IconButton
          size="sm"
          label={i18n.actionClose}
          icon={<CloseIcon size={16} />}
          onClick={onClose}
        />
      </header>
      <div className={s.body}>
        <div className={s.skeletonChips}>
          <div className={`${s.skeletonBlock} ${s.skeletonChip}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonChipWide}`} />
        </div>
        <div className={`${s.skeletonBlock} ${s.skeletonHero}`} />
        <div className={s.skeletonTabs}>
          <div className={`${s.skeletonBlock} ${s.skeletonTab}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonTab}`} />
        </div>
        <section className={s.skeletonGuide}>
          <div className={`${s.skeletonBlock} ${s.skeletonBadge}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonTitle}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonText}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonTextShort}`} />
        </section>
        <section className={s.skeletonRecipe}>
          <div className={`${s.skeletonBlock} ${s.skeletonSectionTitle}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonRow}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonRow}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonRowShort}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonSectionTitle}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonStep}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonStep}`} />
          <div className={`${s.skeletonBlock} ${s.skeletonStepShort}`} />
        </section>
      </div>
    </>
  );
};
