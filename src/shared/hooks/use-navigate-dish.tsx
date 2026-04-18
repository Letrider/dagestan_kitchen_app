import { useIonRouter } from '@ionic/react';
import { useDishModal } from './use-dish-modal';

export const useNavigateDish = () => {
	const router = useIonRouter();
	const { isOpen, openDishModal, closeDishModal } = useDishModal();

	const openDish = (dishId: string) => {
		openDishModal(dishId);
	};

	const goBack = () => {
		if (isOpen) {
			closeDishModal();
			return;
		}

		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push('/home', 'back', 'replace');
	};

	return { openDish, goBack };
};
