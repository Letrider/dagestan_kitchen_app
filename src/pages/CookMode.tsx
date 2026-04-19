import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { motion } from "framer-motion";
import { useEffect, useMemo } from "react";
import { useParams } from "react-router";
import { CircleButton } from "../components/UI/CircleButton/CircleButton";
import { CloseIcon } from "../components/icons/CloseIcon/CloseIcon";
import { useDish } from "../entities/dish";
import { useDishRecipeServings } from "../components/sub/DishRecipe/hooks/use-dish-recipe-servings";
import { useDishRecipeTimer } from "../components/sub/DishRecipe/hooks/use-dish-recipe-timer";
import { i18n } from "../shared/i18n/i18n";
import { CookingLiveActivity } from "../shared/native/cooking-live-activity";
import { formatRecipeTimer, getRecipeStepSeconds } from "../shared/utils/recipe";
import s from "./CookMode.module.scss";

interface CookModeParams {
	dishId: string;
}

type WakeLockSentinel = {
	release: () => Promise<void>;
};

type WakeLockNavigator = Navigator & {
	wakeLock?: {
		request: (type: "screen") => Promise<WakeLockSentinel>;
	};
};

export const CookMode = () => {
	const { dishId } = useParams<CookModeParams>();
	const router = useIonRouter();
	const { dish } = useDish(dishId);

	const {
		servings,
		scaledIngredients,
		decreaseServings,
		increaseServings,
	} = useDishRecipeServings(dish ?? {
		id: dishId,
		name: "",
		categories: [],
		time: 0,
		img: "",
		imgClass: "",
		steps: [],
		stepSeconds: [],
		ingredients: [],
		rate: 0,
		persons: 1,
		size: "",
	});
	const {
		activeStepIndex,
		timeLeft,
		isTimerRunning,
		setActiveStepIndex,
		toggleTimer,
		resetTimer,
	} = useDishRecipeTimer(dish ?? {
		id: dishId,
		name: "",
		categories: [],
		time: 0,
		img: "",
		imgClass: "",
		steps: [],
		stepSeconds: [],
		ingredients: [],
		rate: 0,
		persons: 1,
		size: "",
	});

	const steps = dish?.steps ?? [];
	const totalSteps = Math.max(steps.length, 1);
	const currentStepText = steps[activeStepIndex] ?? i18n.cookModeNoSteps;
	const currentStepSeconds = useMemo(
		() => getRecipeStepSeconds(dish?.time ?? 0, steps.length, dish?.stepSeconds, activeStepIndex),
		[dish?.stepSeconds, dish?.time, activeStepIndex, steps.length],
	);
	const progress = useMemo(
		() => Math.round(((activeStepIndex + 1) / totalSteps) * 100),
		[activeStepIndex, totalSteps],
	);
	const isLastStep = activeStepIndex >= steps.length - 1;
	const liveActivityPayload = useMemo(() => {
		if (!dish) {
			return null;
		}

		return {
			dishId: dish.id,
			dishName: dish.name,
			stepText: currentStepText,
			stepIndex: activeStepIndex,
			totalSteps,
			timeLeftSeconds: timeLeft,
			stepDurationSeconds: currentStepSeconds,
			isRunning: isTimerRunning,
			deepLink: `dagestankitchen://dish/${encodeURIComponent(dish.id)}/cook`,
		};
	}, [activeStepIndex, currentStepSeconds, currentStepText, dish, isTimerRunning, timeLeft, totalSteps]);

	useEffect(() => {
		let wakeLock: WakeLockSentinel | null = null;
		let isDisposed = false;

		const requestWakeLock = async () => {
			try {
				const nextWakeLock = await (navigator as WakeLockNavigator).wakeLock?.request("screen");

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

	useEffect(() => {
		if (!liveActivityPayload) {
			return;
		}

		void CookingLiveActivity.update(liveActivityPayload);
	}, [liveActivityPayload]);

	useEffect(() => {
		if (!dish) {
			return;
		}

		return () => {
			void CookingLiveActivity.end();
		};
	}, [dish?.id]);

	const goBack = () => {
		void CookingLiveActivity.end();

		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push(`/dish/${encodeURIComponent(dishId)}`, "back", "replace");
	};

	const goNext = () => {
		if (isLastStep) {
			resetTimer();
			void CookingLiveActivity.end();
			goBack();
			return;
		}

		setActiveStepIndex(activeStepIndex + 1);
	};

	const goPrevious = () => {
		setActiveStepIndex(Math.max(0, activeStepIndex - 1));
	};

	if (!dish) {
		return (
			<IonPage data-route={`/dish/${dishId}/cook`}>
				<IonContent fullscreen className={s.content}>
					<div className={s.loading}>{i18n.authLoading}</div>
				</IonContent>
			</IonPage>
		);
	}

	return (
		<IonPage data-route={`/dish/${dish.id}/cook`}>
			<IonContent fullscreen scrollY className={s.content}>
				<div className={s.page}>
					<header className={s.header}>
						<CircleButton size="sm" onClick={goBack}>
							<CloseIcon width={16} height={16} />
						</CircleButton>
						<div>
							<span>{i18n.cookModeTitle}</span>
							<h1>{dish.name}</h1>
						</div>
					</header>

					<section className={s.progressSection}>
						<div className={s.progressTop}>
							<span>{i18n.stepLabel} {Math.min(activeStepIndex + 1, totalSteps)} / {totalSteps}</span>
							<strong>{progress}%</strong>
						</div>
						<div className={s.progressTrack}>
							<motion.div
								className={s.progressBar}
								initial={false}
								animate={{ width: `${progress}%` }}
								transition={{ duration: 0.25 }}
							/>
						</div>
					</section>

					<section className={s.stepCard}>
						<div className={s.stepMeta}>
							<div className={s.stepBadge}>{i18n.cookModeCurrentStep}</div>
							<div className={s.stepTimeBadge}>{i18n.cookModeStepTime}: {formatRecipeTimer(currentStepSeconds)}</div>
						</div>
						<motion.p
							key={activeStepIndex}
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.22 }}
						>
							{currentStepText}
						</motion.p>
					</section>

					<section className={s.timerCard}>
						<div>
							<span>{isTimerRunning ? i18n.timerRunning : i18n.timerPausedState}</span>
							<strong>{formatRecipeTimer(timeLeft)}</strong>
						</div>
						<div className={s.timerActions}>
							<button type="button" onClick={toggleTimer}>
								{isTimerRunning ? i18n.timerPause : i18n.timerStart}
							</button>
							<button type="button" onClick={resetTimer}>
								{i18n.timerReset}
							</button>
						</div>
					</section>

					<section className={s.navigation}>
						<button type="button" onClick={goPrevious} disabled={activeStepIndex === 0}>
							{i18n.cookModePrevious}
						</button>
						<button type="button" onClick={goNext}>
							{isLastStep ? i18n.cookModeFinish : i18n.cookModeNext}
						</button>
					</section>

					<section className={s.ingredients}>
						<div className={s.ingredientsHead}>
							<h2>{i18n.ingredientsTitle}</h2>
							<div className={s.servingsControls}>
								<button type="button" onClick={decreaseServings}>-</button>
								<span>{servings} {i18n.servings}</span>
								<button type="button" onClick={increaseServings}>+</button>
							</div>
						</div>
						<ul>
							{scaledIngredients.map((ingredient, index) => (
								<li key={`${ingredient}-${index}`}>{ingredient}</li>
							))}
						</ul>
					</section>
				</div>
			</IonContent>
		</IonPage>
	);
};
