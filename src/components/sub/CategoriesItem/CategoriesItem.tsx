import s from './CategoriesItem.module.scss';
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { localizeCategoryLabel } from "../../../shared/utils/dish-localization";

interface CategoriesItemProps {
	title: string;
}

export const CategoriesItem = ({ title }: CategoriesItemProps) => {
	useI18nLanguage();

	return (
		<div className={s['container']}>
			{localizeCategoryLabel(title)}
		</div>
	);
};
