import { useIonRouter } from "@ionic/react";
import { useDishModal } from "../../../../shared/hooks/use-dish-modal";

export const useDishRecipeNavigation = () => {
	const router = useIonRouter();
	const { closeDishModal } = useDishModal();

	const openAuthPage = (path: '/login' | '/register') => {
		closeDishModal();
		router.push(path, 'forward');
	};

	const openCookMode = (dishId: string) => {
		closeDishModal();
		router.push(`/dish/${encodeURIComponent(dishId)}/cook`, 'forward');
	};

	return {
		openAuthPage,
		openCookMode,
	};
};
