import { IonText } from "@ionic/react";
import s from './CategoriesInfo.module.scss';
import { CategoriesItem } from "../CategoriesItem/CategoriesItem";
import { i18n } from "../../../shared/i18n/i18n";

interface CategoriesInfoProps {
	categories: string[];
}

export const CategoriesInfo = ({ categories }: CategoriesInfoProps) => {
	return (
		<div className={s['container']}>
			<div className={s['textContainer']}>
				<IonText className={s['text']}>{i18n.categories}</IonText>
				<div className={s['line']} />
			</div>

			<div className={s['categories']}>
				{categories.map((category, key) => <CategoriesItem key={key + '_' + category} title={category} />)}
			</div>

			<div>

			</div>
		</div>
	);
};
