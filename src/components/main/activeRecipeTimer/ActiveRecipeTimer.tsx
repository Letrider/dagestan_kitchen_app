import { useEffect, useState } from 'react';
import { useHistory } from 'react-router';
import { i18n } from '../../../shared/i18n/i18n';
import { ACTIVE_RECIPE_TIMER_EVENT, readActiveRecipeTimer } from '../../../shared/utils/active-recipe-timer';
import { formatRecipeTimer } from '../../../shared/utils/recipe';
import s from './ActiveRecipeTimer.module.scss';

export const ActiveRecipeTimer = () => {
	const history = useHistory();
	const [timerValue, setTimerValue] = useState<string | null>(null);
	const [dishId, setDishId] = useState<string | null>(null);

	useEffect(() => {
		const syncTimer = () => {
			const activeTimer = readActiveRecipeTimer();

			if (!activeTimer) {
				setTimerValue(null);
				setDishId(null);
				return;
			}

			setTimerValue(formatRecipeTimer(activeTimer.timeLeft));
			setDishId(activeTimer.dishId);
		};

		syncTimer();
		const intervalId = window.setInterval(syncTimer, 1000);
		window.addEventListener(ACTIVE_RECIPE_TIMER_EVENT, syncTimer);

		return () => {
			window.clearInterval(intervalId);
			window.removeEventListener(ACTIVE_RECIPE_TIMER_EVENT, syncTimer);
		};
	}, []);

	if (!timerValue || !dishId) {
		return null;
	}

	return (
		<button
			type="button"
			className={s['timerFloating']}
			onClick={() => history.push(`/dish/${dishId}`)}
			aria-label={i18n.stepTimerTitle}
		>
			<span className={s['timerLabel']}>⏱ {i18n.stepTimerTitle}</span>
			<strong className={s['timerValue']}>{timerValue}</strong>
		</button>
	);
};
