import { useEffect } from 'react';

type WakeLockSentinel = {
  release: () => Promise<void>;
};

type WakeLockNavigator = Navigator & {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinel>;
  };
};

export const useCookModeWakeLock = () => {
  useEffect(() => {
    let wakeLock: WakeLockSentinel | null = null;
    let isDisposed = false;

    const requestWakeLock = async () => {
      try {
        const nextWakeLock = await (
          navigator as WakeLockNavigator
        ).wakeLock?.request('screen');

        if (isDisposed) {
          await nextWakeLock?.release();
          return;
        }

        wakeLock = nextWakeLock ?? null;
      } catch {
        wakeLock = null;
      }
    };

    void requestWakeLock();

    return () => {
      isDisposed = true;
      void wakeLock?.release();
    };
  }, []);
};
