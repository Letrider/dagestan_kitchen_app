import { useIonRouter } from '@ionic/react';
import { useCallback } from 'react';

/**
 * The only navigation API for application screens.
 *
 * Ionic keeps its own view stack, so mixing it with React Router's history
 * methods creates duplicate entries and competing transition lifecycles.
 */
export const useAppNavigation = () => {
  const router = useIonRouter();

  const open = useCallback(
    (path: string, replace = false) => {
      router.push(path, 'forward', replace ? 'replace' : 'push');
    },
    [router],
  );

  const reset = useCallback(
    (path: string) => {
      router.push(path, 'root', 'replace');
    },
    [router],
  );

  const back = useCallback(
    (fallback = '/home') => {
      if (router.canGoBack()) {
        router.goBack();
        return;
      }

      reset(fallback);
    },
    [reset, router],
  );

  return { open, back, reset, canGoBack: router.canGoBack };
};
