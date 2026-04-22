import s from "@/pages/Dish.module.scss";
import { CircleButton } from "../../UI/CircleButton/CircleButton";
import { CloseIcon } from "../../icons/CloseIcon/CloseIcon";

type DishDetailsSkeletonProps = {
	onClose?: () => void;
	isSheet?: boolean;
};

export const DishDetailsSkeleton = ({
	onClose,
	isSheet = false,
}: DishDetailsSkeletonProps) => {
	return (
		<>
			{!isSheet && (
				<header className={s.dishHeader}>
					<CircleButton size="sm" onClick={onClose}>
						<CloseIcon width={16} height={16} />
					</CircleButton>
				</header>
			)}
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
