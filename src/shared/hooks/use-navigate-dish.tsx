import { useIonRouter } from '@ionic/react';

export const useNavigateDish = () => {
	const router = useIonRouter();

	const openDish = (dishId: string) => {
		router.push(`/dish/${encodeURIComponent(dishId)}`, 'forward');
	};

	const goBack = (fallbackRoute = '/home', forceFallback = false) => {
		if (forceFallback) {
			router.push(fallbackRoute, 'root', 'replace');
			return;
		}

		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push(fallbackRoute, 'back', 'replace');
	};

	return { openDish, goBack };
};
