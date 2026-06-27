import { useIonRouter } from "@ionic/react";
import { useLocation } from "react-router-dom";

export const useDishRecipeNavigation = () => {
	const router = useIonRouter();
	const location = useLocation();

	const openAuthPage = (path: '/login' | '/register') => {
		router.push(path, 'forward');
	};

	const openCookMode = (dishId: string) => {
		const isExternalEntry = new URLSearchParams(location.search).get("entry") === "deeplink";
		const query = new URLSearchParams();

		if (isExternalEntry) {
			query.set("entry", "deeplink");
		} else {
			query.set("returnTo", `${location.pathname}${location.search}`);
		}

		router.push(
			`/dish/${encodeURIComponent(dishId)}/cook?${query.toString()}`,
			'forward',
		);
	};

	return {
		openAuthPage,
		openCookMode,
	};
};
