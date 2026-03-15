import { IonContent, IonPage } from "@ionic/react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useParams } from "react-router";
import { CircleButton } from "../components/UI/CircleButton/CircleButton";
import { CloseIcon } from "../components/icons/CloseIcon/CloseIcon";
import { MapView } from "../components/main";
import { CategoriesInfo } from "../components/sub/CategoriesInfo/CategoriesInfo";
import { DishImageWithArrows } from "../components/sub/DishImageWithArrows/DishImageWithArrows";
import { dishArrowsConfig } from "../components/sub/DishImageWithArrows/utils/dishArrowsConfig";
import { DishRecipe } from "../components/sub/DishRecipe/DishRecipe";
import { DishTabs } from "../components/sub/DishTabs/DishTabs";
import { productsByLang } from "../shared/data/products";
import { useI18nLanguage } from "../shared/hooks/use-i18n-language";
import { useNavigateDish } from "../shared/hooks/use-navigate-dish";
import { useNearData } from "../shared/hooks/use-near-data";
import { i18n } from "../shared/i18n/i18n";
import s from "./Dish.module.scss";

interface DishParams {
	dishId: string;
}

export const Dish = () => {
	const { dishId } = useParams<DishParams>();
	const [tab, setTab] = useState<"near" | "recipe">("recipe");
	const { goBack } = useNavigateDish();

	const lang = useI18nLanguage();
	const productList = productsByLang[lang];
	const dish = productList.find((d) => d.id === dishId)!;

	const { nearData, restaurantCoords, userCoords, loading, nearbyPlaces } = useNearData({
		dishSize: String(dish.size ?? "—"),
		persons: String(dish.persons ?? "—"),
		dishId: dish.id,
	});

	return (
		<IonPage data-route={`/dish/${dishId}`}>
			<IonContent fullscreen scrollY={true}>
				<header className={s['dishHeader']}>
					<CircleButton onClick={goBack}>
						<CloseIcon />
					</CircleButton>
				</header>
				<div className={s.body}>
					<CategoriesInfo categories={dish.categories} />
					<DishImageWithArrows
						dish={dish.id as keyof typeof dishArrowsConfig}
						nearData={loading ? [] : nearData}
						tab={tab}
						img={dish.img}
					/>
					<DishTabs tab={tab} setTab={setTab} />
					{tab === "recipe" && <DishRecipe dish={dish} />}
					<AnimatePresence mode="wait">
						{tab === "near" && (
							<motion.div
								key="near-panel"
								className={s['nearPanel']}
								initial={{ opacity: 0, y: 14 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -8 }}
								transition={{ duration: 0.28 }}
							>
								<motion.div
									initial={{ opacity: 0, scale: 0.98 }}
									animate={{ opacity: 1, scale: 1 }}
									transition={{ duration: 0.24 }}
								>
									<MapView
										className={s['map']}
										userCoords={userCoords}
										restaurantCoords={restaurantCoords}
										nearbyPlaces={nearbyPlaces}
									/>
								</motion.div>

								<motion.div className={s['nearPlaces']} layout>
									<AnimatePresence initial={false}>
										{nearbyPlaces.map((place, index) => (
											<motion.div
												key={place.id}
												className={s['nearPlaceCard']}
												layout
												initial={{ opacity: 0, y: 10 }}
												animate={{ opacity: 1, y: 0 }}
												exit={{ opacity: 0, y: -6 }}
												transition={{ duration: 0.22, delay: index * 0.04 }}
											>
												<div className={s['nearPlaceTop']}>
													<h2>{place.name}</h2>
													<span>{place.distanceKm.toFixed(1)} {i18n.distanceKm}</span>
												</div>
												<p>{place.address}</p>
												<div className={s['nearPlaceMeta']}>
													<span>{place.hours}</span>
													<span>{i18n.avgCheckLabel}: {place.avgCheck}₽</span>
													<span>{i18n.nearTaxi}: {place.taxiMinutes} {i18n.minute}, {i18n.priceLabel}: {place.taxiPrice}₽</span>
												</div>
											</motion.div>
										))}
									</AnimatePresence>
									{nearbyPlaces.length === 0 && (
										<motion.p
											className={s['nearEmpty']}
											initial={{ opacity: 0 }}
											animate={{ opacity: 1 }}
										>
											{i18n.nearPlacesNotFound}
										</motion.p>
									)}
								</motion.div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			</IonContent>
		</IonPage>
	);
};
