import { useDishModal } from "../../../shared/hooks/use-dish-modal";
import { DishDetailsContent } from "../dishDetails/DishDetailsContent";
import s from "./DishModal.module.scss";

export const DishModalHost = () => {
	const { activeDishId, isOpen, closeDishModal, resetDishModal } = useDishModal();

	return activeDishId ? (
		<DishDetailsContent
			dishId={activeDishId}
			isOpen={isOpen}
			onClose={closeDishModal}
			onDidDismiss={resetDishModal}
			className={`${s.modal} ${s.content}`}
			variant="sheet"
		/>
	) : null;
};
