import { useIonRouter } from '@ionic/react';
import { useDishModal } from './use-dish-modal';

export const useNavigateDish = () => {
	const router = useIonRouter();
	const { isOpen, openDishModal, closeDishModal } = useDishModal();

	const openDish = (dishId: string) => {
		openDishModal(dishId);
	};

	const goBack = (fallbackRoute = '/home', forceFallback = false) => {
		if (isOpen) {
			closeDishModal();
			return;
		}

		if (forceFallback) {
			router.push(fallbackRoute, 'back', 'replace');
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
