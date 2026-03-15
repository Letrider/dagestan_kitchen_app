import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { SHOPPING_LIST_KEY } from "../../../shared/constants/storage-keys";
import { buildApiUrl } from "../../../shared/hooks/api/api-url";
import { buildAuthHeaders, getOrCreateAccessToken } from "../../../shared/hooks/api/auth-token";
import { i18n } from "../../../shared/i18n/i18n";
import { DishType, ShoppingListItem } from "../../../shared/types";
import { clearActiveRecipeTimer, readActiveRecipeTimer, saveActiveRecipeTimer } from "../../../shared/utils/active-recipe-timer";
import { formatRecipeTimer, getSecondsPerRecipeStep, scaleIngredientLine } from "../../../shared/utils/recipe";
import { Rating } from "../../UI/Rating/Rating";
import { StarIcon } from "../../icons/StarIcon/StarIcon";
import s from "./DishRecipe.module.scss";

interface Props {
	dish: DishType;
}

type DishRatingResponse = {
	dishId: string;
	average: number;
	votes: number;
	userRating: number | null;
};

export const DishRecipe = ({ dish }: Props) => {
	const baseServings = Math.max(1, Number(dish.persons) || 2);
	const [servings, setServings] = useState(baseServings);
	const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
	const [activeStepIndex, setActiveStepIndex] = useState(0);
	const secondsPerStep = getSecondsPerRecipeStep(dish.time, dish.steps.length);
	const [timeLeft, setTimeLeft] = useState(secondsPerStep);
	const [isTimerRunning, setIsTimerRunning] = useState(false);
	const hasNextStep = activeStepIndex < dish.steps.length - 1;
	const [userDishRating, setUserDishRating] = useState(0);
	const [dishRatingAverage, setDishRatingAverage] = useState(0);
	const [dishRatingVotes, setDishRatingVotes] = useState(0);
	const [isSavingRating, setIsSavingRating] = useState(false);

	const factor = servings / baseServings;

	const scaledIngredients = useMemo(
		() => dish.ingredients?.map((item) => scaleIngredientLine(item, factor)) ?? [],
		[dish.ingredients, factor],
	);

	useEffect(() => {
		const raw = localStorage.getItem(SHOPPING_LIST_KEY);

		if (!raw) {
			return;
		}

		try {
			const parsed = JSON.parse(raw) as ShoppingListItem[];
			setShoppingList(parsed);
		} catch {
			setShoppingList([]);
		}
	}, []);

	useEffect(() => {
		localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(shoppingList));
	}, [shoppingList]);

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

	useEffect(() => {
		const loadDishRating = async () => {
			try {
				const token = await getOrCreateAccessToken();
				const response = await fetch(
					buildApiUrl(`/api/dishes/rating?dishId=${encodeURIComponent(dish.id)}`),
					{
						headers: buildAuthHeaders(token),
					},
				);

				if (!response.ok) {
					return;
				}

				const data = await response.json() as DishRatingResponse;
				setUserDishRating(data.userRating ?? 0);
				setDishRatingAverage(data.average ?? 0);
				setDishRatingVotes(data.votes ?? 0);
			} catch {
				setUserDishRating(0);
				setDishRatingAverage(0);
				setDishRatingVotes(0);
			}
		};

		loadDishRating();
	}, [dish.id]);

	const changeTimerBy = (deltaSeconds: number) => {
		setTimeLeft((current) => Math.max(1, current + deltaSeconds));
	};

	const setPresetTimer = (seconds: number) => {
		setTimeLeft(seconds);
	};

	const goToNextStep = () => {
		if (!hasNextStep) {
			return;
		}

		setActiveStepIndex((current) => current + 1);
	};

	const submitDishRating = async (rating: number) => {
		setUserDishRating(rating);
		setIsSavingRating(true);

		try {
			const token = await getOrCreateAccessToken();
			const response = await fetch(buildApiUrl('/api/dishes/rating'), {
				method: 'POST',
				headers: buildAuthHeaders(token, {
					'Content-Type': 'application/json',
				}),
				body: JSON.stringify({
					dishId: dish.id,
					rating,
				}),
			});

			if (!response.ok) {
				return;
			}

			const data = await response.json() as DishRatingResponse;
			setUserDishRating(data.userRating ?? rating);
			setDishRatingAverage(data.average ?? rating);
			setDishRatingVotes(data.votes ?? 0);
		} finally {
			setIsSavingRating(false);
		}
	};

	const addIngredientsToShoppingList = () => {
		const listPrefix = `${dish.name} — `;
		const existing = new Set(shoppingList.map((item) => item.text));
		const newItems: ShoppingListItem[] = [];

		scaledIngredients.forEach((ingredient: string, index: number) => {
			const text = `${listPrefix}${ingredient}`;

			if (existing.has(text)) {
				return;
			}

			newItems.push({
				id: `${dish.id}-${Date.now()}-${index}`,
				text,
				checked: false,
			});
		});

		setShoppingList((prev) => [...prev, ...newItems]);
	};

	const toggleShoppingItem = (id: string) => {
		setShoppingList((prev) =>
			prev.map((item) =>
				item.id === id
					? {
						...item,
						checked: !item.checked,
					}
					: item,
			),
		);
	};

	const clearCheckedItems = () => {
		setShoppingList((prev) => prev.filter((item) => !item.checked));
	};

	const sectionTransition = {
		initial: { opacity: 0, y: 12 },
		animate: { opacity: 1, y: 0 },
		transition: { duration: 0.3 },
	};

	return (
		<div className={s.recipeContainer}>
			<motion.div className={s.dishInfoContainer} {...sectionTransition}>
				<h1 className={s.dishName}>{dish.name}</h1>
				<Rating stars={4} votes={543} />
				<div className={s.cookTimeContainer}>
					<div className={s.circle} />
					<h1 className={s.timeText}>{dish.time} {i18n.minute}</h1>
				</div>
				<div className={s.servingsControls}>
					<motion.button className={s['servingsBtn']} whileTap={{ scale: 0.94 }} onClick={() => setServings((prev) => Math.max(1, prev - 1))}>−</motion.button>
					<div className={s.servingsBadge}>{servings} {i18n.servings}</div>
					<motion.button className={s['servingsBtn']} whileTap={{ scale: 0.94 }} onClick={() => setServings((prev) => prev + 1)}>+</motion.button>
				</div>
			</motion.div>

			<motion.div className={s.dishInfoRecept} {...sectionTransition}>
				<div className={s.actionsRow}>
					<h1>{i18n.ingredientsTitle}</h1>
					<motion.button whileTap={{ scale: 0.98 }} className={s.actionBtn} onClick={addIngredientsToShoppingList}>{i18n.addToShoppingList}</motion.button>
				</div>
				<ul className={s.animatedList}>
					{scaledIngredients.map((item: string, i: number) => (
						<li key={`${item}-${i}`}>{item}</li>
					))}
				</ul>

				<div className={s.actionsRow}>
					<h1>{i18n.cookingTitle}</h1>
					<div className={s.stepSelect}>
						<label htmlFor="step">{i18n.stepLabel}</label>
						<div className={s.selectWrap}>
							<select
								id="step"
								value={activeStepIndex}
								onChange={(event) => setActiveStepIndex(Number(event.target.value))}
							>
								{dish.steps.map((_, index) => (
									<option key={index} value={index}>{index + 1}</option>
								))}
							</select>
							<span className={s.selectArrow}>⌄</span>
						</div>
					</div>
				</div>

				<div className={s.activeStepCard}>
					<div className={s.activeStepBadge}>{i18n.stepLabel} {activeStepIndex + 1}</div>
					<p>{dish.steps[activeStepIndex]}</p>
				</div>

				<motion.div className={s.timerPanel} layout>
					<div className={s.timerHead}>
						<strong>{i18n.stepTimerTitle}</strong>
						<motion.span key={timeLeft} initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
							{formatRecipeTimer(timeLeft)}
						</motion.span>
					</div>
					<div className={s.timerActions}>
						<motion.button whileTap={{ scale: 0.96 }} onClick={() => setIsTimerRunning((prev) => !prev)}>
							{isTimerRunning ? i18n.timerPause : i18n.timerStart}
						</motion.button>
						<motion.button
							whileTap={{ scale: 0.96 }}
							onClick={() => {
								setIsTimerRunning(false);
								setTimeLeft(secondsPerStep);
								clearActiveRecipeTimer();
							}}
						>
							{i18n.timerReset}
						</motion.button>
					</div>
				</motion.div>

				<motion.ol className={s.animatedList} layout>
					{dish.steps?.map((step: string, i: number) => (
						<motion.li
							key={i}
							layout
							initial={{ opacity: 0, x: -8 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.2, delay: i * 0.02 }}
						>
							{step}
						</motion.li>
					))}
				</motion.ol>
			</motion.div>

			<motion.div className={s.dishInfoRecept} {...sectionTransition}>
				<div className={s.actionsRow}>
					<h1>{i18n.shoppingListTitle}</h1>
					<motion.button whileTap={{ scale: 0.98 }} className={s.actionBtn} onClick={clearCheckedItems}>{i18n.removeChecked}</motion.button>
				</div>
				{shoppingList.length === 0 ? (
					<p className={s.emptyText}>{i18n.shoppingListEmpty}</p>
				) : (
					<motion.ul className={s.shoppingList} layout>
						<AnimatePresence initial={false}>
							{shoppingList.map((item) => (
								<motion.li
									key={item.id}
									layout
									initial={{ opacity: 0, y: 6 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -6 }}
									className={`${s.shoppingItem} ${item.checked ? s.checkedItem : ''}`}
								>
									<label>
										<input
											type="checkbox"
											checked={item.checked}
											onChange={() => toggleShoppingItem(item.id)}
										/>
										<span>{item.text}</span>
									</label>
								</motion.li>
							))}
						</AnimatePresence>
					</motion.ul>
				)}
			</motion.div>

			<motion.div className={s.dishInfoRecept} {...sectionTransition}>
				<div className={s.ratingSection}>
					<h1>{i18n.rateDishTitle}</h1>
					<p>{i18n.rateDishHint}</p>
					<div className={s.ratingStars}>
						{[1, 2, 3, 4, 5].map((star) => (
							<button
								key={star}
								type="button"
								className={s.ratingStarBtn}
								onClick={() => submitDishRating(star)}
								disabled={isSavingRating}
								aria-label={`${i18n.rateDishAria} ${star}`}
							>
								<StarIcon fill={star <= userDishRating ? '#FF734A' : '#BCBCBC'} className={s.ratingStarIcon} />
							</button>
						))}
					</div>
					<div className={s.ratingMeta}>
						{dishRatingAverage.toFixed(1)} · {dishRatingVotes} {i18n.rateDishVotes}
					</div>
				</div>
			</motion.div>
		</div>
	);
};
