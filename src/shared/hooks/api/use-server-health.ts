import { useEffect, useRef, useState } from 'react';
import { buildApiUrl } from './api-url';

const HEALTH_PATHS = ['/api/health', '/health'];
const REQUEST_TIMEOUT_MS = 4000;
const POLL_INTERVAL_MS = 30000;

async function checkServerHealth(signal?: AbortSignal) {
  for (const path of HEALTH_PATHS) {
    try {
      const response = await fetch(buildApiUrl(path), {
        method: 'GET',
        signal,
        cache: 'no-store',
      });

      if (response.ok) {
        return;
      }
    } catch {
      // Try next endpoint variant.
    }
  }

  throw new Error('Health check failed');
}

export function useServerHealth() {
  const [isServerReachable, setIsServerReachable] = useState(true);
  const previousReachable = useRef<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const runHealthCheck = async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS,
      );

      try {
        await checkServerHealth(controller.signal);
        if (isMounted) {
          setIsServerReachable(true);
        }
      } catch {
        if (isMounted) {
          setIsServerReachable(false);
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    const handleOnline = () => {
      void runHealthCheck();
    };

    void runHealthCheck();
    const intervalId = window.setInterval(() => {
      void runHealthCheck();
    }, POLL_INTERVAL_MS);
    window.addEventListener('online', handleOnline);

    return () => {
      isMounted = false;
      if (intervalId) {
        window.clearInterval(intervalId);
      }
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const shouldShowConnectionToast =
    !isServerReachable && previousReachable.current;
  previousReachable.current = isServerReachable;

  return {
    isServerReachable,
    shouldShowConnectionToast,
  };
}
