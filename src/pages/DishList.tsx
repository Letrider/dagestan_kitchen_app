import { IonContent, IonPage } from "@ionic/react";
import { useParams } from "react-router";
import { DishItem } from "../components/main/dishItem/DishItem";
import { Header } from "../components/main/header/Header";
import { useDishesByCategory } from "../shared/hooks/api/use-dishes-by-category";
import { useDishEngagement } from "../shared/hooks/use-dish-engagement";
import { useNavigateDish } from "../shared/hooks/use-navigate-dish";
import { categoryTitleMap, i18n } from "../shared/i18n/i18n";
import s from './DishList.module.scss';

interface DishListProps {
	category: string;
}

export const DishList: React.FC<DishListProps> = () => {
	const { category } = useParams<{ category: string; }>();
	const { dishes } = useDishesByCategory(category, false);
	const { goBack } = useNavigateDish();
	const { isFavorite, toggleFavorite } = useDishEngagement(dishes.map((dish) => dish.id));
	const categoryTitle = categoryTitleMap[category]?.() ?? category;

	const categoryDescriptions: Record<string, string> = {
		Chudu: i18n.categoryDescChudu,
		Traditional: i18n.categoryDescTraditional,
		Curze: i18n.categoryDescCurze,
		Kebab: i18n.categoryDescKebab,
	};

	const categoryImages: Record<string, string> = {
		Chudu: "/images/food/chudu-full.png",
		Traditional: "/images/food/traditional-full.png",
		Curze: "/images/food/curze-full.png",
		Kebab: "/images/food/kebab-full.png",
	};

	const averageRate = dishes.length
		? (dishes.reduce((sum, dish) => sum + dish.rate, 0) / dishes.length).toFixed(1)
		: "0.0";

	return (
		<IonPage data-route={`/dish-list/${category}`}>
			<Header
				title={categoryTitle}
				currentState="dish"
				onExit={goBack}
			/>
			<IonContent fullscreen scrollY={true}>
				<div className={s['dish-list']}>
					<div className={s['hero']}>
						<div className={s['hero-content']}>
							<div className={s['hero-chip']}>{i18n.categories}</div>
							<h1>{categoryTitle}</h1>
							<p>{categoryDescriptions[category] ?? i18n.categoryDescDefault}</p>
							<div className={s['hero-stats']}>
								<div className={s['hero-stat']}>
									<strong>{dishes.length}</strong>
									<span>{i18n.categoryDishesCount}</span>
								</div>
								<div className={s['hero-stat']}>
									<strong>{averageRate}</strong>
									<span>{i18n.categoryAverageRate}</span>
								</div>
							</div>
						</div>
						<div className={s['hero-image-wrap']}>
							<img className={s['hero-image']} src={categoryImages[category] ?? "/images/food/chudu-full.png"} alt={categoryTitle} />
						</div>
					</div>

					<div className={s['section-header']}>
						<h2>{i18n.list}</h2>
					</div>

					<div className={s['dish-list-items']}>
						{dishes.length > 0 ? (
							dishes.map((dish) => (
								<DishItem
									key={dish.id}
									{...dish}
									isFavorite={isFavorite(dish.id)}
									onToggleFavorite={toggleFavorite}
								/>
							))
						) : (
							<div className={s['empty-state']}>
								<div className={s['empty-title']}>{i18n.noResults}</div>
								<div className={s['empty-subtitle']}>{i18n.categoryEmptySubtitle}</div>
							</div>
						)}
					</div>
				</div>
			</IonContent>
		</IonPage>
	);
};