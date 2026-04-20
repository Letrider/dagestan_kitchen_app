import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router";
import { useDishEngagement } from "../features/dish-engagement";
import { CookingLiveActivity } from "../shared/native/cooking-live-activity";
import { ReactionType } from "../shared/types";
import { AuthRequiredModal } from "../shared/ui/AuthRequiredModal";
import {
	CookModeCompletionOverlay,
	CookModeContent,
	CookModeLoading,
	useCookModeData,
	useCookModeLiveActivity,
	useCookModeWakeLock,
} from "../widgets/cook-mode";
import s from "../widgets/cook-mode/ui/CookModeContent.module.scss";

interface CookModeParams {
	dishId: string;
}

export const CookMode = () => {
	const { dishId } = useParams<CookModeParams>();
	const router = useIonRouter();
	const [isCompletionOpen, setIsCompletionOpen] = useState(false);
	const {
		dish,
		servingsState,
		timerState,
		totalSteps,
		currentStepText,
		currentStepSeconds,
		progress,
		isLastStep,
		liveActivityPayload,
	} = useCookModeData(dishId);
	const engagementDishIds = useMemo(() => (dish ? [dish.id] : []), [dish]);
	const { getReaction, setReaction, isAuthRequiredOpen, closeAuthRequired } = useDishEngagement(engagementDishIds);
	const selectedRating = dish ? getReaction(dish.id) : undefined;

	useCookModeWakeLock();
	useCookModeLiveActivity(liveActivityPayload, dish?.id);

	const goBack = useCallback(() => {
		void CookingLiveActivity.end();

		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push(`/dish/${encodeURIComponent(dishId)}`, "back", "replace");
	}, [dishId, router]);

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

	const handleSelectRating = useCallback((rating: ReactionType) => {
		if (!dish || selectedRating === rating) {
			return;
		}

		void setReaction(dish.id, rating);
	}, [dish, selectedRating, setReaction]);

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
					onClose={goBack}
					onPrevious={goPrevious}
					onNext={goNext}
					onToggleTimer={timerState.toggleTimer}
					onResetTimer={timerState.resetTimer}
					onDecreaseServings={servingsState.decreaseServings}
					onIncreaseServings={servingsState.increaseServings}
				/>
				{isCompletionOpen && (
					<CookModeCompletionOverlay
						selectedRating={selectedRating}
						onSelectRating={handleSelectRating}
						onClose={goBack}
					/>
				)}
				<AuthRequiredModal isOpen={isAuthRequiredOpen} onClose={closeAuthRequired} />
			</IonContent>
		</IonPage>
	);
};
