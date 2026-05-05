import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { DishItem } from "../components/main/dishItem/DishItem";
import { injectMonetizationCard, MonetizationCard, useMonetizationPlacement } from "../features/monetization";
import { Header } from "../components/main/header/Header";
import { APP_ROUTES } from "../shared/constants/routes";
import { useDishes } from "../shared/hooks/api/use-dishes";
import { useDishEngagement } from "../shared/hooks/use-dish-engagement";
import { i18n } from "../shared/i18n/i18n";
import { DishFilters } from "../shared/types";
import { AuthRequiredModal } from "../shared/ui/AuthRequiredModal";
import s from "./DishList.module.scss";

const buildFiltersFromQuery = (search: string): DishFilters => {
	const params = new URLSearchParams(search);

	const maxTimeRaw = params.get("maxTime");
	const minRateRaw = params.get("minRate");

	const maxTime = maxTimeRaw ? Number(maxTimeRaw) : undefined;
	const minRate = minRateRaw ? Number(minRateRaw) : undefined;

	return {
		maxTime: Number.isFinite(maxTime) ? maxTime : undefined,
		minRate: Number.isFinite(minRate) ? minRate : undefined,
		mustTry: params.get("mustTry") === "true",
		vegetarianOnly: params.get("vegetarianOnly") === "true",
		halalOnly: params.get("halalOnly") === "true",
	};
};

export const FilteredDishes: React.FC = () => {
	const router = useIonRouter();
	const { search } = useLocation();

	const filters = useMemo(() => buildFiltersFromQuery(search), [search]);
	const { dishes } = useDishes(filters);
	const { isFavorite, toggleFavorite, isAuthRequiredOpen, closeAuthRequired } = useDishEngagement(dishes.map((dish) => dish.id));

	const activeFilterLabels = useMemo(() => {
		const labels: string[] = [];

		if (typeof filters.maxTime === "number") {
			labels.push(`<= ${filters.maxTime} ${i18n.minute}`);
		}

		if (typeof filters.minRate === "number") {
			labels.push(`${filters.minRate}+`);
		}

		if (filters.mustTry) {
			labels.push(i18n.filterMustTry);
		}

		if (filters.vegetarianOnly) {
			labels.push(i18n.filterVegetarian);
		}

		if (filters.halalOnly) {
			labels.push(i18n.filterHalal);
		}

		return labels;
	}, [filters.halalOnly, filters.maxTime, filters.minRate, filters.mustTry, filters.vegetarianOnly]);

	const averageRate = dishes.length
		? (dishes.reduce((sum, dish) => sum + dish.rate, 0) / dishes.length).toFixed(1)
		: "0.0";
	const filteredPromoCard = useMonetizationPlacement("filtered_feed");
	const monetizedDishes = useMemo(
		() => injectMonetizationCard(dishes, filteredPromoCard, 2),
		[dishes, filteredPromoCard],
	);

	return (
		<IonPage data-route="/dish-list/filtered">
			<Header
				title={i18n.searchResults}
				currentState="dish"
				onExit={() => router.push(APP_ROUTES.filters, "back", "replace")}
			/>
			<IonContent fullscreen scrollY={true}>
				<div className={s["dish-list"]}>
					<div className={s["hero"]}>
						<div className={s["hero-content"]}>
							<div className={s["hero-chip"]}>{i18n.routeFilters}</div>
							<h1>{i18n.searchResults}</h1>
							<p>{activeFilterLabels.join(" • ") || i18n.filterAny}</p>
							<div className={s["hero-stats"]}>
								<div className={s["hero-stat"]}>
									<strong>{dishes.length}</strong>
									<span>{i18n.categoryDishesCount}</span>
								</div>
								<div className={s["hero-stat"]}>
									<strong>{averageRate}</strong>
									<span>{i18n.categoryAverageRate}</span>
								</div>
							</div>
						</div>
						<div className={s["hero-image-wrap"]}>
							<img className={s["hero-image"]} src="/images/food/traditional-full.png" alt={i18n.searchResults} />
						</div>
					</div>

					<div className={s["section-header"]}>
						<h2>{i18n.list}</h2>
					</div>

					<div className={s["dish-list-items"]}>
						{dishes.length > 0 ? (
							monetizedDishes.map((entry) =>
								entry.type === "promo" ? (
									<MonetizationCard key={entry.card.id} card={entry.card} />
								) : (
									<DishItem
										key={entry.item.id}
										{...entry.item}
										isFavorite={isFavorite(entry.item.id)}
										onToggleFavorite={toggleFavorite}
									/>
								),
							)
						) : (
							<div className={s["empty-state"]}>
								<div className={s["empty-title"]}>{i18n.noResults}</div>
								<div className={s["empty-subtitle"]}>{i18n.searchNoFilteredResults}</div>
							</div>
						)}
					</div>
					<AuthRequiredModal isOpen={isAuthRequiredOpen} onClose={closeAuthRequired} />
				</div>
			</IonContent>
		</IonPage>
	);
};
