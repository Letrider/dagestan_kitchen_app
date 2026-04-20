import s from "@/pages/Dish.module.scss";
import { i18n } from "@/shared/i18n/i18n";
import { DishType } from "@/shared/types";

type DishOrderGuideProps = {
	dish: DishType;
};

export const DishOrderGuide = ({ dish }: DishOrderGuideProps) => {
	const categoryHint = dish.categories.slice(0, 2).join(", ");

	return (
		<section className={s.orderGuide}>
			<div>
				<span>{i18n.orderGuideBadge}</span>
				<h2>{i18n.orderGuideTitle}</h2>
			</div>
			<p>{i18n.orderGuideText.replace("{dish}", dish.name)}</p>
			<div className={s.orderPhrase}>
				<strong>{i18n.orderGuidePhraseLabel}</strong>
				<q>{i18n.orderGuidePhrase.replace("{dish}", dish.name)}</q>
			</div>
			{categoryHint && (
				<p className={s.orderHint}>
					{i18n.orderGuideHint.replace("{categories}", categoryHint)}
				</p>
			)}
		</section>
	);
};
