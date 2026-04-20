import { App as CapacitorApp } from "@capacitor/app";
import { useEffect, useState } from "react";
import { DishType } from "../../../../shared/types";
import { clearActiveRecipeTimer, readActiveRecipeTimer, saveActiveRecipeTimer } from "../../../../shared/utils/active-recipe-timer";
import { getRecipeStepSeconds } from "../../../../shared/utils/recipe";

export const useDishRecipeTimer = (dish: DishType) => {
	const [activeStepIndex, setActiveStepIndex] = useState(0);
	const secondsPerStep = getRecipeStepSeconds(dish.time, dish.steps.length, dish.stepSeconds, activeStepIndex);
	const [timeLeft, setTimeLeft] = useState(secondsPerStep);
	const [isTimerRunning, setIsTimerRunning] = useState(false);

	const syncTimerFromStorage = () => {
		const activeTimer = readActiveRecipeTimer();

		if (!activeTimer || activeTimer.dishId !== dish.id) {
			return false;
		}

		setActiveStepIndex(activeTimer.stepIndex);
		setTimeLeft(activeTimer.timeLeft);
		setIsTimerRunning(activeTimer.isRunning);
		return true;
	};

	useEffect(() => {
		const activeTimer = readActiveRecipeTimer();

		if (activeTimer?.dishId === dish.id && activeTimer.stepIndex === activeStepIndex) {
			return;
		}

		setTimeLeft(secondsPerStep);
		setIsTimerRunning(false);
	}, [activeStepIndex, dish.id, secondsPerStep]);

	useEffect(() => {
		if (!isTimerRunning || timeLeft <= 0) {
			return;
		}

		const tick = () => {
			const activeTimer = readActiveRecipeTimer();

			if (activeTimer?.dishId === dish.id && activeTimer.stepIndex === activeStepIndex) {
				setTimeLeft(activeTimer.timeLeft);
				setIsTimerRunning(activeTimer.isRunning);
				return;
			}

			setTimeLeft(0);
			setIsTimerRunning(false);
		};

		const timer = window.setInterval(() => {
			tick();
		}, 1000);

		tick();

		return () => {
			window.clearInterval(timer);
		};
	}, [activeStepIndex, dish.id, isTimerRunning, timeLeft]);

	useEffect(() => {
		syncTimerFromStorage();
	}, [dish.id]);

	useEffect(() => {
		const handleResume = () => {
			syncTimerFromStorage();
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				syncTimerFromStorage();
			}
		};

		window.addEventListener("focus", handleResume);
		document.addEventListener("visibilitychange", handleVisibilityChange);

		let removeListener: (() => Promise<void>) | undefined;
		void CapacitorApp.addListener("resume", handleResume).then((listener) => {
			removeListener = () => listener.remove();
		});

		return () => {
			window.removeEventListener("focus", handleResume);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			void removeListener?.();
		};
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
			endAt: isTimerRunning ? Date.now() + timeLeft * 1000 : undefined,
		});
	}, [activeStepIndex, dish.id, isTimerRunning, timeLeft]);

	useEffect(() => {
		if (timeLeft > 0) {
			return;
		}

		setIsTimerRunning(false);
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
