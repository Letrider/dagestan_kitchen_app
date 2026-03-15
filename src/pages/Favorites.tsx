import { IonContent, IonPage } from '@ionic/react';
import { useMemo } from 'react';
import { DishItem, Header } from '../components/main';
import { productsByLang } from '../shared/data/products';
import { useDishEngagement } from '../shared/hooks/use-dish-engagement';
import { useI18nLanguage } from '../shared/hooks/use-i18n-language';
import { useNavigateDish } from '../shared/hooks/use-navigate-dish';
import { i18n } from '../shared/i18n/i18n';
import s from './Favorites.module.scss';

export const Favorites = () => {
	const lang = useI18nLanguage();
	const dishes = productsByLang[lang];
	const { goBack } = useNavigateDish();
	const { favoriteIds, isFavorite, toggleFavorite } = useDishEngagement(
		dishes.map((dish) => dish.id),
	);

	const favoriteDishes = useMemo(
		() => dishes.filter((dish) => favoriteIds.has(dish.id)),
		[dishes, favoriteIds],
	);

	return (
		<IonPage data-route="/favorites">
			<Header currentState="dish" title={i18n.routeLovely} onExit={goBack} />
			<IonContent fullscreen scrollY>
				<div className={s['body']}>
					<div className={s['titleWrap']}>
						<h1>{i18n.favoritesTitle}</h1>
						<p>{i18n.favoritesSubtitle}</p>
					</div>

					<div className={s['items']}>
						{favoriteDishes.length ? (
							favoriteDishes.map((dish) => (
								<DishItem
									key={dish.id}
									{...dish}
									isFavorite={isFavorite(dish.id)}
									onToggleFavorite={toggleFavorite}
								/>
							))
						) : (
							<div className={s['emptyState']}>
								<div className={s['emptyTitle']}>{i18n.favoritesEmpty}</div>
								<div className={s['emptySubtitle']}>{i18n.favoritesEmptySubtitle}</div>
							</div>
						)}
					</div>
				</div>
			</IonContent>
		</IonPage>
	);
};
