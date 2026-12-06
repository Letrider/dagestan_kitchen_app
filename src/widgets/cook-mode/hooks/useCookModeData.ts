import { useMemo } from 'react';
import { useDish } from '../../../entities/dish';
import { useDishRecipeServings } from '../../../components/sub/DishRecipe/hooks/use-dish-recipe-servings';
import { useDishRecipeTimer } from '../../../components/sub/DishRecipe/hooks/use-dish-recipe-timer';
import { i18n } from '../../../shared/i18n/i18n';
import { CookingLiveActivityPayload } from '../../../shared/native/cooking-live-activity';
import { DishType } from '../../../shared/types';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import { getRecipeStepSeconds } from '../../../shared/utils/recipe';

const makeEmptyDish = (dishId: string): DishType => ({
  id: dishId,
  name: '',
  categories: [],
  time: 0,
  img: '',
  imgClass: '',
  steps: [],
  stepSeconds: [],
  ingredients: [],
  rate: 0,
  persons: 1,
  size: '',
});

export const useCookModeData = (dishId: string) => {
  const { dish } = useDish(dishId);
  const language = useI18nLanguage();
  const safeDish = useMemo(() => dish ?? makeEmptyDish(dishId), [dish, dishId]);

  const servingsState = useDishRecipeServings(safeDish);
  const timerState = useDishRecipeTimer(safeDish);

  const steps = dish?.steps ?? [];
  const totalSteps = Math.max(steps.length, 1);
  const currentStepText =
    steps[timerState.activeStepIndex] ?? i18n.cookModeNoSteps;
  const nextStepText = steps[timerState.activeStepIndex + 1] ?? '';
  const currentStepSeconds = useMemo(
    () =>
      getRecipeStepSeconds(
        dish?.time ?? 0,
        steps.length,
        dish?.stepSeconds,
        timerState.activeStepIndex,
      ),
    [dish?.stepSeconds, dish?.time, steps.length, timerState.activeStepIndex],
  );
  const progress = useMemo(
    () => Math.round(((timerState.activeStepIndex + 1) / totalSteps) * 100),
    [timerState.activeStepIndex, totalSteps],
  );
  const isLastStep = timerState.activeStepIndex >= steps.length - 1;
  const liveActivityPayload = useMemo<CookingLiveActivityPayload | null>(() => {
    if (!dish) {
      return null;
    }

    return {
      dishId: dish.id,
      dishName: dish.name,
      stepText: currentStepText,
      nextStepText,
      stepIndex: timerState.activeStepIndex,
      totalSteps,
      timeLeftSeconds: timerState.timeLeft,
      stepDurationSeconds: currentStepSeconds,
      recipeProgress: Math.min(
        1,
        Math.max(0, (timerState.activeStepIndex + 1) / totalSteps),
      ),
      stepProgress: Math.min(
        1,
        Math.max(
          0,
          (currentStepSeconds - timerState.timeLeft) / currentStepSeconds,
        ),
      ),
      isRunning: timerState.isTimerRunning,
      language,
      cookingLabel: i18n.cookModeTitle,
      stepLabel: i18n.stepLabel,
      ofLabel: i18n.ofLabel,
      runningLabel: i18n.timerRunning,
      pausedLabel: i18n.timerPausedState,
      deepLink: `dagestankitchen://dish/${encodeURIComponent(dish.id)}/cook`,
    };
  }, [
    currentStepSeconds,
    currentStepText,
    dish,
    language,
    nextStepText,
    timerState.activeStepIndex,
    timerState.isTimerRunning,
    timerState.timeLeft,
    totalSteps,
  ]);

  return {
    dish,
    servingsState,
    timerState,
    steps,
    totalSteps,
    currentStepText,
    nextStepText,
    currentStepSeconds,
    progress,
    isLastStep,
    liveActivityPayload,
  };
};
