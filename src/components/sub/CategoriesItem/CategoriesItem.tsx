import s from './CategoriesItem.module.scss';
import { localizeCategoryLabel } from "../../../shared/utils/dish-localization";

interface CategoriesItemProps {
	title: string;
}

export const CategoriesItem = ({ title }: CategoriesItemProps) => {
	return (
		<div className={s['container']}>
			{localizeCategoryLabel(title)}
		</div>
	);
};
