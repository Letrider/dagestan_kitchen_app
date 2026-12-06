import { ACTIVE_RECIPE_TIMER_KEY } from '../constants/storage-keys';

export const ACTIVE_RECIPE_TIMER_EVENT = 'dagestan:active-recipe-timer';

export type ActiveRecipeTimerState = {
  dishId: string;
  stepIndex: number;
  timeLeft: number;
  stepDurationSeconds?: number;
  isRunning: boolean;
  updatedAt: number;
  endAt?: number;
};

const parseTimerState = (raw: string | null): ActiveRecipeTimerState | null => {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as ActiveRecipeTimerState;
  } catch {
    return null;
  }
};

export const readActiveRecipeTimer = (): ActiveRecipeTimerState | null => {
  const parsed = parseTimerState(localStorage.getItem(ACTIVE_RECIPE_TIMER_KEY));

  if (!parsed) {
    return null;
  }

  if (!parsed.isRunning) {
    if (parsed.timeLeft <= 0) {
      clearActiveRecipeTimer();
      return null;
    }

    return parsed;
  }

  const remaining = parsed.endAt
    ? Math.max(0, Math.ceil((parsed.endAt - Date.now()) / 1000))
    : Math.max(
        0,
        parsed.timeLeft - Math.floor((Date.now() - parsed.updatedAt) / 1000),
      );

  if (remaining <= 0) {
    clearActiveRecipeTimer();
    return null;
  }

  return {
    ...parsed,
    timeLeft: remaining,
    updatedAt: Date.now(),
  };
};

export const saveActiveRecipeTimer = (timer: ActiveRecipeTimerState) => {
  localStorage.setItem(ACTIVE_RECIPE_TIMER_KEY, JSON.stringify(timer));
  window.dispatchEvent(new Event(ACTIVE_RECIPE_TIMER_EVENT));
};

export const clearActiveRecipeTimer = () => {
  localStorage.removeItem(ACTIVE_RECIPE_TIMER_KEY);
  window.dispatchEvent(new Event(ACTIVE_RECIPE_TIMER_EVENT));
};
