import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { useLocation } from 'react-router-dom';
import { useDishRecipeShoppingList } from '../components/sub/DishRecipe/hooks/use-dish-recipe-shopping-list';
import { useDishEngagement } from '../features/dish-engagement';
import { CookingLiveActivity } from '../shared/native/cooking-live-activity';
import { ReactionType } from '../shared/types';
import { AuthRequiredModal } from '../shared/ui/AuthRequiredModal';
import {
  CookModeCompletionOverlay,
  CookModeContent,
  CookModeExitDialog,
  CookModeLoading,
  useCookModeData,
  useCookModeLiveActivity,
  useCookModeStepAlerts,
  useCookModeWakeLock,
} from '../widgets/cook-mode';
import s from '../widgets/cook-mode/ui/CookModeContent.module.scss';

interface CookModeParams {
  dishId: string;
}

export const CookMode = () => {
  const { dishId } = useParams<CookModeParams>();
  const router = useIonRouter();
  const location = useLocation();
  const routeQuery = new URLSearchParams(location.search);
  const isExternalEntry = routeQuery.get('entry') === 'deeplink';
  const requestedReturnTo = routeQuery.get('returnTo');
  const returnTo =
    requestedReturnTo?.startsWith('/') && !requestedReturnTo.includes('/cook')
      ? requestedReturnTo
      : `/dish/${encodeURIComponent(dishId)}`;
  const isClosingRef = useRef(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isExitConfirmationOpen, setIsExitConfirmationOpen] = useState(false);
  const {
    dish,
    servingsState,
    timerState,
    totalSteps,
    currentStepText,
    nextStepText,
    currentStepSeconds,
    progress,
    isLastStep,
    liveActivityPayload,
  } = useCookModeData(dishId);
  const engagementDishIds = useMemo(() => (dish ? [dish.id] : []), [dish]);
  const { getReaction, setReaction, isAuthRequiredOpen, closeAuthRequired } =
    useDishEngagement(engagementDishIds);
  const {
    addIngredientsToShoppingList,
    hasAddedShoppingItems,
    shoppingButtonLabel,
  } = useDishRecipeShoppingList({
    dishId,
    dishName: dish?.name ?? '',
    scaledIngredients: servingsState.scaledIngredients,
  });
  const selectedRating = dish ? getReaction(dish.id) : undefined;

  useCookModeWakeLock();
  useCookModeLiveActivity(liveActivityPayload, dish?.id);
  useCookModeStepAlerts({
    dishName: dish?.name ?? '',
    activeStepIndex: timerState.activeStepIndex,
    totalSteps,
    timeLeft: timerState.timeLeft,
    isTimerRunning: timerState.isTimerRunning,
    currentStepText,
    nextStepText,
    isLastStep,
  });

  const performExit = useCallback(() => {
    if (isClosingRef.current) {
      return;
    }

    isClosingRef.current = true;
    void CookingLiveActivity.end();

    if (isExternalEntry) {
      router.push('/home', 'root', 'replace');
      return;
    }

    if (router.canGoBack()) {
      router.goBack();
      return;
    }

    router.push(returnTo, 'back', 'replace');
  }, [isExternalEntry, returnTo, router]);

  const requestExit = useCallback(() => {
    if (timerState.hasTimerStarted) {
      setIsExitConfirmationOpen(true);
      return;
    }

    performExit();
  }, [performExit, timerState.hasTimerStarted]);

  const confirmExit = useCallback(() => {
    setIsExitConfirmationOpen(false);
    timerState.resetTimer();
    performExit();
  }, [performExit, timerState]);

  const goNext = useCallback(() => {
    if (isLastStep) {
      timerState.resetTimer();
      void CookingLiveActivity.end();
      setIsCompletionOpen(true);
      return;
    }

    timerState.setActiveStepIndex(timerState.activeStepIndex + 1);
  }, [isLastStep, timerState]);

  const goPrevious = useCallback(() => {
    timerState.setActiveStepIndex(Math.max(0, timerState.activeStepIndex - 1));
  }, [timerState]);

  const handleSelectRating = useCallback(
    (rating: ReactionType) => {
      if (!dish || selectedRating === rating) {
        return;
      }

      void setReaction(dish.id, rating);
    },
    [dish, selectedRating, setReaction],
  );

  if (!dish) {
    return (
      <IonPage data-route={`/dish/${dishId}/cook`}>
        <IonContent fullscreen className={s.content}>
          <CookModeLoading />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage data-route={`/dish/${dish.id}/cook`}>
      <IonContent fullscreen scrollY className={s.content}>
        <CookModeContent
          dish={dish}
          activeStepIndex={timerState.activeStepIndex}
          totalSteps={totalSteps}
          progress={progress}
          currentStepText={currentStepText}
          currentStepSeconds={currentStepSeconds}
          timeLeft={timerState.timeLeft}
          isTimerRunning={timerState.isTimerRunning}
          isLastStep={isLastStep}
          servings={servingsState.servings}
          scaledIngredients={servingsState.scaledIngredients}
          onClose={requestExit}
          onPrevious={goPrevious}
          onNext={goNext}
          onToggleTimer={timerState.toggleTimer}
          onResetTimer={timerState.resetTimer}
          onDecreaseServings={servingsState.decreaseServings}
          onIncreaseServings={servingsState.increaseServings}
          shoppingButtonLabel={shoppingButtonLabel}
          hasAddedShoppingItems={hasAddedShoppingItems}
          onAddIngredientsToShoppingList={addIngredientsToShoppingList}
        />
        {isCompletionOpen && (
          <CookModeCompletionOverlay
            selectedRating={selectedRating}
            onSelectRating={handleSelectRating}
            onClose={requestExit}
          />
        )}
        <CookModeExitDialog
          isOpen={isExitConfirmationOpen}
          onCancel={() => setIsExitConfirmationOpen(false)}
          onConfirm={confirmExit}
        />
        <AuthRequiredModal
          isOpen={isAuthRequiredOpen}
          onClose={closeAuthRequired}
        />
      </IonContent>
    </IonPage>
  );
};
