import { IonModal } from "@ionic/react";
import { useDishModal } from "../../../shared/hooks/use-dish-modal";
import { DishDetailsContent } from "../dishDetails/DishDetailsContent";
import s from "./DishModal.module.scss";

export const DishModalHost = () => {
	const { activeDishId, isOpen, closeDishModal, resetDishModal } = useDishModal();

	return (
		<IonModal
			isOpen={isOpen && Boolean(activeDishId)}
			onDidDismiss={resetDishModal}
			canDismiss={true}
			className={s.modal}
		>
			{activeDishId ? (
				<DishDetailsContent
					dishId={activeDishId}
					onClose={closeDishModal}
					className={s.content}
					variant="sheet"
				/>
			) : null}
		</IonModal>
	);
};