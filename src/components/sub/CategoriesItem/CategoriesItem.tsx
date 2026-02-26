import s from './CategoriesItem.module.scss';

interface CategoriesItemProps {
	title: string;
}

export const CategoriesItem = ({ title }: CategoriesItemProps) => {
	return (
		<div className={s['container']}>
			{title}
		</div>
	);
};
