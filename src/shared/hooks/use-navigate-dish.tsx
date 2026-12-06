import { useAppNavigation } from './use-app-navigation';

export const useNavigateDish = () => {
  const { open, back, reset } = useAppNavigation();

  const openDish = (dishId: string) => {
    open(`/dish/${encodeURIComponent(dishId)}`);
  };

  const goBack = (fallbackRoute = '/home', forceFallback = false) => {
    if (forceFallback) {
      reset(fallbackRoute);
      return;
    }

    back(fallbackRoute);
  };

  return { openDish, goBack };
};
