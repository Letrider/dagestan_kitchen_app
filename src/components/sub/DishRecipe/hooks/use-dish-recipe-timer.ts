import { App as CapacitorApp } from '@capacitor/app';
import { useEffect, useState } from 'react';
import { DishType } from '../../../../shared/types';
import {
  ActiveRecipeTimerState,
  clearActiveRecipeTimer,
  readActiveRecipeTimer,
  saveActiveRecipeTimer,
} from '../../../../shared/utils/active-recipe-timer';
import { getRecipeStepSeconds } from '../../../../shared/utils/recipe';

export const useDishRecipeTimer = (dish: DishType) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const hasRecipeSteps = dish.steps.length > 0;
  const secondsPerStep = getRecipeStepSeconds(
    dish.time,
    dish.steps.length,
    dish.stepSeconds,
    activeStepIndex,
  );
  const [timeLeft, setTimeLeft] = useState(secondsPerStep);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [hasTimerStarted, setHasTimerStarted] = useState(false);
  const [timerEndAt, setTimerEndAt] = useState<number | null>(null);
  const [isTimerHydrated, setIsTimerHydrated] = useState(false);

  const isCurrentStepTimer = (
    timer: ActiveRecipeTimerState | null,
  ): timer is ActiveRecipeTimerState =>
    timer?.dishId === dish.id &&
    timer.stepIndex === activeStepIndex &&
    timer.stepDurationSeconds === secondsPerStep;
  const isDishTimer = (
    timer: ActiveRecipeTimerState | null,
  ): timer is ActiveRecipeTimerState => {
    if (!timer || timer.dishId !== dish.id) {
      return false;
    }

    const timerStepSeconds = getRecipeStepSeconds(
      dish.time,
      dish.steps.length,
      dish.stepSeconds,
      timer.stepIndex,
    );
    return timer.stepDurationSeconds === timerStepSeconds;
  };

  const syncTimerFromStorage = () => {
    const activeTimer = readActiveRecipeTimer();

    if (!isDishTimer(activeTimer)) {
      return false;
    }

    setActiveStepIndex(activeTimer.stepIndex);
    setTimeLeft(activeTimer.timeLeft);
    setIsTimerRunning(activeTimer.isRunning);
    setHasTimerStarted(
      activeTimer.isRunning ||
        activeTimer.timeLeft <
          (activeTimer.stepDurationSeconds ?? secondsPerStep),
    );
    setTimerEndAt(activeTimer.endAt ?? null);
    return true;
  };

  useEffect(() => {
    setIsTimerHydrated(false);
  }, [dish.id]);

  useEffect(() => {
    if (!isTimerRunning || !timerEndAt) {
      return;
    }

    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((timerEndAt - Date.now()) / 1000),
      );
      setTimeLeft(remaining);

      if (remaining > 0) {
        return;
      }

      setIsTimerRunning(false);
      setTimerEndAt(null);
    };

    const timer = window.setInterval(() => {
      tick();
    }, 1000);

    tick();

    return () => {
      window.clearInterval(timer);
    };
  }, [isTimerRunning, timerEndAt]);

  useEffect(() => {
    if (!hasRecipeSteps || isTimerHydrated) {
      return;
    }

    const didSync = syncTimerFromStorage();

    if (!didSync) {
      setActiveStepIndex(0);
      setTimeLeft(
        getRecipeStepSeconds(dish.time, dish.steps.length, dish.stepSeconds, 0),
      );
      setIsTimerRunning(false);
      setHasTimerStarted(false);
      setTimerEndAt(null);
    }

    setIsTimerHydrated(true);
  }, [dish.id, hasRecipeSteps, isTimerHydrated]);

  useEffect(() => {
    if (!hasRecipeSteps || !isTimerHydrated) {
      return;
    }

    const activeTimer = readActiveRecipeTimer();

    if (isCurrentStepTimer(activeTimer)) {
      return;
    }

    setTimeLeft(secondsPerStep);
    setIsTimerRunning(false);
    setHasTimerStarted(false);
    setTimerEndAt(null);
  }, [
    activeStepIndex,
    dish.id,
    hasRecipeSteps,
    isTimerHydrated,
    secondsPerStep,
  ]);

  useEffect(() => {
    const handleResume = () => {
      const didSync = syncTimerFromStorage();

      if (!didSync && isTimerRunning) {
        setTimeLeft(0);
        setIsTimerRunning(false);
        setTimerEndAt(null);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncTimerFromStorage();
      }
    };

    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let removeListener: (() => Promise<void>) | undefined;
    void CapacitorApp.addListener('resume', handleResume).then((listener) => {
      removeListener = () => listener.remove();
    });

    return () => {
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void removeListener?.();
    };
  }, [activeStepIndex, dish.id, isTimerRunning, secondsPerStep]);

  useEffect(() => {
    if (!hasRecipeSteps || !isTimerHydrated) {
      return;
    }

    if (timeLeft <= 0) {
      clearActiveRecipeTimer();
      return;
    }

    saveActiveRecipeTimer({
      dishId: dish.id,
      stepIndex: activeStepIndex,
      timeLeft,
      stepDurationSeconds: secondsPerStep,
      isRunning: isTimerRunning,
      updatedAt: Date.now(),
      endAt: isTimerRunning
        ? (timerEndAt ?? Date.now() + timeLeft * 1000)
        : undefined,
    });
  }, [
    activeStepIndex,
    dish.id,
    hasRecipeSteps,
    isTimerHydrated,
    isTimerRunning,
    secondsPerStep,
    timerEndAt,
    timeLeft,
  ]);

  useEffect(() => {
    if (timeLeft > 0) {
      return;
    }

    setIsTimerRunning(false);
    setTimerEndAt(null);
  }, [timeLeft]);

  const toggleTimer = () => {
    setIsTimerRunning((prev) => {
      const nextIsRunning = !prev;

      if (nextIsRunning) {
        setHasTimerStarted(true);
        setTimerEndAt(Date.now() + timeLeft * 1000);
        return true;
      }

      setTimerEndAt(null);
      return false;
    });
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setHasTimerStarted(false);
    setTimeLeft(secondsPerStep);
    setTimerEndAt(null);
    setIsTimerHydrated(true);
    clearActiveRecipeTimer();
  };

  const changeActiveStepIndex = (stepIndex: number) => {
    const nextStepIndex = Math.max(
      0,
      Math.min(stepIndex, Math.max(0, dish.steps.length - 1)),
    );
    const nextStepSeconds = getRecipeStepSeconds(
      dish.time,
      dish.steps.length,
      dish.stepSeconds,
      nextStepIndex,
    );

    setActiveStepIndex(nextStepIndex);
    setTimeLeft(nextStepSeconds);
    setIsTimerRunning(false);
    setHasTimerStarted(false);
    setTimerEndAt(null);
    setIsTimerHydrated(true);
  };

  return {
    activeStepIndex,
    timeLeft,
    isTimerRunning,
    hasTimerStarted,
    setActiveStepIndex: changeActiveStepIndex,
    toggleTimer,
    resetTimer,
  };
};
