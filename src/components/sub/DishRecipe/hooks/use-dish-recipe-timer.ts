import { useEffect, useState } from "react";
import { DishType } from "../../../../shared/types";
import { clearActiveRecipeTimer, readActiveRecipeTimer, saveActiveRecipeTimer } from "../../../../shared/utils/active-recipe-timer";
import { getRecipeStepSeconds } from "../../../../shared/utils/recipe";

export const useDishRecipeTimer = (dish: DishType) => {
	const [activeStepIndex, setActiveStepIndex] = useState(0);
	const secondsPerStep = getRecipeStepSeconds(dish.time, dish.steps.length, dish.stepSeconds, activeStepIndex);
	const [timeLeft, setTimeLeft] = useState(secondsPerStep);
	const [isTimerRunning, setIsTimerRunning] = useState(false);

	useEffect(() => {
		setTimeLeft(secondsPerStep);
		setIsTimerRunning(false);
	}, [activeStepIndex, secondsPerStep]);

	useEffect(() => {
		if (!isTimerRunning || timeLeft <= 0) {
			return;
		}

		const timer = window.setInterval(() => {
			setTimeLeft((current) => {
				if (current <= 1) {
					window.clearInterval(timer);
					return 0;
				}

				return current - 1;
			});
		}, 1000);

		return () => {
			window.clearInterval(timer);
		};
	}, [isTimerRunning, timeLeft]);

	useEffect(() => {
		const activeTimer = readActiveRecipeTimer();

		if (!activeTimer || activeTimer.dishId !== dish.id) {
			return;
		}

		setActiveStepIndex(activeTimer.stepIndex);
		setTimeLeft(activeTimer.timeLeft);
		setIsTimerRunning(activeTimer.isRunning);
	}, [dish.id]);

	useEffect(() => {
		if (timeLeft <= 0) {
			clearActiveRecipeTimer();
			return;
		}

		saveActiveRecipeTimer({
			dishId: dish.id,
			stepIndex: activeStepIndex,
			timeLeft,
			isRunning: isTimerRunning,
			updatedAt: Date.now(),
		});
	}, [activeStepIndex, dish.id, isTimerRunning, timeLeft]);

	useEffect(() => {
		if (timeLeft > 0) {
			return;
		}

		setIsTimerRunning(false);
		window.navigator?.vibrate?.([180, 90, 180]);
	}, [timeLeft]);

	const toggleTimer = () => {
		setIsTimerRunning((prev) => !prev);
	};

	const resetTimer = () => {
		setIsTimerRunning(false);
		setTimeLeft(secondsPerStep);
		clearActiveRecipeTimer();
	};

	return {
		activeStepIndex,
		timeLeft,
		isTimerRunning,
		setActiveStepIndex,
		toggleTimer,
		resetTimer,
	};
};
