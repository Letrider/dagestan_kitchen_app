import { Capacitor, registerPlugin } from '@capacitor/core';

export type CookingLiveActivityPayload = {
  dishId: string;
  dishName: string;
  stepText: string;
  nextStepText: string;
  stepIndex: number;
  totalSteps: number;
  timeLeftSeconds: number;
  stepDurationSeconds: number;
  recipeProgress: number;
  stepProgress: number;
  isRunning: boolean;
  language: string;
  cookingLabel: string;
  stepLabel: string;
  ofLabel: string;
  runningLabel: string;
  pausedLabel: string;
  deepLink: string;
};

type CookingLiveActivityPlugin = {
  isAvailable: () => Promise<{ available: boolean }>;
  start: (payload: CookingLiveActivityPayload) => Promise<{ id?: string }>;
  update: (
    payload: CookingLiveActivityPayload,
  ) => Promise<{ updated: boolean }>;
  end: () => Promise<void>;
};

const NativeCookingLiveActivity = registerPlugin<CookingLiveActivityPlugin>(
  'CookingLiveActivity',
);

const isNativeIos = () => Capacitor.getPlatform() === 'ios';

export const CookingLiveActivity = {
  isAvailable: async () => {
    if (!isNativeIos()) {
      return false;
    }

    try {
      const result = await NativeCookingLiveActivity.isAvailable();
      return result.available;
    } catch {
      return false;
    }
  },

  start: async (payload: CookingLiveActivityPayload) => {
    if (!isNativeIos()) {
      return;
    }

    try {
      await NativeCookingLiveActivity.start(payload);
    } catch {
      // Live Activities can be disabled by the user; cooking mode should keep working.
    }
  },

  update: async (payload: CookingLiveActivityPayload) => {
    if (!isNativeIos()) {
      return;
    }

    try {
      const result = await NativeCookingLiveActivity.update(payload);

      if (!result.updated) {
        await NativeCookingLiveActivity.start(payload);
      }
    } catch {
      // Keep the web cooking timer independent from native ActivityKit state.
    }
  },

  end: async () => {
    if (!isNativeIos()) {
      return;
    }

    try {
      await NativeCookingLiveActivity.end();
    } catch {
      // No active Live Activity is also a valid final state.
    }
  },
};
