import { useLocation } from 'react-router-dom';
import { useAppNavigation } from '../../../../shared/hooks/use-app-navigation';

export const useDishRecipeNavigation = () => {
  const { open } = useAppNavigation();
  const location = useLocation();

  const openAuthPage = (path: '/login' | '/register') => {
    open(path);
  };

  const openCookMode = (dishId: string) => {
    const isExternalEntry =
      new URLSearchParams(location.search).get('entry') === 'deeplink';
    const query = new URLSearchParams();

    if (isExternalEntry) {
      query.set('entry', 'deeplink');
    } else {
      query.set('returnTo', `${location.pathname}${location.search}`);
    }

    open(`/dish/${encodeURIComponent(dishId)}/cook?${query.toString()}`);
  };

  return {
    openAuthPage,
    openCookMode,
  };
};
