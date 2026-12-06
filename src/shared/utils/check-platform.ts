import { Capacitor } from '@capacitor/core';

export const runMobileCode = (fn: () => void) => {
  if (Capacitor.getPlatform() !== 'web') {
    fn();
  } else {
    return;
  }
};
