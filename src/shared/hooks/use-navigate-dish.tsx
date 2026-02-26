import { useHistory } from 'react-router';

export const useNavigateDish = () => {
	const history = useHistory();

	const openDish = (dishId: string) => {
		history.push(`/dish/${dishId}`);
	};

	const goBack = () => {
		history.push(`/home`);
	};

	return { openDish, goBack };
};
