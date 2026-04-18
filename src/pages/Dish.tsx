import { IonPage } from "@ionic/react";
import { useParams } from "react-router";
import { DishDetailsContent } from "../components/main/dishDetails/DishDetailsContent";
import { useNavigateDish } from "../shared/hooks/use-navigate-dish";

interface DishParams {
	dishId: string;
}

export const Dish = () => {
	const { dishId } = useParams<DishParams>();
	const { goBack } = useNavigateDish();

	return (
		<IonPage data-route={`/dish/${dishId}`}>
			<DishDetailsContent dishId={dishId} onClose={goBack} />
		</IonPage>
	);
};
